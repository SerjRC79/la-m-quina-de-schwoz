import test from 'node:test';
import assert from 'node:assert/strict';
import { recognizeHandwrittenNumber } from './digitRecognizer';
import type { Stroke } from './types';

function makeStroke(coords: [number, number][], dx = 0, dy = 0, scale = 1): Stroke {
  return coords.map(([x, y]) => ({ x: x * scale + dx, y: y * scale + dy }));
}

function makeEllipse(cx: number, cy: number, rx: number, ry: number, steps = 20): Stroke {
  const s: Stroke = [];
  for (let i = 0; i <= steps; i++) {
    const a = -Math.PI / 2 + (Math.PI * 2 * i) / steps;
    s.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry });
  }
  return s;
}

/**
 * Generates realistic slightly wobbly kid-like hand-drawn strokes for each digit 0..9
 */
function drawSampleDigit(digit: string, offsetX = 0, offsetY = 20): Stroke[] {
  const x = offsetX;
  const y = offsetY;
  switch (digit) {
    case '0':
      return [makeEllipse(x + 42, y + 55, 28, 42)];
    case '1':
      return [makeStroke([[28, 28], [46, 8], [48, 95]], x, y)];
    case '2':
      return [makeStroke([[20, 28], [34, 10], [58, 12], [72, 28], [60, 50], [22, 92], [78, 90]], x, y)];
    case '3':
      return [makeStroke([[22, 18], [52, 10], [72, 26], [48, 48], [74, 66], [62, 90], [26, 86]], x, y)];
    case '4':
      return [
        makeStroke([[24, 14], [26, 56], [76, 56]], x, y),
        makeStroke([[60, 12], [60, 94]], x, y),
      ];
    case '5':
      return [makeStroke([[74, 14], [28, 14], [26, 48], [58, 46], [76, 62], [66, 88], [28, 86]], x, y)];
    case '6':
      return [makeStroke([[64, 12], [36, 26], [22, 62], [36, 90], [66, 88], [72, 62], [52, 50], [26, 62]], x, y)];
    case '7':
      // Spanish style 7 with crossbar
      return [
        makeStroke([[18, 14], [78, 14], [40, 94]], x, y),
        makeStroke([[34, 52], [70, 52]], x, y),
      ];
    case '8':
      return [makeEllipse(x + 48, y + 30, 22, 20), makeEllipse(x + 48, y + 72, 25, 22)];
    case '9':
      return [
        makeEllipse(x + 44, y + 32, 21, 19),
        makeStroke([[65, 28], [64, 94]], x, y),
      ];
    default:
      return [];
  }
}

function drawNumber(num: number): Stroke[] {
  const s = String(num);
  const strokes: Stroke[] = [];
  for (let i = 0; i < s.length; i++) {
    strokes.push(...drawSampleDigit(s[i], 40 + i * 115, 25));
  }
  return strokes;
}

test('recognizes every single digit 1..9 accurately', () => {
  for (let d = 1; d <= 9; d++) {
    const strokes = drawNumber(d);
    const res = recognizeHandwrittenNumber(strokes, d);
    assert.equal(res.accepted, true, `Expected digit ${d} to be accepted (got ${JSON.stringify(res)})`);
  }
});

test('recognizes Spanish plain "1" stick and plain "7" without crossbar', () => {
  const stickOne = [makeStroke([[50, 10], [52, 95]], 60, 20)];
  assert.equal(recognizeHandwrittenNumber(stickOne, 1).accepted, true);

  const plainSeven = [makeStroke([[20, 14], [80, 14], [42, 94]], 60, 20)];
  assert.equal(recognizeHandwrittenNumber(plainSeven, 7).accepted, true);
});

test('recognizes 2-digit and 3-digit numbers up to 100', () => {
  const samples = [10, 17, 25, 38, 42, 56, 69, 74, 83, 91, 100];
  for (const num of samples) {
    const strokes = drawNumber(num);
    const res = recognizeHandwrittenNumber(strokes, num);
    assert.equal(res.accepted, true, `Expected ${num} to be accepted (got ${JSON.stringify(res)})`);
  }
});

test('rejects wrong numbers', () => {
  assert.equal(recognizeHandwrittenNumber(drawNumber(42), 75).accepted, false);
  assert.equal(recognizeHandwrittenNumber(drawNumber(8), 1).accepted, false);
  assert.equal(recognizeHandwrittenNumber(drawNumber(3), 7).accepted, false);
  assert.equal(recognizeHandwrittenNumber(drawNumber(19), 91).accepted, false);
});

test('rejects wrong digit count, empty canvas, flat lines, and scribbles', () => {
  assert.equal(recognizeHandwrittenNumber([], 5).accepted, false);
  assert.equal(recognizeHandwrittenNumber(drawNumber(4), 42).accepted, false);
  assert.equal(recognizeHandwrittenNumber(drawNumber(10), 100).accepted, false);

  // Flat horizontal line
  const flatLine = [makeStroke([[10, 50], [180, 52]])];
  assert.equal(recognizeHandwrittenNumber(flatLine, 1).accepted, false);

  // Chaotic zigzag scribble
  const scribble: Stroke[] = [
    makeStroke([
      [20, 20], [90, 90], [20, 90], [90, 20], [10, 50], [95, 55],
      [30, 10], [80, 95], [15, 30], [85, 75], [25, 85], [75, 15],
    ]),
  ];
  assert.equal(recognizeHandwrittenNumber(scribble, 8).accepted, false);
});
