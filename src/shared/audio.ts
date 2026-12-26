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
