// ROLE: synthesized WebAudio — electric motor hum that follows the throttle, wind
// noise with airspeed, stall warble, gate chime and touchdown thump. No audio files.

let ac = null, motor = null, motorGain = null, wind = null, windGain = null;

export function initAudio() {
  if (ac) { ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    motor = ac.createOscillator(); motor.type = 'sawtooth'; motor.frequency.value = 70;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    motorGain = ac.createGain(); motorGain.gain.value = 0;
    motor.connect(lp).connect(motorGain).connect(ac.destination); motor.start();
    const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    wind = ac.createBufferSource(); wind.buffer = buf; wind.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700;
    windGain = ac.createGain(); windGain.gain.value = 0;
    wind.connect(bp).connect(windGain).connect(ac.destination); wind.start();
  } catch { ac = null; }
}

export function updateAudio(s) {
  if (!ac) return;
  motor.frequency.value = 50 + s.throttle * 175;
  motorGain.gain.value = 0.012 + s.throttle * 0.035;
  windGain.gain.value = Math.min(0.075, s.speed / 2900);
}

export function chime() { tone(880, 0.16, 'sine', 0.08); setTimeout(() => tone(1318, 0.22, 'sine', 0.08), 90); }
export function thump() { tone(64, 0.3, 'sine', 0.16); }
export function warn() { tone(1174, 0.12, 'square', 0.03); setTimeout(() => tone(1174, 0.12, 'square', 0.03), 160); }

function tone(freq, dur, type, vol) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + dur);
}
