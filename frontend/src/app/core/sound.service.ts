import { Injectable, signal } from '@angular/core';

export type SoundKind =
  | 'correct'
  | 'wrong'
  | 'level'
  | 'coin'
  | 'click'
  | 'attack'
  | 'hurt'
  | 'victory'
  | 'combo'
  | 'critical'
  | 'defeat';

const SOUND_KEY = 'codequest_sound';

interface Note {
  frequency: number;
  delay: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
}

const NOTES: Record<SoundKind, Note[]> = {
  correct: [
    { frequency: 660, delay: 0, duration: 0.1, type: 'triangle' },
    { frequency: 880, delay: 0.08, duration: 0.14, type: 'triangle' },
  ],
  wrong: [
    { frequency: 220, delay: 0, duration: 0.12, type: 'sawtooth', volume: 0.05 },
    { frequency: 165, delay: 0.1, duration: 0.18, type: 'sawtooth', volume: 0.05 },
  ],
  level: [
    { frequency: 523, delay: 0, duration: 0.12, type: 'triangle' },
    { frequency: 659, delay: 0.1, duration: 0.12, type: 'triangle' },
    { frequency: 784, delay: 0.2, duration: 0.12, type: 'triangle' },
    { frequency: 1047, delay: 0.3, duration: 0.25, type: 'triangle' },
  ],
  coin: [
    { frequency: 988, delay: 0, duration: 0.08, type: 'square', volume: 0.04 },
    { frequency: 1319, delay: 0.07, duration: 0.16, type: 'square', volume: 0.04 },
  ],
  click: [{ frequency: 440, delay: 0, duration: 0.05, type: 'sine', volume: 0.03 }],
  // Golpe del héroe: barrido rápido de agudo a grave, como una espada de luz.
  attack: [
    { frequency: 1320, delay: 0, duration: 0.07, type: 'sawtooth', volume: 0.05 },
    { frequency: 720, delay: 0.05, duration: 0.1, type: 'square', volume: 0.05 },
    { frequency: 320, delay: 0.12, duration: 0.16, type: 'triangle', volume: 0.06 },
  ],
  // Contraataque del guardián: golpe grave y seco.
  hurt: [
    { frequency: 150, delay: 0, duration: 0.16, type: 'sawtooth', volume: 0.07 },
    { frequency: 96, delay: 0.1, duration: 0.24, type: 'square', volume: 0.06 },
  ],
  // Fanfarria de región liberada.
  victory: [
    { frequency: 523, delay: 0, duration: 0.12, type: 'triangle' },
    { frequency: 659, delay: 0.1, duration: 0.12, type: 'triangle' },
    { frequency: 784, delay: 0.2, duration: 0.12, type: 'triangle' },
    { frequency: 1047, delay: 0.3, duration: 0.18, type: 'triangle' },
    { frequency: 1319, delay: 0.46, duration: 0.36, type: 'triangle', volume: 0.1 },
  ],
  // La cadena de ritmo sube de tono: refuerzo inmediato al encadenar aciertos.
  combo: [
    { frequency: 880, delay: 0, duration: 0.06, type: 'square', volume: 0.035 },
    { frequency: 1175, delay: 0.055, duration: 0.09, type: 'square', volume: 0.04 },
  ],
  // Golpe crítico: chispa metálica.
  critical: [
    { frequency: 1568, delay: 0, duration: 0.05, type: 'sawtooth', volume: 0.05 },
    { frequency: 2093, delay: 0.03, duration: 0.07, type: 'square', volume: 0.04 },
    { frequency: 1047, delay: 0.1, duration: 0.16, type: 'triangle', volume: 0.06 },
  ],
  // Derrota del guardián: caída grave y épica.
  defeat: [
    { frequency: 392, delay: 0, duration: 0.18, type: 'sawtooth', volume: 0.06 },
    { frequency: 294, delay: 0.14, duration: 0.2, type: 'sawtooth', volume: 0.06 },
    { frequency: 196, delay: 0.3, duration: 0.4, type: 'triangle', volume: 0.08 },
  ],
};

@Injectable({ providedIn: 'root' })
export class SoundService {
  readonly enabled = signal(localStorage.getItem(SOUND_KEY) !== 'off');
  private context?: AudioContext;

  toggle(): void {
    const next = !this.enabled();
    this.enabled.set(next);
    localStorage.setItem(SOUND_KEY, next ? 'on' : 'off');
    if (next) this.play('click');
  }

  play(kind: SoundKind): void {
    if (!this.enabled()) return;

    try {
      this.context ??= new AudioContext();
      if (this.context.state === 'suspended') void this.context.resume();
      const now = this.context.currentTime;

      for (const note of NOTES[kind]) {
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        const start = now + note.delay;
        const end = start + note.duration;

        oscillator.type = note.type ?? 'sine';
        oscillator.frequency.setValueAtTime(note.frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(note.volume ?? 0.08, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, end);

        oscillator.connect(gain).connect(this.context.destination);
        oscillator.start(start);
        oscillator.stop(end + 0.02);
      }
    } catch {
      // El audio es un extra: si el navegador lo bloquea, el juego sigue.
    }
  }

  /** Vibración corta en móviles compatibles (los que no, la ignoran). */
  pulse(pattern: number | number[] = 18): void {
    if (!this.enabled()) return;
    try {
      // Sin un gesto del usuario el navegador bloquea la vibración y deja un
      // error en consola. Si no hay gesto activo, simplemente no vibramos.
      const activation = (navigator as Navigator & { userActivation?: { isActive: boolean } })
        .userActivation;
      if (activation && !activation.isActive) return;
      navigator.vibrate?.(pattern);
    } catch {
      // La vibración también es opcional.
    }
  }
}
