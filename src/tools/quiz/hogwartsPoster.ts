import type { SortingResult } from './hogwartsData';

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
 * 实时合成 1080 x 1920 超高清霍格沃茨分院录取书海报（PNG DataURL）
 */
export async function generateHogwartsPoster(result: SortingResult): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const { winner, percentages } = result;
  const base = import.meta.env.BASE_URL;

  // 1. 深邃学院专属暗调径向渐变背景
  const bg = ctx.createRadialGradient(W / 2, 560, 40, W / 2, 680, 1180);
  bg.addColorStop(0, `${winner.primaryColor}88`);
  bg.addColorStop(0.45, '#151210');
  bg.addColorStop(1, '#090807');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2. 双层古典烫金细框
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // 3. 顶部抬头
  ctx.textAlign = 'center';
  ctx.fillStyle = '#C8A96E';
  ctx.font = '500 22px Georgia, "Times New Roman", serif';
  ctx.fillText('HOGWARTS · SORTING CEREMONY', W / 2, 146);

  ctx.fillStyle = 'rgba(239, 233, 220, 0.55)';
  ctx.font = '400 24px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('霍 格 沃 茨 魔 法 学 校 分 院 录 取 书', W / 2, 194);

  // 4. 居中高清绘制学院 3D 金属盾牌院徽（lighten 融合黑底，无缝发光）
  try {
    const crest = await loadImage(`${base}hogwarts/${winner.id}.jpg`);
    const glow = ctx.createRadialGradient(W / 2, 515, 20, W / 2, 515, 260);
    glow.addColorStop(0, `${winner.secondaryColor}44`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(W / 2, 515, 260, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'lighten';
    const size = 470;
    ctx.drawImage(crest, (W - size) / 2, 280, size, size);
    ctx.restore();
  } catch {
    // fallback if image fails
  }

  // 5. 学院英文名 & 中文大字
  ctx.fillStyle = winner.secondaryColor;
  ctx.font = '600 28px Georgia, "Times New Roman", serif';
  ctx.fillText(winner.enName.split('').join(' '), W / 2, 818);

  ctx.fillStyle = '#FBF5E8';
  ctx.font = '700 84px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(winner.name, W / 2, 916);

  ctx.fillStyle = 'rgba(220, 212, 198, 0.72)';
  ctx.font = '400 26px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(
    `象征：${winner.animal}  ·  元素：${winner.element}  ·  灵魂契合度 ${percentages[0].percent}%`,
    W / 2,
    972
  );

  // 分隔细金线
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(220, 1020);
  ctx.lineTo(W - 220, 1020);
  ctx.stroke();

  // 6. 学院院训
  ctx.fillStyle = '#E8CE96';
  ctx.font = '500 30px "Songti SC", "STSong", "Noto Serif SC", serif';
  let cursorY = drawWrappedText(ctx, `「${winner.motto}」`, W / 2, 1084, 820, 48);

  // 7. 灵魂剖析文案
  ctx.fillStyle = '#DDD5C7';
  ctx.font = '400 28px -apple-system, "PingFang SC", sans-serif';
  cursorY = drawWrappedText(ctx, winner.description, W / 2, cursorY + 26, 820, 48);

  // 8. 四个特质徽章
  const tagY = cursorY + 34;
  const tagGap = 20;
  const tagW = 180;
  const tagH = 54;
  const totalTagW = winner.traits.length * tagW + (winner.traits.length - 1) * tagGap;
  let startX = (W - totalTagW) / 2;

  winner.traits.forEach((trait) => {
    ctx.strokeStyle = 'rgba(200, 169, 110, 0.45)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(startX, tagY, tagW, tagH);
    ctx.strokeRect(startX, tagY, tagW, tagH);

    ctx.fillStyle = '#EFE9DC';
    ctx.font = '500 25px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(trait, startX + tagW / 2, tagY + 36);
    startX += tagW + tagGap;
  });

  // 9. 四学院契合度条形分布
  const barBoxY = tagY + 110;
  const barX = 140;
  const barW = W - 280;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#C8A96E';
  ctx.font = '500 24px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('四学院灵魂契合度', barX, barBoxY);

  percentages.forEach((item, idx) => {
    const rowY = barBoxY + 52 + idx * 62;
    ctx.textAlign = 'left';
    ctx.fillStyle = idx === 0 ? '#F5EFE4' : '#B6AEA2';
    ctx.font = '500 24px "Songti SC", "STSong", serif';
    ctx.fillText(item.house.name, barX, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? winner.secondaryColor : '#948B7E';
    ctx.font = '500 24px -apple-system, sans-serif';
    ctx.fillText(`${item.percent}%`, barX + barW, rowY);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(barX, rowY + 14, barW, 10);

    ctx.fillStyle = idx === 0 ? winner.secondaryColor : `${item.house.primaryColor}CC`;
    ctx.fillRect(barX, rowY + 14, Math.max(12, (barW * item.percent) / 100), 10);
  });

  // 10. 底部顺意落款与日期
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.85)';
  ctx.font = '600 30px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('顺 意 · A C C O R D', W / 2, H - 156);

  ctx.fillStyle = 'rgba(180, 172, 160, 0.55)';
  ctx.font = '400 21px Georgia, sans-serif';
  ctx.fillText(`${dateStr}  ·  WIZARDING SORTING ARCHIVE`, W / 2, H - 114);

  return canvas.toDataURL('image/png', 0.96);
}
