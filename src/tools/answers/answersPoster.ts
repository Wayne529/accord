import type { BookAnswer } from './answersData';

interface AnswersPosterOptions {
  answer: BookAnswer;
  question?: string;
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const lines: string[] = [];
  let current = '';
  for (const ch of text) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = ch;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function wrapEnglishWords(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * 生成 1080×1920 黑金古籍典藏风《答案之书》朋友圈高清分享图
 */
export async function generateAnswersPoster({
  answer,
  question,
}: AnswersPosterOptions): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. 深海藏蓝典籍封面底色 + 暖金星光渐变
  const bg = ctx.createRadialGradient(W / 2, H * 0.42, 80, W / 2, H * 0.42, 1080);
  bg.addColorStop(0, '#1B325B');
  bg.addColorStop(0.55, '#0F1E3B');
  bg.addColorStop(1, '#081022');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 极细微纸石噪点质感
  ctx.fillStyle = 'rgba(239,233,220,0.03)';
  for (let y = 20; y < H; y += 26) {
    for (let x = 20; x < W; x += 26) {
      ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  // 2. 外框双层古籍烫金细线边框
  ctx.strokeStyle = 'rgba(200,169,110,0.34)';
  ctx.lineWidth = 2;
  ctx.strokeRect(52, 52, W - 104, H - 104);

  ctx.strokeStyle = 'rgba(200,169,110,0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(68, 68, W - 136, H - 136);

  // 四角复古鎏金包角装饰
  const corners: [number, number, number, number][] = [
    [52, 52, 1, 1],
    [W - 52, 52, -1, 1],
    [52, H - 52, 1, -1],
    [W - 52, H - 52, -1, -1],
  ];
  ctx.strokeStyle = '#DFC186';
  ctx.lineWidth = 3;
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 44);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 44, cy);
    ctx.stroke();
  });

  // 3. 顶部品牌与书名
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200,169,110,0.75)';
  ctx.font = '500 24px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('THE BOOK OF ANSWERS  ·  ACCORD', W / 2, 162);

  ctx.fillStyle = '#F2ECE0';
  ctx.font = '600 54px "Songti SC", "STSong", Georgia, serif';
  ctx.fillText('答 案 之 书', W / 2, 236);

  // 分割星饰线
  ctx.strokeStyle = 'rgba(200,169,110,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(290, 278);
  ctx.lineTo(485, 278);
  ctx.moveTo(595, 278);
  ctx.lineTo(790, 278);
  ctx.stroke();

  ctx.fillStyle = '#DFC186';
  ctx.font = '400 24px Georgia, serif';
  ctx.fillText('✦', W / 2, 286);

  // 4. 复古书页主卡片（仿暗金羊皮纸内页 + 左侧书脊阴影）
  const cardX = 124;
  const cardY = 340;
  const cardW = W - 248;
  const cardH = 1140;

  // 卡片阴影 + 暖黄白色古籍宣纸质感
  ctx.save();
  ctx.shadowColor = 'rgba(4,9,22,0.72)';
  ctx.shadowBlur = 64;
  ctx.shadowOffsetY = 24;
  const pageGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
  pageGrad.addColorStop(0, '#FCF8EE');
  pageGrad.addColorStop(0.55, '#F5ECD8');
  pageGrad.addColorStop(1, '#EADCC1');
  ctx.fillStyle = pageGrad;
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.restore();

  // 左侧精装书脊折痕阴影
  const spineGrad = ctx.createLinearGradient(cardX, cardY, cardX + 56, cardY);
  spineGrad.addColorStop(0, 'rgba(90,68,38,0.28)');
  spineGrad.addColorStop(0.45, 'rgba(90,68,38,0.08)');
  spineGrad.addColorStop(1, 'rgba(90,68,38,0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(cardX, cardY, 56, cardH);

  // 书页金边
  ctx.strokeStyle = 'rgba(182,148,92,0.72)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cardX, cardY, cardW, cardH);

  ctx.strokeStyle = 'rgba(166,136,83,0.35)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(cardX + 20, cardY + 20, cardW - 40, cardH - 40);

  // 复古页码
  const pageStr = `PAGE  ·  ${String(answer.page).padStart(3, '0')}`;
  ctx.fillStyle = '#846738';
  ctx.font = '500 24px Georgia, serif';
  ctx.fillText(pageStr, W / 2, cardY + 86);

  // 可选：所问之事
  let contentStartY = cardY + 230;
  if (question && question.trim()) {
    ctx.fillStyle = '#8A7046';
    ctx.font = '400 24px -apple-system, BlinkMacSystemFont, sans-serif';
    ctx.fillText('— 心 中 所 问 —', W / 2, cardY + 168);

    ctx.fillStyle = '#5C4B36';
    ctx.font = '400 32px "Songti SC", "STSong", serif';
    const qLines = wrapLines(ctx, `「${question.trim()}」`, cardW - 140, 2);
    qLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, cardY + 224 + idx * 46);
    });
    contentStartY = cardY + 224 + qLines.length * 46 + 90;
  } else {
    contentStartY = cardY + 340;
  }

  // 核心中文大字答案（松烟墨印刷体融纸质感）
  ctx.fillStyle = 'rgba(43, 33, 23, 0.88)';
  ctx.font = '500 66px "Songti SC", "STSong", Georgia, serif';
  const zhLines = wrapLines(ctx, answer.zh, cardW - 150, 4);
  const zhLineHeight = 96;
  zhLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, contentStartY + idx * zhLineHeight);
  });

  // 精致英文译句
  const enStartY = contentStartY + zhLines.length * zhLineHeight + 34;
  ctx.fillStyle = '#836638';
  ctx.font = 'italic 30px Georgia, serif';
  const enLines = wrapEnglishWords(ctx, answer.en, cardW - 160, 3);
  enLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, enStartY + idx * 44);
  });

  // 中央装饰短线
  const dividerY = cardY + cardH - 310;
  ctx.strokeStyle = 'rgba(166,136,83,0.48)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 90, dividerY);
  ctx.lineTo(W / 2 + 90, dividerY);
  ctx.stroke();

  // 案头注脚
  ctx.fillStyle = '#846738';
  ctx.font = '400 23px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText('案 头 注 脚', W / 2, dividerY + 56);

  ctx.fillStyle = '#463828';
  ctx.font = '400 28px "Songti SC", "STSong", serif';
  const noteLines = wrapLines(ctx, answer.note, cardW - 160, 3);
  noteLines.forEach((line, idx) => {
    ctx.fillText(line, W / 2, dividerY + 114 + idx * 46);
  });

  // 5. 底部落款与日期
  const now = new Date();
  const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;

  ctx.fillStyle = '#DFC186';
  ctx.font = '600 34px "Songti SC", "STSong", serif';
  ctx.fillText('顺 意  ·  A C C O R D', W / 2, H - 230);

  ctx.fillStyle = 'rgba(180,170,156,0.72)';
  ctx.font = '400 24px -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.fillText(`长按感应，翻页见答  ·  ${dateStr}`, W / 2, H - 178);

  return canvas.toDataURL('image/png');
}
