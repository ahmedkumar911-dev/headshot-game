// Procedural Sound Generator using Web Audio API
// This avoids loading local/remote media files and guarantees audio works anywhere!

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playFootstep(volume = 0.5) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(80, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.12);

    gain.gain.setValueAtTime(volume * 0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  } catch (e) {
    console.warn("Audio failure", e);
  }
}

export function playShootSound(weaponType, volume = 0.5) {
  try {
    const ctx = getAudioContext();
    
    // Generate white noise buffer for realistic gunfire crunch
    const bufferSize = ctx.sampleRate * 0.3; // 0.3s duration
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    
    // Frequency configuration based on weapon
    let freq = 1000;
    let decay = 0.15;
    if (weaponType === 'SNIPER') {
      freq = 600;
      decay = 0.4;
    } else if (weaponType === 'PISTOL') {
      freq = 1500;
      decay = 0.1;
    } else if (weaponType === 'ASSAULT_AK') {
      freq = 800;
      decay = 0.22;
    }

    noiseFilter.frequency.setValueAtTime(freq, ctx.currentTime);

    const oscNode = ctx.createOscillator();
    oscNode.type = 'sawtooth';
    oscNode.frequency.setValueAtTime(120, ctx.currentTime);
    oscNode.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + decay);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + decay);

    // Connections
    noiseNode.connect(noiseFilter);
    noiseFilter.connect(gainNode);
    oscNode.connect(gainNode);

    gainNode.connect(ctx.destination);

    noiseNode.start();
    oscNode.start();

    noiseNode.stop(ctx.currentTime + decay);
    oscNode.stop(ctx.currentTime + decay);
  } catch (e) {
    console.warn(e);
  }
}

export function playHitmarkerSound(volume = 0.5) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000, ctx.currentTime);
    
    gain.gain.setValueAtTime(volume * 0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  } catch (e) {
    console.warn(e);
  }
}

export function playReloadSound(volume = 0.5) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    
    // Quick double click sound for reload
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(600, now);
    osc1.frequency.setValueAtTime(300, now + 0.1);

    gain.gain.setValueAtTime(volume * 0.3, now);
    gain.gain.setValueAtTime(0.0, now + 0.15);
    gain.gain.setValueAtTime(volume * 0.3, now + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    osc1.connect(gain);
    gain.connect(ctx.destination);

    osc1.start();
    osc1.stop(now + 0.5);
  } catch (e) {
    console.warn(e);
  }
}

export function playAmbientWind(volume = 0.5) {
  try {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 2.0; // 2s loop-ready noise
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, ctx.currentTime);

    // Create a slow LFO to modulate filter frequency for wind gusts
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.1; // 0.1Hz

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 150;

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume * 0.15, ctx.currentTime);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    lfo.start();
    source.start();

    return {
      stop: () => {
        try {
          source.stop();
          lfo.stop();
        } catch (err) {}
      }
    };
  } catch (e) {
    console.warn(e);
    return { stop: () => {} };
  }
}
