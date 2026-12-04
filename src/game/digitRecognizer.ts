import type { Point, RecognitionResult, Stroke } from './types';

const GRID = 12;
const CHANNELS = 5; // 0: ink density, 1: H(0°), 2: D1(45°), 3: V(90°), 4: D2(135°)
const VEC_SIZE = GRID * GRID * CHANNELS;

interface DigitTemplate {
  digit: string;
  strokes: Stroke[];
  aspectHint: 'narrow' | 'normal';
  features: Float32Array;
}

interface StrokeBox {
  stroke: Stroke;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
  length: number;
}

function dist(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function strokeLength(stroke: Stroke): number {
  let len = 0;
  for (let i = 1; i < stroke.length; i++) {
    len += dist(stroke[i - 1], stroke[i]);
  }
  return len;
}

/**
 * Resamples a polyline to evenly spaced points along its arc length.
 */
function resampleStroke(stroke: Stroke, stepCount: number): Point[] {
  if (stroke.length === 0) return [];
  if (stroke.length === 1) return [{ ...stroke[0] }];
  const totalLen = strokeLength(stroke);
  if (totalLen < 1e-4) return [{ ...stroke[0] }];

  const step = totalLen / stepCount;
  const result: Point[] = [{ ...stroke[0] }];
  let accum = 0;
  let prev = stroke[0];

  for (let i = 1; i < stroke.length; i++) {
    let curr = stroke[i];
    let segLen = dist(prev, curr);
    while (accum + segLen >= step && result.length <= stepCount) {
      const t = (step - accum) / Math.max(segLen, 1e-6);
      const nx = prev.x + (curr.x - prev.x) * t;
      const ny = prev.y + (curr.y - prev.y) * t;
      const np = { x: nx, y: ny };
      result.push(np);
      prev = np;
      segLen = dist(prev, curr);
      accum = 0;
    }
    accum += segLen;
    prev = curr;
  }

  if (result.length < stepCount + 1) {
    result.push({ ...stroke[stroke.length - 1] });
  }
  return result;
}

function computeBoundingBox(strokes: Stroke[]): {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  width: number;
  height: number;
} {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const stroke of strokes) {
    for (const p of stroke) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    }
  }

  if (!Number.isFinite(minX)) {
    return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    width: Math.max(0, maxX - minX),
    height: Math.max(0, maxY - minY),
  };
}

/**
 * Extracts a normalized 5-channel (ink density + 4 orientation channels) 12x12 feature vector.
 * Preserves aspect ratio so narrow digits (like "1") remain unmistakably vertical.
 */
function extractDigitFeatures(strokes: Stroke[]): Float32Array {
  const vec = new Float32Array(VEC_SIZE);
  const box = computeBoundingBox(strokes);
  const maxDim = Math.max(box.width, box.height, 1e-4);

  const margin = 1.6;
  const innerSize = GRID - margin * 2;
  const scale = innerSize / maxDim;
  const offsetX = (GRID - box.width * scale) / 2 - box.minX * scale;
  const offsetY = (GRID - box.height * scale) / 2 - box.minY * scale;

  const sigma = 1.08;
  const inv2Sigma2 = 1 / (2 * sigma * sigma);

  for (const stroke of strokes) {
    const pts = resampleStroke(stroke, 28);
    if (pts.length === 0) continue;

    for (let i = 0; i < pts.length; i++) {
      const gx = pts[i].x * scale + offsetX;
      const gy = pts[i].y * scale + offsetY;

      // Tangent direction (unsigned angle in [0, PI))
      const pPrev = pts[Math.max(0, i - 1)];
      const pNext = pts[Math.min(pts.length - 1, i + 1)];
      const dx = pNext.x - pPrev.x;
      const dy = pNext.y - pPrev.y;
      const hasDir = Math.hypot(dx, dy) > 1e-4;
      let angle = hasDir ? Math.atan2(dy, dx) : 0;
      if (angle < 0) angle += Math.PI; // [0, PI)

      // Soft assignment across 4 orientation bins (0, PI/4, PI/2, 3*PI/4)
      const binFloat = (angle / Math.PI) * 4;
      const b0 = Math.floor(binFloat) % 4;
      const b1 = (b0 + 1) % 4;
      const w1 = binFloat - Math.floor(binFloat);
      const w0 = 1 - w1;

      const xMin = Math.max(0, Math.floor(gx - 2.5));
      const xMax = Math.min(GRID - 1, Math.ceil(gx + 2.5));
      const yMin = Math.max(0, Math.floor(gy - 2.5));
      const yMax = Math.min(GRID - 1, Math.ceil(gy + 2.5));

      for (let cy = yMin; cy <= yMax; cy++) {
        for (let cx = xMin; cx <= xMax; cx++) {
          const d2 = (cx + 0.5 - gx) ** 2 + (cy + 0.5 - gy) ** 2;
          const g = Math.exp(-d2 * inv2Sigma2);
          if (g < 0.02) continue;

          const baseIdx = (cy * GRID + cx) * CHANNELS;
          // Weight ink density slightly higher than individual direction channels
          vec[baseIdx] += g * 1.15;
          if (hasDir) {
            vec[baseIdx + 1 + b0] += g * w0 * 0.9;
            vec[baseIdx + 1 + b1] += g * w1 * 0.9;
          }
        }
      }
    }
  }

  // Softly compress peak saturation so redrawing over the same line doesn't skew weights
  let normSq = 0;
  for (let i = 0; i < VEC_SIZE; i++) {
    const v = Math.tanh(vec[i] * 0.65);
    vec[i] = v;
    normSq += v * v;
  }

  const norm = Math.sqrt(normSq);
  if (norm > 1e-6) {
    for (let i = 0; i < VEC_SIZE; i++) {
      vec[i] /= norm;
    }
  }

  return vec;
}

function cosineSimilarity(a: Float32Array, b: Float32Array): number {
  let dot = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

/**
 * Helper to generate points from normalized [0..100] coordinates.
 */
function pts(coords: [number, number][]): Stroke {
  return coords.map(([x, y]) => ({ x, y }));
}

function ellipseStroke(cx: number, cy: number, rx: number, ry: number, startAngle = -Math.PI / 2, sweep = Math.PI * 2, steps = 24): Stroke {
  const res: Stroke = [];
  for (let i = 0; i <= steps; i++) {
    const a = startAngle + (sweep * i) / steps;
    res.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return res;
}

/**
 * Builds rich multi-style templates for digits 0-9, explicitly supporting
 * Spanish/European 1st-grade handwriting (angled "1", crossbarred "7", open & closed "4", etc.).
 */
function buildTemplates(): DigitTemplate[] {
  const raw: { digit: string; aspectHint?: 'narrow' | 'normal'; strokes: Stroke[] }[] = [
    // 0: oval & round
    { digit: '0', strokes: [ellipseStroke(50, 50, 30, 44)] },
    { digit: '0', strokes: [ellipseStroke(50, 50, 38, 42)] },
    { digit: '0', strokes: [ellipseStroke(50, 50, 24, 44)] },

    // 1: straight stick, European angled nose, nose + base
    { digit: '1', aspectHint: 'narrow', strokes: [pts([[50, 8], [50, 92]])] },
    { digit: '1', aspectHint: 'narrow', strokes: [pts([[54, 8], [46, 92]])] },
    { digit: '1', aspectHint: 'narrow', strokes: [pts([[28, 30], [54, 8], [54, 92]])] },
    { digit: '1', aspectHint: 'narrow', strokes: [pts([[32, 26], [52, 8], [52, 90]]), pts([[30, 90], [74, 90]])] },

    // 2: classic curved, flat-bottom sharp, rounded
    { digit: '2', strokes: [pts([[22, 28], [32, 12], [52, 8], [72, 16], [76, 32], [64, 50], [42, 68], [20, 90], [82, 90]])] },
    { digit: '2', strokes: [pts([[24, 24], [48, 10], [74, 22], [68, 44], [22, 90], [80, 90]])] },
    { digit: '2', strokes: [pts([[25, 30], [36, 12], [58, 10], [74, 24], [68, 44], [48, 62], [22, 84], [45, 90], [82, 88]])] },

    // 3: two smooth arcs, flat-top 3
    { digit: '3', strokes: [pts([[26, 20], [46, 8], [70, 14], [76, 28], [66, 44], [44, 48], [68, 54], [78, 70], [70, 86], [46, 92], [24, 82]])] },
    { digit: '3', strokes: [pts([[24, 14], [74, 14], [48, 46], [70, 52], [78, 72], [64, 90], [34, 90], [22, 78]])] },
    { digit: '3', strokes: [pts([[30, 18], [56, 10], [72, 26], [52, 48], [74, 66], [62, 88], [30, 86]])] },

    // 4: open-top two-stroke, closed-triangle two-stroke, one-stroke school 4
    { digit: '4', strokes: [pts([[26, 12], [26, 56], [82, 56]]), pts([[64, 12], [64, 92]])] },
    { digit: '4', strokes: [pts([[64, 10], [20, 62], [84, 62]]), pts([[64, 10], [64, 92]])] },
    { digit: '4', strokes: [pts([[64, 10], [22, 60], [82, 60]]), pts([[64, 42], [64, 92]])] },
    { digit: '4', strokes: [pts([[24, 14], [24, 58], [78, 58], [62, 14], [62, 92]])] },

    // 5: one-stroke, two-stroke (neck+belly then top bar)
    { digit: '5', strokes: [pts([[76, 12], [28, 12], [26, 46], [52, 42], [74, 52], [78, 70], [66, 88], [40, 92], [22, 80]])] },
    { digit: '5', strokes: [pts([[30, 14], [26, 46], [54, 44], [76, 56], [74, 78], [52, 92], [24, 84]]), pts([[28, 14], [78, 14]])] },
    { digit: '5', strokes: [pts([[74, 14], [32, 14], [28, 48], [64, 48], [74, 72], [54, 90], [26, 86]])] },

    // 6: curved spiral, straight-back 6
    { digit: '6', strokes: [pts([[68, 12], [44, 14], [26, 36], [22, 64], [30, 86], [54, 92], [74, 82], [76, 62], [62, 48], [36, 50], [24, 64]])] },
    { digit: '6', strokes: [pts([[56, 10], [32, 44], [24, 72], [38, 90], [64, 90], [76, 70], [64, 52], [34, 54], [24, 70]])] },

    // 7: plain 7, Spanish crossbarred 7, curved-stem 7
    { digit: '7', strokes: [pts([[20, 14], [80, 14], [40, 92]])] },
    { digit: '7', strokes: [pts([[20, 14], [80, 14], [42, 92]]), pts([[34, 52], [72, 52]])] },
    { digit: '7', strokes: [pts([[22, 16], [78, 16], [54, 54], [44, 92]]), pts([[34, 54], [74, 54]])] },
    { digit: '7', strokes: [pts([[20, 24], [20, 14], [80, 14], [42, 92]])] },

    // 8: figure-eight one-stroke, two stacked circles
    {
      digit: '8',
      strokes: [
        pts([
          [50, 48], [30, 38], [26, 22], [40, 10], [60, 10], [74, 22], [70, 38], [50, 48],
          [26, 62], [24, 80], [40, 92], [60, 92], [76, 80], [74, 62], [50, 48],
        ]),
      ],
    },
    {
      digit: '8',
      strokes: [ellipseStroke(50, 28, 22, 20), ellipseStroke(50, 70, 26, 22)],
    },

    // 9: straight-stem 9, curved-hook 9, two-stroke 9
    {
      digit: '9',
      strokes: [
        pts([
          [72, 34], [64, 14], [44, 10], [26, 22], [26, 40], [44, 50], [66, 44], [72, 34], [70, 92],
        ]),
      ],
    },
    {
      digit: '9',
      strokes: [
        pts([
          [72, 32], [62, 12], [40, 10], [24, 24], [26, 42], [46, 50], [68, 40], [72, 28], [68, 70], [54, 90], [32, 88],
        ]),
      ],
    },
    {
      digit: '9',
      strokes: [ellipseStroke(46, 30, 22, 20), pts([[68, 28], [66, 92]])],
    },
  ];

  return raw.map((item) => ({
    digit: item.digit,
    strokes: item.strokes,
    aspectHint: item.aspectHint ?? 'normal',
    features: extractDigitFeatures(item.strokes),
  }));
}

const TEMPLATES: DigitTemplate[] = buildTemplates();

/**
 * Segments raw canvas strokes into left-to-right digit stroke groups.
 */
export function segmentStrokesIntoDigits(rawStrokes: Stroke[]): Stroke[][] {
  // Filter empty strokes and tiny stray dots (when longer strokes exist)
  const valid = rawStrokes.filter((s) => s.length > 0);
  if (valid.length === 0) return [];

  const boxes: StrokeBox[] = valid.map((stroke) => {
    const b = computeBoundingBox([stroke]);
    return {
      stroke,
      ...b,
      cx: (b.minX + b.maxX) / 2,
      cy: (b.minY + b.maxY) / 2,
      length: strokeLength(stroke),
    };
  });

  const maxLen = Math.max(...boxes.map((b) => b.length));
  const filtered = boxes.filter((b) => b.length >= Math.min(8, maxLen * 0.12) || boxes.length === 1);

  // Union-Find to merge strokes that belong to the same digit
  const parent = filtered.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const union = (a: number, b: number) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[ra] = rb;
  };

  for (let i = 0; i < filtered.length; i++) {
    for (let j = i + 1; j < filtered.length; j++) {
      const a = filtered[i];
      const b = filtered[j];

      const maxH = Math.max(a.height, b.height, 1);
      const pad = Math.max(2, maxH * 0.03);
      const overlapX = Math.min(a.maxX + pad, b.maxX + pad) - Math.max(a.minX - pad, b.minX - pad);
      const minW = Math.max(pad * 2, Math.min(a.width + pad * 2, b.width + pad * 2));
      const aInsideB = a.cx >= b.minX - pad && a.cx <= b.maxX + pad;
      const bInsideA = b.cx >= a.minX - pad && b.cx <= a.maxX + pad;

      // 1. Horizontal overlap >= 22% of narrower stroke, or stroke center inside other's X span (e.g. 4, 5, 7, 8, 9, 1)
      if ((overlapX > 0 && overlapX / minW >= 0.22) || aInsideB || bInsideA) {
        union(i, j);
        continue;
      }

      // 2. Horizontal bar near a tall stroke (crossbar of 7, top hat of 5, base of 1, bar of 4)
      const aIsBar = a.width > a.height * 1.45 && a.width < maxH * 1.15;
      const bIsBar = b.width > b.height * 1.45 && b.width < maxH * 1.15;
      if (aIsBar !== bIsBar) {
        const bar = aIsBar ? a : b;
        const body = aIsBar ? b : a;
        const horizGap = Math.max(0, Math.max(body.minX - bar.maxX, bar.minX - body.maxX));
        const withinVert = bar.cy >= body.minY - body.height * 0.25 && bar.cy <= body.maxY + body.height * 0.25;
        if (withinVert && horizGap <= body.height * 0.22) {
          union(i, j);
          continue;
        }
      }

      // 3. Very close serif/nose stroke for "1" (angled small stroke touching top-left of tall vertical)
      const horizGap = Math.max(0, Math.max(a.minX - b.maxX, b.minX - a.maxX));
      const vertOverlap = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY);
      const smallStroke = Math.min(a.length, b.length) < Math.max(a.length, b.length) * 0.45;
      if (smallStroke && horizGap <= maxH * 0.08 && vertOverlap >= -maxH * 0.1) {
        union(i, j);
      }
    }
  }

  const groupsMap = new Map<number, StrokeBox[]>();
  for (let i = 0; i < filtered.length; i++) {
    const root = find(i);
    if (!groupsMap.has(root)) groupsMap.set(root, []);
    groupsMap.get(root)!.push(filtered[i]);
  }

  const groups = Array.from(groupsMap.values()).map((items) => {
    const strokes = items.map((it) => it.stroke);
    const box = computeBoundingBox(strokes);
    return {
      strokes,
      cx: (box.minX + box.maxX) / 2,
    };
  });

  groups.sort((a, b) => a.cx - b.cx);
  return groups.map((g) => g.strokes);
}

/**
 * Classifies a single digit's strokes against all templates 0..9.
 */
export function classifySingleDigit(strokes: Stroke[]): {
  bestDigit: string;
  bestScore: number;
  scores: Record<string, number>;
  isScribble: boolean;
} {
  const box = computeBoundingBox(strokes);
  const totalLen = strokes.reduce((sum, s) => sum + strokeLength(s), 0);
  const diag = Math.hypot(box.width, box.height);

  // Reject tiny taps, flat horizontal lines, or dense chaotic scribbles
  const isFlatLine = box.height < Math.max(12, box.width * 0.22);
  const isDenseScribble = diag > 0 && totalLen / diag > 6.8;
  const tooManyStrokes = strokes.length > 5;
  if (totalLen < 16 || diag < 14 || isFlatLine || isDenseScribble || tooManyStrokes) {
    return {
      bestDigit: '?',
      bestScore: 0,
      scores: { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0, '6': 0, '7': 0, '8': 0, '9': 0 },
      isScribble: true,
    };
  }

  const features = extractDigitFeatures(strokes);
  const aspect = box.width / Math.max(box.height, 1);

  const scores: Record<string, number> = {
    '0': 0, '1': 0, '2': 0, '3': 0, '4': 0,
    '5': 0, '6': 0, '7': 0, '8': 0, '9': 0,
  };

  for (const tmpl of TEMPLATES) {
    let sim = cosineSimilarity(features, tmpl.features);

    // Structural aspect-ratio adjustment:
    // Very narrow vertical stroke (aspect < 0.26) is almost certainly "1", not 0/2/3/4/5/6/8/9
    if (aspect < 0.26) {
      if (tmpl.digit === '1') {
        sim += 0.14;
      } else {
        sim -= 0.14;
      }
    } else if (aspect > 0.68 && tmpl.digit === '1' && strokes.length === 1) {
      // Wide single-stroke drawing shouldn't be mistaken for "1"
      sim -= 0.15;
    }

    if (sim > scores[tmpl.digit]) {
      scores[tmpl.digit] = sim;
    }
  }

  let bestDigit = '0';
  let bestScore = -1;
  for (const d of Object.keys(scores)) {
    if (scores[d] > bestScore) {
      bestScore = scores[d];
      bestDigit = d;
    }
  }

  return { bestDigit, bestScore, scores, isScribble: false };
}

/**
 * Evaluates whether the child's hand-drawn strokes represent `targetNumber` (1..100)
 * with reasonable ("medianamente legible") legibility.
 */
export function recognizeHandwrittenNumber(
  strokes: Stroke[],
  targetNumber: number
): RecognitionResult {
  const targetStr = String(targetNumber);

  if (!strokes || strokes.length === 0) {
    return {
      accepted: false,
      recognizedText: '',
      confidence: 0,
      reason: 'empty',
      perDigitBest: [],
    };
  }

  const totalLen = strokes.reduce((acc, s) => acc + strokeLength(s), 0);
  if (totalLen < 18) {
    return {
      accepted: false,
      recognizedText: '',
      confidence: 0,
      reason: 'empty',
      perDigitBest: [],
    };
  }

  const groups = segmentStrokesIntoDigits(strokes);

  if (groups.length === 0) {
    return {
      accepted: false,
      recognizedText: '',
      confidence: 0,
      reason: 'empty',
      perDigitBest: [],
    };
  }

  if (groups.length !== targetStr.length) {
    // Still classify what was drawn for diagnostic feedback
    const perDigitBest = groups.map((g) => classifySingleDigit(g).bestDigit);
    return {
      accepted: false,
      recognizedText: perDigitBest.join(''),
      confidence: 0,
      reason: 'wrong_digit_count',
      perDigitBest,
    };
  }

  // Kid-friendly legibility thresholds
  const MIN_LEGIBILITY = 0.56;
  const RUNNER_UP_MARGIN = 0.085;

  const perDigitBest: string[] = [];
  let minConfidence = 1;

  for (let i = 0; i < groups.length; i++) {
    const expectedDigit = targetStr[i];
    const res = classifySingleDigit(groups[i]);
    perDigitBest.push(res.bestDigit);

    if (res.isScribble) {
      return {
        accepted: false,
        recognizedText: perDigitBest.join(''),
        confidence: 0,
        reason: 'scribble',
        perDigitBest,
      };
    }

    const expectedScore = res.scores[expectedDigit] ?? 0;
    minConfidence = Math.min(minConfidence, expectedScore);

    const isLegibleEnough = expectedScore >= MIN_LEGIBILITY;
    const isTopOrClose =
      res.bestDigit === expectedDigit || res.bestScore - expectedScore <= RUNNER_UP_MARGIN;

    if (!isLegibleEnough || !isTopOrClose) {
      return {
        accepted: false,
        recognizedText: perDigitBest.join(''),
        confidence: expectedScore,
        reason: expectedScore < MIN_LEGIBILITY ? 'scribble' : 'mismatch',
        perDigitBest,
      };
    }
  }

  return {
    accepted: true,
    recognizedText: targetStr,
    confidence: minConfidence,
    reason: 'ok',
    perDigitBest,
  };
}
