import { useEffect, useRef, useState, useCallback } from 'react';

type ShakePermissionState = 'idle' | 'granted' | 'denied' | 'unsupported';

interface DeviceMotionEventWithPermission extends DeviceMotionEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/**
 * 摇一摇手势 Hook（所有玄学工具通用：圣杯、硬币、未来的抽签等）
 * iOS 13+ 需在用户点击事件内调用 requestPermission()
 */
export function useShake(onShake: () => void, enabled: boolean) {
  const [permission, setPermission] = useState<ShakePermissionState>(() => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      return 'unsupported';
    }
    const DME = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
    return typeof DME.requestPermission === 'function' ? 'idle' : 'granted';
  });

  const onShakeRef = useRef(onShake);
  onShakeRef.current = onShake;
  const lastTriggerRef = useRef(0);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (typeof window === 'undefined' || !('DeviceMotionEvent' in window)) {
      setPermission('unsupported');
      return false;
    }
    const DME = window.DeviceMotionEvent as unknown as DeviceMotionEventWithPermission;
    if (typeof DME.requestPermission === 'function') {
      try {
        const res = await DME.requestPermission();
        setPermission(res);
        return res === 'granted';
      } catch {
        setPermission('denied');
        return false;
      }
    }
    setPermission('granted');
    return true;
  }, []);

  useEffect(() => {
    if (!enabled || permission !== 'granted') return;

    const THRESHOLD = 17;
    const COOLDOWN_MS = 1100;

    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const x = acc.x ?? 0;
      const y = acc.y ?? 0;
      const z = acc.z ?? 0;
      const magnitude = Math.sqrt(x * x + y * y + z * z);

      // 静止时约 9.8 m/s²，明显晃动会超过 9.8 + THRESHOLD
      if (magnitude > 9.8 + THRESHOLD) {
        const now = Date.now();
        if (now - lastTriggerRef.current > COOLDOWN_MS) {
          lastTriggerRef.current = now;
          onShakeRef.current();
        }
      }
    };

    window.addEventListener('devicemotion', handleMotion, { passive: true });
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [enabled, permission]);

  return { permission, requestPermission };
}
