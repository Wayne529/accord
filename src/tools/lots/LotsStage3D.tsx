import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createAgedBambooTextures } from '../../shared/textures';

interface LotsStage3DProps {
  drawTrigger: number;
  lotNumberText: string;
  lotGradeText: string;
  onEject?: () => void;
  onSettled?: () => void;
}

/** 纯净暖光柔光棚环境（无黑斑反射） */
function createWarmTempleEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#231C16');

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(12, 32, 16),
    new THREE.MeshBasicMaterial({ color: '#F2DEC0', side: THREE.BackSide })
  );
  dome.position.set(0, 9, 2);
  envScene.add(dome);

  const warmL = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#D4AB72' })
  );
  warmL.position.set(-7, 4, -4);
  envScene.add(warmL);

  const warmR = new THREE.Mesh(
    new THREE.SphereGeometry(4, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#A98359' })
  );
  warmR.position.set(7, 3, 5);
  envScene.add(warmR);

  const tex = pmrem.fromScene(envScene, 0.08).texture;
  [dome, warmL, warmR].forEach((m) => {
    m.geometry.dispose();
    (m.material as THREE.Material).dispose();
  });
  pmrem.dispose();
  return tex;
}

/** 绘制高清竹签正面纹理（原竹肌理 + 朱砂漆头 + 竖排签号 + 印章签等） */
function createLotStickTexture(label?: string, grade?: string): THREE.CanvasTexture {
  const w = 256;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 温润原竹底色
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#BD955D');
  grad.addColorStop(0.24, '#DFBF8A');
  grad.addColorStop(0.55, '#EAD0A0');
  grad.addColorStop(0.84, '#D2AE76');
  grad.addColorStop(1, '#AE864E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 细腻纵向竹纤维丝
  for (let x = 6; x < w; x += 6) {
    ctx.fillStyle =
      x % 12 === 0 ? 'rgba(90, 56, 22, 0.09)' : 'rgba(255, 248, 228, 0.07)';
    ctx.fillRect(x, 0, 2, h);
  }

  // 顶部暗朱砂漆头 + 细金线
  ctx.fillStyle = '#8E2317';
  ctx.fillRect(0, 0, w, 146);
  ctx.fillStyle = '#D6B370';
  ctx.fillRect(0, 146, w, 10);

  // 签身细边框
  ctx.strokeStyle = 'rgba(110, 68, 28, 0.25)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 178, w - 36, h - 208);

  if (label) {
    ctx.save();
    ctx.fillStyle = '#2B180C';
    ctx.font = '700 68px "Songti SC", "STSong", "Noto Serif SC", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = label.split('');
    const step = chars.length > 3 ? 96 : 112;
    const startY = 290;
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, w / 2, startY + idx * step);
    });
    ctx.restore();
  }

  if (grade) {
    const shortGrade = grade.replace('签', '');
    ctx.save();
    // 底部朱砂印章落款（留足底端原竹余白）
    const boxW = 112;
    const boxH = 148;
    const bx = (w - boxW) / 2;
    const by = h - 252;
    ctx.strokeStyle = '#9A2B1D';
    ctx.lineWidth = 5;
    ctx.strokeRect(bx, by, boxW, boxH);
    ctx.fillStyle = 'rgba(154, 43, 29, 0.1)';
    ctx.fillRect(bx, by, boxW, boxH);

    ctx.fillStyle = '#9A2B1D';
    ctx.font = '700 44px "Songti SC", "STSong", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const gChars = shortGrade.split('');
    if (gChars.length === 2) {
      ctx.fillText(gChars[0], w / 2, by + 46);
      ctx.fillText(gChars[1], w / 2, by + 102);
    } else {
      ctx.fillText(shortGrade, w / 2, by + boxH / 2);
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const LotsStage3D: React.FC<LotsStage3DProps> = ({
  drawTrigger,
  lotNumberText,
  lotGradeText,
  onEject,
  onSettled,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onEjectRef = useRef(onEject);
  const onSettledRef = useRef(onSettled);
  onEjectRef.current = onEject;
  onSettledRef.current = onSettled;

  const refs = useRef<{
    cylinderGroup: THREE.Group;
    cylinderMats: THREE.Material[];
    shadowMat: THREE.ShadowMaterial;
    sticks: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }>;
    heroStick: THREE.Mesh;
    heroFrontMat: THREE.MeshStandardMaterial;
    animStart: number;
    animating: boolean;
    ejectFired: boolean;
    frozen: boolean;
    settledFired: boolean;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 380;
    const height = container.clientHeight || 420;

    // 视点偏高，使签筒自然落在画面中下方，上方留出大片空间承接倒出并定格的灵签
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 50);
    camera.position.set(0, 2.55, 6.45);
    camera.lookAt(0, 0.85, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const envTex = createWarmTempleEnv(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.56;

    const ambient = new THREE.AmbientLight('#F6E8D2', 0.42);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight('#FFF0D2', 46, 24, Math.PI / 3.6, 0.68, 1.25);
    keyLight.position.set(2.6, 7.2, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DFB474', 1.35);
    rimLight.position.set(-4.2, 4.2, -3.5);
    scene.add(rimLight);

    const frontWarm = new THREE.PointLight('#E6B97A', 5.2, 12);
    frontWarm.position.set(0.3, 2.2, 4.8);
    scene.add(frontWarm);

    // 案台柔影接收面（位于偏下的签筒底部 y = -0.82）
    const TABLE_Y = -0.82;
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.5 });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = TABLE_Y;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 签筒整体组（放在画面偏下方 y = TABLE_Y）
    const cylinderGroup = new THREE.Group();
    cylinderGroup.position.set(0, TABLE_Y, -0.2);
    scene.add(cylinderGroup);

    const bambooTex = createAgedBambooTextures();
    const outerBambooMat = new THREE.MeshPhysicalMaterial({
      map: bambooTex.map,
      bumpMap: bambooTex.bumpMap,
      bumpScale: 0.025,
      roughnessMap: bambooTex.roughnessMap,
      roughness: 0.56,
      metalness: 0.02,
      clearcoat: 0.34,
      clearcoatRoughness: 0.46,
      envMapIntensity: 0.68,
      transparent: true,
      opacity: 1,
    });

    const innerBambooMat = new THREE.MeshStandardMaterial({
      color: '#25180E',
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.BackSide,
      transparent: true,
      opacity: 1,
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#A8864D',
      metalness: 0.86,
      roughness: 0.34,
      envMapIntensity: 0.9,
      transparent: true,
      opacity: 1,
    });

    const bodyHeight = 1.92;
    const outerGeo = new THREE.CylinderGeometry(0.64, 0.58, bodyHeight, 48, 1, true);
    const outerMesh = new THREE.Mesh(outerGeo, outerBambooMat);
    outerMesh.position.y = bodyHeight / 2;
    outerMesh.castShadow = true;
    cylinderGroup.add(outerMesh);

    const innerGeo = new THREE.CylinderGeometry(0.58, 0.53, bodyHeight - 0.04, 48, 1, true);
    const innerMesh = new THREE.Mesh(innerGeo, innerBambooMat);
    innerMesh.position.y = bodyHeight / 2 + 0.02;
    cylinderGroup.add(innerMesh);

    const rimGeo = new THREE.TorusGeometry(0.61, 0.034, 14, 48);
    const rimMesh = new THREE.Mesh(rimGeo, outerBambooMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = bodyHeight;
    cylinderGroup.add(rimMesh);

    const baseGeo = new THREE.CylinderGeometry(0.6, 0.62, 0.12, 48);
    const baseMesh = new THREE.Mesh(baseGeo, outerBambooMat);
    baseMesh.position.y = 0.06;
    baseMesh.castShadow = true;
    cylinderGroup.add(baseMesh);

    const bandTopGeo = new THREE.CylinderGeometry(0.644, 0.638, 0.08, 48, 1, true);
    const bandTop = new THREE.Mesh(bandTopGeo, bronzeMat);
    bandTop.position.y = 1.56;
    cylinderGroup.add(bandTop);

    const bandBotGeo = new THREE.CylinderGeometry(0.606, 0.6, 0.08, 48, 1, true);
    const bandBot = new THREE.Mesh(bandBotGeo, bronzeMat);
    bandBot.position.y = 0.32;
    cylinderGroup.add(bandBot);

    // 筒内 22 根普通竹签
    const stickGeo = new THREE.BoxGeometry(0.078, 2.15, 0.02);
    const plainStickTex = createLotStickTexture();
    const plainStickMat = new THREE.MeshStandardMaterial({
      map: plainStickTex,
      roughness: 0.62,
      metalness: 0.03,
      transparent: true,
      opacity: 1,
    });

    const sticks: Array<{ mesh: THREE.Mesh; baseY: number; phase: number }> = [];
    for (let i = 0; i < 22; i++) {
      const ringR = i < 7 ? 0.13 + (i % 3) * 0.055 : 0.28 + (i % 4) * 0.05;
      const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.4;
      const m = new THREE.Mesh(stickGeo, plainStickMat);
      const baseY = 1.24 + ((i * 37) % 10) * 0.026;
      const baseRx = Math.sin(angle) * ringR * 0.24;
      const baseRz = -Math.cos(angle) * ringR * 0.24;

      m.position.set(Math.cos(angle) * ringR, baseY, Math.sin(angle) * ringR);
      m.rotation.set(baseRx, angle * 0.8, baseRz);
      m.castShadow = true;
      cylinderGroup.add(m);
      sticks.push({ mesh: m, baseY, phase: i * 0.9 });
    }

    // 命中之签（独立英雄签：平时藏于筒内，抽中后从上方筒口倒出并在画面中上方放大定格）
    const heroStickGeo = new THREE.BoxGeometry(0.32, 1.98, 0.038);
    const heroSideMat = new THREE.MeshStandardMaterial({
      color: '#B88E56',
      roughness: 0.58,
      metalness: 0.04,
    });
    const heroFrontTex = createLotStickTexture(lotNumberText || '第一签', lotGradeText || '上上签');
    const heroFrontMat = new THREE.MeshStandardMaterial({
      map: heroFrontTex,
      roughness: 0.45,
      metalness: 0.06,
    });
    // BoxGeometry 6面材质：[+x, -x, +y, -y, +z(正面), -z(背面)]
    const heroStick = new THREE.Mesh(heroStickGeo, [
      heroSideMat,
      heroSideMat,
      heroSideMat,
      heroSideMat,
      heroFrontMat,
      heroFrontMat,
    ]);
    heroStick.visible = false;
    heroStick.castShadow = true;
    scene.add(heroStick);

    refs.current = {
      cylinderGroup,
      cylinderMats: [outerBambooMat, innerBambooMat, bronzeMat, plainStickMat],
      shadowMat,
      sticks,
      heroStick,
      heroFrontMat,
      animStart: 0,
      animating: false,
      ejectFired: false,
      frozen: false,
      settledFired: false,
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    // 完整分镜时长：
    // 0 ~ 920ms：签筒摇签
    // 920 ~ 1620ms：签筒前倾微倒，一根命中签从上方筒口滑出、翻转上升并定格在画面正中上方
    // 1620 ~ 2120ms：灵签定格特写停留 0.5s，随后触发 onSettled() 弹出抽签结果
    const SHAKE_END = 920;
    const FREEZE_AT = 1620;
    const POPUP_AT = 2120;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const st = refs.current;

      if (st && st.animating) {
        const elapsed = now - st.animStart;

        if (elapsed < SHAKE_END) {
          // 阶段 1：摇签筒 + 竹签上下碰撞
          const u = elapsed / SHAKE_END;
          const env = Math.sin(u * Math.PI);
          st.cylinderGroup.position.set(
            Math.sin(u * Math.PI * 10) * 0.06 * env,
            TABLE_Y + Math.abs(Math.sin(u * Math.PI * 9)) * 0.14 * env,
            -0.2
          );
          st.cylinderGroup.rotation.set(
            0.22 * env + Math.sin(u * Math.PI * 9) * 0.12 * env,
            0,
            Math.sin(u * Math.PI * 11) * 0.18 * env
          );
          st.sticks.forEach((s) => {
            s.mesh.position.y =
              s.baseY + Math.abs(Math.sin(u * Math.PI * 11 + s.phase)) * 0.25 * env;
          });
          st.heroStick.visible = false;
        } else if (elapsed < FREEZE_AT) {
          // 阶段 2：签筒先微倾倒出灵签，随后签筒向下沉落并彻底淡出隐藏，只留独签飞向画面中央定格
          if (!st.ejectFired) {
            st.ejectFired = true;
            st.heroStick.visible = true;
            onEjectRef.current?.();
          }

          const u = (elapsed - SHAKE_END) / (FREEZE_AT - SHAKE_END);
          const ease = 1 - Math.pow(1 - u, 3);

          // 前 32% 签筒微倾一倒，后 68% 顺滑下沉并淡出至隐藏
          const pourTilt = Math.sin(Math.min(1, u * 2.2) * Math.PI) * 0.34;
          const fadeU = Math.max(0, (u - 0.25) / 0.75);
          const fadeEase = fadeU * fadeU;
          const cylOpacity = Math.max(0, 1 - fadeEase);

          st.cylinderGroup.visible = cylOpacity > 0.02;
          st.cylinderGroup.rotation.set(pourTilt, 0, Math.sin(u * Math.PI) * -0.06);
          st.cylinderGroup.position.set(
            0,
            TABLE_Y - fadeEase * 1.45,
            -0.2 - fadeEase * 0.6
          );
          st.cylinderMats.forEach((m) => {
            m.opacity = cylOpacity;
          });
          st.shadowMat.opacity = 0.5 * cylOpacity;
          st.sticks.forEach((s) => {
            s.mesh.position.y = THREE.MathUtils.lerp(s.mesh.position.y, s.baseY, 0.2);
          });

          // 命中之签从筒口上方优雅倒出，飞向画面视觉正中央 (0, 1.32, 2.05) 完整悬浮定格
          const arcY = Math.sin(u * Math.PI) * 0.56;
          st.heroStick.position.set(
            THREE.MathUtils.lerp(0.05, 0, ease),
            THREE.MathUtils.lerp(0.68, 1.32, ease) + arcY,
            THREE.MathUtils.lerp(0.1, 2.05, ease)
          );
          st.heroStick.rotation.set(
            THREE.MathUtils.lerp(0.42, -0.05, ease),
            THREE.MathUtils.lerp(Math.PI * 2, 0.03, ease),
            THREE.MathUtils.lerp(-0.2, -0.03, ease)
          );
          const sc = THREE.MathUtils.lerp(0.42, 0.94, ease);
          st.heroStick.scale.set(sc, sc, sc);
        } else {
          // 阶段 3：签筒完全隐退，整屏仅留这一根命中灵签完整悬浮定格于画面正中
          st.frozen = true;
          st.cylinderGroup.visible = false;
          st.shadowMat.opacity = 0;
          st.heroStick.position.set(0, 1.32 + Math.sin(now * 0.002) * 0.025, 2.05);
          st.heroStick.rotation.set(-0.05, Math.sin(now * 0.0014) * 0.06, -0.03);
          st.heroStick.scale.set(0.94, 0.94, 0.94);

          if (!st.settledFired && elapsed >= POPUP_AT) {
            st.settledFired = true;
            st.animating = false;
            onSettledRef.current?.();
          }
        }
      } else if (st && st.frozen && st.heroStick.visible) {
        // 结果弹出后或收起看签时，独签保持纯粹微光悬浮呼吸
        st.heroStick.position.y = 1.32 + Math.sin(now * 0.002) * 0.025;
        st.heroStick.rotation.y = Math.sin(now * 0.0014) * 0.06;
        keyLight.intensity = 46 + Math.sin(now * 0.0015) * 2.0;
      } else {
        keyLight.intensity = 46 + Math.sin(now * 0.0014) * 2.0;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      [outerGeo, innerGeo, rimGeo, baseGeo, bandTopGeo, bandBotGeo, stickGeo, heroStickGeo].forEach(
        (g) => g.dispose()
      );
      [outerBambooMat, innerBambooMat, bronzeMat, plainStickMat, heroSideMat, heroFrontMat].forEach(
        (m) => m.dispose()
      );
      bambooTex.map.dispose();
      bambooTex.bumpMap.dispose();
      bambooTex.roughnessMap.dispose();
      plainStickTex.dispose();
      heroFrontMat.map?.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 触发新一轮摇签 -> 上方倒出 -> 定格
  useEffect(() => {
    if (drawTrigger === 0 || !refs.current) return;
    const st = refs.current;

    const nextTex = createLotStickTexture(lotNumberText, lotGradeText);
    st.heroFrontMat.map?.dispose();
    st.heroFrontMat.map = nextTex;
    st.heroFrontMat.needsUpdate = true;

    st.cylinderGroup.visible = true;
    st.cylinderGroup.position.set(0, -0.82, -0.2);
    st.cylinderGroup.rotation.set(0, 0, 0);
    st.cylinderMats.forEach((m) => {
      m.opacity = 1;
    });
    st.shadowMat.opacity = 0.5;
    st.heroStick.visible = false;
    st.frozen = false;
    st.ejectFired = false;
    st.settledFired = false;
    st.animStart = performance.now();
    st.animating = true;
  }, [drawTrigger, lotNumberText, lotGradeText]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full touch-manipulation"
      aria-label="3D 古寺老竹签筒案台"
    />
  );
};
