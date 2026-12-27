import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Volume2,
  VolumeX,
  Smartphone,
  Clock,
  Flame,
  Compass,
  Moon,
  Sparkles,
} from 'lucide-react';
import { TOOL_REGISTRY } from './tools/registry';
import { useHistory } from './shared/history';
import { useShake } from './shared/useShake';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import { DynamicIsland, type IslandState } from './components/DynamicIsland';
import type { IslandTriggerPayload } from './tools/types';

const TAB_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  divine: Flame,
  ziwei: Compass,
  dream: Moon,
  quiz: Sparkles,
};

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
  const [island, setIsland] = useState<IslandState>({
    visible: false,
    mode: 'result',
    title: '',
    tone: 'gold',
  });
  const islandTimerRef = useRef<number | null>(null);

  const triggerIsland = useCallback((payload: IslandTriggerPayload) => {
    if (islandTimerRef.current) {
      window.clearTimeout(islandTimerRef.current);
      islandTimerRef.current = null;
    }
    setIsland({
      visible: true,
      mode: payload.mode,
      shortLabel: payload.shortLabel,
      title: payload.title,
      subtitle: payload.subtitle,
      tone: payload.tone ?? 'gold',
    });

    if (payload.mode === 'result') {
      const wait = payload.durationMs ?? 2800;
      islandTimerRef.current = window.setTimeout(() => {
        setIsland((prev) => ({ ...prev, visible: false }));
      }, wait);
    }
  }, []);

  const dismissIsland = useCallback(() => {
    if (islandTimerRef.current) {
      window.clearTimeout(islandTimerRef.current);
      islandTimerRef.current = null;
    }
    setIsland((prev) => ({ ...prev, visible: false }));
  }, []);

  useEffect(() => {
    return () => {
      if (islandTimerRef.current) window.clearTimeout(islandTimerRef.current);
    };
  }, []);

  const { records, addRecord, clearHistory } = useHistory();
  const { requestPermission } = useShake(() => {}, false);

  useEffect(() => {
    try {
      localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0');
    } catch {
      // ignore
    }
  }, [soundEnabled]);

  const activeTool =
    TOOL_REGISTRY.find((t) => t.id === activeToolId) ?? TOOL_REGISTRY[0];
  const ActiveComponent = activeTool.Component;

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
    <div className="h-[100dvh] overflow-hidden flex flex-col altar-backdrop altar-grain text-[#EFE9DC]">
      <DynamicIsland island={island} onDismiss={dismissIsland} />
      <PwaUpdatePrompt />

      {/* 极简透明顶栏（固定顶部，灵动岛大卡展开时自动丝滑隐退让位） */}
      <header
        className={`relative z-30 shrink-0 w-full max-w-md mx-auto px-5 safe-header pb-2.5 flex items-center justify-between transition-opacity duration-200 ${
          island.visible && island.mode === 'result'
            ? 'opacity-0 pointer-events-none'
            : 'opacity-100'
        }`}
      >
        <div className="flex items-baseline gap-2.5 pl-1">
          <h1 className="font-serif-cn text-[22px] font-semibold tracking-[0.26em] text-[#F2ECE0]">
            顺意
          </h1>
          <span className="text-[10px] tracking-[0.24em] uppercase text-[#C8A96E]/70">
            Accord
          </span>
        </div>

        <div className="flex items-center gap-1">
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

      {/* 独立可滚动主内容区（仅中间内容滚动，顶栏与底栏始终固定） */}
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col">
        <ActiveComponent
          soundEnabled={soundEnabled}
          shakeEnabled={shakeEnabled}
          onRecord={addRecord}
          onIsland={triggerIsland}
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

      {/* 固定 4 栏底部主导航（始终钉在屏幕底部安全区，图标+宋体克制舒展） */}
      <nav
        aria-label="主导航"
        className="relative z-30 shrink-0 w-full bg-[#0C0B0A]/94 backdrop-blur-md border-t border-stone-800/80 safe-nav"
      >
        <div
          className="w-full max-w-md mx-auto px-4 pt-2 grid"
          style={{ gridTemplateColumns: `repeat(${TOOL_REGISTRY.length}, minmax(0, 1fr))` }}
        >
          {TOOL_REGISTRY.map((tool) => {
            const active = tool.id === activeTool.id;
            const Icon = TAB_ICONS[tool.id];
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveToolId(tool.id)}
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
        </div>
      </nav>

      <HistoryDrawer
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        records={records}
        onClear={clearHistory}
      />
    </div>
  );
};

export default App;
