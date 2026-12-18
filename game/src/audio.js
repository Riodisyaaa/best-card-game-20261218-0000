// audio.js — tiny WebAudio oscillator blips; no sound files, mutable.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", gain = 0.08, when = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch (e) { /* audio is optional decoration */ }
}

export const sfx = {
  deal()   { tone(520, 0.09, "triangle", 0.05); tone(700, 0.09, "triangle", 0.04, 0.06); },
  play()   { tone(660, 0.12, "triangle", 0.07); tone(990, 0.14, "sine", 0.05, 0.05); },
  hit()    { tone(160, 0.18, "sawtooth", 0.07); tone(90, 0.22, "square", 0.04, 0.03); },
  shield() { tone(440, 0.16, "sine", 0.06); tone(554, 0.18, "sine", 0.05, 0.07); },
  combo()  { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, "triangle", 0.06, i * 0.07)); },
  poison() { tone(300, 0.2, "sine", 0.05); tone(240, 0.24, "sine", 0.05, 0.1); },
  win()    { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.34, "triangle", 0.08, i * 0.13)); },
  lose()   { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, "sine", 0.07, i * 0.18)); },
  turn()   { tone(587, 0.1, "triangle", 0.04); },
};
