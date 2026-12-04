import React, { useCallback, useEffect, useRef } from 'react';
import { Check, Eraser } from 'lucide-react';
import type { Point, Stroke } from '../game/types';

interface WritingCanvasProps {
  active: boolean;
  shakeError: boolean;
  onAccept: (strokes: Stroke[]) => void;
  onErase: () => void;
  clearTrigger: number;
}

/**
 * Tablet-first finger writing pad with crisp stroke rendering,
 * compact icon-only red Erase and green Accept buttons.
 */
export const WritingCanvas: React.FC<WritingCanvasProps> = ({
  active,
  shakeError,
  onAccept,
  onErase,
  clearTrigger,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentStrokeRef = useRef<Stroke | null>(null);
  const isDrawingRef = useRef(false);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    // Subtle school-notebook baseline guides (helps 1st-graders align digits cleanly)
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(24, height * 0.22);
    ctx.lineTo(width - 24, height * 0.22);
    ctx.moveTo(24, height * 0.8);
    ctx.lineTo(width - 24, height * 0.8);
    ctx.stroke();
    ctx.setLineDash([]);

    // Render all strokes with smooth thick dark-navy ink
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(9, Math.min(14, height * 0.065));

    const drawPolyline = (pts: Stroke) => {
      if (pts.length === 0) return;
      ctx.beginPath();
      if (pts.length === 1) {
        ctx.fillStyle = '#0f172a';
        ctx.arc(pts[0].x, pts[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length - 1; i++) {
        const midX = (pts[i].x + pts[i + 1].x) / 2;
        const midY = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    };

    for (const s of strokesRef.current) {
      drawPolyline(s);
    }
    if (currentStrokeRef.current) {
      drawPolyline(currentStrokeRef.current);
    }

    ctx.restore();
  }, []);

  // Resize canvas cleanly whenever container resizes
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      redraw();
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);
    return () => observer.disconnect();
  }, [redraw]);

  // Clear strokes whenever clearTrigger increments
  useEffect(() => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    isDrawingRef.current = false;
    redraw();
  }, [clearTrigger, redraw]);

  const getLocalPoint = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!active) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = getLocalPoint(e);
    isDrawingRef.current = true;
    currentStrokeRef.current = [p];
    redraw();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !active || !currentStrokeRef.current) return;
    const p = getLocalPoint(e);
    const pts = currentStrokeRef.current;
    const last = pts[pts.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) >= 2.5) {
      pts.push(p);
      redraw();
    }
  };

  const finishStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    if (currentStrokeRef.current && currentStrokeRef.current.length > 0) {
      strokesRef.current = [...strokesRef.current, currentStrokeRef.current];
    }
    currentStrokeRef.current = null;
    redraw();
  };

  const handleEraseClick = () => {
    strokesRef.current = [];
    currentStrokeRef.current = null;
    isDrawingRef.current = false;
    redraw();
    onErase();
  };

  const handleAcceptClick = () => {
    if (!active) return;
    onAccept(strokesRef.current);
  };

  return (
    <div className="w-full h-full flex items-stretch gap-3 sm:gap-4">
      {/* Drawing Pad */}
      <div
        ref={containerRef}
        className={`relative flex-1 rounded-3xl bg-[#fefdf7] border-[5px] overflow-hidden shadow-[0_8px_0_#1e293b,0_14px_24px_rgba(0,0,0,0.35)] ${
          shakeError
            ? 'anim-shake-canvas border-red-500'
            : active
              ? 'border-sky-400'
              : 'border-slate-500 opacity-80'
        }`}
      >
        <canvas
          ref={canvasRef}
          data-testid="writing-canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className={`block w-full h-full touch-none ${
            active ? 'cursor-crosshair' : 'cursor-not-allowed'
          }`}
        />
      </div>

      {/* Compact Icon-Only Action Buttons: Red Erase + Green Accept */}
      <div className="flex flex-col justify-center gap-3 w-20 sm:w-24 shrink-0">
        <button
          type="button"
          onClick={handleEraseClick}
          disabled={!active}
          data-testid="btn-erase"
          aria-label="Borrar trazo"
          className="h-24 sm:h-28 flex items-center justify-center rounded-2xl bg-red-500 hover:bg-red-400 active:translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed text-white border-4 border-white shadow-[0_6px_0_#991b1b,0_10px_16px_rgba(0,0,0,0.3)] active:shadow-[0_2px_0_#991b1b] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-300"
        >
          <Eraser className="w-9 h-9 sm:w-10 sm:h-10 stroke-[2.8]" />
        </button>

        <button
          type="button"
          onClick={handleAcceptClick}
          disabled={!active}
          data-testid="btn-accept"
          aria-label="Aceptar número escrito"
          className="h-24 sm:h-28 flex items-center justify-center rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed text-white border-4 border-white shadow-[0_6px_0_#15803d,0_10px_16px_rgba(0,0,0,0.3)] active:shadow-[0_2px_0_#15803d] transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
        >
          <Check className="w-10 h-10 sm:w-11 sm:h-11 stroke-[3.4]" />
        </button>
      </div>
    </div>
  );
};
