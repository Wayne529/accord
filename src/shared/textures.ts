import * as THREE from 'three';

/**
 * 程序化高分辨率 PBR 纹理生成器（桃木切面、朱红大漆、金属硬币浮雕与拉丝）
 * 全本地 Canvas 实时生成，零外链依赖，PWA 离线 100% 可用。
 */

function pseudoNoise(x: number, y: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** 生成老桃木原木切面纹理（山形年轮颜色 + 凹凸 + 粗糙度 + 外缘微漆包边） */
export function createPeachWoodTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const colorImg = ctx.createImageData(size, size);
  const bumpImg = bCtx.createImageData(size, size);
  const roughImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;

      // 模拟真实老桃木山形年轮（cathedral grain）与细腻导管
      const dx = (nx - 0.46) * 2.1;
      const dy = (ny - 0.5) * 0.72;
      const warp =
        Math.sin(ny * 7.5 + nx * 3.2) * 0.14 +
        Math.sin(ny * 19.0 - nx * 6.0) * 0.05;
      const dist = Math.sqrt(dx * dx + dy * dy * 0.42) + warp;

      const ringWave = Math.sin(dist * 26.0);
      // 晚材（深色窄线）与早材（浅色宽带）的非对称比例，更像真实木材
      const ring = Math.pow(0.5 + 0.5 * ringWave, 1.75);
      const fineFiber =
        Math.sin(nx * 145 + Math.sin(ny * 14) * 2.2) * 0.06 +
        (pseudoNoise(x * 0.45, y * 0.09) - 0.5) * 0.11;
      const pore = pseudoNoise(x * 1.4, y * 0.22) > 0.945 ? -0.16 : 0;

      // 边缘极自然的包浆加深与 2~3mm 朱漆裹边过渡
      const edgeFactor = Math.max(Math.abs(nx - 0.5) * 2, Math.abs(ny - 0.5) * 2);
      const rimLacquer = Math.max(0, Math.min(1, (edgeFactor - 0.90) / 0.10));
      const patina = 1 - Math.max(0, edgeFactor - 0.65) * 0.28;

      const t = Math.min(1, Math.max(0, 0.28 + ring * 0.56 + fineFiber + pore));

      // 温润老桃木色：浅蜜琥珀 -> 沉稳红棕木纹
      let r = (138 + t * 88) * patina;
      let g = (86 + t * 66) * patina;
      let b = (48 + t * 38) * patina;

      // 最外缘微裹一层暗朱漆（真实手工圣杯切面边缘特征）
      if (rimLacquer > 0) {
        r = r * (1 - rimLacquer * 0.75) + 98 * (rimLacquer * 0.75);
        g = g * (1 - rimLacquer * 0.75) + 24 * (rimLacquer * 0.75);
        b = b * (1 - rimLacquer * 0.75) + 18 * (rimLacquer * 0.75);
      }

      const idx = (y * size + x) * 4;
      colorImg.data[idx] = Math.min(255, Math.max(0, Math.round(r)));
      colorImg.data[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      colorImg.data[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      colorImg.data[idx + 3] = 255;

      // 凹凸贴图：年轮深色处微凹、导管微凹
      const bv = Math.round(
        Math.min(255, Math.max(0, (0.48 + ring * 0.34 + fineFiber + pore * 1.6) * 255))
      );
      bumpImg.data[idx] = bv;
      bumpImg.data[idx + 1] = bv;
      bumpImg.data[idx + 2] = bv;
      bumpImg.data[idx + 3] = 255;

      // 粗糙度贴图：平滑木面温润(0.55)，导管与深纹略哑光(0.82)
      const rv = Math.round(
        Math.min(255, Math.max(0, (0.68 - ring * 0.16 - pore * 0.9 - rimLacquer * 0.25) * 255))
      );
      roughImg.data[idx] = rv;
      roughImg.data[idx + 1] = rv;
      roughImg.data[idx + 2] = rv;
      roughImg.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(colorImg, 0, 0);
  bCtx.putImageData(bumpImg, 0, 0);
  rCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { map, bumpMap, roughnessMap };
}

/** 生成朱红大漆实木凸面纹理（透出细微手磨木质底纹与温润包浆） */
export function createLacquerWoodTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const colorImg = ctx.createImageData(size, size);
  const bumpImg = bCtx.createImageData(size, size);
  const roughImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ny = y / size;

      const grain =
        Math.sin(nx * 24 + Math.sin(ny * 4.8) * 1.4) * 0.5 +
        Math.sin(nx * 68 + ny * 2.2) * 0.22;
      const micro = (pseudoNoise(x * 0.4, y * 0.14) - 0.5) * 0.08;
      // 拱背中心手摩包浆略亮，四周收深
      const centerGlow = 1 - Math.hypot((nx - 0.5) * 1.4, (ny - 0.5) * 1.2) * 0.32;
      const t = Math.min(1, Math.max(0, 0.48 + grain * 0.22 + micro));

      // 老朱砂檀漆：深润酒红到温润朱红
      const r = Math.min(255, Math.max(0, Math.round((96 + t * 56) * centerGlow)));
      const g = Math.min(255, Math.max(0, Math.round((20 + t * 18) * centerGlow)));
      const b = Math.min(255, Math.max(0, Math.round((14 + t * 11) * centerGlow)));

      const idx = (y * size + x) * 4;
      colorImg.data[idx] = r;
      colorImg.data[idx + 1] = g;
      colorImg.data[idx + 2] = b;
      colorImg.data[idx + 3] = 255;

      const bv = Math.round(Math.min(255, Math.max(0, (0.5 + grain * 0.18 + micro) * 255)));
      bumpImg.data[idx] = bv;
      bumpImg.data[idx + 1] = bv;
      bumpImg.data[idx + 2] = bv;
      bumpImg.data[idx + 3] = 255;

      // 中心经常把玩更润泽(0.24)，边缘略哑(0.42)
      const rv = Math.round(
        Math.min(255, Math.max(0, (0.38 - centerGlow * 0.14 - micro * 0.4) * 255))
      );
      roughImg.data[idx] = rv;
      roughImg.data[idx + 1] = rv;
      roughImg.data[idx + 2] = rv;
      roughImg.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(colorImg, 0, 0);
  bCtx.putImageData(bumpImg, 0, 0);
  rCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  return { map, bumpMap, roughnessMap };
}

/**
 * 生成古希腊典藏浮雕硬币贴图（1024px 高清颜色 + 浮雕凹凸 + 粗糙度）
 * - heads: 阿波罗日神（暖古金 + 古希腊回纹 + 十六芒太阳轮）
 * - tails: 雅典娜智枭（典藏古银 + 经典雅典四德拉克马猫头鹰 + 新月橄榄枝 + ΑΘΕ 铭文）
 */
export function createGreekCoinFaceTextures(face: 'heads' | 'tails'): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const cx = size / 2;
  const cy = size / 2;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const isGold = face === 'heads';

  // 1. 金属底色（古典做旧金 / 典藏古银）
  const grad = ctx.createRadialGradient(cx * 0.84, cy * 0.78, 40, cx, cy, size * 0.52);
  if (isGold) {
    grad.addColorStop(0, '#EED192');
    grad.addColorStop(0.52, '#BD9242');
    grad.addColorStop(0.88, '#856022');
    grad.addColorStop(1, '#614314');
  } else {
    grad.addColorStop(0, '#DFE4EA');
    grad.addColorStop(0.52, '#A2AAB5');
    grad.addColorStop(0.88, '#6B727D');
    grad.addColorStop(1, '#4C525C');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // 细微古币打制肌理 + 同心拉丝
  for (let r = 16; r < size * 0.5; r += 3) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      r % 6 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.045)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // 凹凸底与粗糙度底（币底略哑，浮雕高处更亮更润）
  bCtx.fillStyle = '#626262';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#929292';
  rCtx.fillRect(0, 0, size, size);

  // 工具：同步绘制浮雕（颜色带暗槽包浆 + 亮金/亮银顶面 + 凹凸高起 + 低粗糙度）
  const reliefFill = (drawPath: (c: CanvasRenderingContext2D) => void, depth = 1) => {
    // 暗槽包浆偏移阴影
    ctx.save();
    ctx.translate(4, 5);
    drawPath(ctx);
    ctx.fillStyle = isGold ? 'rgba(54, 34, 8, 0.45)' : 'rgba(24, 28, 34, 0.46)';
    ctx.fill();
    ctx.restore();

    // 浮雕亮面
    ctx.save();
    drawPath(ctx);
    ctx.fillStyle = isGold ? '#F6DFA4' : '#ECEFF4';
    ctx.fill();
    ctx.restore();

    // 凹凸高起
    bCtx.save();
    drawPath(bCtx);
    const bVal = Math.round(145 + 105 * depth);
    bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.fill();
    bCtx.restore();

    // 浮雕更光滑反光
    rCtx.save();
    drawPath(rCtx);
    rCtx.fillStyle = '#363636';
    rCtx.fill();
    rCtx.restore();
  };

  const reliefStroke = (
    drawPath: (c: CanvasRenderingContext2D) => void,
    lineWidth: number,
    depth = 0.9
  ) => {
    ctx.save();
    ctx.translate(3, 4);
    drawPath(ctx);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isGold ? 'rgba(54, 34, 8, 0.45)' : 'rgba(24, 28, 34, 0.46)';
    ctx.stroke();
    ctx.restore();

    ctx.save();
    drawPath(ctx);
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = isGold ? '#F4DAA0' : '#E7ECF2';
    ctx.stroke();
    ctx.restore();

    bCtx.save();
    drawPath(bCtx);
    bCtx.lineWidth = lineWidth;
    bCtx.lineCap = 'round';
    bCtx.lineJoin = 'round';
    const bVal = Math.round(140 + 105 * depth);
    bCtx.strokeStyle = `rgb(${bVal},${bVal},${bVal})`;
    bCtx.stroke();
    bCtx.restore();

    rCtx.save();
    drawPath(rCtx);
    rCtx.lineWidth = lineWidth;
    rCtx.lineCap = 'round';
    rCtx.lineJoin = 'round';
    rCtx.strokeStyle = '#3E3E3E';
    rCtx.stroke();
    rCtx.restore();
  };

  // 外圈厚重古币隆起边
  reliefStroke((c) => {
    c.beginPath();
    c.arc(cx, cy, 476, 0, Math.PI * 2);
  }, 34, 1);

  // 古典连珠圈
  const beads = 72;
  for (let i = 0; i < beads; i++) {
    const a = (i / beads) * Math.PI * 2;
    const bx = cx + Math.cos(a) * 424;
    const by = cy + Math.sin(a) * 424;
    reliefFill((c) => {
      c.beginPath();
      c.arc(bx, by, 6.2, 0, Math.PI * 2);
    }, 0.85);
  }

  if (face === 'heads') {
    // ================= 正面：古希腊日神阿波罗太阳辉（SOL） =================
    // 内细环
    reliefStroke((c) => {
      c.beginPath();
      c.arc(cx, cy, 386, 0, Math.PI * 2);
    }, 4.5, 0.7);

    // 16 道交错长短古典太阳芒（8长直芒 + 8短波浪芒）
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
      const isLong = i % 2 === 0;
      const rInner = 166;
      const rOuter = isLong ? 356 : 292;
      const spread = isLong ? 0.085 : 0.068;

      reliefFill((c) => {
        c.beginPath();
        c.moveTo(cx + Math.cos(a - spread) * rInner, cy + Math.sin(a - spread) * rInner);
        c.lineTo(cx + Math.cos(a) * rOuter, cy + Math.sin(a) * rOuter);
        c.lineTo(cx + Math.cos(a + spread) * rInner, cy + Math.sin(a + spread) * rInner);
        c.closePath();
      }, isLong ? 0.95 : 0.78);
    }

    // 太阳中心浮雕圆盘与双环
    reliefFill((c) => {
      c.beginPath();
      c.arc(cx, cy, 148, 0, Math.PI * 2);
    }, 0.95);

    // 中心凹环增加立体层次
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, 120, 0, Math.PI * 2);
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(72, 46, 12, 0.42)';
    ctx.stroke();
    ctx.restore();

    bCtx.save();
    bCtx.beginPath();
    bCtx.arc(cx, cy, 120, 0, Math.PI * 2);
    bCtx.lineWidth = 10;
    bCtx.strokeStyle = '#545454';
    bCtx.stroke();
    bCtx.restore();

    // 中心古典星芒徽记
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      reliefFill((c) => {
        c.beginPath();
        c.moveTo(cx + Math.cos(a - 0.14) * 32, cy + Math.sin(a - 0.14) * 32);
        c.lineTo(cx + Math.cos(a) * 96, cy + Math.sin(a) * 96);
        c.lineTo(cx + Math.cos(a + 0.14) * 32, cy + Math.sin(a + 0.14) * 32);
        c.closePath();
      }, 1);
    }
    reliefFill((c) => {
      c.beginPath();
      c.arc(cx, cy, 36, 0, Math.PI * 2);
    }, 1);

    // 铭文 SOL · ΑΠΟΛΛΩΝ（底部弧形位置）
    [ctx, bCtx, rCtx].forEach((c, idx) => {
      c.save();
      c.font = '600 34px Georgia, "Times New Roman", serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle =
        idx === 0 ? '#F4DBA0' : idx === 1 ? '#EAEAEA' : '#3A3A3A';
      c.fillText('SOL', cx, cy + 364);
      c.fillText('ΑΠΟΛΛΩΝ', cx, cy - 360);
      c.restore();
    });
  } else {
    // ================= 反面：古希腊雅典娜猫头鹰银币（ΑΘΕ） =================
    // 内古币压印方框（经典雅典银币 incuse square 隐约印记）
    reliefStroke((c) => {
      c.beginPath();
      c.rect(cx - 310, cy - 310, 620, 620);
    }, 3.5, 0.45);

    // 左上角：古希腊新月（智慧与暗夜）
    reliefFill((c) => {
      c.beginPath();
      c.arc(cx - 210, cy - 170, 56, 0.35, Math.PI * 1.65, false);
      c.arc(cx - 186, cy - 178, 44, Math.PI * 1.58, 0.42, true);
      c.closePath();
    }, 0.9);

    // 左上角：橄榄枝与两片橄榄叶（和平与智慧）
    reliefStroke((c) => {
      c.beginPath();
      c.moveTo(cx - 295, cy - 235);
      c.quadraticCurveTo(cx - 235, cy - 265, cx - 175, cy - 245);
    }, 8, 0.8);
    reliefFill((c) => {
      c.beginPath();
      c.ellipse(cx - 252, cy - 266, 34, 14, -0.45, 0, Math.PI * 2);
    }, 0.88);
    reliefFill((c) => {
      c.beginPath();
      c.ellipse(cx - 216, cy - 224, 32, 13, 0.55, 0, Math.PI * 2);
    }, 0.88);

    // 右侧：经典古雅典银币竖排铭文 Α Θ Ε
    const letters = ['Α', 'Θ', 'Ε'];
    letters.forEach((ch, i) => {
      const ly = cy - 125 + i * 118;
      ctx.save();
      ctx.font = '700 72px Georgia, "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(20, 24, 30, 0.48)';
      ctx.fillText(ch, cx + 244, ly + 4);
      ctx.fillStyle = '#EDF1F6';
      ctx.fillText(ch, cx + 240, ly);
      ctx.restore();

      bCtx.save();
      bCtx.font = '700 72px Georgia, "Times New Roman", serif';
      bCtx.textAlign = 'center';
      bCtx.textBaseline = 'middle';
      bCtx.fillStyle = '#F2F2F2';
      bCtx.fillText(ch, cx + 240, ly);
      bCtx.restore();

      rCtx.save();
      rCtx.font = '700 72px Georgia, "Times New Roman", serif';
      rCtx.textAlign = 'center';
      rCtx.textBaseline = 'middle';
      rCtx.fillStyle = '#303030';
      rCtx.fillText(ch, cx + 240, ly);
      rCtx.restore();
    });

    // 中央主体：雅典娜猫头鹰浮雕（身体、羽翼、头冠、凝视大眼、栖枝双爪）
    // 1) 栖息橄榄木枝
    reliefStroke((c) => {
      c.beginPath();
      c.moveTo(cx - 190, cy + 258);
      c.quadraticCurveTo(cx - 10, cy + 236, cx + 185, cy + 266);
    }, 14, 0.85);

    // 2) 尾羽
    reliefFill((c) => {
      c.beginPath();
      c.moveTo(cx - 90, cy + 165);
      c.lineTo(cx - 148, cy + 286);
      c.lineTo(cx - 64, cy + 266);
      c.lineTo(cx - 24, cy + 185);
      c.closePath();
    }, 0.82);

    // 3) 丰满身躯与收拢羽翼
    reliefFill((c) => {
      c.beginPath();
      c.moveTo(cx - 72, cy - 68);
      c.bezierCurveTo(cx - 132, cy + 18, cx - 122, cy + 168, cx - 32, cy + 216);
      c.bezierCurveTo(cx + 62, cy + 220, cx + 124, cy + 126, cx + 106, cy - 22);
      c.bezierCurveTo(cx + 96, cy - 72, cx + 52, cy - 86, cx - 72, cy - 68);
      c.closePath();
    }, 0.95);

    // 羽翼分层雕线（暗槽）
    [
      [cx - 68, cy + 36, cx + 68, cy + 12],
      [cx - 76, cy + 88, cx + 66, cy + 62],
      [cx - 66, cy + 138, cx + 50, cy + 116],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 26, x2, y2);
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(26, 30, 36, 0.45)';
      ctx.stroke();
      ctx.restore();

      bCtx.save();
      bCtx.beginPath();
      bCtx.moveTo(x1, y1);
      bCtx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 26, x2, y2);
      bCtx.lineWidth = 7;
      bCtx.strokeStyle = '#505050';
      bCtx.stroke();
      bCtx.restore();
    });

    // 4) 头部与耳羽
    reliefFill((c) => {
      c.beginPath();
      c.moveTo(cx - 102, cy - 196);
      c.quadraticCurveTo(cx - 45, cy - 166, cx + 8, cy - 178);
      c.quadraticCurveTo(cx + 62, cy - 170, cx + 106, cy - 196);
      c.quadraticCurveTo(cx + 124, cy - 110, cx + 92, cy - 52);
      c.quadraticCurveTo(cx + 2, cy - 18, cx - 86, cy - 52);
      c.quadraticCurveTo(cx - 122, cy - 110, cx - 102, cy - 196);
      c.closePath();
    }, 1);

    // 5) 雅典娜猫头鹰标志性大眼（眼眶深槽 + 浮雕眸子）
    [cx - 46, cx + 46].forEach((ex) => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, cy - 114, 34, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(24, 28, 34, 0.5)';
      ctx.fill();
      ctx.restore();

      bCtx.save();
      bCtx.beginPath();
      bCtx.arc(ex, cy - 114, 34, 0, Math.PI * 2);
      bCtx.fillStyle = '#484848';
      bCtx.fill();
      bCtx.restore();

      reliefStroke((c) => {
        c.beginPath();
        c.arc(ex, cy - 114, 32, 0, Math.PI * 2);
      }, 6, 1);

      reliefFill((c) => {
        c.beginPath();
        c.arc(ex, cy - 114, 15, 0, Math.PI * 2);
      }, 1);
    });

    // 6) 鹰喙
    reliefFill((c) => {
      c.beginPath();
      c.moveTo(cx, cy - 96);
      c.lineTo(cx - 16, cy - 66);
      c.lineTo(cx, cy - 42);
      c.lineTo(cx + 16, cy - 66);
      c.closePath();
    }, 1);

    // 7) 双爪抓枝
    [-22, 46].forEach((dx) => {
      reliefStroke((c) => {
        c.beginPath();
        c.moveTo(cx + dx, cy + 204);
        c.lineTo(cx + dx - 14, cy + 252);
        c.moveTo(cx + dx, cy + 204);
        c.lineTo(cx + dx + 4, cy + 254);
        c.moveTo(cx + dx, cy + 204);
        c.lineTo(cx + dx + 20, cy + 250);
      }, 8, 0.9);
    });
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 8;

  return { map, bumpMap, roughnessMap };
}

/** 生成硬币滚花齿边（Reeded Edge）纹理 */
export function createCoinEdgeBump(): THREE.CanvasTexture {
  const w = 512;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#505050';
  ctx.fillRect(0, 0, w, h);

  const ridges = 128;
  const step = w / ridges;
  for (let i = 0; i < ridges; i++) {
    ctx.fillStyle = '#EFEFEF';
    ctx.fillRect(i * step, 0, step * 0.48, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** 生成老竹签筒纹理（温润黄褐老竹纤维 + 竹节暗环 + 细微包浆凹凸） */
export function createAgedBambooTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const colorImg = ctx.createImageData(size, size);
  const bumpImg = bCtx.createImageData(size, size);
  const roughImg = rCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    // 竹节环位置（约 0.34 和 0.72 处两道细微古竹节）
    const node1 = Math.exp(-Math.pow((ny - 0.34) / 0.016, 2));
    const node2 = Math.exp(-Math.pow((ny - 0.72) / 0.016, 2));
    const nodeRing = Math.max(node1, node2);
    // 筒口与筒底岁月包浆略暗
    const endPatina = 1 - Math.pow(Math.abs(ny - 0.5) * 2, 3.2) * 0.24;

    for (let x = 0; x < size; x++) {
      const nx = x / size;
      // 纵向细腻竹纤维丝
      const fiber =
        Math.sin(nx * 180 + Math.sin(ny * 8) * 0.4) * 0.14 +
        Math.sin(nx * 410) * 0.08 +
        (pseudoNoise(x * 0.9, y * 0.06) - 0.5) * 0.14;
      const fleck = pseudoNoise(x * 0.5, y * 0.18) > 0.96 ? -0.18 : 0;

      const t = Math.min(1, Math.max(0, 0.52 + fiber + fleck - nodeRing * 0.32));

      // 沉稳古寺老竹色：深蜜褐 -> 暖古棕
      const r = Math.min(255, Math.max(0, Math.round((86 + t * 76) * endPatina)));
      const g = Math.min(255, Math.max(0, Math.round((56 + t * 52) * endPatina)));
      const b = Math.min(255, Math.max(0, Math.round((30 + t * 28) * endPatina)));

      const idx = (y * size + x) * 4;
      colorImg.data[idx] = r;
      colorImg.data[idx + 1] = g;
      colorImg.data[idx + 2] = b;
      colorImg.data[idx + 3] = 255;

      // 竹节微凸 + 纤维微纹
      const bv = Math.round(
        Math.min(255, Math.max(0, (0.48 + fiber * 0.45 + nodeRing * 0.42) * 255))
      );
      bumpImg.data[idx] = bv;
      bumpImg.data[idx + 1] = bv;
      bumpImg.data[idx + 2] = bv;
      bumpImg.data[idx + 3] = 255;

      // 表面包浆微润(0.45)，竹节凹槽略哑(0.75)
      const rv = Math.round(
        Math.min(255, Math.max(0, (0.52 - fiber * 0.12 + nodeRing * 0.22) * 255))
      );
      roughImg.data[idx] = rv;
      roughImg.data[idx + 1] = rv;
      roughImg.data[idx + 2] = rv;
      roughImg.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(colorImg, 0, 0);
  bCtx.putImageData(bumpImg, 0, 0);
  rCtx.putImageData(roughImg, 0, 0);

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.anisotropy = 4;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 4;

  return { map, bumpMap, roughnessMap };
}

