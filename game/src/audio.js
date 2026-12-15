// Tiny synthesized sound: no audio files, just WebAudio oscillators.
//
// A found difference chimes a rising two-note bell that climbs with the
// streak, a wrong click thuds low, a hint sparkles, and winning plays a short
// lantern-festival arpeggio. The context is created on the first user gesture
// so browsers never block it, and every call is safe before that.

let context = null;
let muted = false;

export function unlockAudio() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === 'suspended') context.resume();
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(frequency, startOffset, duration, type, volume) {
  if (!context || muted) return;
  const start = context.currentTime + startOffset;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function playFoundChime(streak) {
  const base = 660 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.34, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.42, 'sine', 0.14);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.07);
}

export function playWrongThud() {
  tone(150, 0, 0.22, 'triangle', 0.16);
  tone(98, 0.02, 0.3, 'sine', 0.18);
}

export function playHintSparkle() {
  tone(1180, 0, 0.18, 'sine', 0.1);
  tone(1560, 0.08, 0.22, 'sine', 0.1);
  tone(2090, 0.16, 0.3, 'sine', 0.08);
}

export function playWinArpeggio() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.55, 'triangle', 0.14));
  tone(2093, 0.58, 0.8, 'sine', 0.1);
}

export function playLoseTone() {
  tone(392, 0, 0.4, 'triangle', 0.12);
  tone(311, 0.22, 0.5, 'triangle', 0.12);
  tone(233, 0.46, 0.8, 'sine', 0.12);
}

export function playClick() {
  tone(880, 0, 0.07, 'triangle', 0.06);
}
