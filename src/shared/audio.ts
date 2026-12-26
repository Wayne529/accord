/**
 * Web Audio API 合成音效引擎（完全离线可用，无需外部音频文件）
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** 单次木质敲击声（用于圣杯落地弹跳） */
function playWoodKnock(ctx: AudioContext, startTime: number, freq: number, gainPeak: number) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);
  osc.frequency.exponentialRampToValueAtTime(freq * 0.48, startTime + 0.085);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq * 1.4, startTime);
  filter.Q.setValueAtTime(2.5, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(gainPeak, startTime + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.11);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + 0.12);
}

/** 掷圣杯落地声：两块木筊先后清脆弹落 */
export function playJiaobeiSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 第一落（左杯）
  playWoodKnock(ctx, now + 0.02, 620, 0.36);
  // 第二落（右杯）
  playWoodKnock(ctx, now + 0.09, 540, 0.32);
  // 轻弹余音
  playWoodKnock(ctx, now + 0.18, 690, 0.16);
  playWoodKnock(ctx, now + 0.25, 580, 0.09);
}

/** 抛硬币起手金属弹指声 */
export function playCoinTossSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const freqs = [2450, 3920, 5280];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now);

    const peak = idx === 0 ? 0.16 : idx === 1 ? 0.09 : 0.05;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42 - idx * 0.08);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.45);
  });
}

/** 硬币落定清脆声 */
export function playCoinLandSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  [0, 0.075, 0.13].forEach((offset, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3100 + i * 280, now + offset);
    gain.gain.setValueAtTime(0.0001, now + offset);
    gain.gain.linearRampToValueAtTime(0.14 / (i + 1), now + offset + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + offset);
    osc.stop(now + offset + 0.15);
  });
}

/** 摇签筒竹签清脆碰撞声（多声部短促木竹敲击） */
export function playBambooShakeSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const hits = [
    { t: 0.02, f: 920, g: 0.16 },
    { t: 0.08, f: 1180, g: 0.12 },
    { t: 0.14, f: 840, g: 0.18 },
    { t: 0.23, f: 1050, g: 0.15 },
    { t: 0.30, f: 1290, g: 0.11 },
    { t: 0.39, f: 880, g: 0.17 },
    { t: 0.48, f: 1140, g: 0.14 },
    { t: 0.57, f: 960, g: 0.16 },
    { t: 0.68, f: 1220, g: 0.12 },
    { t: 0.79, f: 910, g: 0.13 },
  ];

  hits.forEach(({ t, f, g }) => {
    playWoodKnock(ctx, now + t, f, g);
  });
}

/** 灵签滑落案台清脆定音 */
export function playLotDropSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  playWoodKnock(ctx, now + 0.01, 780, 0.28);
  playWoodKnock(ctx, now + 0.09, 980, 0.14);
}

/** 分院帽思考时的神秘星尘琶音 */
export function playMagicWhisperSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 经典神秘小调钟琴琶音（E4 - G4 - B4 - A4 - G4 - D5 - C5）
  const notes = [329.63, 392.0, 493.88, 440.0, 392.0, 587.33, 523.25];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const start = now + i * 0.24;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.58);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.62);
  });
}

/** 分院帽宣判瞬间：恢弘温暖的魔法和弦 */
export function playSortingRevealSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 饱满大三和弦叠八度（C4 - E4 - G4 - B4 - C5）
  const chord = [261.63, 329.63, 392.0, 493.88, 523.25];
  chord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx < 2 ? 'triangle' : 'sine';
    const start = now + idx * 0.035;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.11 / (idx * 0.22 + 1), start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1.4);
  });
}


