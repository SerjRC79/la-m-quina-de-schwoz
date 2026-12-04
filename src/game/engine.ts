import type { CinematicType, GameState, HeistState } from './types';

export const VAULT_MAX = 100;
export const DEPOSITS_PER_HEIST = 3;
export const SPIN_DURATION_MS = 3000;
export const REVEAL_DURATION_MS = 2800;

export const FRANKINI_ALERT_PHRASES = [
  'Oh, no, ¡cuidado con el ladrón!',
  '¡Cuidado! Frankini quiere robarte',
  'Oh, hay un villano que quiere tu dinero',
] as const;

export const FRANKINI_ZAP_PHRASES = [
  'Bien, has chamuscado al ladrón',
  'Genial, el ladrón ahora huele a pollo frito',
  'Vaya, eso ha sido electrizante',
] as const;

export const CINEMATIC_PHRASES: Record<CinematicType, string> = {
  CARIBBEAN: 'Bien, Schwoz está disfrutando de unas vacaciones en el Caribe',
  SPA: 'Genial, Schwoz se está dando el gusto en el spa más caro de la ciudad',
  CONVERTIBLE: '¡Guau! Schwoz acelera en su descapotable rojo de lujo con Henry Danger y Capitán Man',
};

export const ALL_CINEMATICS: CinematicType[] = ['CARIBBEAN', 'SPA', 'CONVERTIBLE'];

export function createInitialState(autostart = false): GameState {
  return {
    phase: autostart ? 'READY_TO_PULL' : 'TITLE',
    vaultAmount: 0,
    currentNumber: null,
    numberVisible: false,
    depositsSinceFrankini: 0,
    totalVaultsCompleted: 0,
    seenCinematics: [],
    activeCinematic: null,
    schwozMood: 'idle',
    heist: null,
    doorOpen: false,
    doorElectrified: false,
    lastErrorFeedback: null,
    lastSpokenText: '',
  };
}

/**
 * Picks a number from 1 to 100 inclusive.
 * Covers the entire 1..100 range while avoiding repeating the exact previous number.
 */
export function pickRouletteNumber(
  previousNumber: number | null,
  rng: () => number = Math.random
): number {
  let candidate = Math.floor(rng() * 100) + 1;
  if (candidate === previousNumber) {
    candidate = (candidate % 100) + 1;
  }
  return Math.max(1, Math.min(100, candidate));
}

/**
 * Computes the next vault amount after depositing `amount`, capped at 100.
 */
export function applyVaultDeposit(
  currentVault: number,
  amount: number
): { nextVault: number; reachedFull: boolean } {
  const sum = currentVault + amount;
  if (sum >= VAULT_MAX) {
    return { nextVault: VAULT_MAX, reachedFull: true };
  }
  return { nextVault: sum, reachedFull: false };
}

/**
 * Computes a random theft amount from 10 to 60 inclusive and the resulting vault level (>= 0).
 */
export function computeFrankiniTheft(
  currentVault: number,
  rng: () => number = Math.random
): { stolenAmount: number; nextVault: number } {
  const stolenAmount = Math.floor(rng() * 51) + 10; // 10..60 inclusive
  const nextVault = Math.max(0, currentVault - stolenAmount);
  return { stolenAmount, nextVault };
}

/**
 * Picks a cinematic without repeating until all 3 have been seen.
 */
export function pickNextCinematic(
  seen: CinematicType[],
  rng: () => number = Math.random
): { chosen: CinematicType; nextSeen: CinematicType[] } {
  let available = ALL_CINEMATICS.filter((c) => !seen.includes(c));
  let baseSeen = seen;
  if (available.length === 0) {
    available = [...ALL_CINEMATICS];
    baseSeen = [];
  }
  const idx = Math.floor(rng() * available.length);
  const chosen = available[idx];
  return { chosen, nextSeen: [...baseSeen, chosen] };
}

/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Generates 4 distinct numbers (1..100) for the security keypad and a random spoken order.
 */
export function createHeistState(rng: () => number = Math.random): HeistState {
  const chosen = new Set<number>();
  // Spread across different decades so buttons are clearly distinguishable for a 1st grader
  while (chosen.size < 4) {
    const n = Math.floor(rng() * 100) + 1;
    chosen.add(n);
  }
  const buttonNumbers = Array.from(chosen);
  const targetSequence = shuffleArray(buttonNumbers, rng);

  const alertPhrase =
    FRANKINI_ALERT_PHRASES[Math.floor(rng() * FRANKINI_ALERT_PHRASES.length)];
  const zapPhrase =
    FRANKINI_ZAP_PHRASES[Math.floor(rng() * FRANKINI_ZAP_PHRASES.length)];

  return {
    buttonNumbers,
    targetSequence,
    stepIndex: 0,
    matchedNumbers: [],
    frankiniStage: 'laughing',
    stolenAmount: 0,
    alertPhrase,
    zapPhrase,
  };
}

/**
 * Evaluates a tap on one of the 4 security keypad buttons during Frankini's heist.
 */
export function evaluateHeistTap(
  heist: HeistState,
  tappedNumber: number
): { outcome: 'correct_continue' | 'correct_complete' | 'wrong' | 'ignored'; nextHeist: HeistState } {
  if (heist.matchedNumbers.includes(tappedNumber) || heist.stepIndex >= heist.targetSequence.length) {
    return { outcome: 'ignored', nextHeist: heist };
  }

  const expected = heist.targetSequence[heist.stepIndex];
  if (tappedNumber === expected) {
    const matchedNumbers = [...heist.matchedNumbers, tappedNumber];
    const stepIndex = heist.stepIndex + 1;
    const completed = stepIndex >= heist.targetSequence.length;
    return {
      outcome: completed ? 'correct_complete' : 'correct_continue',
      nextHeist: {
        ...heist,
        matchedNumbers,
        stepIndex,
        frankiniStage: completed ? 'walking_zap' : heist.frankiniStage,
      },
    };
  }

  return {
    outcome: 'wrong',
    nextHeist: {
      ...heist,
      frankiniStage: 'walking_steal',
    },
  };
}

/**
 * Decides what phase follows a completed vault deposit.
 * - If vault reached 100: celebrate & play random cinematic.
 * - Else if 3 deposits have occurred since last Frankini visit (and vault > 0): trigger Frankini!
 * - Else: ready for next lever pull.
 */
export function decidePostDepositTransition(
  nextVault: number,
  depositsSinceFrankini: number
): {
  nextEvent: 'CINEMATIC' | 'HEIST' | 'NEXT_PULL';
  nextDepositsCounter: number;
} {
  if (nextVault >= VAULT_MAX) {
    // If the 3rd deposit was the one that filled the vault, set counter to 2 so Frankini arrives
    // after the first deposit of the next vault (so he never robs an empty vault).
    const nextCounter = depositsSinceFrankini >= DEPOSITS_PER_HEIST ? DEPOSITS_PER_HEIST - 1 : depositsSinceFrankini;
    return { nextEvent: 'CINEMATIC', nextDepositsCounter: nextCounter };
  }

  if (depositsSinceFrankini >= DEPOSITS_PER_HEIST && nextVault > 0) {
    return { nextEvent: 'HEIST', nextDepositsCounter: 0 };
  }

  return { nextEvent: 'NEXT_PULL', nextDepositsCounter: depositsSinceFrankini };
}
