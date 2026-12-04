import React from 'react';

interface VaultPanelProps {
  vaultAmount: number; // 0..100
  isPouring: boolean;
  doorOpen: boolean;
  doorElectrified: boolean;
  stolenFlashAmount: number | null;
}

const POUR_ITEMS = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  leftPct: 8 + ((i * 37) % 82),
  delayMs: (i * 55) % 850,
  durationMs: 700 + ((i * 113) % 450),
  isCoin: i % 3 === 0,
  rot: (i * 47) % 360,
}));

const STACK_ROWS = Array.from({ length: 14 }, (_, i) => i);

/**
 * Dividing brick wall with upward-sliding metal vault door + Right 20% Money Vault (0..100).
 */
export const VaultPanel: React.FC<VaultPanelProps> = ({
  vaultAmount,
  isPouring,
  doorOpen,
  doorElectrified,
  stolenFlashAmount,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(vaultAmount)));

  return (
    <div className="relative h-full w-[22%] min-w-[180px] max-w-[320px] flex shrink-0 select-none">
      {/* ==================== DIVIDING BRICK WALL + METAL DOOR ==================== */}
      <div className="relative w-7 sm:w-9 h-full brick-wall border-x-[3px] border-slate-950 shadow-xl z-20 flex flex-col justify-end">
        {/* Top metal cap */}
        <div className="w-full h-3 bg-slate-700 border-b-2 border-slate-950" />

        {/* Door frame opening at bottom of brick wall */}
        <div className="relative mt-auto w-full h-36 sm:h-44 bg-slate-950/90 border-y-4 border-slate-700 overflow-visible">
          {/* Metal sliding door (opens UPWARD) */}
          <div
            data-testid="vault-metal-door"
            data-open={doorOpen ? 'true' : 'false'}
            className="absolute inset-x-0 bottom-0 h-full bg-gradient-to-r from-slate-500 via-slate-300 to-slate-500 border-2 border-slate-900 transition-transform duration-700 ease-in-out flex flex-col justify-between py-2 items-center"
            style={{
              transform: doorOpen ? 'translateY(-92%)' : 'translateY(0%)',
            }}
          >
            {/* Rivets & horizontal reinforcement bars */}
            <div className="w-4/5 h-1.5 bg-slate-700 rounded-full" />
            <div className="w-3.5 h-3.5 rounded-full bg-amber-400 border-2 border-slate-900" />
            <div className="w-4/5 h-1.5 bg-slate-700 rounded-full" />
            <div className="w-4/5 h-1.5 bg-slate-700 rounded-full" />
          </div>

          {/* High-voltage electric sparks when Frankini touches the locked door */}
          {doorElectrified && (
            <svg
              viewBox="0 0 60 160"
              className="anim-bolt-flash pointer-events-none absolute -left-8 -top-4 w-20 h-44 z-30"
              aria-hidden="true"
            >
              <polyline
                points="32,8 12,42 30,48 8,88 32,96 14,148"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <polyline
                points="36,16 18,46 34,54 14,94 36,102 22,142"
                fill="none"
                stroke="#fef08a"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>
      </div>

      {/* ==================== RIGHT 20% MONEY VAULT INTERIOR ==================== */}
      <div className="relative flex-1 h-full bg-gradient-to-b from-slate-900 via-slate-800 to-slate-950 flex flex-col overflow-hidden">
        {/* Vault Metallic Wall Rivet Pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle, #94a3b8 1.5px, transparent 1.5px)',
            backgroundSize: '22px 22px',
          }}
        />

        {/* TOP VAULT SCOREBOARD (0..100) */}
        <div className="relative z-20 p-2.5 sm:p-3 bg-slate-950 border-b-4 border-amber-400 flex flex-col items-center shadow-lg">
          <div className="flex items-baseline justify-center">
            <span
              data-testid="vault-meter"
              className="tabular-nums font-black text-4xl sm:text-5xl text-emerald-400 leading-none drop-shadow-[0_2px_8px_rgba(52,211,153,0.45)]"
            >
              {clamped}
            </span>
          </div>
          {/* Compact visual fill bar */}
          <div className="w-full h-2.5 mt-2 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 via-lime-400 to-amber-300 transition-all duration-700 ease-out"
              style={{ width: `${clamped}%` }}
            />
          </div>
        </div>

        {/* Money Chute at top of vault interior */}
        <div className="relative z-10 mx-auto w-24 h-4 bg-gradient-to-b from-slate-600 to-slate-800 border-x-4 border-b-4 border-slate-950 rounded-b-xl shadow-md" />

        {/* Stolen Floating Badge when Frankini steals */}
        {stolenFlashAmount !== null && stolenFlashAmount > 0 && (
          <div className="anim-pop-in absolute top-28 left-1/2 -translate-x-1/2 z-30 px-3 py-1 rounded-xl bg-red-600 border-2 border-white text-white font-black text-xl sm:text-2xl shadow-xl tabular-nums whitespace-nowrap">
            -{stolenFlashAmount}
          </div>
        )}

        {/* Vault Main Storage Chamber */}
        <div className="relative flex-1 w-full overflow-hidden">
          {/* Scale tick marks on right wall (25, 50, 75, 100) */}
          <div className="pointer-events-none absolute right-1.5 inset-y-3 z-10 flex flex-col justify-between text-[10px] font-bold text-slate-500 tabular-nums">
            <span>100</span>
            <span>75</span>
            <span>50</span>
            <span>25</span>
            <span>0</span>
          </div>

          {/* Torrent of Falling Bills & Coins ("cae desde arriba en tromba") */}
          {isPouring && (
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
              {POUR_ITEMS.map((item) => (
                <div
                  key={item.id}
                  style={{
                    position: 'absolute',
                    top: '-24px',
                    left: `${item.leftPct}%`,
                    animation: `moneyFall ${item.durationMs}ms linear ${item.delayMs}ms infinite`,
                  }}
                >
                  {item.isCoin ? (
                    <div className="w-6 h-6 rounded-full bg-amber-400 border-2 border-amber-700 flex items-center justify-center text-[11px] font-black text-amber-900 shadow">
                      $
                    </div>
                  ) : (
                    <div
                      className="w-10 h-5 rounded-sm bg-emerald-500 border-2 border-emerald-900 flex items-center justify-center text-[11px] font-black text-emerald-100 shadow"
                      style={{ transform: `rotate(${item.rot}deg)` }}
                    >
                      $
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Rising Stack of Cash & Gold Coins (0% to 100% height) */}
          <div
            data-testid="vault-money-pile"
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-10 transition-all duration-700 ease-out overflow-hidden"
            style={{ height: `${clamped}%` }}
          >
            {/* Top scalloped shiny mound edge */}
            <div className="w-full h-5 bg-gradient-to-b from-amber-300 via-emerald-400 to-emerald-500 border-t-4 border-amber-200 rounded-t-2xl" />

            {/* Rich layered bills & coins texture */}
            <div className="w-full h-full bg-gradient-to-b from-emerald-500 via-emerald-600 to-emerald-800 px-1.5 pt-1 flex flex-col gap-1.5">
              {STACK_ROWS.map((row) => (
                <div key={row} className="flex items-center justify-around gap-1 shrink-0">
                  <div className="h-5 flex-1 rounded-sm bg-emerald-400/90 border-2 border-emerald-900/70 flex items-center justify-center text-[10px] font-black text-emerald-950">
                    $
                  </div>
                  <div className="w-5 h-5 rounded-full bg-amber-300 border-2 border-amber-700 flex items-center justify-center text-[9px] font-black text-amber-950 shrink-0">
                    ★
                  </div>
                  <div className="h-5 flex-1 rounded-sm bg-lime-400/85 border-2 border-emerald-900/70 flex items-center justify-center text-[10px] font-black text-emerald-950">
                    $
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Vault metallic floor */}
          <div className="absolute inset-x-0 bottom-0 h-2.5 bg-slate-700 border-t-2 border-slate-500 z-20" />
        </div>
      </div>
    </div>
  );
};
