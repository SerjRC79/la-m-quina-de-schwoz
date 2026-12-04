import React, { useRef, useState } from 'react';

interface PullLeverProps {
  enabled: boolean;
  onPull: () => void;
}

/**
 * Tactile vertical pull-down lever placed on Schwoz's platform.
 * Supports BOTH dragging downward (finger/mouse) AND simple tapping for 1st-graders.
 */
export const PullLever: React.FC<PullLeverProps> = ({ enabled, onPull }) => {
  const [pullProgress, setPullProgress] = useState(0); // 0 (up) .. 1 (fully pulled down)
  const [isDragging, setIsDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const pulledRef = useRef(false);

  const triggerPullAnimation = () => {
    if (!enabled || pulledRef.current) return;
    pulledRef.current = true;
    setPullProgress(1);
    onPull();
    setTimeout(() => {
      setPullProgress(0);
      pulledRef.current = false;
    }, 520);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!enabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    startYRef.current = e.clientY;
    pulledRef.current = false;
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!isDragging || !enabled || startYRef.current === null || pulledRef.current) return;
    const dy = Math.max(0, e.clientY - startYRef.current);
    const progress = Math.min(1, dy / 68);
    setPullProgress(progress);
    if (progress >= 0.55) {
      setIsDragging(false);
      triggerPullAnimation();
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    startYRef.current = null;
    if (!pulledRef.current && enabled) {
      // Friendly tap-to-pull fallback for young tablet players
      triggerPullAnimation();
    } else if (!pulledRef.current) {
      setPullProgress(0);
    }
  };

  const handleClick = () => {
    // Keyboard / automated click accessibility support
    if (!isDragging && enabled && !pulledRef.current) {
      triggerPullAnimation();
    }
  };

  // Knob Y travels from 14px (top) to 86px (bottom)
  const knobY = 16 + pullProgress * 72;

  return (
    <div className="relative flex flex-col items-center">
      {enabled && (
        <div
          aria-hidden="true"
          className="anim-lever-hint pointer-events-none absolute -top-7 flex flex-col items-center text-amber-300 font-extrabold text-xs tracking-wide drop-shadow"
        >
          <span>¡TIRA!</span>
          <span className="text-base leading-none">⬇</span>
        </div>
      )}

      <button
        type="button"
        disabled={!enabled}
        aria-label="Tirar de la palanca"
        data-testid="pull-lever"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          setIsDragging(false);
          setPullProgress(0);
        }}
        onClick={handleClick}
        className={`relative w-16 h-28 flex items-center justify-center rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 touch-none ${
          enabled ? 'cursor-grab active:cursor-grabbing' : 'cursor-not-allowed opacity-75'
        }`}
      >
        <svg viewBox="0 0 64 116" className="w-full h-full overflow-visible">
          {/* Mechanical wall housing */}
          <rect
            x="16"
            y="8"
            width="32"
            height="100"
            rx="12"
            fill="#334155"
            stroke="#0f172a"
            strokeWidth="4"
          />
          {/* Inner vertical slot */}
          <rect x="27" y="18" width="10" height="80" rx="5" fill="#0f172a" />
          {/* Bolts */}
          <circle cx="23" cy="16" r="2.5" fill="#94a3b8" />
          <circle cx="41" cy="16" r="2.5" fill="#94a3b8" />
          <circle cx="23" cy="100" r="2.5" fill="#94a3b8" />
          <circle cx="41" cy="100" r="2.5" fill="#94a3b8" />

          {/* Steel arm connecting pivot to handle */}
          <line
            x1="32"
            y1="58"
            x2="32"
            y2={knobY}
            stroke="#cbd5e1"
            strokeWidth="9"
            strokeLinecap="round"
            style={{ transition: isDragging ? 'none' : 'all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
          />

          {/* Big shiny red lever knob */}
          <g
            style={{
              transform: `translateY(${knobY - 16}px)`,
              transition: isDragging ? 'none' : 'transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          >
            <circle
              cx="32"
              cy="16"
              r="18"
              fill={enabled ? '#ef4444' : '#991b1b'}
              stroke="#ffffff"
              strokeWidth="3.5"
            />
            <ellipse cx="26" cy="10" rx="6" ry="3.5" fill="#fecaca" opacity="0.85" />
          </g>
        </svg>
      </button>
    </div>
  );
};
