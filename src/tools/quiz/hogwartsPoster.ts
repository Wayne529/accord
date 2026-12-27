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
 * 绘制不规则手工毛边羊皮纸路径（置于深色橡木桌面之上，消除生硬矩形机械感）
 */
function buildDeckledParchmentPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  let seed = 934712;
  const jitter = (amp: number) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return ((seed / 0xffffffff) - 0.5) * 2 * amp;
  };

  ctx.beginPath();
  ctx.moveTo(x + jitter(3), y + jitter(3));

  const stepsX = 36;
  const stepsY = 58;
  // 顶边
  for (let i = 1; i <= stepsX; i++) {
    ctx.lineTo(x + (w * i) / stepsX, y + jitter(4.2));
  }
  // 右边
  for (let i = 1; i <= stepsY; i++) {
    ctx.lineTo(x + w + jitter(4.2), y + (h * i) / stepsY);
  }
  // 底边
  for (let i = 1; i <= stepsX; i++) {
    ctx.lineTo(x + w - (w * i) / stepsX, y + h + jitter(4.2));
  }
  // 左边
  for (let i = 1; i <= stepsY; i++) {
    ctx.lineTo(x + jitter(4.2), y + h - (h * i) / stepsY);
  }
  ctx.closePath();
}

/**
 * 渲染暗色古老橡木书案 + 手工毛边做旧羊皮纸卷轴
 */
function paintDeskAndParchment(ctx: CanvasRenderingContext2D, W: number, H: number) {
  // 1. 霍格沃茨暗色古老橡木书案底色
  const desk = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, H * 0.72);
  desk.addColorStop(0, '#261A12');
  desk.addColorStop(0.65, '#140D09');
  desk.addColorStop(1, '#080504');
  ctx.fillStyle = desk;
  ctx.fillRect(0, 0, W, H);

  // 2. 羊皮纸毛边投影
  const pad = 28;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.72)';
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  buildDeckledParchmentPath(ctx, pad, pad, W - pad * 2, H - pad * 2);
  ctx.fillStyle = '#DCC497';
  ctx.fill();
  ctx.restore();

  // 3. 裁剪至羊皮纸内部绘制做旧肌理
  ctx.save();
  buildDeckledParchmentPath(ctx, pad, pad, W - pad * 2, H - pad * 2);
  ctx.clip();

  const baseGrad = ctx.createRadialGradient(W * 0.5, H * 0.4, 100, W * 0.5, H * 0.5, H * 0.68);
  baseGrad.addColorStop(0, '#F2E5C8');
  baseGrad.addColorStop(0.5, '#DFC89B');
  baseGrad.addColorStop(0.82, '#C2A06D');
  baseGrad.addColorStop(1, '#8A673E');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, W, H);

  // 岁月茶渍、褶皱云雾斑驳
  let seed = 18910901;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < 34; i++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const r = 100 + rand() * 310;
    const alpha = 0.032 + rand() * 0.055;
    const stain = ctx.createRadialGradient(cx, cy, r * 0.08, cx, cy, r);
    stain.addColorStop(0, `rgba(110, 72, 34, ${alpha})`);
    stain.addColorStop(0.6, `rgba(132, 92, 48, ${alpha * 0.45})`);
    stain.addColorStop(1, 'rgba(132, 92, 48, 0)');
    ctx.fillStyle = stain;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 极浅古星盘暗纹水印（增加神秘魔法典籍气息）
  ctx.save();
  ctx.strokeStyle = 'rgba(108, 74, 38, 0.085)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(W / 2, 488, 305, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([6, 12]);
  ctx.beginPath();
  ctx.arc(W / 2, 488, 336, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // 八方位古星线
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    ctx.beginPath();
    ctx.moveTo(W / 2 + Math.cos(a) * 238, 488 + Math.sin(a) * 238);
    ctx.lineTo(W / 2 + Math.cos(a) * 350, 488 + Math.sin(a) * 350);
    ctx.stroke();
  }
  ctx.restore();

  // 手工抄纸极细纤维颗粒
  for (let i = 0; i < 7200; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const s = 0.7 + rand() * 2.0;
    ctx.fillStyle =
      rand() > 0.35
        ? `rgba(74, 48, 24, ${0.03 + rand() * 0.055})`
        : `rgba(255, 249, 235, ${0.05 + rand() * 0.07})`;
    ctx.fillRect(x, y, s, s);
  }

  // 四周微焦做旧边缘暗晕
  const edgeBurn = ctx.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, H * 0.64);
  edgeBurn.addColorStop(0, 'rgba(42, 26, 12, 0)');
  edgeBurn.addColorStop(0.76, 'rgba(54, 34, 15, 0.14)');
  edgeBurn.addColorStop(1, 'rgba(38, 21, 9, 0.52)');
  ctx.fillStyle = edgeBurn;
  ctx.fillRect(0, 0, W, H);

  ctx.restore();
}

/**
 * 绘制手绘藤蔓拐角古籍花框（柔和有机曲线，告别冷硬直角框）
 */
function drawOrnateScrollFrame(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const m = 66;
  ctx.save();
  ctx.strokeStyle = 'rgba(78, 52, 27, 0.55)';
  ctx.lineWidth = 2;

  // 四边留出四角圆弧缺口
  const cut = 34;
  ctx.beginPath();
  ctx.moveTo(m + cut, m);
  ctx.lineTo(W - m - cut, m);
  ctx.moveTo(W - m, m + cut);
  ctx.lineTo(W - m, H - m - cut);
  ctx.moveTo(W - m - cut, H - m);
  ctx.lineTo(m + cut, H - m);
  ctx.moveTo(m, H - m - cut);
  ctx.lineTo(m, m + cut);
  ctx.stroke();

  // 四角古典内凹花弧 + 星点
  const corners: Array<[number, number, number, number]> = [
    [m, m, 1, 1],
    [W - m, m, -1, 1],
    [W - m, H - m, -1, -1],
    [m, H - m, 1, -1],
  ];

  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * cut, cy);
    ctx.quadraticCurveTo(cx + dx * cut, cy + dy * cut, cx, cy + dy * cut);
    ctx.stroke();

    // 角落小菱星
    const sx = cx + dx * 14;
    const sy = cy + dy * 14;
    ctx.fillStyle = 'rgba(116, 78, 38, 0.72)';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6);
    ctx.lineTo(sx + 6, sy);
    ctx.lineTo(sx, sy + 6);
    ctx.lineTo(sx - 6, sy);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

/**
 * 绘制古典手绘墨水花饰分隔线
 */
function drawOrnamentalRule(ctx: CanvasRenderingContext2D, cx: number, y: number, halfLen: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 62, 32, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - halfLen, y);
  ctx.lineTo(cx - 26, y);
  ctx.moveTo(cx + 26, y);
  ctx.lineTo(cx + halfLen, y);
  ctx.stroke();

  ctx.fillStyle = '#7A542B';
  ctx.textAlign = 'center';
  ctx.font = '400 22px Georgia, serif';
  ctx.fillText('✦', cx, y + 7);
  ctx.restore();
}

/**
 * 绘制底部暗红手工火漆印章
 */
function drawWaxSeal(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();
  ctx.shadowColor = 'rgba(32, 16, 8, 0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = 4;
  ctx.shadowOffsetY = 6;

  ctx.beginPath();
  const lobes = 24;
  for (let i = 0; i <= lobes; i++) {
    const angle = (i / lobes) * Math.PI * 2;
    const wobble = 1 + Math.sin(i * 3.7) * 0.048 + Math.cos(i * 5.3) * 0.032;
    const rx = cx + Math.cos(angle) * radius * wobble;
    const ry = cy + Math.sin(angle) * radius * wobble;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();

  const sealGrad = ctx.createRadialGradient(cx - radius * 0.28, cy - radius * 0.28, 6, cx, cy, radius * 1.1);
  sealGrad.addColorStop(0, '#B3322B');
  sealGrad.addColorStop(0.52, '#7B1815');
  sealGrad.addColorStop(1, '#460A09');
  ctx.fillStyle = sealGrad;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = 'rgba(242, 204, 152, 0.38)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(38, 6, 5, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.65, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(244, 212, 166, 0.82)';
  ctx.font = 'italic 700 44px Georgia, "Times New Roman", serif';
  ctx.fillText('H', cx, cy + 2);
  ctx.restore();
}

/**
 * 实时合成 1080 x 1920 古朴羊皮纸魔法卷轴版霍格沃茨分院录取书（PNG DataURL）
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

  // 1. 古老橡木书案 + 不规则毛边羊皮纸 + 星盘暗纹水印
  paintDeskAndParchment(ctx, W, H);

  // 2. 古典藤蔓圆角手绘花框
  drawOrnateScrollFrame(ctx, W, H);

  // 3. 顶部书信抬头
  ctx.textAlign = 'center';
  ctx.fillStyle = '#6B4B2A';
  ctx.font = 'italic 600 22px Georgia, "Times New Roman", serif';
  ctx.fillText('Hogwarts School of Witchcraft and Wizardry', W / 2, 142);

  ctx.fillStyle = '#332010';
  ctx.font = '600 28px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('霍 格 沃 茨 分 院 仪 式 录 取 书', W / 2, 192);

  drawOrnamentalRule(ctx, W / 2, 226, 230);

  // 4. 居中镶嵌古朴壁画院徽（中世纪石龛嵌画质感 + 双层古铜烫金细框）
  const crestW = 356;
  const crestH = 442;
  const crestX = (W - crestW) / 2;
  const crestY = 266;

  // 外框投影与古铜嵌边
  ctx.save();
  ctx.shadowColor = 'rgba(36, 20, 9, 0.48)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#2B1B12';
  ctx.fillRect(crestX - 10, crestY - 10, crestW + 20, crestH + 20);
  ctx.restore();

  try {
    const crest = await loadImage(`${base}hogwarts/${winner.id}.jpg`);
    ctx.drawImage(crest, crestX, crestY, crestW, crestH);
  } catch {
    // fallback
  }

  // 嵌画双层古铜金边
  ctx.strokeStyle = '#6D4A24';
  ctx.lineWidth = 4;
  ctx.strokeRect(crestX - 10, crestY - 10, crestW + 20, crestH + 20);

  ctx.strokeStyle = 'rgba(222, 188, 126, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(crestX - 3, crestY - 3, crestW + 6, crestH + 6);

  // 5. 学院英文名 & 古典宋体大字
  ctx.textAlign = 'center';
  ctx.fillStyle = winner.primaryColor;
  ctx.font = 'italic 700 26px Georgia, "Times New Roman", serif';
  ctx.fillText(`✦  ${winner.enName.split('').join(' ')}  ✦`, W / 2, 760);

  ctx.fillStyle = '#23150A';
  ctx.font = '700 84px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(winner.name, W / 2, 856);

  const modeTag = result.mode === 'full' ? '全量 28 题亲鉴' : '初步 10 题亲鉴';
  ctx.fillStyle = '#5E4227';
  ctx.font = '500 24px "Songti SC", "STSong", serif';
  ctx.fillText(
    `象征 · ${winner.animal}    |    元素 · ${winner.element}    |    ${modeTag}`,
    W / 2,
    910
  );

  drawOrnamentalRule(ctx, W / 2, 954, 290);

  // 6. 学院院训（深色院徽主题墨水）
  ctx.fillStyle = winner.primaryColor;
  ctx.font = '600 30px "Songti SC", "STSong", "Noto Serif SC", serif';
  let cursorY = drawWrappedText(ctx, `「${winner.motto}」`, W / 2, 1020, 810, 48);

  // 7. 灵魂剖析文案（深褐古墨）
  ctx.fillStyle = '#332214';
  ctx.font = '400 27px "Songti SC", "STSong", "PingFang SC", serif';
  cursorY = drawWrappedText(ctx, winner.description, W / 2, cursorY + 24, 810, 46);

  // 8. 古籍手书式学院特质铭文（替代生硬的现代方框标签）
  const traitY = cursorY + 38;
  ctx.fillStyle = '#5B3D22';
  ctx.font = '600 26px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(`✦  ${winner.traits.join('  ·  ')}  ✦`, W / 2, traitY);

  // 9. 炼金古籍刻度式四学院灵魂契合度（柔和细墨线 + 菱形端点，告别软件进度条感）
  const barBoxY = traitY + 76;
  const barX = 148;
  const barW = W - 296;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#4B321C';
  ctx.font = '600 24px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('四学院灵魂契合度手记', barX, barBoxY);

  percentages.forEach((item, idx) => {
    const rowY = barBoxY + 50 + idx * 54;
    ctx.textAlign = 'left';
    ctx.fillStyle = idx === 0 ? '#23150A' : '#624830';
    ctx.font =
      idx === 0
        ? '700 24px "Songti SC", "STSong", serif'
        : '500 22px "Songti SC", "STSong", serif';
    ctx.fillText(item.house.name, barX, rowY);

    ctx.textAlign = 'right';
    ctx.fillStyle = idx === 0 ? winner.primaryColor : '#6E5238';
    ctx.font = 'italic 600 24px Georgia, serif';
    ctx.fillText(`${item.percent}%`, barX + barW, rowY);

    // 细墨轨道线
    const lineY = rowY + 14;
    ctx.strokeStyle = 'rgba(84, 56, 30, 0.24)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(barX, lineY);
    ctx.lineTo(barX + barW, lineY);
    ctx.stroke();

    // 墨水刻度段 + 菱形笔尖
    const fillW = Math.max(16, (barW * item.percent) / 100);
    ctx.strokeStyle = idx === 0 ? winner.primaryColor : 'rgba(98, 68, 38, 0.62)';
    ctx.lineWidth = idx === 0 ? 5 : 3.5;
    ctx.beginPath();
    ctx.moveTo(barX, lineY);
    ctx.lineTo(barX + fillW, lineY);
    ctx.stroke();

    const tipX = barX + fillW;
    ctx.fillStyle = idx === 0 ? winner.primaryColor : 'rgba(98, 68, 38, 0.72)';
    ctx.beginPath();
    ctx.moveTo(tipX, lineY - 5);
    ctx.lineTo(tipX + 5, lineY);
    ctx.lineTo(tipX, lineY + 5);
    ctx.lineTo(tipX - 5, lineY);
    ctx.closePath();
    ctx.fill();
  });

  // 10. 底部书信寄语、手写落款与暗红火漆印章
  const today = new Date();
  const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(
    today.getDate()
  ).padStart(2, '0')}`;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#5B4026';
  ctx.font = 'italic 400 22px "Songti SC", "STSong", serif';
  ctx.fillText('经分院帽亲鉴，特此录为本院新生，愿星辰与魔法常伴。', 148, H - 206);

  ctx.fillStyle = '#332010';
  ctx.font = '600 29px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('顺 意 · A C C O R D', 148, H - 148);

  ctx.fillStyle = '#6E5032';
  ctx.font = 'italic 400 20px Georgia, serif';
  ctx.fillText(`${dateStr}  ·  Hogwarts Sorting Archive`, 148, H - 112);

  drawWaxSeal(ctx, W - 204, H - 152, 58);

  return canvas.toDataURL('image/png', 0.96);
}
