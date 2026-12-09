let activeAudio: HTMLAudioElement | null = null;
let pendingCryTimeout: number | null = null;

function getAudioContext(): AudioContext | null {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    return AudioCtx ? new AudioCtx() : null;
  } catch {
    return null;
  }
}

export function stopActiveCry(): void {
  if (pendingCryTimeout !== null) {
    window.clearTimeout(pendingCryTimeout);
    pendingCryTimeout = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio = null;
  }
}

export function playSuccessChime(soundEnabled: boolean): number {
  if (!soundEnabled) return 0;
  const ctx = getAudioContext();
  if (!ctx) return 0;

  try {
    const now = ctx.currentTime;
    const notes = [
      { freq: 1046.5, start: 0, duration: 0.14 },
      { freq: 1318.51, start: 0.08, duration: 0.22 },
      { freq: 1567.98, start: 0.16, duration: 0.28 },
    ];

    notes.forEach(({ freq, start, duration }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + start);

      gain.gain.setValueAtTime(0.001, now + start);
      gain.gain.linearRampToValueAtTime(0.18, now + start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration + 0.02);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // Ignore AudioContext playback errors
  }

  return 320;
}

export function playErrorBuzzer(soundEnabled: boolean): number {
  if (!soundEnabled) return 0;
  const ctx = getAudioContext();
  if (!ctx) return 0;

  try {
    const now = ctx.currentTime;
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    oscA.type = 'sawtooth';
    oscB.type = 'square';
    oscA.frequency.setValueAtTime(155, now);
    oscA.frequency.linearRampToValueAtTime(118, now + 0.36);

    oscB.frequency.setValueAtTime(162, now);
    oscB.frequency.linearRampToValueAtTime(123, now + 0.36);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.02);
    gain.gain.setValueAtTime(0.13, now + 0.24);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

    oscA.connect(filter);
    oscB.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    oscA.start(now);
    oscB.start(now);
    oscA.stop(now + 0.44);
    oscB.stop(now + 0.44);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 550);
  } catch {
    // Ignore AudioContext playback errors
  }

  return 440;
}

export function playSynthCryFallback(pokemonId: number, soundEnabled: boolean): void {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const baseFreq = 220 + ((pokemonId * 37) % 440);
    const modFreq = 12 + (pokemonId % 28);
    const waveTypes: OscillatorType[] = ['square', 'sawtooth', 'triangle'];
    const wave = waveTypes[pokemonId % waveTypes.length];

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const mainGain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.72, now + 0.42);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(modFreq, now);
    lfoGain.gain.setValueAtTime(45, now);

    mainGain.gain.setValueAtTime(0.001, now);
    mainGain.gain.linearRampToValueAtTime(0.16, now + 0.03);
    mainGain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(mainGain);
    mainGain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.5);
    lfo.stop(now + 0.5);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 600);
  } catch {
    // AudioContext blocked or unavailable
  }
}

export function playPokemonCry(pokemonId: number, soundEnabled: boolean): void {
  if (!soundEnabled || !pokemonId) return;
  try {
    stopActiveCry();
    const cryUrl = `https://raw.githubusercontent.com/PokeAPI/cries/main/cries/pokemon/latest/${pokemonId}.ogg`;
    const audio = new Audio(cryUrl);
    audio.volume = 0.65;
    activeAudio = audio;
    audio.onerror = () => playSynthCryFallback(pokemonId, soundEnabled);
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => playSynthCryFallback(pokemonId, soundEnabled));
    }
  } catch {
    playSynthCryFallback(pokemonId, soundEnabled);
  }
}

export function playSuccessThenCry(pokemonId: number, soundEnabled: boolean): void {
  if (!soundEnabled || !pokemonId) return;
  stopActiveCry();
  const delayMs = playSuccessChime(soundEnabled);
  pendingCryTimeout = window.setTimeout(() => {
    pendingCryTimeout = null;
    playPokemonCry(pokemonId, soundEnabled);
  }, delayMs);
}

export function playErrorThenCry(pokemonId: number, soundEnabled: boolean): void {
  if (!soundEnabled || !pokemonId) return;
  stopActiveCry();
  const delayMs = playErrorBuzzer(soundEnabled);
  pendingCryTimeout = window.setTimeout(() => {
    pendingCryTimeout = null;
    playPokemonCry(pokemonId, soundEnabled);
  }, delayMs);
}
