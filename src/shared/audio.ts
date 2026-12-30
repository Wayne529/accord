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

let cachedNoiseBuffer: AudioBuffer | null = null;

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }
  const len = Math.floor(ctx.sampleRate * 0.25);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * 物理建模单次「竹签击打中空竹筒」声：
 * 1) 短促冲击噪点激励竹筒中空腔体共鸣（450~580Hz + 1250~1650Hz）
 * 2) 高频干竹清脆撞击“嗒”声（2200~3400Hz）
 */
function playBambooTubeStrike(
  ctx: AudioContext,
  startTime: number,
  pitchScale: number,
  intensity: number
) {
  const noiseBuf = getNoiseBuffer(ctx);

  // Layer 1: 竹筒中空腔体“笃”共鸣（双共振峰带通滤波）
  const bodySrc = ctx.createBufferSource();
  bodySrc.buffer = noiseBuf;
  const bodyFilter = ctx.createBiquadFilter();
  bodyFilter.type = 'bandpass';
  bodyFilter.frequency.setValueAtTime(510 * pitchScale, startTime);
  bodyFilter.Q.setValueAtTime(11, startTime);

  const bodyGain = ctx.createGain();
  bodyGain.gain.setValueAtTime(0.0001, startTime);
  bodyGain.gain.linearRampToValueAtTime(intensity * 0.95, startTime + 0.0025);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.068);

  bodySrc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodySrc.start(startTime);
  bodySrc.stop(startTime + 0.075);

  // Layer 2: 竹壁次谐波木质泛音（1380Hz 附近，赋予老竹筒厚实硬朗感）
  const wallSrc = ctx.createBufferSource();
  wallSrc.buffer = noiseBuf;
  const wallFilter = ctx.createBiquadFilter();
  wallFilter.type = 'bandpass';
  wallFilter.frequency.setValueAtTime(1380 * pitchScale, startTime);
  wallFilter.Q.setValueAtTime(14, startTime);

  const wallGain = ctx.createGain();
  wallGain.gain.setValueAtTime(0.0001, startTime);
  wallGain.gain.linearRampToValueAtTime(intensity * 0.72, startTime + 0.0018);
  wallGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.042);

  wallSrc.connect(wallFilter);
  wallFilter.connect(wallGain);
  wallGain.connect(ctx.destination);
  wallSrc.start(startTime);
  wallSrc.stop(startTime + 0.05);

  // Layer 3: 竹签尖端干脆敲击“嗒”高频瞬态
  const clackSrc = ctx.createBufferSource();
  clackSrc.buffer = noiseBuf;
  const clackFilter = ctx.createBiquadFilter();
  clackFilter.type = 'bandpass';
  clackFilter.frequency.setValueAtTime(2650 * pitchScale, startTime);
  clackFilter.Q.setValueAtTime(7.5, startTime);

  const clackGain = ctx.createGain();
  clackGain.gain.setValueAtTime(0.0001, startTime);
  clackGain.gain.linearRampToValueAtTime(intensity * 0.55, startTime + 0.0012);
  clackGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.022);

  clackSrc.connect(clackFilter);
  clackFilter.connect(clackGain);
  clackGain.connect(ctx.destination);
  clackSrc.start(startTime);
  clackSrc.stop(startTime + 0.028);
}

/** 多根竹签摩擦签筒内壁的轻微“唰啦”声 */
function playBambooRustle(ctx: AudioContext, startTime: number, duration: number, intensity: number) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2100, startTime);
  filter.frequency.linearRampToValueAtTime(2900, startTime + duration * 0.5);
  filter.frequency.linearRampToValueAtTime(1750, startTime + duration);
  filter.Q.setValueAtTime(2.4, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(intensity, startTime + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(startTime);
  src.stop(startTime + duration + 0.01);
}

/** 摇签筒：真实竹签群击打中空老竹筒的“唰-嗒嗒笃”连贯摇签声 */
export function playBambooShakeSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 4 个自然摇筒往复节拍，每拍含竹签摩擦 + 3~4 声错落竹签撞壁
  const strokes = [0.02, 0.24, 0.47, 0.71];
  strokes.forEach((baseT, idx) => {
    const strokeIntensity = idx === 1 || idx === 2 ? 0.52 : 0.42;
    playBambooRustle(ctx, now + baseT, 0.13, 0.075);

    const microHits = [
      { dt: 0.012, p: 0.94 + Math.random() * 0.14, g: strokeIntensity * 0.78 },
      { dt: 0.046, p: 1.04 + Math.random() * 0.18, g: strokeIntensity },
      { dt: 0.088, p: 0.88 + Math.random() * 0.16, g: strokeIntensity * 0.85 },
      { dt: 0.132, p: 1.12 + Math.random() * 0.14, g: strokeIntensity * 0.58 },
    ];

    microHits.forEach(({ dt, p, g }) => {
      playBambooTubeStrike(ctx, now + baseT + dt, p, g);
    });
  });
}

/** 灵签滑出竹筒并清脆落定 */
export function playLotDropSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 竹签滑出筒口的轻擦声 + 两下清脆竹击定音
  playBambooRustle(ctx, now, 0.09, 0.065);
  playBambooTubeStrike(ctx, now + 0.04, 1.06, 0.62);
  playBambooTubeStrike(ctx, now + 0.125, 1.18, 0.34);
}

/**
 * 物理建模单次「厚磅磨砂塔罗牌纸张摩擦/轻弹」声（无电子振荡器，纯纸质滤波噪声）
 */
function playCardPaperSlide(
  ctx: AudioContext,
  startTime: number,
  duration: number,
  freqStart: number,
  freqPeak: number,
  freqEnd: number,
  intensity: number,
  q = 2.2
) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  src.loop = true;

  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.setValueAtTime(750, startTime);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(freqStart, startTime);
  bp.frequency.linearRampToValueAtTime(freqPeak, startTime + duration * 0.45);
  bp.frequency.exponentialRampToValueAtTime(Math.max(400, freqEnd), startTime + duration);
  bp.Q.setValueAtTime(q, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(intensity, startTime + Math.min(0.018, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  src.connect(hp);
  hp.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);

  src.start(startTime);
  src.stop(startTime + duration + 0.015);
}

/** 单张纸牌边缘轻弹“咔嗒”纸声（用于洗牌叠切与翻牌折弹） */
function playCardEdgeFlick(
  ctx: AudioContext,
  startTime: number,
  pitchScale: number,
  intensity: number
) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.setValueAtTime(2450 * pitchScale, startTime);
  bp.Q.setValueAtTime(3.2, startTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(intensity, startTime + 0.0018);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.022);

  src.connect(bp);
  bp.connect(gain);
  gain.connect(ctx.destination);

  src.start(startTime);
  src.stop(startTime + 0.028);
}

/** 纸牌轻落绒布桌面的柔和闷响 */
function playVelvetTableThud(ctx: AudioContext, startTime: number, intensity: number) {
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.setValueAtTime(340, startTime);
  lp.frequency.exponentialRampToValueAtTime(120, startTime + 0.055);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(intensity, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.06);

  src.connect(lp);
  lp.connect(gain);
  gain.connect(ctx.destination);

  src.start(startTime);
  src.stop(startTime + 0.07);
}

/** 塔罗洗牌与展扇：真实厚磅纸牌搓切 + 牌扇“唰啦”展开 */
export function playTarotShuffleSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1) 轻柔搓牌摩擦底噪
  playCardPaperSlide(ctx, now + 0.01, 0.34, 1300, 2400, 1450, 0.14, 1.8);

  // 2) 12 张纸牌叠切“唰嗒嗒嗒”自然微抖动节奏
  let t = 0.02;
  for (let i = 0; i < 12; i++) {
    const pitch = 0.88 + Math.random() * 0.28;
    const amp = (0.14 + Math.sin((i / 11) * Math.PI) * 0.14) * (0.85 + Math.random() * 0.3);
    playCardEdgeFlick(ctx, now + t, pitch, amp);
    t += 0.021 + Math.random() * 0.014;
  }

  // 3) 收尾展扇丝滑铺开 + 轻落绒布桌布
  playCardPaperSlide(ctx, now + 0.32, 0.22, 1650, 3100, 1500, 0.16, 1.6);
  playVelvetTableThud(ctx, now + 0.51, 0.22);
}

/** 塔罗抽牌：从牌扇中顺滑抽出单张厚磅纸牌并轻放祭坛 */
export function playTarotDrawSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 牌面离扇摩擦“嘶啦”
  playCardPaperSlide(ctx, now, 0.115, 1750, 3450, 2050, 0.22, 2.0);
  // 牌角脱离瞬间微弹
  playCardEdgeFlick(ctx, now + 0.055, 1.08 + Math.random() * 0.1, 0.19);
  // 轻落绒布桌面
  playVelvetTableThud(ctx, now + 0.105, 0.24);
}

/** 塔罗翻牌：纸牌凌空翻转呼声 + 轻落定格 */
export function playTarotFlipSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 翻转空气掠过纸面
  playCardPaperSlide(ctx, now, 0.13, 1250, 2900, 1550, 0.21, 1.7);
  // 纸身翻正清脆一弹
  playCardEdgeFlick(ctx, now + 0.068, 0.96 + Math.random() * 0.12, 0.22);
  // 柔和落定绒布
  playVelvetTableThud(ctx, now + 0.115, 0.28);
}

/** 塔罗一键全翻：错落连贯翻牌声 */
export function playTarotFlipAllSound(enabled: boolean, count: number) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const n = Math.max(1, Math.min(count, 5));

  for (let i = 0; i < n; i++) {
    const offset = i * 0.095;
    playCardPaperSlide(ctx, now + offset, 0.11, 1300 + i * 110, 2850 + i * 120, 1600, 0.18, 1.8);
    playCardEdgeFlick(ctx, now + offset + 0.058, 0.94 + i * 0.04, 0.2);
    playVelvetTableThud(ctx, now + offset + 0.098, 0.24);
  }
}

/** 灵犀代抽掠过牌背的极轻纸缘触碰声 */
export function playTarotBrushTickSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playCardEdgeFlick(ctx, now, 1.15 + Math.random() * 0.2, 0.09);
}

export type MuyuTimbre = 'sandalwood' | 'camphor' | 'bell';

/**
 * 物理建模「敲木鱼 / 古刹铜磬」禅意声学引擎：
 * - sandalwood（沉香老檀）：温厚深沉的中空老檀木鱼腔体共鸣 + 绒槌轻击
 * - camphor（清脆樟木）：清朗通透的庙宇樟木木鱼声
 * - bell（古刹铜磬）：温润悠长的青铜禅磬泛音
 */
export function playMuyuSound(enabled: boolean, timbre: MuyuTimbre = 'sandalwood') {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const jitter = 0.985 + Math.random() * 0.03;

  if (timbre === 'bell') {
    // 古刹铜磬：基频 + 温暖泛音（长延音，柔和起振无尖刺）
    const partials = [
      { freq: 528 * jitter, gain: 0.22, decay: 1.85 },
      { freq: 1058 * jitter, gain: 0.09, decay: 1.2 },
      { freq: 1590 * jitter, gain: 0.04, decay: 0.72 },
    ];
    partials.forEach(({ freq, gain: peak, decay }) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + decay);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
    // 绒头木槌轻叩铜壁瞬态
    playVelvetTableThud(ctx, now, 0.18);
    return;
  }

  // 木鱼中空共鸣腔（沉香老檀 vs 清脆樟木）
  const baseFreq = (timbre === 'sandalwood' ? 288 : 392) * jitter;
  const cavityDecay = timbre === 'sandalwood' ? 0.24 : 0.17;

  // Layer 1: 中空木腔基频“咚 / 笃”（略带起振下坠，极拟真）
  const bodyOsc = ctx.createOscillator();
  const bodyFilter = ctx.createBiquadFilter();
  const bodyGain = ctx.createGain();
  bodyOsc.type = 'sine';
  bodyOsc.frequency.setValueAtTime(baseFreq * 1.14, now);
  bodyOsc.frequency.exponentialRampToValueAtTime(baseFreq, now + 0.018);
  bodyOsc.frequency.exponentialRampToValueAtTime(baseFreq * 0.95, now + cavityDecay);

  bodyFilter.type = 'lowpass';
  bodyFilter.frequency.setValueAtTime(baseFreq * 2.8, now);

  bodyGain.gain.setValueAtTime(0.0001, now);
  bodyGain.gain.linearRampToValueAtTime(0.46, now + 0.004);
  bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + cavityDecay);

  bodyOsc.connect(bodyFilter);
  bodyFilter.connect(bodyGain);
  bodyGain.connect(ctx.destination);
  bodyOsc.start(now);
  bodyOsc.stop(now + cavityDecay + 0.03);

  // Layer 2: 开口木腔第二共振峰（约 2.04x，木鱼独特的空灵“梆/笃”木头味）
  const overtoneOsc = ctx.createOscillator();
  const overtoneGain = ctx.createGain();
  overtoneOsc.type = 'triangle';
  overtoneOsc.frequency.setValueAtTime(baseFreq * 2.08, now);
  overtoneOsc.frequency.exponentialRampToValueAtTime(baseFreq * 1.98, now + 0.09);

  const overtoneFilter = ctx.createBiquadFilter();
  overtoneFilter.type = 'bandpass';
  overtoneFilter.frequency.setValueAtTime(baseFreq * 2.05, now);
  overtoneFilter.Q.setValueAtTime(4.5, now);

  overtoneGain.gain.setValueAtTime(0.0001, now);
  overtoneGain.gain.linearRampToValueAtTime(timbre === 'sandalwood' ? 0.18 : 0.24, now + 0.003);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

  overtoneOsc.connect(overtoneFilter);
  overtoneFilter.connect(overtoneGain);
  overtoneGain.connect(ctx.destination);
  overtoneOsc.start(now);
  overtoneOsc.stop(now + 0.11);

  // Layer 3: 绒包木槌叩击硬木表面的物理瞬态噪声
  const tapSrc = ctx.createBufferSource();
  tapSrc.buffer = getNoiseBuffer(ctx);
  const tapFilter = ctx.createBiquadFilter();
  tapFilter.type = 'bandpass';
  tapFilter.frequency.setValueAtTime(timbre === 'sandalwood' ? 920 * jitter : 1480 * jitter, now);
  tapFilter.Q.setValueAtTime(3.0, now);

  const tapGain = ctx.createGain();
  tapGain.gain.setValueAtTime(0.0001, now);
  tapGain.gain.linearRampToValueAtTime(timbre === 'sandalwood' ? 0.26 : 0.34, now + 0.002);
  tapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

  tapSrc.connect(tapFilter);
  tapFilter.connect(tapGain);
  tapGain.connect(ctx.destination);
  tapSrc.start(now);
  tapSrc.stop(now + 0.04);
}

/** 答案之书 · 单页快速纸张翻动“刷嗒”声（长按连续翻页节拍调用） */
export function playBookFlipTickSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const pitch = 0.9 + Math.random() * 0.24;

  // 薄纸书页划过空气的轻快摩擦声
  playCardPaperSlide(
    ctx,
    now,
    0.055,
    1850 * pitch,
    3300 * pitch,
    1500 * pitch,
    0.16,
    2.1
  );
  // 书页边角翻过中脊的轻弹
  playCardEdgeFlick(ctx, now + 0.022, pitch * 1.05, 0.13);
}

/** 答案之书 · 松手定格摊开精装书页声 */
export function playBookOpenSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 2~3 页顺势摊平的绵长纸响 + 精装书脊落定柔和闷响
  playCardPaperSlide(ctx, now, 0.19, 1400, 2950, 1150, 0.23, 1.65);
  playCardEdgeFlick(ctx, now + 0.085, 0.95, 0.17);
  playVelvetTableThud(ctx, now + 0.15, 0.28);
}

/** 答案之书 · 合上精装硬壳书本声 */
export function playBookCloseSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  playCardPaperSlide(ctx, now, 0.09, 1500, 2200, 900, 0.13, 1.9);
  playVelvetTableThud(ctx, now + 0.065, 0.36);
}

/** 观心焚炉 · 宣纸引燃、细微火星噼啪与尘埃落定清磬声 */
export function playFireBurnSound(enabled: boolean) {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1) 柔和火焰低频呼啸底噪（约 2.1s）
  const flameSrc = ctx.createBufferSource();
  flameSrc.buffer = getNoiseBuffer(ctx);
  flameSrc.loop = true;

  const lp = ctx.createBiquadFilter();
  lp.type = 'bandpass';
  lp.frequency.setValueAtTime(240, now);
  lp.frequency.linearRampToValueAtTime(540, now + 0.65);
  lp.frequency.exponentialRampToValueAtTime(190, now + 2.15);
  lp.Q.setValueAtTime(1.1, now);

  const flameGain = ctx.createGain();
  flameGain.gain.setValueAtTime(0.0001, now);
  flameGain.gain.linearRampToValueAtTime(0.28, now + 0.25);
  flameGain.gain.linearRampToValueAtTime(0.22, now + 1.35);
  flameGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

  flameSrc.connect(lp);
  lp.connect(flameGain);
  flameGain.connect(ctx.destination);
  flameSrc.start(now);
  flameSrc.stop(now + 2.25);

  // 2) 纸张燃烧的细碎火星“噼啪”声（14 颗错落微爆）
  for (let i = 0; i < 14; i++) {
    const dt = 0.08 + i * 0.13 + Math.random() * 0.07;
    const crackleSrc = ctx.createBufferSource();
    crackleSrc.buffer = getNoiseBuffer(ctx);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2400 + Math.random() * 2400, now + dt);
    hp.Q.setValueAtTime(4.0, now + dt);

    const g = ctx.createGain();
    const peak = 0.06 + Math.random() * 0.12;
    g.gain.setValueAtTime(0.0001, now + dt);
    g.gain.linearRampToValueAtTime(peak, now + dt + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dt + 0.018 + Math.random() * 0.014);

    crackleSrc.connect(hp);
    hp.connect(g);
    g.connect(ctx.destination);
    crackleSrc.start(now + dt);
    crackleSrc.stop(now + dt + 0.04);
  }

  // 3) 焚化尾声：一记温润青铜禅磬（1.95s 处响起，象征尘埃落定）
  const chimeStart = now + 1.92;
  [
    { freq: 528, peak: 0.16, decay: 1.9 },
    { freq: 1056, peak: 0.06, decay: 1.1 },
  ].forEach(({ freq, peak, decay }) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, chimeStart);
    g.gain.setValueAtTime(0.0001, chimeStart);
    g.gain.linearRampToValueAtTime(peak, chimeStart + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, chimeStart + decay);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(chimeStart);
    osc.stop(chimeStart + decay + 0.05);
  });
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


