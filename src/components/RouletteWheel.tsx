import React from 'react';
import { Volume2 } from 'lucide-react';

interface RouletteWheelProps {
  rotationDeg: number;
  isSpinning: boolean;
  displayNumber: number | null;
  numberVisible: boolean;
  isFlashing: boolean;
  canRecall: boolean;
  onRecallNumber: () => void;
}

const WHEEL_COLORS = [
  '#ef4444', // red
  '#facc15', // yellow
  '#22c55e', // green
  '#3b82f6', // blue
  '#a855f7', // purple
  '#f97316', // orange
  '#06b6d4', // cyan
  '#ec4899', // pink
];

function sectorPath(cx: number, cy: number, r: number, startAngleDeg: number, endAngleDeg: number): string {
  const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad(startAngleDeg));
  const y1 = cy + r * Math.sin(rad(startAngleDeg));
  const x2 = cx + r * Math.cos(rad(endAngleDeg));
  const y2 = cy + r * Math.sin(rad(endAngleDeg));
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`;
}

/**
 * Simple colorful spinning roulette wheel + tappable 3-digit scoreboard (marcador).
 * Tapping the scoreboard during WRITING re-flashes and speaks "Ha tocado el [NÚMERO]".
 */
export const RouletteWheel: React.FC<RouletteWheelProps> = ({
  rotationDeg,
  isSpinning,
  displayNumber,
  numberVisible,
  isFlashing,
  canRecall,
  onRecallNumber,
}) => {
  const sliceDeg = 360 / WHEEL_COLORS.length;

  return (
    <div className="flex items-center gap-4 lg:gap-6">
      {/* Simple Colorful Roulette Wheel */}
      <div className="relative w-32 h-32 sm:w-36 sm:h-36 lg:w-44 lg:h-44 shrink-0 flex items-center justify-center">
        {/* Top pointer */}
        <svg
          viewBox="0 0 36 30"
          className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-8 h-7 z-20 drop-shadow-md"
          aria-hidden="true"
        >
          <polygon points="18,28 4,4 32,4" fill="#facc15" stroke="#0f172a" strokeWidth="3.5" strokeLinejoin="round" />
        </svg>

        {/* Outer metallic rim + rotating colorful wheel */}
        <div className="w-full h-full rounded-full bg-slate-800 p-1.5 shadow-[0_8px_0_#0f172a,0_14px_24px_rgba(0,0,0,0.4)] border-4 border-amber-400">
          <svg
            viewBox="0 0 200 200"
            className="w-full h-full rounded-full"
            style={{
              transform: `rotate(${rotationDeg}deg)`,
              transition: isSpinning
                ? 'transform 3s cubic-bezier(0.12, 0.85, 0.2, 1)'
                : 'none',
            }}
            aria-label="Ruleta de colores"
          >
            {WHEEL_COLORS.map((color, idx) => (
              <path
                key={color}
                d={sectorPath(100, 100, 96, idx * sliceDeg, (idx + 1) * sliceDeg)}
                fill={color}
                stroke="#0f172a"
                strokeWidth="3"
              />
            ))}
            {/* Decorative rim dots */}
            {WHEEL_COLORS.map((_, idx) => {
              const angle = ((idx * sliceDeg - 90) * Math.PI) / 180;
              const x = 100 + 84 * Math.cos(angle);
              const y = 100 + 84 * Math.sin(angle);
              return <circle key={idx} cx={x} cy={y} r="4.5" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />;
            })}
            {/* Center hub */}
            <circle cx="100" cy="100" r="24" fill="#f8fafc" stroke="#0f172a" strokeWidth="4" />
            <circle cx="100" cy="100" r="11" fill="#facc15" stroke="#0f172a" strokeWidth="2.5" />
          </svg>
        </div>
      </div>

      {/* 3-Digit Scoreboard (Marcador) */}
      <button
        type="button"
        onClick={onRecallNumber}
        disabled={!canRecall}
        data-testid="roulette-scoreboard"
        aria-label={
          canRecall
            ? 'Toca para ver y escuchar el número otra vez'
            : 'Marcador del número de la ruleta'
        }
        className={`group relative flex flex-col items-center justify-center w-40 sm:w-48 lg:w-56 h-28 sm:h-32 lg:h-36 rounded-3xl bg-slate-950 border-[5px] ${
          canRecall
            ? 'border-amber-400 cursor-pointer hover:scale-[1.03] active:scale-[0.98] shadow-[0_8px_0_#b45309,0_14px_24px_rgba(0,0,0,0.45)]'
            : 'border-slate-500 cursor-default shadow-[0_8px_0_#1e293b,0_14px_24px_rgba(0,0,0,0.4)]'
        } transition-transform focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300`}
      >
        {/* 3-digit LED readout */}
        <div
          data-testid="roulette-number"
          className={`tabular-nums font-black text-6xl sm:text-7xl leading-none tracking-tight select-none ${
            isFlashing ? 'anim-number-flash' : ''
          } ${
            numberVisible && displayNumber !== null
              ? 'text-amber-300 drop-shadow-[0_0_14px_rgba(251,191,36,0.65)]'
              : isSpinning
                ? 'text-sky-400 opacity-70'
                : 'text-slate-600'
          }`}
        >
          {isSpinning
            ? '•••'
            : numberVisible && displayNumber !== null
              ? displayNumber
              : '?'}
        </div>

        {/* Clean icon-only recall cue when hidden during writing */}
        {canRecall && !numberVisible && (
          <Volume2 className="mt-1.5 w-6 h-6 text-amber-300 group-hover:text-amber-200 shrink-0" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};
