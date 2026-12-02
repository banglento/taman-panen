// Taman Panen — audio.js
// Bunyi-bunyian kecil dari WebAudio saja, tanpa file suara:
// petik nada pendek untuk tanam, siram, panen, dan peringatan.

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, vol, when = 0) {
  const audio = ac();
  if (!audio) return;
  const t = audio.currentTime + when;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  plant() { blip(330, 0.12, 'sine', 0.12); blip(495, 0.1, 'sine', 0.08, 0.07); },
  water() { blip(620, 0.09, 'triangle', 0.07); blip(520, 0.09, 'triangle', 0.07, 0.08); blip(430, 0.12, 'triangle', 0.07, 0.16); },
  harvest() { blip(523, 0.1, 'sine', 0.12); blip(659, 0.1, 'sine', 0.12, 0.08); blip(784, 0.16, 'sine', 0.12, 0.16); },
  shoo() { blip(880, 0.07, 'square', 0.05); blip(660, 0.09, 'square', 0.05, 0.06); },
  blocked() { blip(180, 0.12, 'sawtooth', 0.05); },
  day() { blip(392, 0.14, 'sine', 0.1); blip(523, 0.2, 'sine', 0.1, 0.12); },
  wilt() { blip(220, 0.25, 'sawtooth', 0.07); blip(165, 0.3, 'sawtooth', 0.07, 0.12); },
  over() { blip(392, 0.2, 'sine', 0.1); blip(330, 0.2, 'sine', 0.1, 0.18); blip(262, 0.35, 'sine', 0.1, 0.36); },
};
