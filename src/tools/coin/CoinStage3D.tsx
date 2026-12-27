import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createCoinEdgeBump } from '../../shared/textures';
import { randomFloat } from '../../shared/random';

export type CoinSide = 'heads' | 'tails';

interface CoinStage3DProps {
  side: CoinSide;
  flipTrigger: number;
  onLand?: () => void;
  onSettled?: () => void;
}

export const CoinStage3D: React.FC<CoinStage3DProps> = ({
  side,
  flipTrigger,
  onLand,
  onSettled,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onLandRef = useRef(onLand);
  const onSettledRef = useRef(onSettled);
  onLandRef.current = onLand;
  onSettledRef.current = onSettled;

  const refs = useRef<{
    coin: THREE.Mesh;
    headsMat: THREE.MeshStandardMaterial;
    tailsMat: THREE.MeshStandardMaterial;
    targetSide: CoinSide;
    animStart: number;
    animating: boolean;
    landFired: boolean;
    startRotX: number;
    endRotX: number;
    startRotY: number;
    endRotY: number;
    endPosX: number;
    endPosZ: number;
    startPosX: number;
    startPosZ: number;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 6.4, 4.8);
    camera.lookAt(0, 0.25, 0);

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
    renderer.toneMappingExposure = 1.16;
    container.appendChild(renderer.domElement);

    // 室内柔光环境反射，让金属硬币拥有真实的拉丝与高光层次
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.62;

    // 金属器物专用布光：强主光 + 双侧掠射高光，突出金属浮雕与齿边
    const ambient = new THREE.AmbientLight('#F3E8D6', 0.36);
    scene.add(ambient);

    const keyLight = new THREE.SpotLight('#FFF4DC', 52, 24, Math.PI / 4, 0.65, 1.3);
    keyLight.position.set(2.6, 7.2, 3.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimGold = new THREE.DirectionalLight('#F2D28B', 1.45);
    rimGold.position.set(-4.5, 4.0, -2.8);
    scene.add(rimGold);

    const coolFill = new THREE.DirectionalLight('#B8C4D4', 0.85);
    coolFill.position.set(3.5, 2.5, -3.5);
    scene.add(coolFill);

    const frontGlow = new THREE.PointLight('#E6C27A', 5.0, 12);
    frontGlow.position.set(-1.2, 2.4, 3.2);
    scene.add(frontGlow);

    // 隐形阴影案台（去掉圆环，纯静谧暗案承托投影）
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.ShadowMaterial({ opacity: 0.56 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // 3D 硬币几何体：CylinderGeometry(radiusTop, radiusBottom, height, radialSegments)
    const coinGeo = new THREE.CylinderGeometry(1.04, 1.04, 0.135, 72, 1);

    const edgeBump = createCoinEdgeBump();
    const edgeMat = new THREE.MeshStandardMaterial({
      color: '#C6A158',
      bumpMap: edgeBump,
      bumpScale: 0.04,
      metalness: 0.88,
      roughness: 0.3,
    });

    const loader = new THREE.TextureLoader();
    const base = import.meta.env.BASE_URL;
    const headsMap = loader.load(`${base}textures/coin-apollo.jpg`);
    headsMap.colorSpace = THREE.SRGBColorSpace;
    headsMap.anisotropy = 8;

    const tailsMap = loader.load(`${base}textures/coin-heracles.jpg`);
    tailsMap.colorSpace = THREE.SRGBColorSpace;
    tailsMap.anisotropy = 8;

    const headsMat = new THREE.MeshStandardMaterial({
      map: headsMap,
      bumpMap: headsMap,
      bumpScale: 0.048,
      metalness: 0.72,
      roughness: 0.34,
      envMapIntensity: 0.88,
    });

    const tailsMat = new THREE.MeshStandardMaterial({
      map: tailsMap,
      bumpMap: tailsMap,
      bumpScale: 0.048,
      metalness: 0.7,
      roughness: 0.34,
      envMapIntensity: 0.88,
    });

    // CylinderGeometry 材质顺序：[侧面, 顶面(正), 底面(反)]
    const coin = new THREE.Mesh(coinGeo, [edgeMat, headsMat, tailsMat]);
    coin.castShadow = true;
    coin.receiveShadow = true;
    coin.position.set(0, 0.075, 0);
    coin.rotation.x = side === 'heads' ? 0 : Math.PI;
    scene.add(coin);

    refs.current = {
      coin,
      headsMat,
      tailsMat,
      targetSide: side,
      animStart: 0,
      animating: false,
      landFired: false,
      startRotX: coin.rotation.x,
      endRotX: coin.rotation.x,
      startRotY: 0,
      endRotY: 0,
      startPosX: 0,
      startPosZ: 0,
      endPosX: 0,
      endPosZ: 0,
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

    const DURATION = 1350;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const st = refs.current;

      if (st && st.animating) {
        const elapsed = now - st.animStart;
        const t = Math.min(1, elapsed / DURATION);

        const easeOut = 1 - Math.pow(1 - t, 2.4);
        st.coin.position.x = THREE.MathUtils.lerp(st.startPosX, st.endPosX, easeOut);
        st.coin.position.z = THREE.MathUtils.lerp(st.startPosZ, st.endPosZ, easeOut);

        // 从容高抛 + 两次金属清脆弹跳（最高点始终完整留在画幅内不溢出）
        let yOffset = 0;
        if (t < 0.68) {
          const u = t / 0.68;
          yOffset = Math.sin(u * Math.PI) * 2.05;
        } else if (t < 0.86) {
          const u = (t - 0.68) / 0.18;
          yOffset = Math.sin(u * Math.PI) * 0.34;
        } else {
          const u = (t - 0.86) / 0.14;
          yOffset = Math.sin(u * Math.PI) * 0.09;
        }
        st.coin.position.y = 0.075 + yOffset;

        const rotEase = 1 - Math.pow(1 - t, 3.1);
        st.coin.rotation.x = THREE.MathUtils.lerp(st.startRotX, st.endRotX, rotEase);
        st.coin.rotation.y = THREE.MathUtils.lerp(st.startRotY, st.endRotY, rotEase);
        // 落地微颤倾斜
        st.coin.rotation.z =
          t > 0.68 && t < 1 ? Math.sin((t - 0.68) * 30) * (1 - t) * 0.28 : 0;

        if (!st.landFired && elapsed >= 910) {
          st.landFired = true;
          onLandRef.current?.();
        }
        if (elapsed >= DURATION + 30) {
          st.animating = false;
          st.coin.position.set(st.endPosX, 0.075, st.endPosZ);
          // 使用 refs 中最新的 targetSide，稳稳停在真实结果面
          st.coin.rotation.set(
            st.targetSide === 'heads' ? 0 : Math.PI,
            st.endRotY % (Math.PI * 2),
            0
          );
          onSettledRef.current?.();
        }
      } else {
        // 静止时缓慢掠过一缕柔光，展现真实金属浮雕质感
        frontGlow.position.x = Math.sin(now * 0.0012) * 2.2;
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      coinGeo.dispose();
      edgeMat.dispose();
      edgeBump.dispose();
      headsMap.dispose();
      headsMat.dispose();
      tailsMap.dispose();
      tailsMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 触发新一次抛硬币
  useEffect(() => {
    if (flipTrigger === 0 || !refs.current) return;
    const st = refs.current;

    const currentX = st.coin.rotation.x;
    const baseTurns = Math.PI * 2 * 5; // 空中翻滚 5 圈
    const targetMod = side === 'heads' ? 0 : Math.PI;
    const currentMod = ((currentX % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const deltaToTarget = (targetMod - currentMod + Math.PI * 2) % (Math.PI * 2);

    st.targetSide = side;
    st.startRotX = currentX;
    st.endRotX = currentX + baseTurns + deltaToTarget;
    st.startRotY = st.coin.rotation.y;
    // 空中带 1~2 圈水平自旋 + 0°~360° 完全随机落地人物朝向
    st.endRotY =
      st.coin.rotation.y +
      Math.PI * 2 * (1 + Math.floor(randomFloat() * 2)) +
      randomFloat() * Math.PI * 2;
    st.startPosX = st.coin.position.x;
    st.startPosZ = st.coin.position.z;
    st.endPosX = (randomFloat() - 0.5) * 0.3;
    st.endPosZ = (randomFloat() - 0.5) * 0.3;

    st.animStart = performance.now();
    st.landFired = false;
    st.animating = true;
  }, [flipTrigger, side]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full touch-manipulation"
      aria-label="3D 金属硬币案台"
    />
  );
};
