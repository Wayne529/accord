import type { MbtiResult } from './mbtiData';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const chars = text.split('');
  let line = '';
  let currY = y;

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      ctx.fillText(line, x, currY);
      line = chars[i];
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

/**
 * 实时合成 1080 x 1920 高级黑金策展风 MBTI 人格深度简图（PNG DataURL）
 */
export async function generateMbtiPoster(result: MbtiResult): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const { profile, axes, fullCode, identity } = result;

  // 1. 哑光黑曜石底色 + 气质专属柔和顶光
  ctx.fillStyle = '#0B0A09';
  ctx.fillRect(0, 0, W, H);

  const aura = ctx.createRadialGradient(W * 0.5, 360, 40, W * 0.5, 420, 960);
  aura.addColorStop(0, `${profile.accent}36`);
  aura.addColorStop(0.42, 'rgba(34, 28, 22, 0.55)');
  aura.addColorStop(1, 'rgba(11, 10, 9, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, H);

  // 极细建筑网格点阵纹理
  ctx.fillStyle = 'rgba(239, 233, 220, 0.035)';
  for (let y = 40; y < H; y += 28) {
    for (let x = 40; x < W; x += 28) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // 2. 双层烫金细框
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // 3. 顶部策展编号与标题
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.85)';
  ctx.font = '500 20px Georgia, "Times New Roman", serif';
  ctx.fillText('MBTI PERSONALITY ARCHIVE', 104, 128);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.72)';
  ctx.font = '500 20px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`${profile.group}  ·  ${profile.rarity}`, W - 104, 128);

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(104, 152);
  ctx.lineTo(W - 104, 152);
  ctx.stroke();

  // 4. 经典人物矢量插画 + 巨型人格代号 + 中文称号 + 灵魂判词
  const base = import.meta.env.BASE_URL;
  try {
    const avatar = await loadImage(`${base}mbti/${result.code.toLowerCase()}.svg`);
    const avGlow = ctx.createRadialGradient(255, 326, 20, 255, 326, 175);
    avGlow.addColorStop(0, `${profile.accent}44`);
    avGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = avGlow;
    ctx.beginPath();
    ctx.arc(255, 326, 175, 0, Math.PI * 2);
    ctx.fill();

    const targetH = 290;
    const aspect = avatar.naturalWidth && avatar.naturalHeight ? avatar.naturalWidth / avatar.naturalHeight : 1;
    const targetW = targetH * aspect;
    ctx.drawImage(avatar, 255 - targetW / 2, 182, targetW, targetH);
  } catch {
    // ignore if avatar fails
  }

  ctx.textAlign = 'left';
  ctx.fillStyle = profile.accent;
  ctx.font = '700 108px Georgia, "Times New Roman", serif';
  ctx.fillText(fullCode, 440, 294);

  ctx.fillStyle = '#F7F1E5';
  ctx.font = '700 58px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(profile.cnName, 444, 374);

  ctx.fillStyle = 'rgba(220, 212, 198, 0.68)';
  ctx.font = '500 21px Georgia, serif';
  const idText = identity === 'A' ? 'ASSERTIVE · 坚决稳态型' : 'TURBULENT · 敏锐精进型';
  ctx.fillText(`${profile.enName}  /  ${idText}`, 444, 424);

  // 灵魂判词
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CE96';
  ctx.font = '500 28px "Songti SC", "STSong", "Noto Serif SC", serif';
  drawWrappedText(ctx, `「${profile.tagline}」`, W / 2, 526, 840, 44);

  // 5. 五维光谱信息图（核心视觉简图）
  const chartTop = 626;
  const panelX = 104;
  const panelW = W - 208;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.fillRect(panelX, chartTop, panelW, 438);
  ctx.strokeRect(panelX, chartTop, panelW, 438);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#C8A96E';
  ctx.font = '600 22px "Songti SC", "STSong", serif';
  ctx.fillText('五维人格光谱图谱', panelX + 34, chartTop + 46);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(180, 172, 160, 0.6)';
  ctx.font = '400 19px -apple-system, sans-serif';
  ctx.fillText(
    result.mode === 'standard' ? '标准深度 40 题' : '快速精测 20 题',
    panelX + panelW - 34,
    chartTop + 46
  );

  axes.forEach((ax, idx) => {
    const rowY = chartTop + 108 + idx * 66;
    const trackX = panelX + 148;
    const trackW = panelW - 296;
    const isLeft = ax.winner === 'left';

    // 左侧标签
    ctx.textAlign = 'left';
    ctx.fillStyle = isLeft ? '#F7F1E5' : '#857C70';
    ctx.font = isLeft
      ? '600 22px -apple-system, "PingFang SC", sans-serif'
      : '400 21px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${ax.leftCode} ${ax.leftLabel}`, panelX + 34, rowY + 6);

    // 右侧标签
    ctx.textAlign = 'right';
    ctx.fillStyle = !isLeft ? '#F7F1E5' : '#857C70';
    ctx.font = !isLeft
      ? '600 22px -apple-system, "PingFang SC", sans-serif'
      : '400 21px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`${ax.rightLabel} ${ax.rightCode}`, panelX + panelW - 34, rowY + 6);

    // 居中基准轨道
    ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
    ctx.fillRect(trackX, rowY - 4, trackW, 8);

    // 中点刻度
    const midX = trackX + trackW / 2;
    ctx.fillStyle = 'rgba(200, 169, 110, 0.45)';
    ctx.fillRect(midX - 1, rowY - 10, 2, 20);

    // 偏向高亮段与发光节点
    const ratio = (ax.leftPercent - 50) / 50; // -1..+1
    const nodeX = midX - ratio * (trackW / 2);
    // 注意：leftPercent > 50 表示偏向左侧，所以节点应偏向轨道左侧
    const barStart = Math.min(midX, nodeX);
    const barLen = Math.abs(nodeX - midX);
    ctx.fillStyle = profile.accent;
    ctx.fillRect(barStart, rowY - 4, barLen, 8);

    ctx.save();
    ctx.shadowColor = profile.accent;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#FBF5E8';
    ctx.beginPath();
    ctx.arc(nodeX, rowY, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 胜出百分比微标
    ctx.textAlign = 'center';
    ctx.fillStyle = '#DFC186';
    ctx.font = '600 18px Georgia, serif';
    const pctText = isLeft ? `${ax.leftPercent}%` : `${ax.rightPercent}%`;
    ctx.fillText(pctText, nodeX, rowY - 16);
  });

  // 6. 荣格八维认知功能栈（4 格横向简图）
  const stackTop = 1104;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#C8A96E';
  ctx.font = '600 22px "Songti SC", "STSong", serif';
  ctx.fillText('荣格认知功能栈  ·  COGNITIVE STACK', panelX, stackTop);

  const cardGap = 16;
  const cardW = (panelW - cardGap * 3) / 4;
  const cardH = 128;
  profile.cognitiveStack.forEach((fn, i) => {
    const cx = panelX + i * (cardW + cardGap);
    const cy = stackTop + 24;
    ctx.fillStyle = i === 0 ? `${profile.accent}24` : 'rgba(255,255,255,0.03)';
    ctx.strokeStyle = i === 0 ? `${profile.accent}AA` : 'rgba(200,169,110,0.22)';
    ctx.lineWidth = 1.4;
    ctx.fillRect(cx, cy, cardW, cardH);
    ctx.strokeRect(cx, cy, cardW, cardH);

    ctx.textAlign = 'center';
    ctx.fillStyle = i === 0 ? '#FBF5E8' : '#DFC186';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText(fn.code, cx + cardW / 2, cy + 48);

    ctx.fillStyle = '#E6DFD2';
    ctx.font = '500 20px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(fn.name, cx + cardW / 2, cy + 82);

    ctx.fillStyle = '#9C9488';
    ctx.font = '400 16px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(fn.role.split(' · ')[1] ?? fn.role, cx + cardW / 2, cy + 109);
  });

  // 7. 核心优势 + 灵魂拍档 + 成长箴言
  const infoTop = 1316;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#C8A96E';
  ctx.font = '600 22px "Songti SC", "STSong", serif';
  ctx.fillText('核心天赋优势', panelX, infoTop);

  ctx.fillStyle = '#E5DDD0';
  ctx.font = '400 24px -apple-system, "PingFang SC", sans-serif';
  profile.strengths.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    ctx.fillText(`✦  ${st}`, panelX + col * 440, infoTop + 48 + row * 44);
  });

  // 成长箴言块
  const advTop = infoTop + 158;
  ctx.fillStyle = 'rgba(200, 169, 110, 0.06)';
  ctx.fillRect(panelX, advTop, panelW, 134);
  ctx.fillStyle = profile.accent;
  ctx.fillRect(panelX, advTop, 5, 134);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#DFC186';
  ctx.font = '600 21px "Songti SC", "STSong", serif';
  ctx.fillText(`灵魂契合拍档：${profile.bestMatches.join('  ·  ')}    |    进阶箴言`, panelX + 28, advTop + 40);

  ctx.fillStyle = '#DCD4C6';
  ctx.font = '400 23px -apple-system, "PingFang SC", sans-serif';
  drawWrappedText(ctx, profile.growthAdvice, panelX + 28, advTop + 82, panelW - 56, 36);

  // 8. 底部品牌落款与日期
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.88)';
  ctx.font = '600 30px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('顺 意 · A C C O R D', W / 2, H - 144);

  ctx.fillStyle = 'rgba(175, 168, 156, 0.52)';
  ctx.font = '400 20px Georgia, serif';
  ctx.fillText(`${dateStr}  ·  16 PERSONALITIES INSIGHT CARD`, W / 2, H - 104);

  return canvas.toDataURL('image/png', 0.96);
}
