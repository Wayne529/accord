import { ZODIAC_ORDER, type NatalBigThree } from './astroEngine';
import { ZODIAC_SIGNS, synthesizeBigThree, type ZodiacElement } from './zodiacData';
import { drawZodiacGlyphOnCanvas } from './ZodiacVectorIcons';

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
    const test = line + chars[i];
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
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
 * 实时合成 1080 x 1920 博物馆黑金天文星盘风「本命三星星图」（PNG DataURL）
 */
export async function generateZodiacPoster(
  chart: NatalBigThree,
  meta: { name: string; date: string; time: string; city: string }
): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const sun = ZODIAC_SIGNS[chart.sun.signId];
  const moon = ZODIAC_SIGNS[chart.moon.signId];
  const rising = ZODIAC_SIGNS[chart.rising.signId];
  const synthesis = synthesizeBigThree(chart);

  // 1. 深邃天文台黑曜石星夜底色
  ctx.fillStyle = '#090807';
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, 560, 40, W / 2, 560, 860);
  glow.addColorStop(0, 'rgba(200, 169, 110, 0.22)');
  glow.addColorStop(0.45, 'rgba(32, 24, 18, 0.55)');
  glow.addColorStop(1, 'rgba(9, 8, 7, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 确定性微尘星点
  let seed = 20261227;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  for (let i = 0; i < 160; i++) {
    const sx = rand() * W;
    const sy = rand() * H;
    const sr = 0.6 + rand() * 1.6;
    ctx.fillStyle = `rgba(235, 215, 175, ${0.08 + rand() * 0.28})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. 双层古铜烫金细框
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(48, 48, W - 96, H - 96);

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.16)';
  ctx.lineWidth = 1;
  ctx.strokeRect(64, 64, W - 128, H - 128);

  // 3. 顶部铭文
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.85)';
  ctx.font = '500 21px Georgia, "Times New Roman", serif';
  ctx.fillText('NATAL ASTROLABE  ·  THE BIG THREE', W / 2, 134);

  ctx.fillStyle = '#F5EFE4';
  ctx.font = '600 34px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText(`${meta.name} · 本命三星星图`, W / 2, 188);

  ctx.fillStyle = 'rgba(190, 180, 165, 0.72)';
  ctx.font = '400 22px -apple-system, "PingFang SC", sans-serif';
  ctx.fillText(`${meta.date}  ${meta.time}  ·  ${meta.city}`, W / 2, 232);

  // 4. 居中精密天文星盘（带 5° 刻度与三星相位连线）
  const cx = W / 2;
  const cy = 580;
  const rOuter = 276;
  const rTick = 258;
  const rMid = 208;
  const rInner = 114;

  const lonToRad = (lon: number) => ((180 - (lon - chart.rising.longitude)) * Math.PI) / 180;

  // 外圈刻度（每 5 度）
  for (let deg = 0; deg < 360; deg += 5) {
    const a = lonToRad(deg);
    const isMajor = deg % 30 === 0;
    const isTen = deg % 10 === 0;
    const r0 = isMajor ? rMid : isTen ? rTick - 4 : rTick + 4;
    ctx.strokeStyle = isMajor ? 'rgba(200,169,110,0.42)' : 'rgba(200,169,110,0.22)';
    ctx.lineWidth = isMajor ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
    ctx.stroke();
  }

  // 三层同心金环
  [
    { r: rOuter, a: 0.55, w: 2 },
    { r: rMid, a: 0.36, w: 1.4 },
    { r: rInner, a: 0.3, w: 1.2 },
  ].forEach(({ r, a, w }) => {
    ctx.strokeStyle = `rgba(200, 169, 110, ${a})`;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 12 星座纯矢量天文符号
  ZODIAC_ORDER.forEach((id, i) => {
    const aMid = lonToRad(i * 30 + 15);
    const tx = cx + Math.cos(aMid) * ((rMid + rTick) / 2);
    const ty = cy + Math.sin(aMid) * ((rMid + rTick) / 2);
    const isHit =
      id === chart.sun.signId || id === chart.moon.signId || id === chart.rising.signId;
    drawZodiacGlyphOnCanvas(
      ctx,
      id,
      tx,
      ty,
      isHit ? 30 : 23,
      isHit ? '#F5DC9F' : 'rgba(176, 166, 152, 0.58)',
      isHit ? 2.0 : 1.55
    );
  });

  // 三星落点与内部相位连线
  const pts = [
    { label: '升', lon: chart.rising.longitude, r: 162, color: '#DFC186' },
    { label: '☉', lon: chart.sun.longitude, r: 162, color: '#F2A94B' },
    { label: '☽', lon: chart.moon.longitude, r: 140, color: '#9CC4E4' },
  ];

  // 相位三角连线
  ctx.save();
  ctx.strokeStyle = 'rgba(200, 169, 110, 0.32)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const a = lonToRad(p.lon);
    const px = cx + Math.cos(a) * p.r;
    const py = cy + Math.sin(a) * p.r;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  pts.forEach((p) => {
    const a = lonToRad(p.lon);
    const px = cx + Math.cos(a) * p.r;
    const py = cy + Math.sin(a) * p.r;
    ctx.save();
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#120F0D';
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(px, py, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = p.color;
    ctx.font = '600 22px Georgia, serif';
    ctx.fillText(p.label, px, py + 1);
  });

  // 盘心字样
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CE96';
  ctx.font = '600 28px "Songti SC", "STSong", serif';
  ctx.fillText(synthesis.dominantElement, cx, cy - 6);
  ctx.fillStyle = 'rgba(180, 170, 155, 0.72)';
  ctx.font = '400 18px Georgia, serif';
  ctx.fillText('DOMINANT', cx, cy + 22);

  // 5. 三星主卡（太阳 / 月亮 / 上升 精密三栏）
  const cardTop = 920;
  const colW = (W - 208) / 3;
  const triplets = [
    { role: 'SUN · 太阳', info: sun, deg: chart.sun.degreeText, color: '#F2A94B' },
    { role: 'MOON · 月亮', info: moon, deg: chart.moon.degreeText, color: '#9CC4E4' },
    { role: 'RISING · 上升', info: rising, deg: chart.rising.degreeText, color: '#DFC186' },
  ];

  ctx.strokeStyle = 'rgba(200, 169, 110, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(104, cardTop, W - 208, 210);

  triplets.forEach((item, idx) => {
    const xCenter = 104 + colW * idx + colW / 2;
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(104 + colW * idx, cardTop + 26);
      ctx.lineTo(104 + colW * idx, cardTop + 184);
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = item.color;
    ctx.font = '600 19px Georgia, serif';
    ctx.fillText(item.role, xCenter, cardTop + 50);

    drawZodiacGlyphOnCanvas(ctx, item.info.id, xCenter - 66, cardTop + 100, 38, item.color, 1.9);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#F7F1E5';
    ctx.font = '700 38px "Songti SC", "STSong", serif';
    ctx.fillText(item.info.name, xCenter - 38, cardTop + 113);
    ctx.textAlign = 'center';

    ctx.fillStyle = 'rgba(195, 186, 172, 0.72)';
    ctx.font = '400 21px -apple-system, sans-serif';
    ctx.fillText(`${item.deg} · ${item.info.element}`, xCenter, cardTop + 162);
  });

  // 6. 三星合参解读与四元素能量
  let curY = 1202;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8CE96';
  ctx.font = '500 26px "Songti SC", "STSong", serif';
  curY = drawWrappedText(ctx, synthesis.innerOuterSummary, W / 2, curY, 830, 44);

  ctx.fillStyle = '#CFC7BA';
  ctx.font = '400 24px -apple-system, "PingFang SC", sans-serif';
  curY = drawWrappedText(ctx, synthesis.coreTensionOrHarmony, W / 2, curY + 20, 830, 42);

  // 四元素刻度条
  const elTop = curY + 46;
  const elOrder: ZodiacElement[] = ['火象', '土象', '风象', '水象'];
  const elW = (W - 208 - 60) / 4;
  elOrder.forEach((el, idx) => {
    const ex = 104 + idx * (elW + 20);
    const pct = Math.round((synthesis.elementCounts[el] / 5) * 100);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#D6CEBF';
    ctx.font = '500 21px "Songti SC", serif';
    ctx.fillText(el, ex, elTop);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#DFC186';
    ctx.font = '500 21px Georgia, serif';
    ctx.fillText(`${pct}%`, ex + elW, elTop);

    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(ex, elTop + 14, elW, 6);
    ctx.fillStyle = '#C8A96E';
    ctx.fillRect(ex, elTop + 14, Math.max(8, (elW * pct) / 100), 6);
  });

  // 7. 底部落款
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(200, 169, 110, 0.88)';
  ctx.font = '600 30px "Songti SC", "STSong", "Noto Serif SC", serif';
  ctx.fillText('顺 意 · A C C O R D', W / 2, H - 144);

  ctx.fillStyle = 'rgba(175, 168, 156, 0.52)';
  ctx.font = '400 20px Georgia, serif';
  ctx.fillText('CELESTIAL NATAL ARCHIVE', W / 2, H - 104);

  return canvas.toDataURL('image/png', 0.96);
}
