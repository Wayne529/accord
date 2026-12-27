import React, { useEffect, useState } from 'react';
import { Share, PlusSquare, Smartphone, X, CheckCircle2 } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(false);
  const [installedJustNow, setInstalledJustNow] = useState<boolean>(false);

  useEffect(() => {
    const checkStandalone = () => {
      const nav = window.navigator as Navigator & { standalone?: boolean };
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean(nav.standalone)
      );
    };
    setIsStandalone(checkStandalone());

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setDeferredPrompt(null);
      setInstalledJustNow(true);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const triggerNativeInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
      setInstalledJustNow(true);
      return true;
    }
    return true;
  };

  return {
    canNativeInstall: Boolean(deferredPrompt),
    isStandalone,
    installedJustNow,
    triggerNativeInstall,
  };
}

interface InstallPwaModalProps {
  open: boolean;
  onClose: () => void;
  canNativeInstall: boolean;
  onTriggerNative: () => void;
}

export const InstallPwaModal: React.FC<InstallPwaModalProps> = ({
  open,
  onClose,
  canNativeInstall,
  onTriggerNative,
}) => {
  if (!open) return null;

  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isIOS = /iPhone|iPad|iPod/i.test(ua);
  const isWeChat = /MicroMessenger/i.test(ua);
  const isSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  const base = import.meta.env.BASE_URL;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/72 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-sm animate-fade-up border border-[#C8A96E]/45 bg-[#151210]/98 p-5 pb-[max(1.4rem,env(safe-area-inset-bottom))] space-y-4 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="flex items-start justify-between gap-3 border-b border-stone-800/80 pb-3.5">
          <div className="flex items-center gap-3">
            <img
              src={`${base}apple-touch-icon.png`}
              alt="顺意桌面图标"
              className="w-11 h-11 rounded-xl border border-[#C8A96E]/40 object-cover shrink-0"
            />
            <div>
              <h3 className="font-serif-cn text-sm font-semibold tracking-[0.18em] text-[#F4EFE4]">
                添加「顺意」到手机桌面
              </h3>
              <p className="text-[11px] text-stone-400 mt-0.5">
                全屏沉浸体验 · 支持离线使用 · 无需应用商店
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="p-1 text-stone-500 hover:text-stone-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {canNativeInstall ? (
          <div className="space-y-3">
            <p className="text-xs text-stone-300 leading-relaxed">
              当前浏览器支持一键安装到主屏幕，安装后即可像原生 App 一样从桌面直接全屏打开。
            </p>
            <button
              type="button"
              onClick={() => {
                onTriggerNative();
                onClose();
              }}
              className="w-full py-3 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.26em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 transition-colors cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-[#E8CE96]" />
              <span>立即添加到桌面</span>
            </button>
          </div>
        ) : isWeChat ? (
          <div className="space-y-2.5 text-xs text-stone-300 leading-relaxed">
            <p className="text-[#E8CE96] font-medium">微信内无法直接添加到桌面</p>
            <p>
              1. 点击右上角「···」菜单，选择 <strong>「在默认浏览器 / Safari 中打开」</strong>；
            </p>
            <p>
              2. 打开后再点击页面顶部的「添加到桌面」按钮按指引操作即可。
            </p>
          </div>
        ) : isIOS ? (
          <div className="space-y-3 text-xs text-stone-300 leading-relaxed">
            {!isSafari && (
              <p className="text-amber-300/90 bg-amber-950/35 border border-amber-500/30 px-3 py-2 text-[11px]">
                建议复制当前网址在系统自带的 <strong>Safari 浏览器</strong> 中打开以获得最佳全屏桌面体验。
              </p>
            )}
            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <span className="shrink-0 w-5 h-5 rounded-full border border-[#C8A96E]/55 text-[#E8CE96] text-[11px] flex items-center justify-center mt-0.5">
                  1
                </span>
                <p>
                  点击 Safari 底部工具栏中间的{' '}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-stone-700 bg-stone-900 text-[#EFE9DC]">
                    <Share className="w-3 h-3 text-[#DFC186]" />
                    分享
                  </span>{' '}
                  按钮
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="shrink-0 w-5 h-5 rounded-full border border-[#C8A96E]/55 text-[#E8CE96] text-[11px] flex items-center justify-center mt-0.5">
                  2
                </span>
                <p>
                  向下轻滑菜单，点击{' '}
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-stone-700 bg-stone-900 text-[#EFE9DC]">
                    <PlusSquare className="w-3 h-3 text-[#DFC186]" />
                    添加到主屏幕
                  </span>{' '}
                  → 点击右上角「添加」即可
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 text-xs text-stone-300 leading-relaxed">
            <p className="inline-flex items-center gap-1.5 text-[#E8CE96]">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>通过浏览器菜单即可快速添加：</span>
            </p>
            <p>
              · <strong>手机浏览器</strong>：点击浏览器底部或右上角菜单 → 选择「添加到主屏幕 / 安装应用」；
            </p>
            <p>
              · <strong>电脑 Chrome / Edge</strong>：点击地址栏最右侧的安装图标即可生成独立桌面应用。
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2 text-xs text-stone-400 hover:text-stone-200 border border-stone-800 transition-colors cursor-pointer"
        >
          我知道了
        </button>
      </div>
    </div>
  );
};
