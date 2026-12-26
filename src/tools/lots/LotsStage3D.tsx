import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createAgedBambooTextures } from '../../shared/textures';

interface LotsStage3DProps {
  drawTrigger: number;
  lotNumberText: string;
  onDrop?: () => void;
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

/** 绘制竹签正面纹理（原竹色 + 顶部暗朱砂漆头 + 竖排签号） */
function createLotStickTexture(label?: string): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // 温润原竹底色
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#C8A46E');
  grad.addColorStop(0.5, '#E2C490');
  grad.addColorStop(1, '#BC955E');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 细腻纵向竹纹
  for (let x = 4; x < w; x += 5) {
    ctx.fillStyle = x % 10 === 0 ? 'rgba(92,58,24,0.08)' : 'rgba(255,244,220,0.06)';
    ctx.fillRect(x, 0, 2, h);
  }

  // 顶部暗朱砂漆头
  ctx.fillStyle = '#8F2418';
  ctx.fillRect(0, 0, w, 72);
  ctx.fillStyle = '#C8A96E';
  ctx.fillRect(0, 72, w, 5);

  if (label) {
    ctx.save();
    ctx.fillStyle = '#3B2313';
    ctx.font = '600 40px "Songti SC", "STSong", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const chars = label.split('');
    const startY = 148;
    const step = 48;
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, w / 2, startY + idx * step);
    });
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export const LotsStage3D: React.FC<LotsStage3DProps> = ({
  drawTrigger,
  lotNumberText,
  onDrop,
  onSettled,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onDropRef = useRef(onDrop);
  const onSettledRef = useRef(onSettled);
  onDropRef.current = onDrop;
  onSettledRef.current = onSettled;

  const refs = useRef<{
    cylinderGroup: THREE.Group;
    sticks: Array<{ mesh: THREE.Mesh; baseY: number; phase: number; baseRx: number; baseRz: number }>;
    heroStick: THREE.Mesh;
    heroMat: THREE.MeshStandardMaterial;
    animStart: number;
    animating: boolean;
    dropFired: boolean;
    hasDrawn: boolean;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 380;
    const height = container.clientHeight || 360;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 3.65, 5.9);
    camera.lookAt(0, 0.95, 0);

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

    const ambient = new THREE.AmbientLight('#F6E8D2', 0.36);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight('#FFF0D2', 48, 24, Math.PI / 4, 0.68, 1.3);
    keyLight.position.set(2.8, 7.6, 4.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DFB474', 1.4);
    rimLight.position.set(-4.2, 4.2, -3.5);
    scene.add(rimLight);

    const frontWarm = new THREE.PointLight('#C28246', 4.0, 12);
    frontWarm.position.set(0.4, 2.2, 4.4);
    scene.add(frontWarm);

    // 案台柔影接收面
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.54 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 签筒整体组（原点在签筒底部中心，便于自然摇晃倾倒）
    const cylinderGroup = new THREE.Group();
    cylinderGroup.position.set(0, 0, -0.15);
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
    });

    const innerBambooMat = new THREE.MeshStandardMaterial({
      color: '#2A1B11',
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.BackSide,
    });

    const bronzeMat = new THREE.MeshStandardMaterial({
      color: '#A5834B',
      metalness: 0.86,
      roughness: 0.34,
      envMapIntensity: 0.9,
    });

    // 签筒外壁（空心开放圆柱）
    const bodyHeight = 2.05;
    const outerGeo = new THREE.CylinderGeometry(0.68, 0.62, bodyHeight, 48, 1, true);
    const outerMesh = new THREE.Mesh(outerGeo, outerBambooMat);
    outerMesh.position.y = bodyHeight / 2;
    outerMesh.castShadow = true;
    cylinderGroup.add(outerMesh);

    // 签筒内壁（深色内腔）
    const innerGeo = new THREE.CylinderGeometry(0.62, 0.57, bodyHeight - 0.04, 48, 1, true);
    const innerMesh = new THREE.Mesh(innerGeo, innerBambooMat);
    innerMesh.position.y = bodyHeight / 2 + 0.02;
    cylinderGroup.add(innerMesh);

    // 签筒厚壁口缘（圆环倒角）
    const rimGeo = new THREE.TorusGeometry(0.65, 0.036, 14, 48);
    const rimMesh = new THREE.Mesh(rimGeo, outerBambooMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = bodyHeight;
    cylinderGroup.add(rimMesh);

    // 签筒底座
    const baseGeo = new THREE.CylinderGeometry(0.64, 0.66, 0.12, 48);
    const baseMesh = new THREE.Mesh(baseGeo, outerBambooMat);
    baseMesh.position.y = 0.06;
    baseMesh.castShadow = true;
    cylinderGroup.add(baseMesh);

    // 两道古铜箍（上下收束，极具庙宇古器高级感）
    const bandTopGeo = new THREE.CylinderGeometry(0.684, 0.678, 0.085, 48, 1, true);
    const bandTop = new THREE.Mesh(bandTopGeo, bronzeMat);
    bandTop.position.y = 1.66;
    cylinderGroup.add(bandTop);

    const bandBotGeo = new THREE.CylinderGeometry(0.646, 0.64, 0.085, 48, 1, true);
    const bandBot = new THREE.Mesh(bandBotGeo, bronzeMat);
    bandBot.position.y = 0.34;
    cylinderGroup.add(bandBot);

    // 筒内 22 根竹签
    const stickGeo = new THREE.BoxGeometry(0.082, 2.28, 0.022);
    const plainStickTex = createLotStickTexture();
    const plainStickMat = new THREE.MeshStandardMaterial({
      map: plainStickTex,
      roughness: 0.62,
      metalness: 0.03,
    });

    const sticks: Array<{
      mesh: THREE.Mesh;
      baseY: number;
      phase: number;
      baseRx: number;
      baseRz: number;
    }> = [];

    for (let i = 0; i < 22; i++) {
      const ringR = i < 7 ? 0.14 + (i % 3) * 0.06 : 0.3 + (i % 4) * 0.055;
      const angle = (i / 22) * Math.PI * 2 + (i % 3) * 0.4;
      const m = new THREE.Mesh(stickGeo, plainStickMat);
      const baseY = 1.34 + ((i * 37) % 10) * 0.028;
      const baseRx = (Math.sin(angle) * ringR) * 0.24;
      const baseRz = (-Math.cos(angle) * ringR) * 0.24;

      m.position.set(Math.cos(angle) * ringR, baseY, Math.sin(angle) * ringR);
      m.rotation.set(baseRx, angle * 0.8, baseRz);
      m.castShadow = true;
      cylinderGroup.add(m);
      sticks.push({ mesh: m, baseY, phase: i * 0.9, baseRx, baseRz });
    }

    // 命中之签（独立英雄签，平时藏在筒内，抽中后顶出并滑落案台前方）
    const heroStickGeo = new THREE.BoxGeometry(0.115, 2.38, 0.028);
    const heroTex = createLotStickTexture(lotNumberText || '上上');
    const heroMat = new THREE.MeshStandardMaterial({
      map: heroTex,
      roughness: 0.52,
      metalness: 0.05,
    });
    const heroStick = new THREE.Mesh(heroStickGeo, heroMat);
    heroStick.position.set(0, 1.48, 0.08);
    heroStick.rotation.set(0.06, 0, -0.04);
    heroStick.castShadow = true;
    scene.add(heroStick);

    refs.current = {
      cylinderGroup,
      sticks,
      heroStick,
      heroMat,
      animStart: 0,
      animating: false,
      dropFired: false,
      hasDrawn: false,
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

    const DURATION = 1380;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const st = refs.current;

      if (st && st.animating) {
        const elapsed = now - st.animStart;
        const t = Math.min(1, elapsed / DURATION);

        // 阶段 1 (0 ~ 0.62)：签筒前倾并有节奏上下左右摇晃，筒内竹签碰撞窜动
        if (t < 0.62) {
          const u = t / 0.62;
          const env = Math.sin(u * Math.PI);
          st.cylinderGroup.rotation.x = 0.28 * env + Math.sin(u * Math.PI * 10) * 0.14 * env;
          st.cylinderGroup.rotation.z = Math.sin(u * Math.PI * 12) * 0.18 * env;
          st.cylinderGroup.position.y = Math.abs(Math.sin(u * Math.PI * 10)) * 0.14 * env;

          st.sticks.forEach((s) => {
            s.mesh.position.y =
              s.baseY + Math.abs(Math.sin(u * Math.PI * 12 + s.phase)) * 0.24 * env;
          });

          // 英雄签随摇晃逐渐顶出筒口
          const rise = Math.pow(u, 1.4);
          st.heroStick.position.set(
            Math.sin(u * Math.PI * 10) * 0.08,
            1.48 + rise * 1.18,
            0.1 + rise * 0.42
          );
          st.heroStick.rotation.set(0.18 + rise * 0.55, 0, Math.sin(u * Math.PI * 8) * 0.1);
        } else {
          // 阶段 2 (0.62 ~ 1.0)：签筒稳住回正，命中之签优雅滑落并平躺展示在案台前方
          const u = (t - 0.62) / 0.38;
          const ease = 1 - Math.pow(1 - u, 3);

          st.cylinderGroup.rotation.x = THREE.MathUtils.lerp(st.cylinderGroup.rotation.x, 0, 0.18);
          st.cylinderGroup.rotation.z = THREE.MathUtils.lerp(st.cylinderGroup.rotation.z, 0, 0.18);
          st.cylinderGroup.position.y = THREE.MathUtils.lerp(st.cylinderGroup.position.y, 0, 0.2);
          st.sticks.forEach((s) => {
            s.mesh.position.y = THREE.MathUtils.lerp(s.mesh.position.y, s.baseY, 0.2);
          });

          // 英雄签从筒口滑落到前景案台横卧（正对镜头展示签号与朱砂头）
          const bounce = u > 0.72 ? Math.sin(((u - 0.72) / 0.28) * Math.PI) * 0.07 : 0;
          st.heroStick.position.set(
            THREE.MathUtils.lerp(0.02, 0, ease),
            THREE.MathUtils.lerp(2.66, 0.03, ease) + bounce,
            THREE.MathUtils.lerp(0.52, 1.68, ease)
          );
          st.heroStick.rotation.set(
            THREE.MathUtils.lerp(0.73, -Math.PI / 2, ease),
            THREE.MathUtils.lerp(0, 0.16, ease),
            THREE.MathUtils.lerp(0.05, Math.PI / 2 - 0.12, ease)
          );

          if (!st.dropFired && u >= 0.7) {
            st.dropFired = true;
            onDropRef.current?.();
          }
        }

        if (elapsed >= DURATION + 30) {
          st.animating = false;
          st.hasDrawn = true;
          st.cylinderGroup.rotation.set(0, 0, 0);
          st.cylinderGroup.position.y = 0;
          st.sticks.forEach((s) => {
            s.mesh.position.y = s.baseY;
          });
          st.heroStick.position.set(0, 0.02, 1.68);
          st.heroStick.rotation.set(-Math.PI / 2, 0.16, Math.PI / 2 - 0.12);
          onSettledRef.current?.();
        }
      } else {
        keyLight.intensity = 47 + Math.sin(now * 0.0014) * 2.2;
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
      [outerBambooMat, innerBambooMat, bronzeMat, plainStickMat, heroMat].forEach((m) =>
        m.dispose()
      );
      bambooTex.map.dispose();
      bambooTex.bumpMap.dispose();
      bambooTex.roughnessMap.dispose();
      plainStickTex.dispose();
      heroMat.map?.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 每次抽签触发动画并重绘英雄签面签号
  useEffect(() => {
    if (drawTrigger === 0 || !refs.current) return;
    const st = refs.current;

    const nextTex = createLotStickTexture(lotNumberText);
    st.heroMat.map?.dispose();
    st.heroMat.map = nextTex;
    st.heroMat.needsUpdate = true;

    st.heroStick.position.set(0, 1.48, 0.08);
    st.heroStick.rotation.set(0.06, 0, -0.04);
    st.animStart = performance.now();
    st.dropFired = false;
    st.animating = true;
  }, [drawTrigger, lotNumberText]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full touch-manipulation"
      aria-label="3D 古寺老竹签筒案台"
    />
  );
};
