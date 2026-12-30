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

function wrapCenteredLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const chars = text.split('');
  const lines: string[] = [];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      if (lines.length + 1 >= maxLines) {
        lines.push(line.slice(0, -1) + '…');
        return lines;
      }
      lines.push(line);
      line = chars[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** 绘制精致四角星芒 */
function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** 绘制顶部新月-满月-残月五相天文徽饰 */
function drawMoonPhases(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(223, 193, 134, 0.72)';
  ctx.fillStyle = 'rgba(223, 193, 134, 0.78)';
  ctx.lineWidth = 1.4;

  // 中央满月
  ctx.beginPath();
  ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // 内侧双半月环
  [-42, 42].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(cx + dx, cy, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(
      cx + dx,
      cy,
      6.5,
      dx < 0 ? -Math.PI / 2 : Math.PI / 2,
      dx < 0 ? Math.PI / 2 : (Math.PI * 3) / 2
    );
    ctx.fill();
  });

  // 外侧双细新月
  [-82, 82].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(cx + dx, cy, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0A0807';
    ctx.beginPath();
    ctx.arc(cx + dx + (dx < 0 ? 3 : -3), cy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(223, 193, 134, 0.78)';
  });

  // 两侧极细延伸装饰线
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 260, cy);
  ctx.lineTo(cx - 108, cy);
  ctx.moveTo(cx + 108, cy);
  ctx.lineTo(cx + 260, cy);
  ctx.stroke();
  ctx.restore();
}

/**
 * 实时合成 1080 × 1920 博物馆高定画报风「韦特塔罗启示录」分享图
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

  // 1. 深曜石丝绒暗底 + 柔和烛火暖金径向聚光
  ctx.fillStyle = '#070605';
  ctx.fillRect(0, 0, W, H);

  const heroGlow = ctx.createRadialGradient(W / 2, 620, 30, W / 2, 620, 760);
  heroGlow.addColorStop(0, 'rgba(218, 184, 118, 0.22)');
  heroGlow.addColorStop(0.42, 'rgba(46, 33, 21, 0.52)');
  heroGlow.addColorStop(0.82, 'rgba(12, 10, 8, 0.88)');
  heroGlow.addColorStop(1, 'rgba(7, 6, 5, 1)');
  ctx.fillStyle = heroGlow;
  ctx.fillRect(0, 0, W, H);

  // 底部极淡冷金余晖
  const bottomGlow = ctx.createRadialGradient(W / 2, H - 180, 10, W / 2, H - 180, 520);
  bottomGlow.addColorStop(0, 'rgba(200, 169, 110, 0.08)');
  bottomGlow.addColorStop(1, 'rgba(7, 6, 5, 0)');
  ctx.fillStyle = bottomGlow;
  ctx.fillRect(0, 0, W, H);

  // 细腻星夜尘埃与复古胶片颗粒
  let seed = 19091230;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 240; i++) {
    const sx = rand() * W;
    const sy = rand() * H;
    const sr = 0.5 + rand() * 1.4;
    ctx.fillStyle = `rgba(240, 222, 185, ${0.04 + rand() * 0.2})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 博物馆双层细金画框 + 四角斜切雕饰
  const mOuter = 44;
  const mInner = 60;
  const notch = 26;

  ctx.strokeStyle = 'rgba(216, 185, 121, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(mOuter, mOuter, W - mOuter * 2, H - mOuter * 2);

  // 内框采用八角切角古典框
  ctx.strokeStyle = 'rgba(216, 185, 121, 0.22)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(mInner + notch, mInner);
  ctx.lineTo(W - mInner - notch, mInner);
  ctx.lineTo(W - mInner, mInner + notch);
  ctx.lineTo(W - mInner, H - mInner - notch);
  ctx.lineTo(W - mInner - notch, H - mInner);
  ctx.lineTo(mInner + notch, H - mInner);
  ctx.lineTo(mInner, H - mInner - notch);
  ctx.lineTo(mInner, mInner + notch);
  ctx.closePath();
  ctx.stroke();

  // 四角点缀微星芒
  [
    [mInner + 8, mInner + 8],
    [W - mInner - 8, mInner + 8],
    [mInner + 8, H - mInner - 8],
    [W - mInner - 8, H - mInner - 8],
  ].forEach(([sx, sy]) => drawFourPointStar(ctx, sx, sy, 7, 2, 'rgba(223, 193, 134, 0.65)'));

  // 3. 背后圣殿拱门与精密天文星盘水印
  ctx.save();
  const archX = 112;
  const archW = W - 224;
  const archCenterY = 595;
  const archR = archW / 2;

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.14)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(W / 2, archCenterY, archR, Math.PI, 0);
  ctx.lineTo(archX + archW, 960);
  ctx.moveTo(archX, archCenterY);
  ctx.lineTo(archX, 960);
  ctx.stroke();

  // 精密刻度星环（72 刻度）
  const wheelR = 325;
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.11)';
  ctx.beginPath();
  ctx.arc(W / 2, 620, wheelR, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180;
    const isMaj = i % 6 === 0;
    const r0 = isMaj ? wheelR - 14 : wheelR - 6;
    ctx.strokeStyle = isMaj ? 'rgba(200, 169, 110, 0.22)' : 'rgba(200, 169, 110, 0.1)';
    ctx.beginPath();
    ctx.moveTo(W / 2 + Math.cos(a) * r0, 620 + Math.sin(a) * r0);
    ctx.lineTo(W / 2 + Math.cos(a) * wheelR, 620 + Math.sin(a) * wheelR);
    ctx.stroke();
  }
  ctx.restore();

  // 4. 高定杂志风顶部抬头
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;

  drawMoonPhases(ctx, W / 2, 118);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(214, 184, 126, 0.78)';
  ctx.font = '500 18px Georgia, "Times New Roman", serif';
  ctx.fillText(`ARCANA ARCHIVE  ·  ${dateStr}  ·  RIDER-WAITE 1909`, W / 2, 168);

  // 牌阵主标题（舒展古典字距）
  const spacedSpread = spread.name.split('').join(' ');
  ctx.fillStyle = '#F7F1E4';
  ctx.font = '500 46px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
  ctx.fillText(spacedSpread, W / 2, 238);

  ctx.fillStyle = 'rgba(223, 193, 134, 0.68)';
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText(spread.enName, W / 2, 276);

  if (question && question.trim()) {
    ctx.fillStyle = 'rgba(232, 224, 208, 0.76)';
    ctx.font = '400 23px "Songti SC", "STSong", serif';
    const qShort = question.trim().length > 26 ? `${question.trim().slice(0, 25)}…` : question.trim();
    ctx.fillText(`—  「${qShort}」  —`, W / 2, 326);
  }

  // 5. 居中画廊装裱 1909 韦特原版塔罗牌阵（零贴纸遮挡，米白卡纸 + 双层香槟金边框）
  const imgs = await Promise.all(
    drawn.map((d) => loadImage(`${base}tarot/${d.card.id}.jpg`).catch(() => null))
  );

  const count = drawn.length;
  const cardW = count === 1 ? 286 : count === 5 ? 162 : 232;
  const cardH = Math.round(cardW * 1.72);
  const gap = count === 5 ? 20 : 38;
  const totalW = count * cardW + (count - 1) * gap;
  const startX = (W - totalW) / 2;
  const baseCenterY = 625;

  drawn.forEach((item, idx) => {
    const img = imgs[idx];
    const mid = (count - 1) / 2;
    const offset = idx - mid;
    const isCenter = Math.abs(offset) < 0.01;
    const cx = startX + idx * (cardW + gap) + cardW / 2;
    const cy = baseCenterY + Math.abs(offset) * (count === 5 ? 16 : 24) - (isCenter ? 16 : 0);
    const rotRad = (offset * (count === 5 ? 2.2 : 3.8) * Math.PI) / 180;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotRad);

    // 柔和深邃画廊浮空投影
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 44;
    ctx.shadowOffsetY = 22;

    // 外层香槟金细框
    const padOuter = 9;
    const goldGrad = ctx.createLinearGradient(-cardW / 2, -cardH / 2, cardW / 2, cardH / 2);
    goldGrad.addColorStop(0, isCenter ? '#F3DCA6' : '#CBB077');
    goldGrad.addColorStop(0.5, isCenter ? '#B9924A' : '#856A39');
    goldGrad.addColorStop(1, isCenter ? '#EAD094' : '#B79960');
    ctx.fillStyle = goldGrad;
    ctx.fillRect(-cardW / 2 - padOuter, -cardH / 2 - padOuter, cardW + padOuter * 2, cardH + padOuter * 2);

    ctx.shadowColor = 'transparent';

    // 内层复古米白画廊卡纸（Matting）
    const padMat = 6;
    ctx.fillStyle = '#EFE6D2';
    ctx.fillRect(-cardW / 2 - padMat, -cardH / 2 - padMat, cardW + padMat * 2, cardH + padMat * 2);

    // 绘入完整无遮挡的 1909 韦特版画
    if (img) {
      ctx.save();
      if (item.reversed) ctx.rotate(Math.PI);
      ctx.drawImage(img, -cardW / 2, -cardH / 2, cardW, cardH);
      ctx.restore();
    }

    // 极淡暖旧暗角与内嵌细线，提升版画与纸面融合度
    ctx.strokeStyle = 'rgba(30, 22, 14, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-cardW / 2, -cardH / 2, cardW, cardH);

    ctx.restore();

    // 牌下方：精致典雅的牌位 + 牌名 + 正/逆位铭文（绝不盖住画作）
    const labelY = cy + cardH / 2 + 48;
    ctx.textAlign = 'center';

    ctx.fillStyle = 'rgba(200, 169, 110, 0.72)';
    ctx.font = '400 18px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(item.position.label, cx, labelY);

    ctx.fillStyle = '#F7F1E4';
    ctx.font = '600 25px "Songti SC", "STSong", serif';
    ctx.fillText(item.card.name, cx, labelY + 34);

    // 极简正/逆位小标（罗马序号 + 优雅正/逆）
    ctx.fillStyle = item.reversed ? 'rgba(206, 174, 232, 0.85)' : 'rgba(223, 193, 134, 0.78)';
    ctx.font = '400 17px Georgia, "Songti SC", serif';
    ctx.fillText(
      `${item.card.numeral} · ${item.reversed ? '逆位' : '正位'}`,
      cx,
      labelY + 64
    );
  });

  // 6. 杂志级无框留白引语区（牌阵启示总断）
  const quoteTop = 1020;
  const sideMargin = 128;
  const quoteWidth = W - sideMargin * 2;

  // 顶部细金星线
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sideMargin, quoteTop);
  ctx.lineTo(W / 2 - 26, quoteTop);
  ctx.moveTo(W / 2 + 26, quoteTop);
  ctx.lineTo(W - sideMargin, quoteTop);
  ctx.stroke();
  drawFourPointStar(ctx, W / 2, quoteTop, 9, 2.5, '#DFC186');

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(216, 185, 121, 0.85)';
  ctx.font = '500 20px Georgia, "Songti SC", serif';
  ctx.fillText('ORACLE SYNTHESIS · 牌 阵 总 断', W / 2, quoteTop + 48);

  ctx.fillStyle = '#F2EBE0';
  ctx.font = '400 27px "Songti SC", "STSong", "Noto Serif SC", serif';
  const summaryLines = wrapCenteredLines(ctx, summary, quoteWidth - 20, 3);
  summaryLines.forEach((line, i) => {
    ctx.fillText(line, W / 2, quoteTop + 102 + i * 44);
  });

  // 7. 极简画廊目录索引（克制排布，绝不堆字，留白高级）
  const listTop = quoteTop + 126 + summaryLines.length * 44 + 26;
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(sideMargin, listTop - 22);
  ctx.lineTo(W - sideMargin, listTop - 22);
  ctx.stroke();

  const itemStep = count === 5 ? 82 : count === 3 ? 114 : 150;
  let curY = listTop + 14;

  drawn.forEach((item, idx) => {
    const kws = (item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords).join(' / ');
    const meaning = item.reversed ? item.card.reversedMeaning : item.card.uprightMeaning;

    // 左侧序号 + 牌位与牌名
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(200, 169, 110, 0.65)';
    ctx.font = '500 20px Georgia, serif';
    ctx.fillText(`0${idx + 1}`, sideMargin, curY);

    ctx.fillStyle = '#F3E5C2';
    ctx.font = '600 24px "Songti SC", "STSong", serif';
    ctx.fillText(
      `${item.position.label}  ·  ${item.card.name}（${item.reversed ? '逆' : '正'}）`,
      sideMargin + 44,
      curY
    );

    // 右侧关键词（浅古铜）
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(200, 169, 110, 0.72)';
    ctx.font = '400 18px -apple-system, "PingFang SC", sans-serif';
    ctx.fillText(kws, W - sideMargin, curY - 1);

    // 单行凝练解意（单张时最多 2 行）
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(204, 196, 184, 0.8)';
    ctx.font = '400 21px -apple-system, "PingFang SC", sans-serif';
    const mLines = wrapCenteredLines(ctx, meaning, quoteWidth - 44, count === 1 ? 2 : 1);
    mLines.forEach((ml, mi) => {
      ctx.fillText(ml, sideMargin + 44, curY + 34 + mi * 32);
    });

    curY += itemStep;
  });

  // 8. 底部定制「顺意」鎏金圆形典藏印章 + 品牌落款
  const sealY = H - 208;
  ctx.save();
  ctx.strokeStyle = 'rgba(216, 185, 121, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(W / 2, sealY, 34, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(216, 185, 121, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(W / 2, sealY, 27, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#E8CE96';
  ctx.font = '600 21px "Songti SC", "STSong", serif';
  ctx.fillText('顺意', W / 2, sealY + 1);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(223, 193, 134, 0.85)';
  ctx.font = '500 22px Georgia, "Times New Roman", serif';
  ctx.fillText('A C C O R D  ·  A T E L I E R  O F  D E S T I N Y', W / 2, H - 126);

  ctx.fillStyle = 'rgba(165, 156, 144, 0.52)';
  ctx.font = '400 17px Georgia, serif';
  ctx.fillText(`PRIVATE EDITION  ·  ${dateStr}`, W / 2, H - 94);

  return canvas.toDataURL('image/png', 0.96);
}
