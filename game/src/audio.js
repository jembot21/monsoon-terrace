let context;

export function blip(kind = 'tap') {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') context.resume();
    const tones = { tap: [500, 0.035], plant: [660, 0.07], water: [380, 0.12], harvest: [880, 0.11], coin: [740, 0.09], rain: [260, 0.12], error: [170, 0.08] };
    const [frequency, duration] = tones[kind] ?? tones.tap;
    const osc = context.createOscillator(), gain = context.createGain();
    osc.type = kind === 'water' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(frequency, context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.24, context.currentTime + duration);
    gain.gain.setValueAtTime(0.045, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    osc.connect(gain); gain.connect(context.destination); osc.start(); osc.stop(context.currentTime + duration);
  } catch { /* Audio is a flourish; the game stays playable if a browser blocks it. */ }
}
