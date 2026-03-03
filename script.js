/**
 * DrumKit - Beatmaker app with Web Audio API
 */

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

// Drum sound synthesis
function playKick() {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(150, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
  osc.type = 'sine';
  gain.gain.setValueAtTime(1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.2);
}

function playSnare() {
  const noise = audioCtx.createBufferSource();
  const noiseBuffer = audioCtx.createBuffer(1, audioCtx.sampleRate * 0.2, audioCtx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  noise.buffer = noiseBuffer;

  const noiseGain = audioCtx.createGain();
  noiseGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);

  const osc = audioCtx.createOscillator();
  osc.frequency.setValueAtTime(200, audioCtx.currentTime);
  osc.type = 'triangle';

  const oscGain = audioCtx.createGain();
  oscGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
  oscGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 1000;

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioCtx.destination);
  osc.connect(oscGain);
  oscGain.connect(audioCtx.destination);

  noise.start(audioCtx.currentTime);
  noise.stop(audioCtx.currentTime + 0.2);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.1);
}

function playTom(freq) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.15);
  osc.type = 'sine';
  gain.gain.setValueAtTime(0.8, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + 0.15);
}

function playHat(open) {
  const bufferSize = audioCtx.sampleRate * (open ? 0.3 : 0.05);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  }

  const source = audioCtx.createBufferSource();
  source.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = 7000;

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.4, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + (open ? 0.3 : 0.05));

  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  source.start(audioCtx.currentTime);
  source.stop(audioCtx.currentTime + (open ? 0.3 : 0.05));
}

const sounds = {
  kick: playKick,
  snare: playSnare,
  'tom-high': () => playTom(180),
  'tom-low': () => playTom(80),
  'hat-open': () => playHat(true),
  'hat-closed': () => playHat(false),
};

// Waveform visualizer - reacts to pad hits with visual burst
const canvas = document.getElementById('waveform');
const ctx = canvas.getContext('2d');
let waveformPeak = 0;
function triggerWaveformBurst() {
  waveformPeak = 1;
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvas.style.width = rect.width + 'px';
  canvas.style.height = rect.height + 'px';
}

function drawWaveformWithBurst() {
  const width = canvas.getBoundingClientRect().width;
  const height = canvas.getBoundingClientRect().height;

  ctx.fillStyle = '#028b5a';
  ctx.fillRect(0, 0, width, height);

  waveformPeak *= 0.92;

  const barCount = 32;
  const barWidth = width / barCount - 4;
  const centerY = height / 2;

  for (let i = 0; i < barCount; i++) {
    const noise = Math.sin(i * 0.5 + Date.now() * 0.003) * 0.3;
    const barHeight = (waveformPeak * 40 + noise * 20 + 5) * (0.5 + Math.sin(i * 0.3) * 0.5);
    ctx.fillStyle = `rgba(45, 36, 81, ${0.3 + waveformPeak * 0.5})`;
    ctx.fillRect(
      i * (width / barCount) + 2,
      centerY - barHeight / 2,
      barWidth,
      barHeight
    );
  }

  requestAnimationFrame(drawWaveformWithBurst);
}

// Pad interaction
function handlePadPress(pad) {
  const soundKey = pad.dataset.sound;
  if (sounds[soundKey]) {
    sounds[soundKey]();
    triggerWaveformBurst();
  }

  pad.classList.add('pressed');
  setTimeout(() => pad.classList.remove('pressed'), 100);
}

document.querySelectorAll('.drum-pad').forEach((pad) => {
  pad.addEventListener('click', () => handlePadPress(pad));
  pad.addEventListener('touchstart', (e) => {
    e.preventDefault();
    handlePadPress(pad);
  });
  pad.addEventListener('keydown', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      handlePadPress(pad);
    }
  });
});

// Keyboard shortcuts: A S D F G H
const keyMap = {
  a: 'kick',
  s: 'snare',
  d: 'tom-high',
  f: 'tom-low',
  g: 'hat-open',
  h: 'hat-closed',
};

window.addEventListener('keydown', (e) => {
  const soundKey = keyMap[e.key?.toLowerCase()];
  if (soundKey) {
    e.preventDefault();
    const pad = document.querySelector(`[data-sound="${soundKey}"]`);
    if (pad) {
      handlePadPress(pad);
    }
  }
});

function init() {
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  drawWaveformWithBurst();
}

// Unlock Web Audio on first interaction
document.body.addEventListener('click', () => {
  if (audioCtx.state === 'suspended') audioCtx.resume();
}, { once: true });

init();
