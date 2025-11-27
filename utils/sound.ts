
// Synthesized Sound Effects using Web Audio API
// No external assets required

const AudioContextClass = (window.AudioContext || (window as any).webkitAudioContext);
let audioCtx: AudioContext | null = null;

const initAudio = () => {
    if (!audioCtx) {
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    return audioCtx;
};

const createOscillator = (freq: number, type: OscillatorType, duration: number, startTime: number, ctx: AudioContext, vol: number = 0.1) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    
    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
};

export const playEntrySound = () => {
    const ctx = initAudio();
    if(!ctx) return;
    const now = ctx.currentTime;
    // Digital blip
    createOscillator(600, 'sine', 0.1, now, ctx, 0.05);
};

export const playWinSound = () => {
    const ctx = initAudio();
    if(!ctx) return;
    const now = ctx.currentTime;
    // Ascending arpeggio (C Major)
    createOscillator(523.25, 'sine', 0.1, now, ctx, 0.1); // C5
    createOscillator(659.25, 'sine', 0.1, now + 0.1, ctx, 0.1); // E5
    createOscillator(783.99, 'sine', 0.3, now + 0.2, ctx, 0.1); // G5
    createOscillator(1046.50, 'sine', 0.6, now + 0.3, ctx, 0.05); // C6
};

export const playLossSound = () => {
    const ctx = initAudio();
    if(!ctx) return;
    const now = ctx.currentTime;
    // Descending discordant
    createOscillator(400, 'sawtooth', 0.2, now, ctx, 0.05);
    createOscillator(290, 'sawtooth', 0.4, now + 0.15, ctx, 0.05);
};

export const playClickSound = () => {
    const ctx = initAudio();
    if(!ctx) return;
    const now = ctx.currentTime;
    // Soft click
    createOscillator(800, 'triangle', 0.05, now, ctx, 0.02);
};
