export interface Point {
  x: number;
  y: number;
}

export type Stroke = Point[];

export type GamePhase =
  | 'TITLE'
  | 'READY_TO_PULL'
  | 'SPINNING'
  | 'REVEALING'
  | 'WRITING'
  | 'DEPOSITING'
  | 'HEIST_INTRO'
  | 'HEIST_INPUT'
  | 'HEIST_ZAP'
  | 'HEIST_STEAL'
  | 'CINEMATIC';

export type SchwozMood = 'idle' | 'pulling' | 'celebrating' | 'grumbling';

export type CinematicType = 'CARIBBEAN' | 'SPA' | 'CONVERTIBLE';

export interface HeistState {
  /** The 4 distinct numbers displayed on the security buttons */
  buttonNumbers: number[];
  /** The 4 numbers in the random spoken order */
  targetSequence: number[];
  /** Index 0..4 of how many buttons have been correctly tapped */
  stepIndex: number;
  /** Set of button values already matched correctly */
  matchedNumbers: number[];
  /** Current Frankini animation stage */
  frankiniStage: 'laughing' | 'walking_zap' | 'zapped' | 'walking_steal' | 'stealing' | 'fleeing';
  /** Amount stolen if player failed */
  stolenAmount: number;
  /** Alert phrase chosen */
  alertPhrase: string;
  /** Victory/zap phrase chosen */
  zapPhrase: string;
}

export interface GameState {
  phase: GamePhase;
  vaultAmount: number; // 0..100
  currentNumber: number | null; // 1..100
  numberVisible: boolean;
  depositsSinceFrankini: number; // 0..3
  totalVaultsCompleted: number;
  seenCinematics: CinematicType[];
  activeCinematic: CinematicType | null;
  schwozMood: SchwozMood;
  heist: HeistState | null;
  doorOpen: boolean;
  doorElectrified: boolean;
  lastErrorFeedback: string | null;
  lastSpokenText: string;
}

export interface RecognitionResult {
  accepted: boolean;
  recognizedText: string;
  confidence: number;
  reason: 'ok' | 'empty' | 'scribble' | 'wrong_digit_count' | 'mismatch';
  perDigitBest: string[];
}
