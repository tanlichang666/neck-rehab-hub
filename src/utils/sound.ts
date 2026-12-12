/**
 * 温和柔和的本地 Web Audio API 声效提示器（零外链依赖，全球各地瞬时可用）
 */
class CalmAudioEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  public voiceEnabled = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  private playTone(freq: number, duration: number, volume = 0.08, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPhaseStart() {
    this.playTone(392.0, 0.35, 0.065); // G4
  }

  playHoldCue() {
    this.playTone(523.25, 0.45, 0.07); // C5
  }

  playHoldTick() {
    this.playTone(587.33, 0.14, 0.03); // gentle D5 tick
  }

  playReturnCue() {
    this.playTone(440.0, 0.35, 0.055); // A4
  }

  playRepDone() {
    this.playTone(523.25, 0.25, 0.055);
    this.playTone(659.25, 0.35, 0.055, 0.12);
  }

  playNodeComplete() {
    // Serene warm pentatonic triad
    this.playTone(392.0, 0.45, 0.06, 0);
    this.playTone(493.88, 0.45, 0.06, 0.12);
    this.playTone(587.33, 0.65, 0.07, 0.24);
  }

  playSequenceComplete() {
    const notes = [392.0, 440.0, 523.25, 659.25];
    notes.forEach((n, idx) => this.playTone(n, 0.7, 0.06, idx * 0.14));
  }

  speak(text: string) {
    if (this.muted || !this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 0.92;
      utter.pitch = 1.0;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if speech synthesis is unavailable
    }
  }
}

export const calmAudio = new CalmAudioEngine();
