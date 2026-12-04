import React from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import type { HeistState } from '../game/types';
import { FrankiniCharacter } from './Characters';

interface HeistControlsProps {
  heist: HeistState;
  canTapButtons: boolean;
  onTapNumber: (num: number) => void;
  onRepeatCurrentNumber: () => void;
}

/**
 * Security keypad + Frankini with wheelbarrow replacing the writing zone during a heist.
 * Blue buttons turn green upon match; zero text labels; icon-only yellow speaker repeat button.
 */
export const HeistControls: React.FC<HeistControlsProps> = ({
  heist,
  canTapButtons,
  onTapNumber,
  onRepeatCurrentNumber,
}) => {
  let frankiniTranslateX = '0%';
  let frankiniMode: 'laughing' | 'zapped' | 'stealing' = 'laughing';
  let wheelbarrowFull = false;
  let flipX = false;

  if (heist.frankiniStage === 'walking_zap') {
    frankiniTranslateX = '220%';
  } else if (heist.frankiniStage === 'zapped') {
    frankiniTranslateX = '235%';
    frankiniMode = 'zapped';
  } else if (heist.frankiniStage === 'walking_steal') {
    frankiniTranslateX = '235%';
    frankiniMode = 'stealing';
  } else if (heist.frankiniStage === 'stealing') {
    frankiniTranslateX = '245%';
    frankiniMode = 'stealing';
    wheelbarrowFull = true;
  } else if (heist.frankiniStage === 'fleeing') {
    frankiniTranslateX = '-120%';
    frankiniMode = 'stealing';
    wheelbarrowFull = true;
    flipX = true;
  }

  return (
    <div
      data-testid="heist-zone"
      className="relative w-full h-full rounded-3xl bg-gradient-to-b from-rose-950/95 via-slate-900/95 to-slate-950 border-[5px] border-rose-500 shadow-[0_8px_0_#881337,0_14px_26px_rgba(0,0,0,0.45)] overflow-hidden flex flex-col justify-between p-3 sm:p-4"
    >
      {/* Top Bar: Yellow Speaker Icon Button ONLY (no text) */}
      <div className="relative z-20 flex items-center justify-end">
        <button
          type="button"
          onClick={onRepeatCurrentNumber}
          disabled={!canTapButtons}
          data-testid="btn-heist-repeat"
          aria-label="Escuchar otra vez el número de seguridad"
          className="w-12 h-12 rounded-2xl bg-amber-400 hover:bg-amber-300 active:translate-y-0.5 disabled:opacity-50 text-slate-950 border-2 border-white shadow-[0_4px_0_#b45309] flex items-center justify-center transition-all shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200"
        >
          <Volume2 className="w-6 h-6 stroke-[2.6]" />
        </button>
      </div>

      {/* 4 Big Security Number Buttons: Blue -> Green when matched */}
      <div className="relative z-20 grid grid-cols-4 gap-2.5 sm:gap-4 my-auto py-1">
        {heist.buttonNumbers.map((num) => {
          const isMatched = heist.matchedNumbers.includes(num);

          return (
            <button
              key={num}
              type="button"
              disabled={!canTapButtons || isMatched}
              data-testid={`heist-btn-${num}`}
              data-matched={isMatched ? 'true' : 'false'}
              onClick={() => onTapNumber(num)}
              className={`relative h-20 sm:h-24 lg:h-28 rounded-2xl border-4 font-black text-4xl sm:text-5xl lg:text-6xl tabular-nums text-white transition-all flex items-center justify-center focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${
                isMatched
                  ? 'bg-emerald-500 border-emerald-200 shadow-[0_6px_0_#065f46] scale-[0.98]'
                  : canTapButtons
                    ? 'bg-gradient-to-b from-sky-500 to-blue-700 hover:from-sky-400 hover:to-blue-600 active:translate-y-1 border-white shadow-[0_8px_0_#1e3a8a,0_12px_18px_rgba(0,0,0,0.35)] cursor-pointer'
                    : 'bg-blue-700/75 border-sky-300/70 opacity-80 cursor-not-allowed'
              }`}
            >
              <span>{num}</span>
              {isMatched && (
                <CheckCircle2 className="absolute top-1.5 right-1.5 w-6 h-6 sm:w-7 sm:h-7 text-white drop-shadow" />
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Floor Track where Frankini stands at bottom-left with his wheelbarrow (no speech bubbles) */}
      <div className="relative z-10 h-24 sm:h-28 w-full flex items-end">
        <div
          className="relative w-40 sm:w-48 h-full transition-transform duration-1000 ease-in-out"
          style={{
            transform: `translateX(${frankiniTranslateX}) scaleX(${flipX ? -1 : 1})`,
          }}
        >
          <div className={heist.frankiniStage === 'laughing' ? 'anim-frankini-laugh w-full h-full' : 'w-full h-full'}>
            <FrankiniCharacter
              mode={frankiniMode}
              withWheelbarrow
              wheelbarrowFull={wheelbarrowFull}
              className="w-full h-full drop-shadow-[0_6px_8px_rgba(0,0,0,0.5)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
