import React from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';

/**
 * PWA 自动检测新版本提示条：
 * 后续发布新玄学玩法时，手机端打开会轻提示刷新，无需重新安装
 */
export const PwaUpdatePrompt: React.FC = () => {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className="fixed safe-toast-top left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-stone-900/95 dark:bg-stone-100/95 text-stone-50 dark:text-stone-900 px-4 py-3 shadow-xl flex items-center justify-between gap-3 backdrop-blur-md">
      <div className="flex items-center gap-2.5 text-xs">
        <RefreshCw className="w-4 h-4 shrink-0" />
        <span>发现「顺意」新版本，点击即可更新</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="text-xs font-semibold px-3 py-1 rounded-full bg-[#B83B2A] text-white"
        >
          更新
        </button>
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          aria-label="忽略更新"
          className="p-1 opacity-70 hover:opacity-100"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
