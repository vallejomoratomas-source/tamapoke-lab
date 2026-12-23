// Chiptune Web Audio synthesizer tuned for iOS Safari & desktop browsers.
// AudioContext unlocks automatically on the first user touch/click.

class ChiptuneAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  unlock() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.unlocked && this.ctx.state === "running") {
        this.unlocked = true;
      }
    } catch (_) {
      // Ignore audio restrictions silently
    }
  }

  tone(freq, dur = 0.08, type = "square", vol = 0.09, delay = 0, slideTo = null) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  play(name) {
    if (this.muted) return;
    switch (name) {
      case "boot":
        this.tone(523.25, 0.09, "square", 0.07, 0.0);
        this.tone(659.25, 0.09, "square", 0.07, 0.09);
        this.tone(783.99, 0.09, "square", 0.08, 0.18);
        this.tone(1046.5, 0.24, "square", 0.09, 0.27);
        break;
      case "tap":
        this.tone(820, 0.045, "triangle", 0.08, 0, 980);
        break;
      case "confirm":
        this.tone(660, 0.06, "square", 0.065, 0);
        this.tone(990, 0.09, "square", 0.07, 0.06);
        break;
      case "cancel":
        this.tone(420, 0.06, "square", 0.06, 0);
        this.tone(280, 0.09, "square", 0.055, 0.055);
        break;
      case "error":
        this.tone(180, 0.12, "sawtooth", 0.07, 0, 130);
        break;
      case "eggCrack":
        this.tone(900, 0.04, "square", 0.08, 0, 320);
        this.tone(640, 0.05, "square", 0.06, 0.08, 220);
        break;
      case "hatch":
        this.tone(523.25, 0.08, "square", 0.07, 0.0);
        this.tone(659.25, 0.08, "square", 0.07, 0.09);
        this.tone(783.99, 0.08, "square", 0.07, 0.18);
        this.tone(1046.5, 0.12, "square", 0.08, 0.27);
        this.tone(1318.5, 0.28, "triangle", 0.1, 0.39);
        break;
      case "eat":
        this.tone(360, 0.06, "square", 0.06, 0, 220);
        this.tone(420, 0.06, "square", 0.06, 0.1, 260);
        this.tone(540, 0.08, "triangle", 0.08, 0.2, 720);
        break;
      case "pet":
        this.tone(740, 0.07, "sine", 0.09, 0, 1080);
        this.tone(988, 0.09, "sine", 0.08, 0.08, 1318);
        break;
      case "wash":
        this.tone(460, 0.06, "sine", 0.07, 0, 920);
        this.tone(580, 0.06, "sine", 0.07, 0.07, 1140);
        this.tone(720, 0.08, "sine", 0.07, 0.14, 1480);
        break;
      case "sleep":
        this.tone(440, 0.16, "sine", 0.06, 0, 392);
        this.tone(329.6, 0.24, "sine", 0.055, 0.18, 261.6);
        break;
      case "coin":
        this.tone(987.77, 0.07, "square", 0.06, 0);
        this.tone(1318.5, 0.16, "square", 0.07, 0.065);
        break;
      case "hit":
        this.tone(220, 0.09, "sawtooth", 0.09, 0, 72);
        break;
      case "super":
        this.tone(310, 0.07, "sawtooth", 0.1, 0, 100);
        this.tone(620, 0.09, "square", 0.08, 0.06, 1180);
        break;
      case "heal":
        this.tone(523.25, 0.08, "triangle", 0.08, 0);
        this.tone(659.25, 0.08, "triangle", 0.08, 0.08);
        this.tone(783.99, 0.12, "triangle", 0.085, 0.16);
        this.tone(1046.5, 0.18, "sine", 0.09, 0.26);
        break;
      case "levelUp":
        this.tone(587.33, 0.07, "square", 0.07, 0);
        this.tone(739.99, 0.07, "square", 0.07, 0.075);
        this.tone(880, 0.07, "square", 0.075, 0.15);
        this.tone(1174.66, 0.22, "triangle", 0.1, 0.225);
        break;
      case "evolve":
        [523, 587, 659, 523, 659, 784, 1046, 1318].forEach((f, i) => {
          this.tone(f, i === 7 ? 0.34 : 0.085, "square", 0.07, i * 0.09);
        });
        break;
      case "shiny":
        [1046, 1318, 1568, 2093].forEach((f, i) => {
          this.tone(f, 0.12, "sine", 0.08, i * 0.075);
        });
        break;
      case "victory":
        [523, 659, 784, 659, 1046].forEach((f, i) => {
          this.tone(f, i === 4 ? 0.32 : 0.09, "square", 0.075, i * 0.11);
        });
        break;
      case "defeat":
        [392, 349, 311, 261].forEach((f, i) => {
          this.tone(f, i === 3 ? 0.3 : 0.12, "sawtooth", 0.06, i * 0.13, f - 25);
        });
        break;
      case "expeditionDone":
        [659, 784, 988, 1318].forEach((f, i) => {
          this.tone(f, 0.1, "triangle", 0.08, i * 0.08);
        });
        break;
      default:
        this.tone(600, 0.05, "triangle", 0.06);
    }
  }
}

export const audio = new ChiptuneAudio();
