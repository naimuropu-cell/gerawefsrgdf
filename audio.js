/* ==========================================================================
   POTHE POTHE — Soft Bangladeshi Wedding Instrumental Audio Engine
   - Optional custom `.mp3` / `.m4a` support via `WEDDING_CONFIG.musicUrl`
     with automatic graceful fallback to the Web Audio API synthesizer
   - Auto-mutes when the browser tab/app goes to background (`visibilitychange`
     / `pagehide`) and resumes cleanly when the guest returns
   - Warm Tanpura Drone in D + Bansuri / Esraj Raga Yaman melody + Dotara plucks
   ========================================================================== */

(function (global) {
  'use strict';

  class WeddingAudioEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.isPlaying = false;
      this.wasPlayingBeforeHide = false;
      this.loopTimer = null;
      this.droneNodes = [];
      this.stepIndex = 0;

      // Optional external audio track support
      this.audioEl = null;
      this.mp3Failed = false;
      this.usingMp3 = false;
      this.onStateChange = null;

      // Expressive South Asian / Bangladeshi festive scale (D Major / Yaman Kalyan flavor)
      this.melodyPhrase = [
        { freq: 293.66, dur: 0.95, pluck: 587.33 }, // Sa (D4)
        { freq: 329.63, dur: 0.65, pluck: 440.00 }, // Re (E4)
        { freq: 369.99, dur: 1.15, pluck: 587.33 }, // Ga (F#4)
        { freq: 440.00, dur: 0.85, pluck: 659.25 }, // Pa (A4)
        { freq: 493.88, dur: 0.75, pluck: 739.99 }, // Dha (B4)
        { freq: 587.33, dur: 1.35, pluck: 880.00 }, // Sa' (D5)
        { freq: 554.37, dur: 0.65, pluck: 739.99 }, // Ni (C#5)
        { freq: 493.88, dur: 0.90, pluck: 659.25 }, // Dha (B4)
        { freq: 440.00, dur: 1.10, pluck: 587.33 }, // Pa (A4)
        { freq: 369.99, dur: 0.80, pluck: 493.88 }, // Ga (F#4)
        { freq: 329.63, dur: 0.75, pluck: 440.00 }, // Re (E4)
        { freq: 293.66, dur: 1.50, pluck: 587.33 }  // Sa (D4)
      ];

      this.bindLifecycleAutoMute();
    }

    notifyState() {
      if (typeof this.onStateChange === 'function') {
        this.onStateChange(this.isPlaying);
      }
    }

    getConfiguredMusicUrl() {
      const cfg = global.WEDDING_CONFIG;
      return cfg && typeof cfg.musicUrl === 'string' ? cfg.musicUrl.trim() : '';
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return true;
    }

    startDrone() {
      if (!this.ctx || this.droneNodes.length > 0) return;

      const droneFreqs = [
        { f: 146.83, g: 0.045 },
        { f: 220.00, g: 0.032 },
        { f: 293.66, g: 0.022 }
      ];

      droneFreqs.forEach((d, idx) => {
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();

        osc.type = idx === 0 ? 'triangle' : 'sine';
        osc.frequency.value = d.f;

        filter.type = 'lowpass';
        filter.frequency.value = 520;

        gain.gain.value = d.g;

        lfo.type = 'sine';
        lfo.frequency.value = 0.14 + idx * 0.05;
        lfoGain.gain.value = d.g * 0.3;
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start();
        lfo.start();
        this.droneNodes.push(osc, lfo);
      });
    }

    scheduleNextNote() {
      if (!this.isPlaying || this.usingMp3 || !this.ctx) return;

      const note = this.melodyPhrase[this.stepIndex % this.melodyPhrase.length];
      this.stepIndex += 1;

      const now = this.ctx.currentTime;
      const dur = note.dur;

      // 1. Soft Bansuri Flute Lead
      const fluteOsc = this.ctx.createOscillator();
      const fluteSub = this.ctx.createOscillator();
      const fluteFilter = this.ctx.createBiquadFilter();
      const fluteGain = this.ctx.createGain();

      fluteOsc.type = 'sine';
      fluteSub.type = 'triangle';

      fluteOsc.frequency.setValueAtTime(note.freq * 0.97, now);
      fluteOsc.frequency.exponentialRampToValueAtTime(note.freq, now + 0.14);

      fluteSub.frequency.setValueAtTime(note.freq * 2, now);
      fluteFilter.type = 'lowpass';
      fluteFilter.frequency.value = 1100;

      fluteGain.gain.setValueAtTime(0.0001, now);
      fluteGain.gain.linearRampToValueAtTime(0.075, now + 0.18);
      fluteGain.gain.exponentialRampToValueAtTime(0.0008, now + dur * 1.15);

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.14;

      fluteOsc.connect(fluteFilter);
      fluteSub.connect(subGain);
      subGain.connect(fluteFilter);
      fluteFilter.connect(fluteGain);
      fluteGain.connect(this.masterGain);

      fluteOsc.start(now);
      fluteSub.start(now);
      fluteOsc.stop(now + dur * 1.2);
      fluteSub.stop(now + dur * 1.2);

      // 2. Gentle Santoor / Dotara String Pluck
      if (note.pluck) {
        const pluckOsc = this.ctx.createOscillator();
        const pluckGain = this.ctx.createGain();
        pluckOsc.type = 'triangle';
        pluckOsc.frequency.setValueAtTime(note.pluck, now + 0.05);

        pluckGain.gain.setValueAtTime(0.0001, now + 0.05);
        pluckGain.gain.linearRampToValueAtTime(0.036, now + 0.08);
        pluckGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.95);

        pluckOsc.connect(pluckGain);
        pluckGain.connect(this.masterGain);
        pluckOsc.start(now + 0.05);
        pluckOsc.stop(now + 1.0);
      }

      this.loopTimer = window.setTimeout(() => {
        this.scheduleNextNote();
      }, dur * 1000);
    }

    startSynth() {
      if (!this.ensureContext()) return false;
      this.usingMp3 = false;
      this.startDrone();
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.65, now + 1.0);
      if (!this.loopTimer) {
        this.scheduleNextNote();
      }
      this.notifyState();
      return true;
    }

    start() {
      if (this.isPlaying) return true;

      const musicUrl = this.getConfiguredMusicUrl();
      if (musicUrl && !this.mp3Failed) {
        if (!this.audioEl) {
          this.audioEl = new Audio(musicUrl);
          this.audioEl.loop = true;
          this.audioEl.preload = 'auto';
          this.audioEl.volume = 0.55;
          this.audioEl.addEventListener('error', () => {
            this.mp3Failed = true;
            if (this.isPlaying) {
              this.startSynth();
            }
          });
        }
        this.usingMp3 = true;
        this.isPlaying = true;
        this.notifyState();
        const playPromise = this.audioEl.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            this.mp3Failed = true;
            this.usingMp3 = false;
            if (this.isPlaying) {
              this.startSynth();
            }
          });
        }
        return true;
      }

      return this.startSynth();
    }

    stop(preserveAutoResume = false) {
      if (!preserveAutoResume) {
        this.wasPlayingBeforeHide = false;
      }
      this.isPlaying = false;
      if (this.loopTimer) {
        clearTimeout(this.loopTimer);
        this.loopTimer = null;
      }
      if (this.audioEl && !this.audioEl.paused) {
        this.audioEl.pause();
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
      }
      this.notifyState();
    }

    toggle() {
      if (this.isPlaying) {
        this.stop(false);
        return false;
      }
      return this.start();
    }

    bindLifecycleAutoMute() {
      const pauseForBackground = () => {
        if (this.isPlaying) {
          this.wasPlayingBeforeHide = true;
          this.stop(true);
        }
      };

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          pauseForBackground();
        } else if (this.wasPlayingBeforeHide) {
          this.wasPlayingBeforeHide = false;
          this.start();
        }
      });

      window.addEventListener('pagehide', pauseForBackground);
    }

    /**
     * Soft musical road-trip horn / bell chime when opening cover or tapping vehicles
     */
    playRoadChime(kind) {
      if (!this.ensureContext()) return;
      const now = this.ctx.currentTime;
      const notes = kind === 'cng' ? [523.25, 659.25] : [369.99, 440.00, 587.33];
      notes.forEach((f, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.09);
        g.gain.setValueAtTime(0.0001, now + idx * 0.09);
        g.gain.linearRampToValueAtTime(0.06, now + idx * 0.09 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0005, now + idx * 0.09 + 0.32);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start(now + idx * 0.09);
        osc.stop(now + idx * 0.09 + 0.35);
      });
    }
  }

  global.PotheAudio = new WeddingAudioEngine();
})(window);
