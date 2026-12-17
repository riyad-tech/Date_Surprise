/**
 * ============================================================
 * CENTRALIZED ROMANTIC AUDIO MANAGER
 * ============================================================
 * Rich Web Audio API synthesis with algorithmic reverb,
 * smooth fade-in/fade-out, per-effect throttling, mute state,
 * volume control, and mobile autoplay-restriction handling.
 *
 * No external audio files or URLs are required (zero broken links).
 * To optionally use your own MP3/OGG background track later, set:
 *   AUDIO_CONFIG.customMusicUrl = "assets/romantic-piano.mp3";
 * ============================================================
 */

(() => {
  const AUDIO_CONFIG = {
    // Optional: point to a local royalty-free audio file, e.g. "./music.mp3"
    // When null, a warm synthesized romantic piano & pad waltz plays instead.
    customMusicUrl: null,
    defaultVolume: 0.65,
    storageKey: "date_surprise_audio_prefs_v1",
  };

  // Gentle romantic waltz-inspired progression (F major -> Dm7 -> Bbmaj7 -> C7sus4/C)
  // Each bar: { pad: [freqs], arp: [freqs], melody: [freq or null, ...] } (6 eighth-note steps per 6/8 bar)
  const ROMANTIC_SCORE = [
    {
      pad: [174.61, 220.0, 261.63], // F3 A3 C4
      arp: [174.61, 261.63, 349.23, 440.0, 349.23, 261.63],
      melody: [523.25, null, 440.0, 587.33, null, 523.25],
    },
    {
      pad: [146.83, 220.0, 261.63], // D3 A3 C4 (Dm7)
      arp: [146.83, 220.0, 293.66, 349.23, 293.66, 220.0],
      melody: [440.0, null, null, 523.25, 440.0, 392.0],
    },
    {
      pad: [116.54, 174.61, 220.0], // Bb2 F3 A3 (Bbmaj7)
      arp: [116.54, 233.08, 293.66, 349.23, 293.66, 233.08],
      melody: [349.23, null, 440.0, 466.16, null, 440.0],
    },
    {
      pad: [130.81, 196.0, 261.63], // C3 G3 C4
      arp: [130.81, 196.0, 261.63, 329.63, 261.63, 196.0],
      melody: [392.0, null, null, 523.25, null, null],
    },
    {
      pad: [174.61, 220.0, 329.63], // Fmaj7
      arp: [174.61, 261.63, 329.63, 440.0, 329.63, 261.63],
      melody: [659.25, null, 587.33, 523.25, null, 440.0],
    },
    {
      pad: [146.83, 174.61, 220.0], // Dm
      arp: [146.83, 220.0, 293.66, 440.0, 293.66, 220.0],
      melody: [587.33, null, 523.25, 440.0, null, 349.23],
    },
    {
      pad: [196.0, 233.08, 293.66], // Gm
      arp: [196.0, 233.08, 293.66, 392.0, 293.66, 233.08],
      melody: [466.16, null, 440.0, 392.0, null, 329.63],
    },
    {
      pad: [130.81, 196.0, 233.08], // C7 -> resolves gently
      arp: [130.81, 196.0, 261.63, 329.63, 392.0, 329.63],
      melody: [349.23, null, null, null, null, null],
    },
  ];

  const STEP_MS = 390; // Warm, relaxed romantic tempo (~77 dotted-quarter BPM)

  class AudioManager {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.reverbNode = null;
      this.reverbSend = null;

      this.isMusicPlaying = false;
      this.isMuted = false;
      this.volume = AUDIO_CONFIG.defaultVolume;

      this.barIdx = 0;
      this.stepIdx = 0;
      this.musicTimer = null;
      this.customAudioEl = null;

      this.lastPlayed = new Map();
      this.listeners = new Set();

      this._loadPrefs();
      this._bindUnlock();
    }

    _loadPrefs() {
      try {
        const raw = localStorage.getItem(AUDIO_CONFIG.storageKey);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (typeof parsed.volume === "number" && Number.isFinite(parsed.volume)) {
          this.volume = Math.max(0, Math.min(1, parsed.volume));
        }
        if (typeof parsed.isMuted === "boolean") {
          this.isMuted = parsed.isMuted;
        }
      } catch {
        // Ignore storage errors (private browsing, etc.)
      }
    }

    _savePrefs() {
      try {
        localStorage.setItem(
          AUDIO_CONFIG.storageKey,
          JSON.stringify({ volume: this.volume, isMuted: this.isMuted })
        );
      } catch {
        // Ignore storage errors
      }
    }

    _bindUnlock() {
      const unlock = () => {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
      };
      ["pointerdown", "touchstart", "keydown"].forEach((evt) => {
        window.addEventListener(evt, unlock, { passive: true, capture: true });
      });
    }

    _ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;

      this.ctx = new AC();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : this.volume;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 1;

      // Soft stereo algorithmic reverb for warmth
      this.reverbNode = this._createReverb(2.4, 2.8);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.28;

      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.reverbSend);

      this.sfxGain.connect(this.masterGain);
      this.sfxGain.connect(this.reverbSend);

      this.reverbSend.connect(this.reverbNode);
      this.reverbNode.connect(this.masterGain);

      this.masterGain.connect(this.ctx.destination);
      return true;
    }

    _createReverb(duration, decay) {
      const rate = this.ctx.sampleRate;
      const length = Math.floor(rate * duration);
      const impulse = this.ctx.createBuffer(2, length, rate);
      for (let ch = 0; ch < 2; ch++) {
        const data = impulse.getChannelData(ch);
        for (let i = 0; i < length; i++) {
          const env = Math.pow(1 - i / length, decay);
          data[i] = (Math.random() * 2 - 1) * env * 0.65;
        }
      }
      const convolver = this.ctx.createConvolver();
      convolver.buffer = impulse;
      return convolver;
    }

    onChange(fn) {
      this.listeners.add(fn);
      fn(this.getState());
      return () => this.listeners.delete(fn);
    }

    _emit() {
      const state = this.getState();
      this.listeners.forEach((fn) => fn(state));
    }

    getState() {
      return {
        isMusicPlaying: this.isMusicPlaying,
        isMuted: this.isMuted,
        volume: this.volume,
      };
    }

    _canPlay(key, cooldownMs = 70) {
      if (this.isMuted || this.volume <= 0.001) return false;
      const now = performance.now();
      const prev = this.lastPlayed.get(key) || 0;
      if (now - prev < cooldownMs) return false;
      this.lastPlayed.set(key, now);
      return true;
    }

    _playTone(freq, { dur = 0.2, type = "sine", vol = 0.08, delay = 0, attack = 0.014, target = "sfx", filterHz = null, slideTo = null } = {}) {
      if (!this._ensureContext()) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const dest = target === "music" ? this.musicGain : this.sfxGain;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      if (filterHz) {
        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(filterHz, now);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(dest);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    _playFeltPiano(freq, dur, vol, delay = 0) {
      // Fundamental sine + gentle second harmonic triangle through warm lowpass
      this._playTone(freq, { dur, type: "sine", vol, delay, attack: 0.018, target: "music", filterHz: 1800 });
      this._playTone(freq * 2, { dur: dur * 0.55, type: "triangle", vol: vol * 0.22, delay, attack: 0.012, target: "music", filterHz: 2200 });
    }

    _playPadChord(freqs, dur, vol) {
      freqs.forEach((f) => {
        this._playTone(f, { dur, type: "sine", vol, attack: 0.55, target: "music", filterHz: 950 });
      });
    }

    _stepMusic() {
      if (!this.isMusicPlaying) return;
      if (!this.ctx || this.ctx.state !== "running") {
        this.musicTimer = setTimeout(() => this._stepMusic(), STEP_MS);
        return;
      }

      const bar = ROMANTIC_SCORE[this.barIdx];
      if (this.stepIdx === 0) {
        this._playPadChord(bar.pad, (STEP_MS * 6) / 1000 * 1.15, 0.032);
      }

      const arpNote = bar.arp[this.stepIdx];
      if (arpNote) {
        this._playFeltPiano(arpNote, 0.95, 0.036);
      }

      const melNote = bar.melody[this.stepIdx];
      if (melNote) {
        this._playFeltPiano(melNote, 1.35, 0.052, 0.01);
      }

      this.stepIdx += 1;
      if (this.stepIdx >= 6) {
        this.stepIdx = 0;
        this.barIdx = (this.barIdx + 1) % ROMANTIC_SCORE.length;
      }

      this.musicTimer = setTimeout(() => this._stepMusic(), STEP_MS);
    }

    startMusic(fadeSec = 1.6) {
      if (this.isMusicPlaying) return;
      this.isMusicPlaying = true;

      if (AUDIO_CONFIG.customMusicUrl) {
        if (!this.customAudioEl) {
          this.customAudioEl = new Audio(AUDIO_CONFIG.customMusicUrl);
          this.customAudioEl.loop = true;
          this.customAudioEl.preload = "auto";
        }
        this.customAudioEl.volume = 0;
        this.customAudioEl.play().catch(() => {});
        this._fadeHtmlAudio(this.isMuted ? 0 : this.volume * 0.55, fadeSec * 1000);
        this._emit();
        return;
      }

      if (!this._ensureContext()) {
        this.isMusicPlaying = false;
        this._emit();
        return;
      }

      const now = this.ctx.currentTime;
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(Math.max(this.musicGain.gain.value, 0.0001), now);
      this.musicGain.gain.linearRampToValueAtTime(0.85, now + fadeSec);

      clearTimeout(this.musicTimer);
      this._stepMusic();
      this._emit();
    }

    stopMusic(fadeSec = 0.7) {
      if (!this.isMusicPlaying) return;
      this.isMusicPlaying = false;
      clearTimeout(this.musicTimer);
      this.musicTimer = null;

      if (this.customAudioEl) {
        this._fadeHtmlAudio(0, fadeSec * 1000, () => {
          if (!this.isMusicPlaying && this.customAudioEl) this.customAudioEl.pause();
        });
        this._emit();
        return;
      }

      if (this.ctx && this.musicGain) {
        const now = this.ctx.currentTime;
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(this.musicGain.gain.value, now);
        this.musicGain.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
      }
      this._emit();
    }

    _fadeHtmlAudio(targetVol, durationMs, onDone) {
      if (!this.customAudioEl) return;
      const startVol = this.customAudioEl.volume;
      const start = performance.now();
      const tick = (now) => {
        const t = Math.min(1, (now - start) / Math.max(16, durationMs));
        if (this.customAudioEl) {
          this.customAudioEl.volume = startVol + (targetVol - startVol) * t;
        }
        if (t < 1) requestAnimationFrame(tick);
        else if (onDone) onDone();
      };
      requestAnimationFrame(tick);
    }

    toggleMusic() {
      if (this.isMusicPlaying) {
        this.stopMusic(0.6);
      } else {
        if (this.isMuted) {
          this.setMuted(false);
        }
        this.startMusic(1.4);
      }
    }

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.volume, now + 0.12);
      }
      if (this.customAudioEl) {
        this.customAudioEl.volume = this.isMuted ? 0 : this.volume * 0.55;
      }
      this._savePrefs();
      this._emit();
    }

    toggleMute() {
      this.setMuted(!this.isMuted);
    }

    setVolume(val) {
      const clamped = Math.max(0, Math.min(1, Number(val)));
      this.volume = Number.isFinite(clamped) ? clamped : AUDIO_CONFIG.defaultVolume;
      if (this.volume > 0.01 && this.isMuted) {
        this.isMuted = false;
      } else if (this.volume <= 0.001) {
        this.isMuted = true;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : this.volume, now + 0.08);
      }
      if (this.customAudioEl) {
        this.customAudioEl.volume = this.isMuted ? 0 : this.volume * 0.55;
      }
      this._savePrefs();
      this._emit();
    }

    /* --------------------------------------------------------
     * SOUND EFFECTS LIBRARY
     * -------------------------------------------------------- */

    // 1. Soft tactile button click
    click() {
      if (!this._canPlay("click", 55)) return;
      this._playTone(620, { dur: 0.075, type: "sine", vol: 0.075, attack: 0.006, slideTo: 540, filterHz: 1900 });
      this._playTone(1240, { dur: 0.045, type: "triangle", vol: 0.025, attack: 0.005 });
    }

    // 2. Magical sparkle shimmer
    sparkle() {
      if (!this._canPlay("sparkle", 160)) return;
      const notes = [880, 1174.66, 1396.91, 1760, 2093];
      notes.forEach((n, i) => {
        this._playTone(n, { dur: 0.34, type: "sine", vol: 0.048, delay: i * 0.055, attack: 0.01 });
      });
    }

    // 3. Soft page/screen transition whoosh-chime
    transition() {
      if (!this._canPlay("transition", 220)) return;
      this._playTone(349.23, { dur: 0.38, type: "sine", vol: 0.055, attack: 0.04, slideTo: 440, filterHz: 1400 });
      this._playTone(523.25, { dur: 0.42, type: "triangle", vol: 0.032, delay: 0.06, attack: 0.04, slideTo: 659.25, filterHz: 1800 });
    }

    // 4. Popup / modal opening bloom
    popup() {
      if (!this._canPlay("popup", 140)) return;
      [440, 554.37, 659.25].forEach((n, i) => {
        this._playTone(n, { dur: 0.35, type: "sine", vol: 0.055, delay: i * 0.035, attack: 0.02, filterHz: 2000 });
      });
    }

    // 5. Photo / illustration reveal & lightbox navigation
    photo() {
      if (!this._canPlay("photo", 110)) return;
      this._playTone(740, { dur: 0.14, type: "sine", vol: 0.055, attack: 0.008, filterHz: 2200 });
      this._playTone(1046.5, { dur: 0.22, type: "triangle", vol: 0.035, delay: 0.05, attack: 0.01 });
    }

    // 6. Special surprise / love letter reveal glissando
    surprise() {
      if (!this._canPlay("surprise", 320)) return;
      const harp = [349.23, 440, 523.25, 659.25, 698.46, 880, 1046.5, 1318.5];
      harp.forEach((n, i) => {
        this._playTone(n, { dur: 0.55, type: "triangle", vol: 0.052, delay: i * 0.052, attack: 0.012, filterHz: 2600 });
      });
    }

    // 7. Final celebration romantic fanfare
    celebration() {
      if (!this._canPlay("celebration", 400)) return;
      const chord = [349.23, 440, 523.25, 659.25, 880, 1046.5, 1396.91];
      chord.forEach((n, i) => {
        this._playTone(n, { dur: 0.65, type: "triangle", vol: 0.06, delay: i * 0.058, attack: 0.015, filterHz: 2800 });
      });
      // Sparkling tail
      [1760, 2093, 2637].forEach((n, i) => {
        this._playTone(n, { dur: 0.42, type: "sine", vol: 0.028, delay: 0.42 + i * 0.07, attack: 0.01 });
      });
    }

    // Playful "No" sigh (preserves original interaction personality)
    no() {
      if (!this._canPlay("no", 100)) return;
      this._playTone(330, { dur: 0.14, type: "sine", vol: 0.065, slideTo: 277.18, filterHz: 1200 });
      this._playTone(261.63, { dur: 0.19, type: "sine", vol: 0.055, delay: 0.09, slideTo: 220, filterHz: 1100 });
    }

    // Playful runaway button flutter
    dodge() {
      if (!this._canPlay("dodge", 85)) return;
      this._playTone(540, { dur: 0.07, type: "triangle", vol: 0.042, slideTo: 760, filterHz: 2200 });
    }
  }

  window.DateAudio = new AudioManager();
})();
