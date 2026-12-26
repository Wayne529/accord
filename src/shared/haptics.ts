/**
 * 移动端震动反馈封装（Android 生效，iOS 自动静默忽略）
 */

export function vibrate(pattern: number | number[] = 18) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported environments
    }
  }
}

export const haptics = {
  light: () => vibrate(14),
  medium: () => vibrate([18, 36, 22]),
  success: () => vibrate([16, 45, 24, 45, 32]),
};
