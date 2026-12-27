import type { DrawnTarotCard, TarotSpread } from './tarotData';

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
  lineHeight: number,
  maxLines = 4
): number {
  const chars = text.split('');
  let line = '';
  let currY = y;
  let count = 0;

  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      count += 1;
      if (count >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, currY);
        return currY + lineHeight;
      }
      ctx.fillText(line, x, currY);
      line = chars[i];
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

/**
 * 实时合成 1080 x 1920 高级黑金韦特塔罗占卜结果海报（适合发朋友圈 / 存相册）
 */
export async function generateTarotPoster(params: {
  spread: TarotSpread;
  drawn: DrawnTarotCard[];
  summary: string;
  question?: string;
}): Promise<string> {
  const { spread, drawn, summary, question } = params;
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const base = import.meta.env.BASE_URL;

  // 1. 深墨丝绒星夜底色 + 暖金聚光
  ctx.fillStyle = '#090807';
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 540, 880);
  glow.addColorStop(0, 'rgba(200, 169, 110, 0.24)');
  glow.addColorStop(0.45, 'rgba(32, 24, 17, 0.6)');
  glow.addColorStop(1, 'rgba(9, 8, 7, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 星夜微尘点阵
  let seed = 19091227;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 150; i++) {
    ctx.fillStyle = `rgba(235, 215, 175, ${0.07 + rand() * 0.24})`;
    ctx.beginPath();
    ctx.arc(rand() * W, rand() * H, 0.7 + rand() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 双层古铜烫金细框
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // 背后极淡星盘水印
  ctx.save();
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.12)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(W / 2, 550, 310, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([6, 10]);
  ctx.beginPath();
  ctx.arc(W / 2, 550, 260, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 3. 顶部抬头
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.85)';
  ctx.font = '500 20px Georgia, "Times New Roman", serif';
  ctx.fillText(`RIDER-WAITE TAROT · ${spread.enName}`, W / 2, 132);

  ctx.fillStyle = '#F7F1E5';
  ctx.font = '600 40px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(`${spread.name} · 塔罗启示录`, W / 2, 192);

  if (question && question.trim()) {
    ctx.fillStyle = 'rgba(220, 210, 195, 0.78)';
    ctx.font = '400 24px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(`「${question.trim()}」`, W / 2, 240);
  }

  // 4. 居中绘入 1909 原版韦特塔罗实拍牌阵（带微妙错落倾斜与鎏金装裱）
  const imgs = await Promise.all(
    drawn.map((d) => loadImage(`${base}tarot/${d.card.id}.jpg`).catch(() => null))
  );

  const count = drawn.length;
  const cardW = count === 1 ? 280 : count === 5 ? 168 : 230;
  const cardH = Math.round(cardW * 1.72);
  const gap = count === 5 ? 18 : 34;
  const totalW = count * cardW + (count - 1) * gap;
  const startX = (W - totalW) / 2;
  const baseCenterY = 540;

  drawn.forEach((item, idx) => {
    const img = imgs[idx];
    const mid = (count - 1) / 2;
    const offset = idx - mid;
    const cx = startX + idx * (cardW + gap) + cardW / 2;
    const cy = baseCenterY + Math.abs(offset) * (count === 5 ? 16 : 22) - (offset === 0 ? 14 : 0);
    const rotRad = (offset * (count === 5 ? 2.5 : 4.2) * Math.PI) / 180;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);

    // 牌面投影与鎏金镶边
    ctx.shadowColor = 'rgba(0, 0, 0, 0.78)';
    ctx.shadowBlur = 28;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = offset === 0 ? '#E8CE96' : '#B9985A';
    ctx.fillRect(-cardW / 2 - 5, -cardH / 2 - 5, cardW + 10, cardH + 10);
    ctx.shadowColor = 'transparent';

    if (img) {
      ctx.save();
      if (item.reversed) ctx.rotate(Math.PI);
      ctx.drawImage(img, -cardW / 2, -cardH / 2, cardW, cardH);
      ctx.restore();
    }

    // 正/逆位小标
    ctx.fillStyle = item.reversed ? 'rgba(30, 18, 42, 0.92)' : 'rgba(20, 16, 12, 0.9)';
    ctx.fillRect(cardW / 2 - 44, -cardH / 2 + 8, 36, 30);
    ctx.strokeStyle = item.reversed ? '#C084FC' : '#E8CE96';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(cardW / 2 - 44, -cardH / 2 + 8, 36, 30);
    ctx.textAlign = 'center';
    ctx.fillStyle = item.reversed ? '#E9D5FF' : '#F5DC9F';
    ctx.font = '600 18px "Songti SC", serif';
    ctx.fillText(item.reversed ? '逆' : '正', cardW / 2 - 26, -cardH / 2 + 29);

    ctx.restore();

    // 牌下方牌位名与牌名
    const labelY = cy + cardH / 2 + 40;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(200, 169, 110, 0.85)';
    ctx.font = '400 20px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(item.position.label, cx, labelY);

    ctx.fillStyle = '#F7F1E5';
    ctx.font = '600 26px "Songti SC", "STSong", serif';
    ctx.fillText(item.card.name, cx, labelY + 34);
  });

  // 5. 整体局势总断框
  const summaryTop = 875;
  const panelX = 96;
  const panelW = W - 192;

  ctx.fillStyle = 'rgba(200, 169, 110, 0.06)';
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.fillRect(panelX, summaryTop, panelW, 188);
  ctx.strokeRect(panelX, summaryTop, panelW, 188);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#E8CE96';
  ctx.font = '600 24px "Songti SC", "STSong", serif';
  ctx.fillText('✦ 牌阵综合启示', panelX + 30, summaryTop + 44);

  ctx.fillStyle = '#E5DDD0';
  ctx.font = '400 24px -apple-system, "PingFang SC", sans-serif';
  drawWrappedText(ctx, summary, panelX + 30, summaryTop + 88, panelW - 60, 40, 3);

  // 6. 逐张核心牌意精粹（自适应 1/3/5 张，始终工整不溢出）
  let cursorY = summaryTop + 236;
  const maxCardLines = count === 5 ? 1 : count === 3 ? 2 : 4;
  const rowGap = count === 5 ? 16 : 26;

  drawn.forEach((item, idx) => {
    const meaning = item.reversed ? item.card.reversedMeaning : item.card.uprightMeaning;
    const kws = (item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords).join(' · ');

    // 左侧金竖线
    ctx.fillStyle = 'rgba(200, 169, 110, 0.55)';
    ctx.fillRect(panelX, cursorY - 22, 4, count === 5 ? 74 : 108);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F5DC9F';
    ctx.font = '600 24px "Songti SC", "STSong", serif';
    ctx.fillText(
      `0${idx + 1}  ${item.position.label} · ${item.card.numeral} ${item.card.name}（${
        item.reversed ? '逆位' : '正位'
      }）`,
      panelX + 24,
      cursorY
    );

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(200, 169, 110, 0.72)';
    ctx.font = '400 19px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(kws, panelX + panelW, cursorY);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#CFC7BA';
    ctx.font = '400 22px -apple-system, "PingFang SC", sans-serif';
    cursorY = drawWrappedText(ctx, meaning, panelX + 24, cursorY + 38, panelW - 28, 34, maxCardLines);
    cursorY += rowGap;
  });

  // 7. 底部品牌落款与日期
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.88)';
  ctx.font = '600 30px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('顺 意 · A C C O R D', W / 2, H - 142);

  ctx.fillStyle = 'rgba(175, 168, 156, 0.55)';
  ctx.font = '400 20px Georgia, serif';
  ctx.fillText(`${dateStr}  ·  TAROT DIVINATION ARCHIVE`, W / 2, H - 102);

  return canvas.toDataURL('image/png', 0.96);
}
