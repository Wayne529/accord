import React, { useState, useEffect } from 'react';
import {
  Volume2,
  VolumeX,
  Smartphone,
  Clock,
  Flame,
  CalendarDays,
  Compass,
  Sun,
  Moon,
  Sparkles,
  Monitor,
  LayoutGrid,
  Layers,
  Bell,
  BookMarked,
  ScrollText,
  FlameKindling,
} from 'lucide-react';
import { TOOL_REGISTRY } from './tools/registry';
import { useHistory } from './shared/history';
import { useShake } from './shared/useShake';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import { InstallPwaModal, usePwaInstall } from './components/InstallPwaModal';

const TAB_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  divine: Flame,
  almanac: CalendarDays,
  tarot: Layers,
  ziwei: Compass,
  zodiac: Sun,
  dream: Moon,
  muyu: Bell,
  answers: BookMarked,
  bazi: ScrollText,
  stoic: FlameKindling,
  quiz: Sparkles,
};

const PRIMARY_TOOL_IDS = ['divine', 'ziwei', 'tarot', 'quiz'] as const;
const MORE_TOOL_IDS = ['bazi', 'zodiac', 'almanac', 'dream', 'muyu', 'answers', 'stoic'] as const;

const SOUND_KEY = 'shunyi_sound_v1';

export const App: React.FC = () => {
  const [activeToolId, setActiveToolId] = useState<string>(TOOL_REGISTRY[0].id);
  const [presetQuestion, setPresetQuestion] = useState<string | undefined>(undefined);
  const [presetSubTool, setPresetSubTool] = useState<string | undefined>(undefined);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [shakeEnabled, setShakeEnabled] = useState<boolean>(false);
  const [shakeHint, setShakeHint] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [installModalOpen, setInstallModalOpen] = useState<boolean>(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState<boolean>(false);

  const { canNativeInstall, isStandalone, triggerNativeInstall } = usePwaInstall();
  const { records, addRecord, clearHistory } = useHistory();
  const { requestPermission } = useShake(() => {}, false);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0');
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  // iOS 桌面 PWA 独立模式标记（配合 CSS 100lvh 彻底消除底部空白区）
  useEffect(() => {
    const isIosStandalone =
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;
    if (isIosStandalone) {
      document.documentElement.classList.add('ios-standalone');
    }
    return () => {
      document.documentElement.classList.remove('ios-standalone');
    };
  }, []);

  const activeTool =
    TOOL_REGISTRY.find((t) => t.id === activeToolId) ?? TOOL_REGISTRY[0];
  const ActiveComponent = activeTool.Component;

  const primaryTools = PRIMARY_TOOL_IDS.map(
    (id) => TOOL_REGISTRY.find((t) => t.id === id)!
  ).filter(Boolean);
  const moreTools = MORE_TOOL_IDS.map(
    (id) => TOOL_REGISTRY.find((t) => t.id === id)!
  ).filter(Boolean);
  const activeMoreTool = moreTools.find((t) => t.id === activeTool.id);

  const handleToggleShake = async () => {
    if (shakeEnabled) {
      setShakeEnabled(false);
      setShakeHint(null);
      return;
    }
    const granted = await requestPermission();
    if (granted) {
      setShakeEnabled(true);
      setShakeHint(null);
    } else {
      setShakeHint('当前设备不支持或未授予摇一摇权限');
      window.setTimeout(() => setShakeHint(null), 2600);
    }
  };

  return (
    <div className="app-shell relative altar-backdrop altar-grain text-[#EFE9DC]">
      <PwaUpdatePrompt />

      {/* 极简透明顶栏（固定顶部） */}
      <header className="relative z-30 shrink-0 w-full max-w-md mx-auto px-5 safe-header pb-2 flex items-center justify-between">
        <div className="flex items-baseline gap-2.5 pl-1">
          <h1 className="font-serif-cn text-[22px] font-semibold tracking-[0.26em] text-[#F2ECE0]">
            顺意
          </h1>
          <span className="text-[10px] tracking-[0.24em] uppercase text-[#C8A96E]/70">
            Accord
          </span>
        </div>

        <div className="flex items-center gap-1">
          {!isStandalone && (
            <button
              type="button"
              onClick={async () => {
                if (canNativeInstall) {
                  await triggerNativeInstall();
                } else {
                  setInstallModalOpen(true);
                }
              }}
              aria-label="添加到手机桌面"
              title="添加到手机桌面"
              className="p-2 text-stone-300 hover:text-[#DFC186] transition-colors cursor-pointer"
            >
              <Monitor className="w-[19px] h-[19px] stroke-[1.6]" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? '关闭音效' : '开启音效'}
            className={`p-2 transition-colors cursor-pointer ${
              soundEnabled
                ? 'text-stone-300 hover:text-[#DFC186]'
                : 'text-stone-600 hover:text-stone-400'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="w-[19px] h-[19px] stroke-[1.6]" />
            ) : (
              <VolumeX className="w-[19px] h-[19px] stroke-[1.6]" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleShake}
            aria-label={shakeEnabled ? '关闭摇一摇' : '开启摇一摇'}
            className={`p-2 transition-colors cursor-pointer ${
              shakeEnabled
                ? 'text-[#DFC186]'
                : 'text-stone-500 hover:text-stone-300'
            }`}
          >
            <Smartphone className="w-[19px] h-[19px] stroke-[1.6]" />
          </button>

          <button
            type="button"
            onClick={() => setHistoryOpen(true)}
            aria-label="查看历史记录"
            className="relative p-2 text-stone-300 hover:text-[#DFC186] transition-colors cursor-pointer"
          >
            <Clock className="w-[19px] h-[19px] stroke-[1.6]" />
            {records.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#C8A96E]" />
            )}
          </button>
        </div>
      </header>

      {shakeHint && (
        <div className="shrink-0 w-full max-w-md mx-auto px-6 pb-2">
          <div className="text-center text-[11px] tracking-[0.12em] py-1.5 border border-[#C8A96E]/30 text-[#DFC186]">
            {shakeHint}
          </div>
        </div>
      )}

      {/* 主内容区：问卦、紫微与塔罗锁定全屏高度，内部独立滚动，底栏与主按钮固定不动 */}
      <main
        className={
          activeTool.id === 'divine' ||
          activeTool.id === 'ziwei' ||
          activeTool.id === 'tarot' ||
          activeTool.id === 'muyu' ||
          activeTool.id === 'answers' ||
          activeTool.id === 'stoic'
            ? 'flex-1 min-h-0 overflow-hidden flex flex-col'
            : 'flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col'
        }
      >
        <ActiveComponent
          soundEnabled={soundEnabled}
          shakeEnabled={shakeEnabled}
          onRecord={addRecord}
          presetQuestion={presetQuestion}
          presetSubTool={presetSubTool}
          onConsumePreset={() => {
            setPresetQuestion(undefined);
            setPresetSubTool(undefined);
          }}
          onNavigateTool={(toolId, nextQuestion) => {
            if (nextQuestion) setPresetQuestion(nextQuestion);
            if (toolId === 'jiaobei' || toolId === 'coin' || toolId === 'lots') {
              setPresetSubTool(toolId);
              setActiveToolId('divine');
            } else {
              setActiveToolId(toolId);
            }
          }}
        />
      </main>

      {/* 「更多」聚合菜单浮层（紧贴底栏上方展开，轻点遮罩关闭） */}
      {moreMenuOpen && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMoreMenuOpen(false)}
          />
          <div
            className="relative z-10 w-full max-w-md mx-auto px-4"
            style={{ marginBottom: 'calc(64px + max(env(safe-area-inset-bottom, 0px), 10px))' }}
          >
            <div className="animate-fade-up border border-[#C8A96E]/40 bg-[#14110F]/96 backdrop-blur-md shadow-[0_-16px_48px_rgba(0,0,0,0.75)] p-3 space-y-2">
              <div className="flex items-center justify-between px-1 pb-1 border-b border-stone-800/80">
                <span className="font-serif-cn text-[11px] tracking-[0.22em] text-[#C8A96E]">
                  更多灵器与典籍
                </span>
                <span className="text-[10px] text-stone-500">轻触切换</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {moreTools.map((tool) => {
                  const Icon = TAB_ICONS[tool.id];
                  const isCurrent = tool.id === activeTool.id;
                  return (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => {
                        setActiveToolId(tool.id);
                        setMoreMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 p-3 border text-left transition-all cursor-pointer ${
                        isCurrent
                          ? 'border-[#C8A96E]/75 bg-[#C8A96E]/15 text-[#F4EFE4]'
                          : 'border-stone-800/90 bg-[#110F0D] text-stone-300 hover:border-[#C8A96E]/45 hover:text-[#F4EFE4]'
                      }`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isCurrent ? 'text-[#E8CE96]' : 'text-[#C8A96E]/75'
                          }`}
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-serif-cn text-xs font-semibold tracking-[0.16em]">
                          {tool.name}
                        </p>
                        <p className="text-[10px] text-stone-500 truncate mt-0.5">
                          {tool.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 固定 5 栏底部主导航（4 核心主栏 + 1 聚合「更多」项，始终钉在屏幕底部安全区） */}
      <nav
        aria-label="主导航"
        className="relative z-50 shrink-0 w-full bg-[#0C0B0A]/94 backdrop-blur-md border-t border-stone-800/80 safe-nav"
      >
        <div className="w-full max-w-md mx-auto px-4 pt-2 grid grid-cols-5">
          {primaryTools.map((tool) => {
            const active = tool.id === activeTool.id && !moreMenuOpen;
            const Icon = TAB_ICONS[tool.id];
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setActiveToolId(tool.id);
                }}
                className="relative py-1 flex flex-col items-center gap-1 cursor-pointer group"
              >
                {Icon && (
                  <Icon
                    className={`w-[18px] h-[18px] stroke-[1.5] transition-colors ${
                      active
                        ? 'text-[#DFC186]'
                        : 'text-stone-500 group-hover:text-stone-300'
                    }`}
                  />
                )}
                <span
                  className={`font-serif-cn text-[11.5px] tracking-[0.2em] whitespace-nowrap transition-colors ${
                    active
                      ? 'text-[#F2ECE0]'
                      : 'text-stone-500 group-hover:text-stone-300'
                  }`}
                >
                  {tool.shortName}
                </span>
                <span
                  className={`h-[1.5px] transition-all duration-300 ${
                    active ? 'w-5 bg-[#C8A96E]' : 'w-0 bg-transparent'
                  }`}
                />
              </button>
            );
          })}

          {/* 第 5 栏：聚合项「更多」（点击展开黄历/解梦等，选中聚合内模块时高亮并显示当前名） */}
          {(() => {
            const moreActive = Boolean(activeMoreTool) || moreMenuOpen;
            const ActiveMoreIcon = activeMoreTool ? TAB_ICONS[activeMoreTool.id] : LayoutGrid;
            return (
              <button
                type="button"
                onClick={() => setMoreMenuOpen((v) => !v)}
                aria-expanded={moreMenuOpen}
                aria-label="展开更多功能"
                className="relative py-1 flex flex-col items-center gap-1 cursor-pointer group"
              >
                <ActiveMoreIcon
                  className={`w-[18px] h-[18px] stroke-[1.5] transition-colors ${
                    moreActive
                      ? 'text-[#DFC186]'
                      : 'text-stone-500 group-hover:text-stone-300'
                  }`}
                />
                <span
                  className={`font-serif-cn text-[11.5px] tracking-[0.2em] whitespace-nowrap transition-colors ${
                    moreActive
                      ? 'text-[#F2ECE0]'
                      : 'text-stone-500 group-hover:text-stone-300'
                  }`}
                >
                  {activeMoreTool ? activeMoreTool.shortName : '更多'}
                </span>
                <span
                  className={`h-[1.5px] transition-all duration-300 ${
                    moreActive ? 'w-5 bg-[#C8A96E]' : 'w-0 bg-transparent'
                  }`}
                />
              </button>
            );
          })()}
        </div>
      </nav>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        records={records}
        onClear={clearHistory}
      />

      <InstallPwaModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        canNativeInstall={canNativeInstall}
        onTriggerNative={triggerNativeInstall}
      />
    </div>
  );
};

export default App;
