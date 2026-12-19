import type { HornPresetKey } from './config';
import {
  MUSIC_TRACK_FILES,
  VOICES_BASE_URL,
  getVoiceClipFileName,
  getVoiceClipUrl,
  type MusicScene,
  type VoiceEventKey,
} from './voices';

/**
 * Synthétiseur audio Web Audio API + lecteur des pistes MP3 dans public/voices/.
 * Inclut :
 * - Les musiques d'ambiance Menu / Découverte (menu_music.mp3) et Garage (garage_music.mp3)
 * - La lecture prioritaire des répliques malgaches enregistrées (.mp3) avec secours TTS
 * - Le moteur diesel, le crissement des pneus, 3 klaxons de Tana, la radio Salegy et le compte à rebours Blur
 */
export class TanaAudioEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private initialized = false;
  private engineVol = 0.8;
  private voiceVol = 0.95;
  private radioVol = 0.55;
  private radioEnabled = true;
  private radioTimer: number | null = null;
  private radioStep = 0;

  private availableVoiceFiles = new Set<string>();
  private manifestLoaded = false;
  private manifestLoading: Promise<void> | null = null;
  private voiceBufferCache = new Map<string, AudioBuffer | null>();
  private currentVoiceSource: AudioBufferSourceNode | null = null;
  private currentVoicePriority: 0 | 1 | 2 | 3 = 0;

  private currentMusicScene: MusicScene = 'off';
  private musicAudioEl: HTMLAudioElement | null = null;
  private musicFadeTimer: number | null = null;
  private musicActiveFile: string | null = null;
  private musicTargetVolume = 0.42;

  private engineOsc: OscillatorNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;

  private skidGain: GainNode | null = null;
  private skidFilter: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isRadioEnabled(): boolean {
    return this.radioEnabled;
  }

  public setMix(mix: { engineVol: number; voiceVol: number; radioVol: number; radioEnabled: boolean }): void {
    this.engineVol = Math.max(0, Math.min(1, mix.engineVol));
    this.voiceVol = Math.max(0, Math.min(1, mix.voiceVol));
    this.radioVol = Math.max(0, Math.min(1, mix.radioVol));
    this.radioEnabled = mix.radioEnabled;
    this.musicTargetVolume = Math.max(0.08, Math.min(0.85, 0.52 * this.radioVol + 0.14));
    if (!this.radioEnabled || !this.enabled) {
      this.stopRadioLoop();
      this.stopMusicLoop(true);
    } else if (this.currentMusicScene !== 'off') {
      this.applyMusicVolumeImmediate();
      if (this.musicAudioEl && this.musicAudioEl.paused) {
        this.tryPlayMusicElement();
      }
    }
  }

  public toggleRadio(): boolean {
    this.radioEnabled = !this.radioEnabled;
    if (!this.radioEnabled) {
      this.stopRadioLoop();
      this.stopMusicLoop(true);
    } else if (this.currentMusicScene !== 'off' && this.enabled) {
      this.setMusicScene(this.currentMusicScene);
    }
    return this.radioEnabled;
  }

  /** Charge la liste des fichiers audio présents dans public/voices/ (aucune erreur 404). */
  public loadVoicesManifest(): Promise<void> {
    if (this.manifestLoaded || typeof window === 'undefined' || typeof fetch === 'undefined') {
      return Promise.resolve();
    }
    if (this.manifestLoading) return this.manifestLoading;
    this.manifestLoading = fetch(`${VOICES_BASE_URL}/manifest.json`, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : { files: [] }))
      .then((data: { files?: string[] }) => {
        if (Array.isArray(data.files)) {
          data.files.forEach((f) => this.availableVoiceFiles.add(f));
        }
        this.manifestLoaded = true;
        if (this.currentMusicScene !== 'off' && this.enabled && this.radioEnabled) {
          this.setMusicScene(this.currentMusicScene);
        }
      })
      .catch(() => {
        this.manifestLoaded = true;
      })
      .finally(() => {
        this.manifestLoading = null;
      });
    return this.manifestLoading;
  }

  public getLoadedCustomVoiceCount(): number {
    let count = 0;
    this.availableVoiceFiles.forEach((f) => {
      if (f !== MUSIC_TRACK_FILES.menu && f !== MUSIC_TRACK_FILES.garage) {
        count++;
      }
    });
    return count;
  }

  private clearMusicFade(): void {
    if (this.musicFadeTimer !== null) {
      clearInterval(this.musicFadeTimer);
      this.musicFadeTimer = null;
    }
  }

  private applyMusicVolumeImmediate(): void {
    if (!this.musicAudioEl) return;
    this.musicAudioEl.volume = Math.max(0, Math.min(1, this.musicTargetVolume));
  }

  private tryPlayMusicElement(): void {
    if (!this.musicAudioEl || !this.enabled || !this.radioEnabled || this.currentMusicScene === 'off') return;
    this.musicAudioEl.play().catch(() => {
      // Autoplay bloqué avant le premier clic/touche — sera relancé automatiquement à l'interaction suivante
    });
  }

  public unlockAmbientMusic(): void {
    if (!this.enabled || !this.radioEnabled || this.currentMusicScene === 'off') return;
    if (this.musicAudioEl && this.musicAudioEl.paused) {
      this.tryPlayMusicElement();
    } else if (!this.musicAudioEl) {
      this.setMusicScene(this.currentMusicScene);
    }
  }

  private fadeMusicTo(target: number, durationMs = 280, pauseAtZero = false): void {
    if (!this.musicAudioEl || typeof window === 'undefined') return;
    this.clearMusicFade();
    const el = this.musicAudioEl;
    const startVol = el.volume;
    const steps = Math.max(1, Math.round(durationMs / 25));
    let step = 0;
    this.musicFadeTimer = window.setInterval(() => {
      step++;
      const t = Math.min(1, step / steps);
      el.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * t));
      if (t >= 1) {
        this.clearMusicFade();
        if (pauseAtZero && target <= 0.001) {
          el.pause();
        }
      }
    }, 25);
  }

  private stopMusicLoop(fade = false): void {
    if (!this.musicAudioEl) return;
    if (fade) {
      this.fadeMusicTo(0, 220, true);
    } else {
      this.clearMusicFade();
      this.musicAudioEl.pause();
      this.musicAudioEl.volume = 0;
    }
  }

  /**
   * Lance la musique d'ambiance adaptée à l'écran :
   * - 'menu'   → /voices/menu_music.mp3 (thème découverte & choix de trajet)
   * - 'garage' → /voices/garage_music.mp3 (thème atelier garage)
   * - 'off'    → arrêt doux (pendant la course, la radio Salegy prend le relais)
   */
  public setMusicScene(scene: MusicScene): void {
    this.currentMusicScene = scene;
    if (typeof window === 'undefined') return;

    if (scene === 'off' || !this.enabled || !this.radioEnabled) {
      this.stopMusicLoop(true);
      return;
    }

    const fileName = scene === 'garage' ? MUSIC_TRACK_FILES.garage : MUSIC_TRACK_FILES.menu;
    // Autorise la lecture directe même si le manifest est encore en cours de chargement
    if (this.manifestLoaded && !this.availableVoiceFiles.has(fileName)) {
      this.stopMusicLoop(true);
      return;
    }

    const src = `${VOICES_BASE_URL}/${fileName}`;
    if (!this.musicAudioEl) {
      this.musicAudioEl = new Audio(src);
      this.musicAudioEl.loop = true;
      this.musicAudioEl.preload = 'auto';
      this.musicAudioEl.volume = 0;
      this.musicActiveFile = fileName;
    } else if (this.musicActiveFile !== fileName) {
      this.clearMusicFade();
      this.musicAudioEl.pause();
      this.musicAudioEl.src = src;
      this.musicAudioEl.currentTime = 0;
      this.musicAudioEl.volume = 0;
      this.musicActiveFile = fileName;
    }

    this.musicTargetVolume = Math.max(
      0.08,
      Math.min(0.85, (scene === 'garage' ? 0.44 : 0.48) * this.radioVol + 0.14)
    );
    this.tryPlayMusicElement();
    this.fadeMusicTo(this.musicTargetVolume, 360, false);
  }

  /** Petit effet sonore d'interface façon jeu de course lors des choix dans le menu / garage. */
  public playMenuSelect(kind: 'select' | 'route' | 'buy' | 'error' = 'select'): void {
    this.init();
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    if (kind === 'route') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(392, now);
      osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.08);
      gain.gain.setValueAtTime(0.085, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    } else if (kind === 'buy') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.055);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    } else if (kind === 'error') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(135, now + 0.12);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.045);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    }
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.21);
  }

  public init(): void {
    if (typeof window === 'undefined') return;
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.initialized = true;

    // Buffer de bruit blanc pour crissement & explosions
    const bufferSize = this.ctx.sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Moteur diesel continu
    this.engineOsc = this.ctx.createOscillator();
    this.engineSubOsc = this.ctx.createOscillator();
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineGain = this.ctx.createGain();

    this.engineOsc.type = 'sawtooth';
    this.engineSubOsc.type = 'triangle';
    this.engineOsc.frequency.value = 42;
    this.engineSubOsc.frequency.value = 21;

    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 180;
    this.engineGain.gain.value = 0;

    this.engineOsc.connect(this.engineFilter);
    this.engineSubOsc.connect(this.engineFilter);
    this.engineFilter.connect(this.engineGain);
    this.engineGain.connect(this.ctx.destination);

    this.engineOsc.start();
    this.engineSubOsc.start();

    // Crissement de pneus (drift)
    const skidSource = this.ctx.createBufferSource();
    skidSource.buffer = this.noiseBuffer;
    skidSource.loop = true;

    this.skidFilter = this.ctx.createBiquadFilter();
    this.skidFilter.type = 'bandpass';
    this.skidFilter.frequency.value = 1350;
    this.skidFilter.Q.value = 6.5;

    this.skidGain = this.ctx.createGain();
    this.skidGain.gain.value = 0;

    skidSource.connect(this.skidFilter);
    this.skidFilter.connect(this.skidGain);
    this.skidGain.connect(this.ctx.destination);
    skidSource.start();
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.silenceLoops();
      this.stopMusicLoop(false);
    } else if (this.currentMusicScene !== 'off' && this.radioEnabled) {
      this.setMusicScene(this.currentMusicScene);
    }
    return this.enabled;
  }

  public silenceLoops(): void {
    this.stopSpeech();
    this.stopRadioLoop();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.engineGain?.gain.setTargetAtTime(0, now, 0.04);
    this.skidGain?.gain.setTargetAtTime(0, now, 0.04);
  }

  private startRadioLoop(): void {
    if (this.radioTimer !== null || !this.enabled || !this.radioEnabled || !this.initialized || !this.ctx) return;
    if (typeof window === 'undefined') return;
    // Rythme Salegy 6/8 joyeux (~138 BPM en croches)
    const bassNotes = [146.83, 0, 146.83, 196.0, 0, 220.0, 174.61, 0, 174.61, 196.0, 0, 164.81];
    const leadNotes = [587.33, 659.25, 739.99, 0, 587.33, 493.88, 523.25, 587.33, 659.25, 0, 493.88, 440.0];

    this.radioTimer = window.setInterval(() => {
      if (!this.ctx || !this.enabled || !this.radioEnabled || this.radioVol <= 0.01) return;
      const now = this.ctx.currentTime;
      const step = this.radioStep % 12;
      this.radioStep++;
      const vol = this.radioVol;

      // Kick léger Salegy sur les temps 0, 3, 6, 9
      if (step % 3 === 0) {
        const kick = this.ctx.createOscillator();
        const kGain = this.ctx.createGain();
        kick.type = 'sine';
        kick.frequency.setValueAtTime(118, now);
        kick.frequency.exponentialRampToValueAtTime(44, now + 0.09);
        kGain.gain.setValueAtTime(0.08 * vol, now);
        kGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        kick.connect(kGain);
        kGain.connect(this.ctx.destination);
        kick.start(now);
        kick.stop(now + 0.12);
      }

      // Shaker (kayamba) sur contretemps
      if (this.noiseBuffer && (step % 3 === 1 || step % 3 === 2)) {
        const sh = this.ctx.createBufferSource();
        sh.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 5200;
        const sGain = this.ctx.createGain();
        sGain.gain.setValueAtTime(0.018 * vol, now);
        sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        sh.connect(hp);
        hp.connect(sGain);
        sGain.connect(this.ctx.destination);
        sh.start(now);
        sh.stop(now + 0.045);
      }

      // Basse rebondissante
      const bn = bassNotes[step];
      if (bn > 0) {
        const bass = this.ctx.createOscillator();
        const bGain = this.ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(bn, now);
        bGain.gain.setValueAtTime(0.05 * vol, now);
        bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        bass.connect(bGain);
        bGain.connect(this.ctx.destination);
        bass.start(now);
        bass.stop(now + 0.14);
      }

      // Guitare/kabosy sautillante
      const ln = leadNotes[step];
      if (ln > 0) {
        const lead = this.ctx.createOscillator();
        const lp = this.ctx.createBiquadFilter();
        const lGain = this.ctx.createGain();
        lead.type = 'sawtooth';
        lead.frequency.setValueAtTime(ln, now);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2200, now);
        lGain.gain.setValueAtTime(0.022 * vol, now);
        lGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        lead.connect(lp);
        lp.connect(lGain);
        lGain.connect(this.ctx.destination);
        lead.start(now);
        lead.stop(now + 0.12);
      }
    }, 150);
  }

  private stopRadioLoop(): void {
    if (this.radioTimer !== null) {
      clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
  }

  public stopSpeech(): void {
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {
        // Source déjà arrêtée
      }
      this.currentVoiceSource = null;
      this.currentVoicePriority = 0;
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech synthesis errors in restricted environments
    }
  }

  /**
   * Joue le fichier MP3 personnalisé public/voices/<event>_<n>.mp3 s'il existe dans le manifest,
   * sinon bascule automatiquement sur la synthèse vocale malgache/française.
   */
  public playCustomVoice(
    event: VoiceEventKey,
    lineIndex: number,
    text: string,
    priority: 1 | 2 | 3 = 2
  ): void {
    if (!this.enabled) return;
    const fileName = getVoiceClipFileName(event, lineIndex);
    if (!this.availableVoiceFiles.has(fileName) || !this.ctx || !this.initialized) {
      this.speakMalagasy(text, priority);
      return;
    }

    const cached = this.voiceBufferCache.get(fileName);
    if (cached) {
      this.playDecodedVoiceBuffer(cached, priority);
      return;
    }
    if (cached === null) {
      this.speakMalagasy(text, priority);
      return;
    }

    const url = getVoiceClipUrl(event, lineIndex);
    void fetch(url)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error('missing'))))
      .then((buf) => (this.ctx ? this.ctx.decodeAudioData(buf) : Promise.reject(new Error('no-ctx'))))
      .then((audioBuf) => {
        this.voiceBufferCache.set(fileName, audioBuf);
        if (this.enabled) this.playDecodedVoiceBuffer(audioBuf, priority);
      })
      .catch(() => {
        this.voiceBufferCache.set(fileName, null);
        this.speakMalagasy(text, priority);
      });
  }

  private playDecodedVoiceBuffer(buffer: AudioBuffer, priority: 1 | 2 | 3): void {
    if (!this.ctx || !this.enabled) return;
    if (this.currentVoiceSource) {
      if (priority < 2 && this.currentVoicePriority >= priority) return;
      try {
        this.currentVoiceSource.stop();
      } catch {
        // Ignoré si déjà terminé
      }
      this.currentVoiceSource = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignoré
      }
    }
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    gain.gain.value = Math.max(0.05, Math.min(1.25, this.voiceVol * 1.1));
    source.connect(gain);
    gain.connect(this.ctx.destination);
    source.onended = () => {
      if (this.currentVoiceSource === source) {
        this.currentVoiceSource = null;
        this.currentVoicePriority = 0;
      }
    };
    this.currentVoiceSource = source;
    this.currentVoicePriority = priority;
    source.start();
  }

  /**
   * Petit "bip" radio de taxi-be avant chaque réplique du chauffeur malgache.
   */
  public playRadioChirp(priority: 1 | 2 | 3 = 1): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const startFreq = priority === 3 ? 980 : priority === 2 ? 840 : 720;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(startFreq * 1.28, now + 0.055);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.065, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /**
   * Lit une réplique malgache via la synthèse vocale du navigateur (sans API externe).
   * Privilégie une voix malgache ("mg") si installée, sinon française ("fr-FR" / "fr").
   */
  public speakMalagasy(text: string, priority: 1 | 2 | 3 = 2): void {
    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      if (priority >= 2) {
        synth.cancel();
      } else if (synth.speaking) {
        return;
      }

      const utter = new SpeechSynthesisUtterance(text);
      const voices = synth.getVoices();
      const mgVoice = voices.find((v) => /^mg\b/i.test(v.lang));
      const frVoice = voices.find((v) => /^fr(-|_)?FR/i.test(v.lang)) ?? voices.find((v) => /^fr\b/i.test(v.lang));
      const chosen = mgVoice ?? frVoice ?? null;
      if (chosen) {
        utter.voice = chosen;
        utter.lang = chosen.lang;
      } else {
        utter.lang = 'fr-FR';
      }

      utter.rate = priority === 3 ? 1.15 : 1.1;
      utter.pitch = priority === 3 ? 1.12 : 1.05;
      utter.volume = Math.max(0.05, Math.min(1, this.voiceVol));
      synth.speak(utter);
    } catch {
      // Ne bloque jamais le jeu si la synthèse vocale est indisponible
    }
  }

  public updateContinuous(speedRatio: number, isDrifting: boolean, isRunning: boolean): void {
    if (!this.initialized || !this.ctx || !this.engineGain || !this.skidGain) return;
    const now = this.ctx.currentTime;

    if (!this.enabled || !isRunning) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.06);
      this.skidGain.gain.setTargetAtTime(0, now, 0.06);
      this.stopRadioLoop();
      return;
    }

    if (this.radioEnabled) {
      this.startRadioLoop();
    } else {
      this.stopRadioLoop();
    }

    const clamped = Math.max(0, Math.min(1.4, speedRatio));
    const baseFreq = 38 + clamped * 68;
    this.engineOsc?.frequency.setTargetAtTime(baseFreq, now, 0.06);
    this.engineSubOsc?.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
    this.engineFilter?.frequency.setTargetAtTime(150 + clamped * 320, now, 0.06);
    this.engineGain.gain.setTargetAtTime((0.065 + clamped * 0.065) * this.engineVol, now, 0.08);

    const targetSkid = isDrifting && clamped > 0.25 ? 0.085 * this.engineVol : 0.0;
    this.skidGain.gain.setTargetAtTime(targetSkid, now, 0.05);
  }

  /**
   * Battement électronique façon Blur pour 3, 2, 1 :
   * - Kick/sub-bass punchy qui descend légèrement en fréquence
   * - Double oscillateur synthétique métallique qui monte en tension (3 -> 2 -> 1)
   * - Léger écho haute fréquence pour un effet arène électrique
   */
  public playCountdownTick(step: '3' | '2' | '1'): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    // Escalade subtile de hauteur entre 3, 2 et 1
    const baseNote = step === '3' ? 440 : step === '2' ? 493.88 : 587.33; // A4 -> B4 -> D5
    const subStart = step === '3' ? 145 : step === '2' ? 158 : 176;

    // 1. Sub kick électronique
    const kick = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kick.type = 'sine';
    kick.frequency.setValueAtTime(subStart, now);
    kick.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    kickGain.gain.setValueAtTime(0.32, now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    kick.connect(kickGain);
    kickGain.connect(this.ctx.destination);
    kick.start(now);
    kick.stop(now + 0.24);

    // 2. Chime synthétique tranchant (double oscillateur désaccordé)
    const leadA = this.ctx.createOscillator();
    const leadB = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const leadGain = this.ctx.createGain();

    leadA.type = 'sawtooth';
    leadB.type = 'triangle';
    leadA.frequency.setValueAtTime(baseNote, now);
    leadB.frequency.setValueAtTime(baseNote * 1.006, now); // léger chorus

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(baseNote * 3.2, now);
    filter.frequency.exponentialRampToValueAtTime(baseNote * 1.3, now + 0.28);
    filter.Q.value = 1.6;

    leadGain.gain.setValueAtTime(0.001, now);
    leadGain.gain.linearRampToValueAtTime(0.18, now + 0.012);
    leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    leadA.connect(filter);
    leadB.connect(filter);
    filter.connect(leadGain);
    leadGain.connect(this.ctx.destination);

    leadA.start(now);
    leadB.start(now);
    leadA.stop(now + 0.36);
    leadB.stop(now + 0.36);

    // 3. Ping harmonique façon néon Blur (écho court)
    const ping = this.ctx.createOscillator();
    const pingGain = this.ctx.createGain();
    ping.type = 'sine';
    ping.frequency.setValueAtTime(baseNote * 2, now + 0.04);
    pingGain.gain.setValueAtTime(0.001, now + 0.04);
    pingGain.gain.linearRampToValueAtTime(0.075, now + 0.055);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    ping.connect(pingGain);
    pingGain.connect(this.ctx.destination);
    ping.start(now + 0.04);
    ping.stop(now + 0.44);
  }

  /**
   * Départ explosif "GO !" façon Blur :
   * accord majeur lumineux + impact grave + sweep de nitro.
   */
  public playCountdownGo(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;

    // 1. Sub drop puissant
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(210, now);
    sub.frequency.exponentialRampToValueAtTime(38, now + 0.36);
    subGain.gain.setValueAtTime(0.38, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    sub.connect(subGain);
    subGain.connect(this.ctx.destination);
    sub.start(now);
    sub.stop(now + 0.45);

    // 2. Accord arcade D majeur (D5, F#5, A5, D6)
    const chord = [587.33, 739.99, 880.0, 1174.66];
    chord.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = idx === 3 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.01, now + 0.55);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3400, now);
      filter.frequency.exponentialRampToValueAtTime(950, now + 0.68);

      const peak = idx === 3 ? 0.12 : 0.085;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.75);
    });

    // 3. Souffle turbo (bruit filtré montant)
    if (this.noiseBuffer) {
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, now);
      bp.frequency.exponentialRampToValueAtTime(2800, now + 0.35);
      bp.Q.value = 1.4;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.11, now + 0.04);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(this.ctx.destination);
      noise.start(now);
      noise.stop(now + 0.48);
    }
  }

  public playHorn(preset: HornPresetKey = 'classic'): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes =
      preset === 'air'
        ? [
            { freq1: 196.0, freq2: 246.94, start: now, dur: 0.42 },
            { freq1: 196.0, freq2: 246.94, start: now + 0.46, dur: 0.22 },
          ]
        : preset === 'melody'
          ? [
              { freq1: 523.25, freq2: 659.25, start: now, dur: 0.1 },
              { freq1: 587.33, freq2: 739.99, start: now + 0.11, dur: 0.1 },
              { freq1: 659.25, freq2: 783.99, start: now + 0.22, dur: 0.1 },
              { freq1: 783.99, freq2: 987.77, start: now + 0.34, dur: 0.22 },
            ]
          : [
              { freq1: 523.25, freq2: 659.25, start: now, dur: 0.14 },
              { freq1: 415.3, freq2: 523.25, start: now + 0.17, dur: 0.24 },
            ];

    notes.forEach((n) => {
      if (!this.ctx) return;
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      oscA.type = 'sawtooth';
      oscB.type = preset === 'air' ? 'triangle' : 'square';
      oscA.frequency.setValueAtTime(n.freq1, n.start);
      oscB.frequency.setValueAtTime(n.freq2, n.start);

      gain.gain.setValueAtTime(0.001, n.start);
      gain.gain.exponentialRampToValueAtTime(preset === 'air' ? 0.18 : 0.14, n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, n.start + n.dur);

      oscA.connect(gain);
      oscB.connect(gain);
      gain.connect(this.ctx.destination);

      oscA.start(n.start);
      oscB.start(n.start);
      oscA.stop(n.start + n.dur + 0.02);
      oscB.stop(n.start + n.dur + 0.02);
    });
  }

  public playBoardingChime(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const tones = [659.25, 987.77, 1318.51];
    tones.forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + i * 0.055;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playPotholeBump(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.14);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playPauseToggle(opening: boolean): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    if (opening) {
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.1);
    } else {
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(560, now + 0.1);
    }
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public playShockwave(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.55);

    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  public playMissile(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.35);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playExplosion(): void {
    if (!this.enabled || !this.initialized || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(650, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + 0.65);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start(now);
    noise.stop(now + 0.7);
  }

  public playBonus(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const freqs = [587.33, 880, 1174.66];

    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const t = now + idx * 0.06;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.13, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.2);
    });
  }

  public playCrash(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.18);

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  /**
   * Grande fanfare d'arrivée VICTOIRE (1er place) :
   * impact sub-bass + double corne d'air de stade + fanfare cuivrée ascendante + ovation foule.
   */
  public playVictoryFanfare(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Sub-bass impact de franchissement de ligne
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(160, now);
    sub.frequency.exponentialRampToValueAtTime(34, now + 0.65);
    subGain.gain.setValueAtTime(0.45, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.75);

    // 2. Double coup de klaxon pneumatique de bus victorieux
    [0.02, 0.34].forEach((offset, i) => {
      const t = now + offset;
      const dur = i === 0 ? 0.24 : 0.68;
      [220, 277.18, 329.63].forEach((f) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, t);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1850, t);
        lp.frequency.exponentialRampToValueAtTime(750, t + dur);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.085, t + 0.025);
        g.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + dur + 0.04);
      });
    });

    // 3. Fanfare cuivrée ascendante (D5 -> F#5 -> A5 -> D6 -> E6 -> F#6)
    const melody = [
      { f: 587.33, t: 0.0, d: 0.22, p: 0.12 },
      { f: 739.99, t: 0.16, d: 0.22, p: 0.12 },
      { f: 880.0, t: 0.32, d: 0.28, p: 0.14 },
      { f: 1174.66, t: 0.56, d: 1.45, p: 0.16 },
      { f: 1479.98, t: 0.72, d: 1.45, p: 0.11 },
      { f: 880.0, t: 0.72, d: 1.45, p: 0.10 },
      { f: 587.33, t: 0.72, d: 1.45, p: 0.11 },
    ];
    melody.forEach((n) => {
      const t = now + n.t;
      const oscA = ctx.createOscillator();
      const oscB = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();
      oscA.type = 'sawtooth';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(n.f, t);
      oscB.frequency.setValueAtTime(n.f * 1.005, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(3200, t);
      filter.frequency.exponentialRampToValueAtTime(1100, t + n.d);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(n.p, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + n.d);
      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      oscA.start(t);
      oscB.start(t);
      oscA.stop(t + n.d + 0.04);
      oscB.stop(t + n.d + 0.04);
    });

    // 4. Clochettes / étincelles finales
    [1174.66, 1760, 2349.32].forEach((f, idx) => {
      const t = now + 0.85 + idx * 0.09;
      const chime = ctx.createOscillator();
      const cg = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(f, t);
      cg.gain.setValueAtTime(0.001, t);
      cg.gain.linearRampToValueAtTime(0.08, t + 0.015);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      chime.connect(cg);
      cg.connect(ctx.destination);
      chime.start(t);
      chime.stop(t + 1.0);
    });

    // 5. Grande ovation / acclamation de foule (bruit bandpass large)
    if (this.noiseBuffer) {
      const crowd = ctx.createBufferSource();
      crowd.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(900, now + 0.15);
      bp.frequency.exponentialRampToValueAtTime(1650, now + 1.2);
      bp.frequency.exponentialRampToValueAtTime(820, now + 2.8);
      bp.Q.value = 0.7;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.001, now + 0.15);
      cg.gain.linearRampToValueAtTime(0.18, now + 0.65);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 2.95);
      crowd.connect(bp);
      bp.connect(cg);
      cg.connect(ctx.destination);
      crowd.start(now + 0.15);
      crowd.stop(now + 3.0);
    }
  }

  /**
   * Son massif d'arrivée (course terminée hors 1ère place) :
   * accord chaleureux + salut klaxon + applaudissements.
   */
  public playArrivalFinish(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    const subG = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(140, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.5);
    subG.gain.setValueAtTime(0.36, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    sub.connect(subG);
    subG.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.58);

    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      const t = now + i * 0.08;
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = i === 3 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400, t);
      lp.frequency.exponentialRampToValueAtTime(850, t + 1.35);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.45);
    });

    if (this.noiseBuffer) {
      const cheer = ctx.createBufferSource();
      cheer.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1150;
      bp.Q.value = 0.8;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.001, now + 0.12);
      cg.gain.linearRampToValueAtTime(0.12, now + 0.45);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      cheer.connect(bp);
      bp.connect(cg);
      cg.connect(ctx.destination);
      cheer.start(now + 0.12);
      cheer.stop(now + 2.15);
    }
  }

  /**
   * Son dramatique énorme d'ÉCHEC / ÉLIMINATION (KO / dernier éliminé / hors délai) :
   * crash sub-bass lourd + éclat métallique + corne descendante menaçante + gong grave.
   */
  public playEliminatedFail(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 1. Gros impact grave + chute de sub-bass
    const boom = ctx.createOscillator();
    const boomG = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(150, now);
    boom.frequency.exponentialRampToValueAtTime(26, now + 1.15);
    boomG.gain.setValueAtTime(0.5, now);
    boomG.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
    boom.connect(boomG);
    boomG.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 1.3);

    // 2. Impact / fracas métallique filtré
    if (this.noiseBuffer) {
      const crash = ctx.createBufferSource();
      crash.buffer = this.noiseBuffer;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, now);
      lp.frequency.exponentialRampToValueAtTime(120, now + 0.95);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.38, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      crash.connect(lp);
      lp.connect(cg);
      cg.connect(ctx.destination);
      crash.start(now);
      crash.stop(now + 1.05);
    }

    // 3. Double buzzer / klaxon grave descendant dramatique (façon "WAAA-WOOO-OOH")
    const droopSteps = [
      { f1: 233.08, f2: 196.0, t: 0.08, d: 0.52 },
      { f1: 185.0, f2: 123.47, t: 0.62, d: 1.55 },
    ];
    droopSteps.forEach((step) => {
      const t = now + step.t;
      [1, 1.012, 0.5].forEach((mult, idx) => {
        const osc = ctx.createOscillator();
        const lp = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = idx === 2 ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(step.f1 * mult, t);
        osc.frequency.exponentialRampToValueAtTime(step.f2 * mult, t + step.d);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(1400, t);
        lp.frequency.exponentialRampToValueAtTime(280, t + step.d);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(idx === 2 ? 0.14 : 0.11, t + 0.03);
        g.gain.exponentialRampToValueAtTime(0.001, t + step.d);
        osc.connect(lp);
        lp.connect(g);
        g.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + step.d + 0.05);
      });
    });

    // 4. Gong métallique sombre résonant
    [92.5, 138.59, 174.61].forEach((f) => {
      const gong = ctx.createOscillator();
      const gg = ctx.createGain();
      gong.type = 'triangle';
      gong.frequency.setValueAtTime(f, now + 0.05);
      gong.frequency.exponentialRampToValueAtTime(f * 0.94, now + 2.4);
      gg.gain.setValueAtTime(0.11, now + 0.05);
      gg.gain.exponentialRampToValueAtTime(0.001, now + 2.5);
      gong.connect(gg);
      gg.connect(ctx.destination);
      gong.start(now + 0.05);
      gong.stop(now + 2.55);
    });
  }

  /**
   * Gong / buzzer grave lorsqu'un rival est éliminé en mode Élimination.
   */
  public playRivalEliminatedHit(): void {
    if (!this.enabled || !this.initialized || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(62, now + 0.55);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(950, now);
    lp.frequency.exponentialRampToValueAtTime(210, now + 0.55);
    g.gain.setValueAtTime(0.26, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    osc.connect(lp);
    lp.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.66);
  }

  public dispose(): void {
    this.silenceLoops();
    this.stopMusicLoop(false);
    this.musicAudioEl = null;
    this.musicActiveFile = null;
    this.stopSpeech();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.initialized = false;
  }
}
