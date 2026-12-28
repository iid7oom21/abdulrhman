// A quiet, optional bed of rain. No media downloads and no change to RAVEN's song selection.
let context, bus, source;
export function enabled() {
  return Boolean(source);
}
export async function toggle() {
  if (source) {
    const old = source;
    source = null;
    bus.gain.setTargetAtTime(0, context.currentTime, 0.06);
    old.stop(context.currentTime + 0.45);
    window.RavenArchiveAudio?.hold('taif', false);
    return;
  }
  context ||= new AudioContext();
  await context.resume();
  const size = context.sampleRate * 7;
  const noise = context.createBuffer(2, size, context.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const samples = noise.getChannelData(ch);
    let s = 0;
    for (let i = 0; i < size; i++) {
      const n = Math.random() * 2 - 1;
      s = 0.96 * s + 0.11 * n;
      samples[i] = (0.25 * s + 0.095 * n) * (0.84 + 0.16 * Math.cos((2 * Math.PI * (1 + ch) * i) / size));
    }
    for (let i = 0; i < 130; i++) {
      const offset = Math.floor(Math.random() * (size - 2700));
      const v = Math.random() * 0.17;
      const hz = 460 + Math.random() * 1250;
      for (let j = 0; j < 2600; j++) {
        const t = j / context.sampleRate;
        samples[offset + j] += v * Math.sin(2 * Math.PI * t * (hz + 1700 * t)) * Math.exp(-t * 110);
      }
    }
  }
  source = context.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.frequency.value = 4100;
  bus = context.createGain();
  bus.gain.value = 0;
  bus.gain.setTargetAtTime(0.55, context.currentTime, 0.22);
  source.connect(filter).connect(bus).connect(context.destination);
  source.start();
  window.RavenArchiveAudio?.hold('taif', true);
}

export function page() {
  if (!source) return;
  const leaf = context.createBufferSource();
  leaf.buffer = source.buffer;
  leaf.playbackRate.value = 0.78;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1100;
  const gain = context.createGain(),
    now = context.currentTime;
  gain.gain.value = 0;
  gain.gain.linearRampToValueAtTime(0.6, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
  leaf.connect(filter).connect(gain).connect(bus);
  leaf.start(now, Math.random() * 3, 0.32);
}
document.addEventListener('visibilitychange', () => {
  if (source) {
    if (document.hidden) void context.suspend();
    else void context.resume();
  }
});
window.addEventListener('pagehide', () => {
  if (source) void toggle();
});
