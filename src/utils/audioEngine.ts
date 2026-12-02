// Procedural Web Audio API sound effects & GTA-inspired chill synth background loop
// Works 100% offline in mobile APKs without external audio files.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicTimer: number | null = null;
  private musicStep: number = 0;
  private isPlayingMusic: boolean = false;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock() {
    this.ensureContext();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (nextMuted) {
      this.stopMusic();
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume: number = 0.08,
    delay: number = 0,
    slideToFreq?: number
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, slideToFreq),
        now + duration
      );
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSplashSting() {
    this.playTone(110, 0.7, 'triangle', 0.1, 0);
    this.playTone(220, 0.65, 'sine', 0.08, 0.06);
    this.playTone(329.63, 0.55, 'sine', 0.07, 0.14);
    this.playTone(440, 0.8, 'triangle', 0.07, 0.24);
  }

  public playClick() {
    this.playTone(540, 0.07, 'triangle', 0.06, 0, 320);
  }

  public playCoin() {
    this.playTone(880, 0.1, 'sine', 0.08, 0);
    this.playTone(1318.5, 0.22, 'sine', 0.08, 0.08);
  }

  public playDialogueBlip(pitchOffset = 0) {
    const base = 360 + pitchOffset + (Math.random() * 40 - 20);
    this.playTone(base, 0.075, 'triangle', 0.055, 0, base * 1.12);
  }

  public playReactionSound(kind: 'happy' | 'shocked') {
    if (kind === 'happy') {
      this.playTone(523.25, 0.14, 'sine', 0.08, 0);
      this.playTone(659.25, 0.16, 'sine', 0.08, 0.08);
      this.playTone(783.99, 0.28, 'triangle', 0.08, 0.16);
    } else {
      this.playTone(440, 0.12, 'sawtooth', 0.06, 0, 290);
      this.playTone(293.66, 0.25, 'triangle', 0.08, 0.1, 196);
    }
  }

  private lastOverheardAt = 0;

  public speakOverheardLine(text: string, speaker: string) {
    if (this.muted || typeof window === 'undefined') return;
    const now = Date.now();
    if (now - this.lastOverheardAt < 1800) return;
    const isFemale =
      speaker === 'Alina' ||
      speaker === 'Maya' ||
      speaker === 'Zara' ||
      speaker.includes('सब्बो') ||
      speaker.includes('Sabbo') ||
      speaker.includes('अलीना') ||
      speaker.includes('Alina') ||
      speaker.includes('दुल्हन');
    const isHindi = /[\u0900-\u097F]/.test(text);
    this.playDialogueBlip(isFemale ? 90 : -30);
    try {
      if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        if (window.speechSynthesis.speaking) return;
        this.lastOverheardAt = now;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = isHindi ? 'hi-IN' : 'en-IN';
        utter.rate = isHindi ? 1.02 : 1.05;
        utter.pitch = isFemale ? 1.24 : 0.94;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Gracefully ignore when speechSynthesis is unavailable
    }
  }

  public speakLine(text: string, speaker: string) {
    if (this.muted || typeof window === 'undefined') return;
    const isFemale =
      speaker === 'Alina' ||
      speaker === 'Maya' ||
      speaker === 'Zara' ||
      speaker.includes('Sabbo') ||
      speaker.includes('सब्बो') ||
      speaker.includes('Bride') ||
      speaker.includes('Alina') ||
      speaker.includes('अलीना') ||
      speaker.includes('दुल्हन');
    const isHindi = /[\u0900-\u097F]/.test(text);
    this.playDialogueBlip(isFemale ? 120 : -40);
    try {
      if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = isHindi ? 'hi-IN' : 'en-IN';
        utter.rate = isHindi ? 1.0 : 1.05;
        utter.pitch = isFemale ? 1.25 : 0.92;
        utter.volume = 0.85;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Gracefully ignore when speechSynthesis is unavailable
    }
  }

  public playPhoneRing() {
    this.playTone(659.25, 0.12, 'sine', 0.07, 0);
    this.playTone(783.99, 0.12, 'sine', 0.07, 0.12);
    this.playTone(1046.5, 0.25, 'sine', 0.08, 0.24);
  }

  public playDoor() {
    this.playTone(140, 0.16, 'triangle', 0.09, 0, 75);
    this.playTone(220, 0.12, 'sine', 0.05, 0.08);
  }

  public playNewYearFirework() {
    this.playTone(220, 0.28, 'sawtooth', 0.04, 0, 680);
    this.playTone(987.77, 0.2, 'sine', 0.07, 0.26);
    this.playTone(1174.66, 0.22, 'sine', 0.07, 0.34);
    this.playTone(1567.98, 0.35, 'triangle', 0.07, 0.42);
  }

  public playCarStart() {
    this.playTone(75, 0.25, 'sawtooth', 0.06, 0, 145);
    this.playTone(110, 0.2, 'triangle', 0.05, 0.18, 92);
  }

  public playCrash() {
    this.playTone(95, 0.32, 'sawtooth', 0.14, 0, 32);
    this.playTone(185, 0.2, 'square', 0.1, 0.03, 45);
    this.playTone(620, 0.15, 'triangle', 0.06, 0.05, 190);
  }

  public playWaterShower() {
    this.playTone(420, 0.22, 'sine', 0.04, 0, 640);
    this.playTone(540, 0.28, 'triangle', 0.03, 0.12, 380);
  }

  public playRomanticChime() {
    this.playTone(523.25, 0.35, 'sine', 0.07, 0);
    this.playTone(659.25, 0.4, 'sine', 0.07, 0.12);
    this.playTone(783.99, 0.5, 'triangle', 0.07, 0.24);
    this.playTone(1046.5, 0.65, 'sine', 0.06, 0.38);
  }

  public playWeddingCelebration() {
    this.playTone(392, 0.28, 'triangle', 0.08, 0);
    this.playTone(493.88, 0.28, 'triangle', 0.08, 0.14);
    this.playTone(587.33, 0.35, 'sine', 0.09, 0.28);
    this.playTone(783.99, 0.65, 'sine', 0.09, 0.44);
  }

  public playGunshot(type: 'pistol' | 'rifle' | 'fists' = 'pistol') {
    if (type === 'fists') {
      this.playTone(145, 0.09, 'triangle', 0.09, 0, 55);
      return;
    }
    if (type === 'rifle') {
      this.playTone(220, 0.11, 'sawtooth', 0.12, 0, 48);
      this.playTone(760, 0.06, 'square', 0.06, 0, 140);
      return;
    }
    this.playTone(260, 0.14, 'sawtooth', 0.12, 0, 52);
    this.playTone(620, 0.07, 'triangle', 0.06, 0.01, 120);
  }

  public playSirenBlip(kind: 'police' | 'ambulance') {
    if (kind === 'police') {
      this.playTone(660, 0.16, 'square', 0.035, 0, 880);
      this.playTone(880, 0.16, 'square', 0.035, 0.16, 660);
    } else {
      this.playTone(520, 0.22, 'triangle', 0.04, 0, 740);
      this.playTone(740, 0.22, 'triangle', 0.04, 0.22, 520);
    }
  }

  public playHealChime() {
    this.playTone(523.25, 0.16, 'sine', 0.07, 0);
    this.playTone(659.25, 0.18, 'sine', 0.07, 0.1);
    this.playTone(783.99, 0.28, 'triangle', 0.08, 0.2);
  }

  public playFootstep() {
    this.playTone(105 + Math.random() * 25, 0.045, 'triangle', 0.035, 0, 62);
  }

  public playKitchenChopAndSizzle() {
    this.playTone(320, 0.05, 'square', 0.04, 0, 140);
    this.playTone(340, 0.05, 'square', 0.04, 0.14, 150);
    this.playTone(1150, 0.24, 'sawtooth', 0.02, 0.26, 780);
  }

  public playSweepAndClean() {
    this.playTone(460, 0.16, 'triangle', 0.03, 0, 240);
    this.playTone(520, 0.16, 'triangle', 0.03, 0.18, 260);
  }

  public playToiletFlush() {
    this.playTone(280, 0.28, 'sawtooth', 0.045, 0, 520);
    this.playTone(420, 0.48, 'sine', 0.05, 0.16, 175);
  }

  public playBirdsMorning() {
    this.playTone(1680, 0.09, 'sine', 0.03, 0, 2240);
    this.playTone(1950, 0.1, 'sine', 0.03, 0.14, 2480);
    this.playTone(1580, 0.12, 'sine', 0.025, 0.3, 2100);
  }

  public playCricketsNight() {
    for (let i = 0; i < 4; i++) {
      this.playTone(3250, 0.045, 'sine', 0.015, i * 0.08, 3450);
    }
  }

  public playTrainHorn() {
    this.playTone(233.08, 0.55, 'sawtooth', 0.08, 0, 228);
    this.playTone(293.66, 0.55, 'sawtooth', 0.07, 0.02, 288);
    this.playTone(233.08, 0.45, 'sawtooth', 0.075, 0.65, 220);
  }

  public playRailChug() {
    this.playTone(95, 0.08, 'triangle', 0.06, 0, 58);
    this.playTone(112, 0.08, 'triangle', 0.05, 0.12, 65);
    this.playTone(92, 0.09, 'triangle', 0.055, 0.28, 55);
  }

  public playTicketPrint() {
    this.playTone(960, 0.07, 'square', 0.05, 0);
    this.playTone(1180, 0.07, 'square', 0.05, 0.11);
    this.playTone(720, 0.14, 'triangle', 0.05, 0.22, 480);
  }

  public playDjDholBeat() {
    this.playTone(98, 0.14, 'triangle', 0.11, 0, 56);
    this.playTone(146, 0.1, 'sine', 0.08, 0.14, 92);
    this.playTone(98, 0.16, 'triangle', 0.11, 0.26, 54);
    this.playTone(392, 0.14, 'sawtooth', 0.05, 0.28, 440);
  }

  public playCameraShutter() {
    this.playTone(1240, 0.045, 'square', 0.07, 0, 320);
    this.playTone(860, 0.05, 'triangle', 0.06, 0.05, 220);
  }

  public playBaratDholAndShehnai() {
    // Festive Barat Dhol rhythm + Shehnai celebratory notes
    this.playTone(94, 0.14, 'triangle', 0.12, 0, 52);
    this.playTone(144, 0.1, 'sine', 0.09, 0.13, 90);
    this.playTone(94, 0.15, 'triangle', 0.12, 0.25, 50);
    this.playTone(587.33, 0.22, 'sawtooth', 0.04, 0.08, 659.25);
    this.playTone(659.25, 0.24, 'sawtooth', 0.04, 0.3, 783.99);
    this.playTone(783.99, 0.34, 'triangle', 0.05, 0.52, 880);
  }

  public playFireworkCracker() {
    this.playTone(260, 0.32, 'sawtooth', 0.045, 0, 920);
    this.playTone(140, 0.18, 'square', 0.09, 0.32, 42);
    this.playTone(1180, 0.12, 'triangle', 0.06, 0.35, 380);
    this.playTone(1480, 0.14, 'sine', 0.06, 0.43, 520);
    this.playTone(980, 0.16, 'triangle', 0.055, 0.52, 310);
  }

  public playVehicleHorn(kind: 'car' | 'bike' | 'tractor' | 'auto' = 'car') {
    if (kind === 'bike') {
      this.playTone(680, 0.12, 'square', 0.06, 0, 660);
      this.playTone(680, 0.14, 'square', 0.06, 0.15, 650);
      return;
    }
    if (kind === 'tractor') {
      this.playTone(185, 0.28, 'sawtooth', 0.08, 0, 178);
      this.playTone(220, 0.28, 'sawtooth', 0.06, 0, 212);
      return;
    }
    if (kind === 'auto') {
      this.playTone(520, 0.1, 'triangle', 0.08, 0, 480);
      this.playTone(430, 0.14, 'triangle', 0.08, 0.12, 390);
      return;
    }
    // Dual-tone luxury car horn
    this.playTone(392, 0.24, 'sawtooth', 0.055, 0, 388);
    this.playTone(493.88, 0.24, 'sawtooth', 0.055, 0, 490);
  }

  public announceTrainHindi(text: string) {
    this.playTone(587.33, 0.14, 'sine', 0.06, 0);
    this.playTone(880, 0.2, 'sine', 0.06, 0.14);
    this.speakLine(text, 'Station Announcer');
  }

  private radioTimer: number | null = null;
  private radioStep: number = 0;
  private radioStation: 'off' | 'desi_beats' | 'shaadi_dj_fm' | 'retro_bollywood' = 'off';

  public getRadioStation() {
    return this.radioStation;
  }

  public setRadioStation(station: 'off' | 'desi_beats' | 'shaadi_dj_fm' | 'retro_bollywood') {
    this.radioStation = station;
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    if (station === 'off' || this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.radioStep = 0;
    const patterns: Record<
      Exclude<typeof station, 'off'>,
      { intervalMs: number; bass: number[]; lead: number[]; leadWave: OscillatorType }
    > = {
      desi_beats: {
        intervalMs: 220,
        bass: [110, 0, 110, 146.83, 98, 0, 110, 130.81],
        lead: [440, 523.25, 587.33, 0, 659.25, 587.33, 523.25, 440],
        leadWave: 'triangle',
      },
      shaadi_dj_fm: {
        intervalMs: 195,
        bass: [98, 146.83, 98, 146.83, 110, 164.81, 110, 146.83],
        lead: [587.33, 659.25, 783.99, 659.25, 880, 783.99, 659.25, 587.33],
        leadWave: 'sawtooth',
      },
      retro_bollywood: {
        intervalMs: 270,
        bass: [130.81, 0, 164.81, 0, 146.83, 0, 110, 0],
        lead: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440],
        leadWave: 'sine',
      },
    };
    const cfg = patterns[station];
    this.radioTimer = window.setInterval(() => {
      if (this.muted || this.radioStation !== station) return;
      const idx = this.radioStep % cfg.bass.length;
      const b = cfg.bass[idx];
      const l = cfg.lead[idx];
      if (b > 0) {
        this.playTone(b, 0.16, 'triangle', 0.05, 0, b * 0.72);
      }
      if (l > 0) {
        this.playTone(l, 0.18, cfg.leadWave, 0.032, 0.02);
      }
      this.radioStep += 1;
    }, cfg.intervalMs);
  }

  public startMusic() {
    if (this.muted || this.isPlayingMusic) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.isPlayingMusic = true;

    // Chill West-Coast GTA synth groove (16-step loop at ~100 BPM = 300ms per eighth note)
    const bassNotes = [
      110, 0, 110, 130.81,
      98, 0, 98, 110,
      87.31, 0, 87.31, 98,
      82.41, 0, 98, 110,
    ];
    const leadNotes = [
      440, 0, 523.25, 0,
      392, 0, 440, 0,
      349.23, 0, 392, 0,
      329.63, 392, 440, 0,
    ];

    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.isPlayingMusic) return;
      const step = this.musicStep % 16;
      const bass = bassNotes[step];
      const lead = leadNotes[step];

      if (bass > 0) {
        this.playTone(bass, 0.24, 'triangle', 0.04);
      }
      if (lead > 0 && step % 2 === 0) {
        this.playTone(lead, 0.28, 'sine', 0.025, 0.02);
      }
      this.musicStep += 1;
    }, 300);
  }

  public stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
