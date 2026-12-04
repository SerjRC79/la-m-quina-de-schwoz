import React, { useEffect, useState } from 'react';
import type { CinematicType } from '../game/types';
import { CapitanManCharacter, HenryDangerCharacter, SchwozCharacter } from './Characters';
import CARIBBEAN_BG from '../assets/images/cinematic_caribbean_bg_1796410427912.jpg';
import SPA_BG from '../assets/images/cinematic_spa_bg_1796410429183.jpg';
import COASTAL_ROAD_BG from '../assets/images/cinematic_coastal_road_bg_1796410430492.jpg';

interface CinematicsProps {
  type: CinematicType;
  onContinue: () => void;
}

const CONFETTI = Array.from({ length: 36 }, (_, i) => ({
  id: i,
  left: (i * 29) % 100,
  color: ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#fb923c', '#a855f7'][i % 6],
  delay: (i * 0.11) % 1.4,
  duration: 2.2 + (i % 5) * 0.4,
}));

/**
 * Richly shaded cartoon beach friend in colorful bikini tossing dollar bills.
 */
const BeachBikiniFriend: React.FC<{
  skin: string;
  hair: string;
  bikini: string;
  sunglasses?: boolean;
  flip?: boolean;
}> = ({ skin, hair, bikini, sunglasses = false, flip = false }) => (
  <svg
    viewBox="0 0 120 185"
    className="w-24 sm:w-28 h-36 sm:h-44 drop-shadow-[0_10px_12px_rgba(0,0,0,0.35)]"
    style={{ transform: flip ? 'scaleX(-1)' : undefined }}
    aria-hidden="true"
  >
    <ellipse cx="60" cy="176" rx="30" ry="6" fill="rgba(15,23,42,0.28)" />
    <path d="M32 42 C24 68, 28 96, 40 106 L80 106 C92 96, 96 68, 88 42 Z" fill={hair} />
    <rect x="44" y="118" width="12" height="52" rx="6" fill={skin} stroke="#9a6b4c" strokeWidth="1.8" />
    <rect x="64" y="118" width="12" height="52" rx="6" fill={skin} stroke="#9a6b4c" strokeWidth="1.8" />
    <ellipse cx="50" cy="171" rx="9" ry="4.5" fill={skin} />
    <ellipse cx="70" cy="171" rx="9" ry="4.5" fill={skin} />
    <path d="M42 66 Q60 62 78 66 L74 120 Q60 124 46 120 Z" fill={skin} stroke="#9a6b4c" strokeWidth="1.8" />
    <path d="M43 78 Q51 90 60 81 Q69 90 77 78 L75 92 Q60 95 45 92 Z" fill={bikini} stroke="#0f172a" strokeWidth="2" />
    <line x1="49" y1="65" x2="49" y2="80" stroke={bikini} strokeWidth="3" />
    <line x1="71" y1="65" x2="71" y2="80" stroke={bikini} strokeWidth="3" />
    <path d="M44 108 L76 108 L60 126 Z" fill={bikini} stroke="#0f172a" strokeWidth="2" strokeLinejoin="round" />
    <path d="M44 72 Q22 52 24 28" stroke={skin} strokeWidth="10" strokeLinecap="round" fill="none" />
    <circle cx="24" cy="26" r="6" fill={skin} />
    <path d="M76 72 Q98 52 96 28" stroke={skin} strokeWidth="10" strokeLinecap="round" fill="none" />
    <circle cx="96" cy="26" r="6" fill={skin} />
    <circle cx="60" cy="40" r="21" fill={skin} stroke="#9a6b4c" strokeWidth="2.2" />
    <path d="M39 36 C42 13, 78 13, 81 36 C70 25, 50 25, 39 36 Z" fill={hair} />
    <path d="M48 24 Q60 18 72 24" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" fill="none" />
    {sunglasses ? (
      <g>
        <rect x="44" y="34" width="14" height="10" rx="4" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
        <rect x="62" y="34" width="14" height="10" rx="4" fill="#0f172a" stroke="#facc15" strokeWidth="2" />
        <line x1="58" y1="38" x2="62" y2="38" stroke="#facc15" strokeWidth="2" />
      </g>
    ) : (
      <>
        <circle cx="52" cy="40" r="2.8" fill="#1e293b" />
        <circle cx="68" cy="40" r="2.8" fill="#1e293b" />
      </>
    )}
    <path d="M51 49 Q60 58 69 49 Z" fill="#ffffff" stroke="#7c2d12" strokeWidth="2" />
  </svg>
);

/**
 * Detailed fluttering green $100 bank note SVG.
 */
const FlyingBill: React.FC<{ className?: string; style?: React.CSSProperties }> = ({
  className = '',
  style,
}) => (
  <svg
    viewBox="0 0 64 34"
    className={`w-14 h-8 drop-shadow-md ${className}`}
    style={style}
    aria-hidden="true"
  >
    <rect x="2" y="2" width="60" height="30" rx="5" fill="#22c55e" stroke="#14532d" strokeWidth="3" />
    <rect x="7" y="6" width="50" height="22" rx="3" fill="#4ade80" stroke="#166534" strokeWidth="1.5" />
    <circle cx="32" cy="17" r="8" fill="#dcfce7" stroke="#166534" strokeWidth="1.5" />
    <text x="32" y="21" textAnchor="middle" fontSize="13" fontWeight="900" fill="#14532d">
      $
    </text>
    <circle cx="13" cy="17" r="2.5" fill="#14532d" />
    <circle cx="51" cy="17" r="2.5" fill="#14532d" />
  </svg>
);

/**
 * Full-screen high-craft illustrated cinematics triggered whenever the vault reaches 100.
 * Zero character speech bubbles.
 */
export const Cinematics: React.FC<CinematicsProps> = ({ type, onContinue }) => {
  const [stage, setStage] = useState(0);
  const [spaWalkStarted, setSpaWalkStarted] = useState(false);

  useEffect(() => {
    setStage(0);
    setSpaWalkStarted(false);

    if (type === 'SPA') {
      // Unhurried 5-beat Spa choreography:
      // 0 (0..2900ms): Schwoz walks leisurely in pink bathrobe toward jacuzzi
      // 1 (2900..4200ms): Stops at steps and slips pink bathrobe off onto the floor
      // 2 (4200..5550ms): Climbs up the golden steps over the rim with funny bare bottom
      // 3 (5550..6350ms): Splash burst as he drops into the water
      // 4 (6350ms+): Blissfully soaking & giggling in the bubbling jacuzzi
      const tWalk = setTimeout(() => setSpaWalkStarted(true), 80);
      const t1 = setTimeout(() => setStage(1), 2900);
      const t2 = setTimeout(() => setStage(2), 4200);
      const t3 = setTimeout(() => setStage(3), 5550);
      const t4 = setTimeout(() => setStage(4), 6350);
      return () => {
        clearTimeout(tWalk);
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        clearTimeout(t4);
      };
    }

    const t1 = setTimeout(() => setStage(1), 1600);
    const t2 = setTimeout(() => setStage(2), 3400);
    const t3 = setTimeout(() => setStage(3), 5000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [type]);

  return (
    <div
      data-testid="cinematic-overlay"
      data-cinematic={type}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden select-none bg-slate-950"
    >
      {/* Celebratory Confetti Layer */}
      <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
        {CONFETTI.map((c) => (
          <div
            key={c.id}
            style={{
              position: 'absolute',
              top: '-18px',
              left: `${c.left}%`,
              width: '14px',
              height: '14px',
              borderRadius: c.id % 2 === 0 ? '50%' : '3px',
              backgroundColor: c.color,
              animation: `confettiDrop ${c.duration}s linear ${c.delay}s infinite`,
            }}
          />
        ))}
      </div>

      {/* ==================== CINEMATIC A: VACACIONES EN EL CARIBE ==================== */}
      {type === 'CARIBBEAN' && (
        <div className="relative w-full h-full bg-gradient-to-b from-sky-400 via-cyan-200 to-amber-200 overflow-hidden">
          <img
            src={CARIBBEAN_BG}
            alt="Playa paradisíaca en el Caribe"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-amber-950/30 via-transparent to-sky-900/15"
            aria-hidden="true"
          />

          {/* Schwoz in swimsuit (bañador) reclining in a swaying woven hammock sipping a cocktail */}
          <div className="absolute bottom-[6%] left-[4%] sm:left-[7%] z-20 w-[390px] sm:w-[470px] h-[270px] sm:h-[310px]">
            {/* Ground shadow under hammock */}
            <div className="absolute bottom-2 left-10 right-10 h-6 rounded-full bg-slate-950/30 blur-sm" />

            {/* Left & Right Wooden Hammock Posts */}
            <svg viewBox="0 0 470 300" className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
              {/* Left wooden post */}
              <rect x="24" y="42" width="22" height="248" rx="8" fill="#92400e" stroke="#451a03" strokeWidth="4" />
              <ellipse cx="35" cy="44" rx="13" ry="6" fill="#b45309" stroke="#451a03" strokeWidth="3" />
              {/* Right wooden post */}
              <rect x="424" y="42" width="22" height="248" rx="8" fill="#92400e" stroke="#451a03" strokeWidth="4" />
              <ellipse cx="435" cy="44" rx="13" ry="6" fill="#b45309" stroke="#451a03" strokeWidth="3" />
            </svg>

            {/* Gently Swaying Hammock + Schwoz in Swimsuit */}
            <div className="anim-hammock-sway relative w-full h-full">
              {/* Back hammock ropes & colorful tropical sling */}
              <svg viewBox="0 0 470 300" className="absolute inset-0 w-full h-full drop-shadow-xl" aria-hidden="true">
                {/* Suspension ropes tied to posts */}
                <path d="M40 86 L96 146 M40 94 L108 164" stroke="#fef3c7" strokeWidth="4.5" strokeLinecap="round" />
                <path d="M430 86 L374 146 M430 94 L362 164" stroke="#fef3c7" strokeWidth="4.5" strokeLinecap="round" />
                {/* Spreader bars */}
                <line x1="94" y1="138" x2="112" y2="176" stroke="#d97706" strokeWidth="8" strokeLinecap="round" />
                <line x1="376" y1="138" x2="358" y2="176" stroke="#d97706" strokeWidth="8" strokeLinecap="round" />
                {/* Back half of woven hammock fabric */}
                <path
                  d="M96 142 Q235 232 374 142 L362 178 Q235 262 108 178 Z"
                  fill="#f97316"
                  stroke="#9a3412"
                  strokeWidth="4"
                />
              </svg>

              {/* Schwoz reclining comfortably inside hammock wearing swimsuit & holding cocktail */}
              <div
                className="absolute left-1/2 top-[7%] w-48 sm:w-56 h-52 sm:h-60 z-10"
                style={{ transform: 'translateX(-50%) rotate(-14deg)' }}
              >
                <SchwozCharacter
                  pose="beach"
                  className="w-full h-full drop-shadow-[0_8px_10px_rgba(0,0,0,0.35)]"
                />
              </div>

              {/* Front lip of striped hammock cradling Schwoz while keeping his swimsuit & cocktail clearly visible */}
              <svg viewBox="0 0 470 300" className="relative z-20 w-full h-full pointer-events-none" aria-hidden="true">
                <path
                  d="M104 174 Q235 258 366 174 L358 202 Q235 280 112 202 Z"
                  fill="#fb7185"
                  stroke="#9f1239"
                  strokeWidth="3.5"
                />
                {/* Cheerful yellow & white woven stripes */}
                <path d="M116 186 Q235 266 354 186" fill="none" stroke="#fde047" strokeWidth="6" strokeDasharray="16 14" />
                <path d="M126 198 Q235 274 344 198" fill="none" stroke="#ffffff" strokeWidth="4" strokeDasharray="12 14" />
              </svg>
            </div>
          </div>

          {/* Bikini beach friends tossing detailed $100 bills back and forth! */}
          <div className="absolute bottom-[9%] right-[5%] sm:right-[8%] z-20 flex items-end gap-6 sm:gap-12">
            <div className="relative">
              <BeachBikiniFriend skin="#f2c09d" hair="#78350f" bikini="#ec4899" sunglasses />
              <FlyingBill className="anim-bill-toss absolute top-2 left-10" />
              <FlyingBill className="anim-bill-toss absolute top-10 left-6" style={{ animationDelay: '0.65s' }} />
            </div>

            <div className="relative">
              <BeachBikiniFriend skin="#d69e72" hair="#1e293b" bikini="#38bdf8" flip />
              <FlyingBill className="anim-bill-toss-rev absolute top-0 right-10" />
              <FlyingBill className="anim-bill-toss-rev absolute top-12 right-4" style={{ animationDelay: '0.85s' }} />
            </div>

            <div className="hidden sm:block relative">
              <BeachBikiniFriend skin="#f6d1b1" hair="#d97706" bikini="#a855f7" sunglasses flip />
              <FlyingBill className="anim-bill-toss-rev absolute top-4 right-12" style={{ animationDelay: '0.4s' }} />
            </div>
          </div>
        </div>
      )}

      {/* ==================== CINEMATIC B: EL SPA DE LUJO ==================== */}
      {type === 'SPA' && (
        <div className="relative w-full h-full bg-gradient-to-b from-amber-100 via-amber-50 to-teal-100 overflow-hidden">
          <img
            src={SPA_BG}
            alt="Interior de un spa de lujo con mármol y oro"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-amber-950/15"
            aria-hidden="true"
          />

          {/* Soft Rising Spa Steam Wisps */}
          <div className="pointer-events-none absolute inset-x-0 bottom-[28%] h-48 z-10 flex justify-around opacity-60" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="anim-steam w-24 h-24 rounded-full bg-white/50 blur-xl"
                style={{ animationDelay: `${i * 0.55}s` }}
              />
            ))}
          </div>

          {/* STAGE 0: Schwoz walks leisurely from far left across the spa in his pink bathrobe (~2.8s walk!) */}
          {stage === 0 && (
            <div
              className="absolute bottom-[10%] z-[25] transition-all ease-linear"
              style={{
                left: spaWalkStarted ? '27%' : '2%',
                transitionDuration: '2750ms',
              }}
            >
              <div className="w-44 sm:w-52 h-56 sm:h-64 anim-walk-bob">
                <SchwozCharacter pose="bathrobe" className="w-full h-full drop-shadow-[0_14px_18px_rgba(0,0,0,0.45)]" />
              </div>
            </div>
          )}

          {/* STAGE 1: Schwoz stops by the steps and slips off his pink bathrobe, tossing it to the left */}
          {stage === 1 && (
            <>
              {/* Tossed pink bathrobe flying off onto the spa floor */}
              <svg
                viewBox="0 0 150 90"
                className="anim-robe-toss absolute bottom-[12%] left-[25%] w-40 sm:w-44 h-28 z-[25] drop-shadow-xl"
                aria-hidden="true"
              >
                <ellipse cx="76" cy="78" rx="64" ry="9" fill="rgba(15,23,42,0.32)" />
                <path d="M18 60 Q48 16 118 32 L134 72 Q68 82 14 70 Z" fill="#f472b6" stroke="#be185d" strokeWidth="4" />
                <path d="M36 48 Q70 36 106 54" stroke="#ec4899" strokeWidth="7" strokeLinecap="round" fill="none" />
                <path d="M62 28 Q84 22 104 34" stroke="#fbcfe8" strokeWidth="5" strokeLinecap="round" fill="none" />
              </svg>

              {/* Schwoz standing at the golden steps seen from behind, ready to step in! */}
              <div className="absolute bottom-[13%] left-[29%] z-[25]">
                <svg viewBox="0 0 160 220" className="w-40 sm:w-48 h-52 sm:h-60 drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]" aria-label="Schwoz quitándose el albornoz">
                  <ellipse cx="80" cy="208" rx="34" ry="7" fill="rgba(15,23,42,0.32)" />
                  {/* Legs & bare feet */}
                  <rect x="58" y="152" width="17" height="48" rx="8" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.8" />
                  <rect x="85" y="152" width="17" height="48" rx="8" fill="#f0c09d" stroke="#b07a56" strokeWidth="2.8" />
                  {/* Arms raised tossing bathrobe */}
                  <path d="M52 84 Q24 68 22 46" stroke="#f0c09d" strokeWidth="14" strokeLinecap="round" fill="none" />
                  <path d="M108 84 Q134 76 138 96" stroke="#f0c09d" strokeWidth="14" strokeLinecap="round" fill="none" />
                  {/* Back torso */}
                  <rect x="48" y="72" width="64" height="62" rx="22" fill="#f0c09d" stroke="#b07a56" strokeWidth="3" />
                  {/* Funny cartoon bare bottom ("culete al aire") */}
                  <circle cx="67" cy="136" r="20" fill="#f5c6a5" stroke="#b07a56" strokeWidth="3" />
                  <circle cx="93" cy="136" r="20" fill="#f5c6a5" stroke="#b07a56" strokeWidth="3" />
                  <path d="M80 124 L80 150" stroke="#b07a56" strokeWidth="3" strokeLinecap="round" />
                  {/* Back of bald head with brown curly side puffs */}
                  <circle cx="48" cy="46" r="14" fill="#3b2214" stroke="#24130a" strokeWidth="2.5" />
                  <circle cx="112" cy="46" r="14" fill="#3b2214" stroke="#24130a" strokeWidth="2.5" />
                  <circle cx="80" cy="44" r="28" fill="#f0c09d" stroke="#b07a56" strokeWidth="3" />
                  <ellipse cx="74" cy="26" rx="11" ry="4.5" fill="#ffffff" opacity="0.55" />
                </svg>
              </div>
            </>
          )}

          {/* STAGE 2: Clear animated climb up the steps & swinging leg over the jacuzzi rim into the water! */}
          {stage === 2 && (
            <div className="anim-climb-tub absolute bottom-[26%] left-[33%] z-[25]">
              <svg viewBox="0 0 180 200" className="w-44 sm:w-52 h-48 sm:h-56 drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]" aria-label="Schwoz entrando en el jacuzzi">
                {/* Back leg pushing off steps */}
                <path d="M62 128 L42 178" stroke="#f0c09d" strokeWidth="18" strokeLinecap="round" />
                {/* Front leg stepping over the golden jacuzzi rim into water */}
                <path d="M104 128 Q138 118 144 162" stroke="#f0c09d" strokeWidth="18" strokeLinecap="round" fill="none" />
                {/* Arms balancing */}
                <path d="M56 76 L26 62" stroke="#f0c09d" strokeWidth="14" strokeLinecap="round" />
                <path d="M112 76 L146 66" stroke="#f0c09d" strokeWidth="14" strokeLinecap="round" />
                {/* Torso leaning forward over rim */}
                <rect x="54" y="64" width="60" height="58" rx="20" fill="#f0c09d" stroke="#b07a56" strokeWidth="3" />
                {/* Playful cartoon bare bottom ("culete al aire") */}
                <circle cx="71" cy="122" r="20" fill="#f5c6a5" stroke="#b07a56" strokeWidth="3" />
                <circle cx="97" cy="122" r="20" fill="#f5c6a5" stroke="#b07a56" strokeWidth="3" />
                <path d="M84 110 L84 136" stroke="#b07a56" strokeWidth="3" strokeLinecap="round" />
                {/* Head looking excitedly into the jacuzzi */}
                <circle cx="56" cy="42" r="13" fill="#3b2214" stroke="#24130a" strokeWidth="2.5" />
                <circle cx="114" cy="42" r="13" fill="#3b2214" stroke="#24130a" strokeWidth="2.5" />
                <circle cx="85" cy="40" r="27" fill="#f0c09d" stroke="#b07a56" strokeWidth="3" />
                <ellipse cx="79" cy="23" rx="10" ry="4" fill="#ffffff" opacity="0.55" />
              </svg>
            </div>
          )}

          {/* Ornate Gold & Turquoise Mosaic Luxury Jacuzzi (shifted slightly right so walk + steps have plenty of room) */}
          <div className="absolute bottom-[6%] left-[58%] -translate-x-1/2 w-[510px] max-w-[78vw] h-64 z-20 flex flex-col items-center justify-end">
            {/* Golden Entry Steps attached to the left side of the jacuzzi */}
            <svg
              viewBox="0 0 110 95"
              className="absolute bottom-2 -left-20 w-28 h-24 z-10 drop-shadow-lg"
              aria-hidden="true"
            >
              <rect x="34" y="20" width="72" height="32" rx="6" fill="#f59e0b" stroke="#78350f" strokeWidth="4" />
              <rect x="40" y="25" width="60" height="8" rx="3" fill="#fef08a" opacity="0.7" />
              <rect x="8" y="52" width="98" height="36" rx="6" fill="#d97706" stroke="#78350f" strokeWidth="4" />
              <rect x="14" y="57" width="84" height="8" rx="3" fill="#fde047" opacity="0.7" />
            </svg>

            {/* Pink bathrobe resting on the mosaic floor once Schwoz has stepped in (stage >= 2) */}
            {stage >= 2 && (
              <svg
                viewBox="0 0 140 80"
                className="absolute bottom-1 -left-48 w-36 h-24 drop-shadow-xl"
                aria-hidden="true"
              >
                <ellipse cx="70" cy="70" rx="58" ry="8" fill="rgba(15,23,42,0.32)" />
                <path d="M14 54 Q46 18 106 34 L120 66 Q64 74 14 62 Z" fill="#f472b6" stroke="#be185d" strokeWidth="4" />
                <path d="M36 48 Q68 38 98 52" stroke="#ec4899" strokeWidth="6" strokeLinecap="round" fill="none" />
              </svg>
            )}

            {/* STAGE 3: Big Splash Burst when Schwoz drops into the jacuzzi! */}
            {stage === 3 && (
              <svg
                viewBox="0 0 360 150"
                className="anim-splash-burst pointer-events-none absolute bottom-28 left-1/2 -translate-x-1/2 w-80 h-36 z-30"
                aria-hidden="true"
              >
                <path d="M180 130 Q120 40 70 60 Q115 90 145 130 Z" fill="#67e8f9" stroke="#ffffff" strokeWidth="4" />
                <path d="M180 130 Q240 35 295 55 Q245 88 215 130 Z" fill="#67e8f9" stroke="#ffffff" strokeWidth="4" />
                <path d="M180 130 Q175 20 185 15 Q200 60 195 130 Z" fill="#a5f3fc" stroke="#ffffff" strokeWidth="4" />
                <circle cx="54" cy="48" r="10" fill="#cffafe" stroke="#ffffff" strokeWidth="3" />
                <circle cx="312" cy="42" r="11" fill="#cffafe" stroke="#ffffff" strokeWidth="3" />
                <circle cx="152" cy="22" r="9" fill="#ffffff" />
                <circle cx="222" cy="26" r="8" fill="#ffffff" />
              </svg>
            )}

            {/* STAGE 3 & 4: Schwoz happily laughing inside the bubbling jacuzzi */}
            {stage >= 3 && (
              <div className="relative -mb-1 z-10 anim-schwoz-idle w-48 h-40">
                <SchwozCharacter pose="jacuzzi" className="w-full h-full drop-shadow-[0_10px_14px_rgba(0,0,0,0.4)]" />
              </div>
            )}

            {/* Layered Iridescent Bubbles rising from the jacuzzi */}
            <div className="pointer-events-none absolute inset-x-10 bottom-28 h-52 z-30" aria-hidden="true">
              {[8, 18, 28, 38, 48, 58, 68, 78, 88, 24, 52, 74].map((leftPct, idx) => {
                const size = 16 + (idx % 4) * 9;
                return (
                  <div
                    key={idx}
                    className="anim-bubble-rise absolute bottom-0 rounded-full border-2 border-white/95 shadow-md"
                    style={{
                      left: `${leftPct}%`,
                      width: `${size}px`,
                      height: `${size}px`,
                      background:
                        'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95) 0%, rgba(186,230,253,0.65) 55%, rgba(244,114,182,0.4) 100%)',
                      animationDelay: `${idx * 0.22}s`,
                    }}
                  />
                );
              })}
            </div>

            {/* Detailed Ornate Gold & Marble Jacuzzi SVG */}
            <svg viewBox="0 0 560 190" className="relative z-20 w-full h-auto drop-shadow-[0_18px_28px_rgba(0,0,0,0.5)]" aria-label="Jacuzzi de lujo">
              <ellipse cx="280" cy="176" rx="255" ry="12" fill="rgba(15,23,42,0.42)" />
              <ellipse cx="280" cy="44" rx="242" ry="30" fill="#22d3ee" stroke="#fef08a" strokeWidth="7" />
              <ellipse cx="280" cy="46" rx="224" ry="22" fill="#67e8f9" />
              {[85, 130, 175, 225, 280, 335, 385, 430, 475].map((cx, i) => (
                <circle key={i} cx={cx} cy={38 + (i % 2) * 8} r={14 + (i % 3) * 4} fill="#ffffff" opacity="0.92" />
              ))}
              <path
                d="M36 44 L58 158 C78 176, 482 176, 502 158 L524 44 C460 72, 100 72, 36 44 Z"
                fill="url(#jacuzziGold)"
                stroke="#78350f"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <path d="M44 74 C120 98, 440 98, 516 74" fill="none" stroke="#fef08a" strokeWidth="6" />
              <path d="M52 140 C130 162, 430 162, 508 140" fill="none" stroke="#fef08a" strokeWidth="5" />
              {[130, 205, 280, 355, 430].map((x) => (
                <rect key={x} x={x - 18} y="96" width="36" height="36" rx="8" fill="#fef3c7" stroke="#b45309" strokeWidth="3" opacity="0.88" />
              ))}
              <defs>
                <linearGradient id="jacuzziGold" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#b45309" />
                  <stop offset="25%" stopColor="#f59e0b" />
                  <stop offset="50%" stopColor="#fde047" />
                  <stop offset="75%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#92400e" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      )}

      {/* ==================== CINEMATIC C: DESCAPOTABLE ROJO + HENRY DANGER + CAPITÁN MAN ==================== */}
      {type === 'CONVERTIBLE' && (
        <div className="relative w-full h-full bg-gradient-to-b from-sky-400 via-sky-200 to-amber-100 overflow-hidden">
          <img
            src={COASTAL_ROAD_BG}
            alt="Carretera costera con palmeras y playa"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-sky-900/10"
            aria-hidden="true"
          />

          {stage === 0 && (
            <div className="absolute bottom-[16%] right-[14%] sm:right-[20%] z-20 flex items-end gap-5">
              <div className="w-32 sm:w-40 h-44 sm:h-52 anim-schwoz-idle">
                <HenryDangerCharacter surprised className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]" />
              </div>
              <div className="w-32 sm:w-40 h-44 sm:h-52 anim-schwoz-idle" style={{ animationDelay: '0.25s' }}>
                <CapitanManCharacter surprised className="w-full h-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]" />
              </div>
            </div>
          )}

          <div
            className={`absolute bottom-[6%] left-[10%] sm:left-[15%] z-20 w-[470px] sm:w-[580px] max-w-[88vw] ${
              stage >= 2 ? 'anim-car-zoom' : ''
            }`}
          >
            <div className="relative flex items-end justify-center gap-1 -mb-16 px-12 z-10">
              {stage >= 1 && (
                <>
                  <div className="anim-pop-in w-26 sm:w-30 h-30 sm:h-36 overflow-hidden">
                    <CapitanManCharacter className="w-full h-40 drop-shadow-md" />
                  </div>
                  <div className="anim-pop-in w-26 sm:w-30 h-30 sm:h-36 overflow-hidden">
                    <HenryDangerCharacter className="w-full h-40 drop-shadow-md" />
                  </div>
                </>
              )}
              <div className="w-30 sm:w-34 h-34 sm:h-40 overflow-hidden ml-auto mr-7">
                <SchwozCharacter pose="driving" className="w-full h-48 drop-shadow-md" />
              </div>
            </div>

            <svg
              viewBox="0 0 560 190"
              className="relative z-20 w-full h-auto drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]"
              aria-label="Descapotable rojo de lujo"
            >
              <defs>
                <linearGradient id="redBody" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f87171" />
                  <stop offset="28%" stopColor="#dc2626" />
                  <stop offset="75%" stopColor="#b91c1c" />
                  <stop offset="100%" stopColor="#7f1d1d" />
                </linearGradient>
                <linearGradient id="windshieldGlass" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#e0f2fe" />
                  <stop offset="50%" stopColor="#7dd3fc" />
                  <stop offset="100%" stopColor="#0284c7" />
                </linearGradient>
              </defs>

              <ellipse cx="282" cy="172" rx="250" ry="13" fill="rgba(15,23,42,0.5)" />
              <rect x="135" y="64" width="38" height="24" rx="8" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />
              <rect x="248" y="64" width="38" height="24" rx="8" fill="#fef3c7" stroke="#92400e" strokeWidth="3" />

              <polygon
                points="356,38 416,74 396,79 342,46"
                fill="url(#windshieldGlass)"
                stroke="#e2e8f0"
                strokeWidth="4.5"
                strokeLinejoin="round"
              />
              <ellipse cx="388" cy="70" rx="11" ry="6" fill="#e2e8f0" stroke="#334155" strokeWidth="2.5" />

              <path
                d="M28 118 L44 74 C60 68, 128 68, 152 72 L182 84 L350 84 L388 70 L496 76 C528 80, 540 104, 534 134 L24 134 Z"
                fill="url(#redBody)"
                stroke="#450a0a"
                strokeWidth="5"
                strokeLinejoin="round"
              />

              <path
                d="M52 82 L146 80 L176 92 L356 92 L392 80 L492 84"
                fill="none"
                stroke="#fecaca"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.7"
              />

              <path d="M40 106 L526 106" stroke="#facc15" strokeWidth="7" strokeLinecap="round" />
              <rect x="242" y="96" width="26" height="6" rx="3" fill="#f8fafc" stroke="#334155" strokeWidth="1.5" />

              <rect x="16" y="114" width="24" height="16" rx="6" fill="#e2e8f0" stroke="#334155" strokeWidth="3" />
              <rect x="518" y="114" width="24" height="16" rx="6" fill="#e2e8f0" stroke="#334155" strokeWidth="3" />

              <ellipse cx="516" cy="96" rx="16" ry="10" fill="#fef08a" stroke="#0f172a" strokeWidth="3" />
              <rect x="26" y="88" width="16" height="16" rx="4" fill="#fb923c" stroke="#450a0a" strokeWidth="2.5" />
              <rect x="6" y="122" width="16" height="8" rx="3" fill="#94a3b8" stroke="#1e293b" strokeWidth="2" />

              {[134, 434].map((cx) => (
                <g key={cx}>
                  <circle cx={cx} cy="136" r="38" fill="#0f172a" stroke="#1e293b" strokeWidth="4" />
                  <circle cx={cx} cy="136" r="24" fill="#cbd5e1" stroke="#475569" strokeWidth="3.5" />
                  <line x1={cx - 20} y1="136" x2={cx + 20} y2="136" stroke="#475569" strokeWidth="4" />
                  <line x1={cx} y1="116" x2={cx} y2="156" stroke="#475569" strokeWidth="4" />
                  <line x1={cx - 14} y1="122" x2={cx + 14} y2="150" stroke="#475569" strokeWidth="3.5" />
                  <line x1={cx - 14} y1="150" x2={cx + 14} y2="122" stroke="#475569" strokeWidth="3.5" />
                  <circle cx={cx} cy="136" r="8" fill="#facc15" stroke="#78350f" strokeWidth="2.5" />
                </g>
              ))}
            </svg>
          </div>

          {stage >= 2 && (
            <div className="pointer-events-none absolute bottom-[16%] left-[8%] right-[8%] h-44 z-20" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, i) => (
                <FlyingBill
                  key={i}
                  className="anim-bill-trail absolute"
                  style={{
                    left: `${8 + i * 5.8}%`,
                    bottom: `${(i % 4) * 24}%`,
                    animationDelay: `${i * 0.075}s`,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom Continue CTA */}
      <div className="absolute bottom-5 right-6 z-40">
        <button
          type="button"
          onClick={onContinue}
          data-testid="btn-cinematic-continue"
          className="px-7 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 active:translate-y-1 text-white font-black text-xl sm:text-2xl border-4 border-white shadow-[0_8px_0_#15803d,0_16px_28px_rgba(0,0,0,0.4)] transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300"
        >
          ¡SEGUIR JUGANDO! ▶
        </button>
      </div>
    </div>
  );
};
