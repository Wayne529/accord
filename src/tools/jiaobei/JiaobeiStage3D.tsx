import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  createPeachWoodTextures,
  createLacquerWoodTextures,
} from '../../shared/textures';

/**
 * 构建纯净无接缝的暖光柔光棚环境（替代 RoomEnvironment，避免暗色方块在曲面上反射出黑斑）
 */
function createWarmStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#2A211A');

  // 顶部柔和暖白柔光罩
  const topLight = new THREE.Mesh(
    new THREE.SphereGeometry(12, 32, 16),
    new THREE.MeshBasicMaterial({ color: '#F5E4C8', side: THREE.BackSide })
  );
  topLight.position.set(0, 9, 2);
  envScene.add(topLight);

  // 两侧柔和暖金漫反射球，让曲面高光呈平滑渐变而非生硬方块
  const sideWarm = new THREE.Mesh(
    new THREE.SphereGeometry(5, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#D8B380' })
  );
  sideWarm.position.set(-7, 4, -4);
  envScene.add(sideWarm);

  const sideSoft = new THREE.Mesh(
    new THREE.SphereGeometry(4.5, 24, 16),
    new THREE.MeshBasicMaterial({ color: '#B58D64' })
  );
  sideSoft.position.set(7, 3, 5);
  envScene.add(sideSoft);

  const tex = pmrem.fromScene(envScene, 0.08).texture;
  topLight.geometry.dispose();
  (topLight.material as THREE.Material).dispose();
  sideWarm.geometry.dispose();
  (sideWarm.material as THREE.Material).dispose();
  sideSoft.geometry.dispose();
  (sideSoft.material as THREE.Material).dispose();
  pmrem.dispose();
  return tex;
}

export type CupFace = 'flat' | 'convex';

interface JiaobeiStage3DProps {
  leftFace: CupFace;
  rightFace: CupFace;
  tossTrigger: number;
  onLand?: () => void;
  onSettled?: () => void;
}

/**
 * 精确构造真实新月形立体桃木圣杯几何体：
 * - materialIndex 0: 平面（阳面，y = 0，老桃木原木切面）
 * - materialIndex 1: 凸面（阴面，y = domeHeight，饱满圆拱朱红大漆）
 */
function buildJiaobeiGeometry(): THREE.BufferGeometry {
  const uSegs = 44;
  const vSegs = 24;
  const halfLen = 1.48;
  const maxHalfWidth = 0.56;
  const bend = 0.54;
  const maxHeight = 0.52;

  const positions: number[] = [];
  const uvs: number[] = [];
  const flatIndices: number[] = [];
  const convexIndices: number[] = [];

  // 辅助计算点坐标（带真实手工打磨边缘微厚倒角，消除薄片感）
  const evalPoint = (u: number, v: number) => {
    const uClamped = Math.max(-1, Math.min(1, u));
    const endTaper = Math.pow(Math.max(0, 1 - uClamped * uClamped), 0.56);
    const halfW = maxHalfWidth * endTaper;
    const centerX = bend * (uClamped * uClamped - 0.42);
    const x = centerX + v * halfW;
    const z = uClamped * halfLen;
    // 拱背用 0.42 次幂让侧面饱满圆润，边缘保留柔和过渡而不是锐角纸片
    const domeY =
      maxHeight *
      Math.pow(Math.max(0, 1 - uClamped * uClamped), 0.48) *
      Math.pow(Math.max(0, 1 - v * v), 0.42);
    return { x, z, domeY };
  };

  // 1) 凸面网格（顶点 0 .. (uSegs+1)*(vSegs+1)-1）
  const stride = vSegs + 1;
  for (let iu = 0; iu <= uSegs; iu++) {
    const u = (iu / uSegs) * 2 - 1;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = (iv / vSegs) * 2 - 1;
      const { x, z, domeY } = evalPoint(u, v);
      positions.push(x, domeY, z);
      uvs.push(iv / vSegs, iu / uSegs);
    }
  }
  for (let iu = 0; iu < uSegs; iu++) {
    for (let iv = 0; iv < vSegs; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + (iv + 1);
      const d = iu * stride + (iv + 1);
      // (+Z) x (+X) = +Y，确保凸面法线严格朝外
      convexIndices.push(a, b, d, b, c, d);
    }
  }

  // 2) 平面网格（独立顶点，保证底面锐利切边法线）
  const flatBase = (uSegs + 1) * (vSegs + 1);
  for (let iu = 0; iu <= uSegs; iu++) {
    const u = (iu / uSegs) * 2 - 1;
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = (iv / vSegs) * 2 - 1;
      const { x, z } = evalPoint(u, v);
      positions.push(x, 0, z);
      uvs.push(iv / vSegs, iu / uSegs);
    }
  }
  for (let iu = 0; iu < uSegs; iu++) {
    for (let iv = 0; iv < vSegs; iv++) {
      const a = flatBase + iu * stride + iv;
      const b = flatBase + (iu + 1) * stride + iv;
      const c = flatBase + (iu + 1) * stride + (iv + 1);
      const d = flatBase + iu * stride + (iv + 1);
      // (+X) x (+Z) = -Y，确保平面法线严格朝外（向下）
      flatIndices.push(a, d, b, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));

  const allIndices = [...flatIndices, ...convexIndices];
  geometry.setIndex(allIndices);
  geometry.addGroup(0, flatIndices.length, 0);
  geometry.addGroup(flatIndices.length, convexIndices.length, 1);

  geometry.computeVertexNormals();
  return geometry;
}

interface CupAnimState {
  startPos: THREE.Vector3;
  endPos: THREE.Vector3;
  startRot: THREE.Euler;
  endRot: THREE.Euler;
  peakHeight: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  delay: number;
}

function getRestingTransform(
  side: 'left' | 'right',
  face: CupFace,
  jitter = false
): { pos: THREE.Vector3; rot: THREE.Euler } {
  const jx = jitter ? (Math.random() - 0.5) * 0.42 : 0;
  const jz = jitter ? (Math.random() - 0.5) * 0.45 : 0;
  const jyRot = jitter ? (Math.random() - 0.5) * 0.72 : 0;

  const baseX = side === 'left' ? -0.96 : 0.96;
  const baseYaw = side === 'left' ? 0.24 : Math.PI - 0.24;

  if (face === 'convex') {
    // 凸面朝上（阴面）：平面稳稳贴合案台 y = 0
    return {
      pos: new THREE.Vector3(baseX + jx, 0.01, jz),
      rot: new THREE.Euler(0, baseYaw + jyRot, 0),
    };
  } else {
    // 平面朝上（阳面）：圆弧拱背贴地，略带自然侧倾
    const naturalTilt = (side === 'left' ? -1 : 1) * (0.08 + (jitter ? Math.random() * 0.08 : 0.03));
    return {
      pos: new THREE.Vector3(baseX + jx, 0.52, jz),
      rot: new THREE.Euler(naturalTilt * 0.5, baseYaw + jyRot, Math.PI + naturalTilt),
    };
  }
}

export const JiaobeiStage3D: React.FC<JiaobeiStage3DProps> = ({
  leftFace,
  rightFace,
  tossTrigger,
  onLand,
  onSettled,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onLandRef = useRef(onLand);
  const onSettledRef = useRef(onSettled);
  onLandRef.current = onLand;
  onSettledRef.current = onSettled;

  const sceneRefs = useRef<{
    leftCup: THREE.Mesh;
    rightCup: THREE.Mesh;
    animStart: number;
    animating: boolean;
    landFired: boolean;
    leftAnim: CupAnimState;
    rightAnim: CupAnimState;
  } | null>(null);

  // 初始化 Three.js 场景
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 5.4, 4.9);
    camera.lookAt(0, 0.15, 0.08);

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
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // 纯净暖光柔光棚环境反射（彻底消除 RoomEnvironment 暗块反射黑斑）
    const envTex = createWarmStudioEnv(renderer);
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;

    // 静谧暖光三点布光（博物馆器物打光）
    const ambient = new THREE.AmbientLight('#F6E8D2', 0.34);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight('#FFF0D4', 46, 22, Math.PI / 4.2, 0.7, 1.35);
    keyLight.position.set(2.2, 7.6, 3.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4.5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#E2B578', 1.35);
    rimLight.position.set(-4.2, 3.6, -3.4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight('#A45434', 4.2, 12);
    fillLight.position.set(0.2, 2.0, 3.8);
    scene.add(fillLight);

    // 隐形阴影接收案台（无圆盘边线，纯静谧暗案承托真实投影）
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.56 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 材质：老桃木原木切面 + 朱红大漆凸面（带环境反射与粗糙度贴图）
    const peachTex = createPeachWoodTextures();
    const lacquerTex = createLacquerWoodTextures();

    const flatMaterial = new THREE.MeshPhysicalMaterial({
      map: peachTex.map,
      bumpMap: peachTex.bumpMap,
      bumpScale: 0.036,
      roughnessMap: peachTex.roughnessMap,
      roughness: 0.78,
      metalness: 0.02,
      clearcoat: 0.18,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.65,
    });

    const convexMaterial = new THREE.MeshPhysicalMaterial({
      map: lacquerTex.map,
      bumpMap: lacquerTex.bumpMap,
      bumpScale: 0.018,
      roughnessMap: lacquerTex.roughnessMap,
      roughness: 0.48,
      metalness: 0.03,
      clearcoat: 0.42,
      clearcoatRoughness: 0.44,
      envMapIntensity: 0.72,
    });

    const cupGeo = buildJiaobeiGeometry();
    const leftCup = new THREE.Mesh(cupGeo, [flatMaterial, convexMaterial]);
    const rightCup = new THREE.Mesh(cupGeo, [flatMaterial, convexMaterial]);

    leftCup.castShadow = true;
    leftCup.receiveShadow = false;
    rightCup.castShadow = true;
    rightCup.receiveShadow = false;

    const initLeft = getRestingTransform('left', leftFace, false);
    const initRight = getRestingTransform('right', rightFace, false);
    leftCup.position.copy(initLeft.pos);
    leftCup.rotation.copy(initLeft.rot);
    rightCup.position.copy(initRight.pos);
    rightCup.rotation.copy(initRight.rot);

    scene.add(leftCup, rightCup);

    sceneRefs.current = {
      leftCup,
      rightCup,
      animStart: 0,
      animating: false,
      landFired: false,
      leftAnim: {
        startPos: initLeft.pos.clone(),
        endPos: initLeft.pos.clone(),
        startRot: initLeft.rot.clone(),
        endRot: initLeft.rot.clone(),
        peakHeight: 2.3,
        spinX: 0,
        spinY: 0,
        spinZ: 0,
        delay: 0,
      },
      rightAnim: {
        startPos: initRight.pos.clone(),
        endPos: initRight.pos.clone(),
        startRot: initRight.rot.clone(),
        endRot: initRight.rot.clone(),
        peakHeight: 2.5,
        spinX: 0,
        spinY: 0,
        spinZ: 0,
        delay: 0,
      },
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

    const DURATION = 920; // ms
    let rafId = 0;

    const updateCup = (mesh: THREE.Mesh, anim: CupAnimState, elapsed: number) => {
      const localElapsed = Math.max(0, elapsed - anim.delay);
      const t = Math.min(1, localElapsed / (DURATION - anim.delay));

      // 水平平滑移动
      const easeOut = 1 - Math.pow(1 - t, 2.4);
      mesh.position.x = THREE.MathUtils.lerp(anim.startPos.x, anim.endPos.x, easeOut);
      mesh.position.z = THREE.MathUtils.lerp(anim.startPos.z, anim.endPos.z, easeOut);

      // 真实重力抛物线 + 两次衰减落地弹跳
      let bounceY = 0;
      if (t < 0.64) {
        const u = t / 0.64;
        bounceY = Math.sin(u * Math.PI) * anim.peakHeight;
      } else if (t < 0.84) {
        const u = (t - 0.64) / 0.2;
        bounceY = Math.sin(u * Math.PI) * 0.42;
      } else {
        const u = (t - 0.84) / 0.16;
        bounceY = Math.sin(u * Math.PI) * 0.11;
      }
      const baseY = THREE.MathUtils.lerp(anim.startPos.y, anim.endPos.y, Math.min(1, t / 0.64));
      mesh.position.y = baseY + bounceY;

      // 空中三轴翻滚，落定前平滑收敛到最终正反姿态
      const rotEase = 1 - Math.pow(1 - t, 3);
      mesh.rotation.x = THREE.MathUtils.lerp(anim.startRot.x, anim.endRot.x + anim.spinX, rotEase);
      mesh.rotation.y = THREE.MathUtils.lerp(anim.startRot.y, anim.endRot.y + anim.spinY, rotEase);
      mesh.rotation.z = THREE.MathUtils.lerp(anim.startRot.z, anim.endRot.z + anim.spinZ, rotEase);
    };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const state = sceneRefs.current;
      if (state && state.animating) {
        const elapsed = now - state.animStart;
        updateCup(state.leftCup, state.leftAnim, elapsed);
        updateCup(state.rightCup, state.rightAnim, elapsed);

        if (!state.landFired && elapsed >= 570) {
          state.landFired = true;
          onLandRef.current?.();
        }
        if (elapsed >= DURATION + 40) {
          state.animating = false;
          // 归一化角度避免数值累积过大
          state.leftCup.position.copy(state.leftAnim.endPos);
          state.leftCup.rotation.copy(state.leftAnim.endRot);
          state.rightCup.position.copy(state.rightAnim.endPos);
          state.rightCup.rotation.copy(state.rightAnim.endRot);
          onSettledRef.current?.();
        }
      } else {
        // 静止时极微弱的暖光呼吸，赋予器物生命力
        keyLight.intensity = 41 + Math.sin(now * 0.0014) * 2.2;
      }
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      cupGeo.dispose();
      flatMaterial.dispose();
      convexMaterial.dispose();
      peachTex.map.dispose();
      peachTex.bumpMap.dispose();
      peachTex.roughnessMap.dispose();
      lacquerTex.map.dispose();
      lacquerTex.bumpMap.dispose();
      lacquerTex.roughnessMap.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 触发新一次投掷动画
  useEffect(() => {
    if (tossTrigger === 0 || !sceneRefs.current) return;
    const state = sceneRefs.current;

    const targetLeft = getRestingTransform('left', leftFace, true);
    const targetRight = getRestingTransform('right', rightFace, true);

    state.leftAnim = {
      startPos: state.leftCup.position.clone(),
      endPos: targetLeft.pos,
      startRot: state.leftCup.rotation.clone(),
      endRot: targetLeft.rot,
      peakHeight: 2.2 + Math.random() * 0.4,
      spinX: Math.PI * 2 * (Math.random() > 0.5 ? 2 : -2),
      spinY: Math.PI * 2 * (Math.random() > 0.5 ? 1 : -1),
      spinZ: Math.PI * 2 * (Math.random() > 0.5 ? 2 : -2),
      delay: 0,
    };
    state.rightAnim = {
      startPos: state.rightCup.position.clone(),
      endPos: targetRight.pos,
      startRot: state.rightCup.rotation.clone(),
      endRot: targetRight.rot,
      peakHeight: 2.45 + Math.random() * 0.4,
      spinX: Math.PI * 2 * (Math.random() > 0.5 ? -2 : 2),
      spinY: Math.PI * 2 * (Math.random() > 0.5 ? -1 : 1),
      spinZ: Math.PI * 2 * (Math.random() > 0.5 ? -2 : 2),
      delay: 45,
    };

    state.animStart = performance.now();
    state.landFired = false;
    state.animating = true;
  }, [tossTrigger, leftFace, rightFace]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full touch-manipulation"
      aria-label="3D 桃木圣杯案台"
    />
  );
};
