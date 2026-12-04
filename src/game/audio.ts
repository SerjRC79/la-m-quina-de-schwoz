// Audio & Speech Synthesis Engine
// Preserves the exact Spanish es-ES voice configuration from the reference game (rate 0.94, pitch 1.08)

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let lastSpokenText = '';
let speechSafetyTimer: ReturnType<typeof setTimeout> | null = null;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (!enabled) {
    cancelSpeech();
  }
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function getLastSpokenText(): string {
  return lastSpokenText;
}

export function initAudio(): void {
  if (typeof window === 'undefined') return;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

export function cancelSpeech(): void {
  if (speechSafetyTimer) {
    clearTimeout(speechSafetyTimer);
    speechSafetyTimer = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

/**
 * Exact Spanish voice from reference game:
 * lang = 'es-ES', rate = 0.94, pitch = 1.08, prefers es-ES voice.
 */
export function speak(text: string, onEndCallback?: () => void): void {
  lastSpokenText = text;
  if (speechSafetyTimer) {
    clearTimeout(speechSafetyTimer);
    speechSafetyTimer = null;
  }

  if (!soundEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEndCallback) {
      speechSafetyTimer = setTimeout(onEndCallback, Math.min(1800, Math.max(700, text.length * 40)));
    }
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.rate = 0.94;
    utterance.pitch = 1.08;

    let finished = false;
    const finishSpeech = () => {
      if (finished) return;
      finished = true;
      if (speechSafetyTimer) {
        clearTimeout(speechSafetyTimer);
        speechSafetyTimer = null;
      }
      if (onEndCallback) onEndCallback();
    };

    if (onEndCallback) {
      utterance.onend = finishSpeech;
      utterance.onerror = finishSpeech;
      speechSafetyTimer = setTimeout(finishSpeech, Math.max(2600, text.length * 95));
    }

    const voices = window.speechSynthesis.getVoices();
    const esVoice =
      voices.find((v) => v.lang.startsWith('es-ES')) ||
      voices.find((v) => v.lang.startsWith('es'));
    if (esVoice) {
      utterance.voice = esVoice;
    }

    window.speechSynthesis.speak(utterance);
  } catch {
    if (onEndCallback) {
      speechSafetyTimer = setTimeout(onEndCallback, 1100);
    }
  }
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    window.speechSynthesis.getVoices();
  };
}

export type SoundEffect =
  | 'lever'
  | 'tick'
  | 'roulette_stop'
  | 'success'
  | 'coin_rain'
  | 'error'
  | 'alarm'
  | 'keypad_ok'
  | 'electrocute'
  | 'door_open'
  | 'steal'
  | 'victory'
  | 'car_zoom'
  | 'bubbles'
  | 'erase'
  | 'schwoz_laugh'
  | 'frankini_laugh'
  | 'schwoz_grumble'
  | 'splash';

export function playSound(type: SoundEffect): void {
  if (!soundEnabled || typeof window === 'undefined') return;
  initAudio();
  if (!audioCtx) return;

  const now = audioCtx.currentTime;

  switch (type) {
    case 'lever': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.16);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      break;
    }
    case 'tick': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(620 + Math.random() * 120, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
      break;
    }
    case 'roulette_stop': {
      const notes = [440, 554.37, 659.25];
      notes.forEach((freq, i) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.07;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.24);
      });
      break;
    }
    case 'success': {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.085;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
      break;
    }
    case 'coin_rain': {
      for (let i = 0; i < 8; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.09;
        osc.frequency.setValueAtTime(980 + (i % 4) * 190, t);
        osc.frequency.exponentialRampToValueAtTime(1480 + (i % 3) * 140, t + 0.07);
        gain.gain.setValueAtTime(0.11, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.1);
      }
      break;
    }
    case 'error': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(135, now + 0.32);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.36);
      break;
    }
    case 'erase': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
      break;
    }
    case 'alarm': {
      [0, 0.22, 0.44].forEach((offset) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(520, now + offset);
        osc.frequency.linearRampToValueAtTime(340, now + offset + 0.18);
        gain.gain.setValueAtTime(0.14, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.19);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
      break;
    }
    case 'keypad_ok': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.12);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.16);
      break;
    }
    case 'electrocute': {
      // Crackling rapid alternating square/sawtooth zap
      for (let i = 0; i < 14; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = i % 2 === 0 ? 'sawtooth' : 'square';
        const t = now + i * 0.065;
        osc.frequency.setValueAtTime(i % 2 === 0 ? 180 + Math.random() * 640 : 90 + Math.random() * 260, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.064);
      }
      break;
    }
    case 'door_open': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, now);
      osc.frequency.linearRampToValueAtTime(185, now + 0.55);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.62);
      break;
    }
    case 'steal': {
      const notes = [392, 349.23, 311.13, 261.63];
      notes.forEach((freq, i) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        const t = now + i * 0.13;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.22);
      });
      break;
    }
    case 'victory': {
      const melody = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      melody.forEach((freq, i) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        const t = now + i * 0.12;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.34);
      });
      break;
    }
    case 'car_zoom': {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(90, now);
      osc.frequency.exponentialRampToValueAtTime(340, now + 0.65);
      osc.frequency.exponentialRampToValueAtTime(160, now + 1.15);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 1.22);
      break;
    }
    case 'bubbles': {
      for (let i = 0; i < 6; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        const t = now + i * 0.15;
        osc.frequency.setValueAtTime(280 + i * 55, t);
        osc.frequency.exponentialRampToValueAtTime(620 + i * 65, t + 0.1);
        gain.gain.setValueAtTime(0.12, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      }
      break;
    }
    case 'schwoz_laugh': {
      // Cheerful bouncy cartoon chuckle ("je-je-je-je-je!")
      const notes = [390, 460, 420, 500, 440, 530];
      notes.forEach((freq, i) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1100, now + i * 0.14);
        filter.Q.setValueAtTime(2.2, now + i * 0.14);
        const t = now + i * 0.14;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.22, t + 0.05);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.11);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.13);
      });
      break;
    }
    case 'frankini_laugh': {
      // Mischievous high-pitched villain giggle ("ji-ji-ji-ja-ja!")
      const notes = [560, 680, 620, 740, 660, 790, 580];
      notes.forEach((freq, i) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1450, now + i * 0.115);
        filter.Q.setValueAtTime(3.2, now + i * 0.115);
        const t = now + i * 0.115;
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.82, t + 0.09);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + 0.11);
      });
      break;
    }
    case 'schwoz_grumble': {
      // Comical low grumpy growl ("grrr-mmm-ugh!")
      const segments = [
        { start: 0, dur: 0.24, f0: 155, f1: 112 },
        { start: 0.26, dur: 0.34, f0: 132, f1: 82 },
      ];
      segments.forEach((seg) => {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        const gain = audioCtx.createGain();
        const t = now + seg.start;
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(seg.f0, t);
        osc.frequency.linearRampToValueAtTime(seg.f1, t + seg.dur);
        lfo.frequency.setValueAtTime(24, t);
        lfoGain.gain.setValueAtTime(14, t);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(480, t);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + seg.dur);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        lfo.start(t);
        osc.stop(t + seg.dur + 0.02);
        lfo.stop(t + seg.dur + 0.02);
      });
      break;
    }
    case 'splash': {
      // Filtered noise burst + rising water plop for jumping into jacuzzi
      const bufferSize = Math.floor(audioCtx.sampleRate * 0.45);
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900, now);
      filter.frequency.exponentialRampToValueAtTime(280, now + 0.42);
      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);
      noise.start(now);
      break;
    }
  }
}
