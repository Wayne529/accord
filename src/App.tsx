import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Volume2, VolumeX, Smartphone, Clock } from 'lucide-react';
import { TOOL_REGISTRY } from './tools/registry';
import { useHistory } from './shared/history';
import { useShake } from './shared/useShake';
import { HistoryDrawer } from './components/HistoryDrawer';
import { PwaUpdatePrompt } from './components/PwaUpdatePrompt';
import { DynamicPill, type PillState } from './components/DynamicPill';
import type { PillTriggerPayload } from './tools/types';

const SOUND_KEY = 'shunyi_sound_v1';

export const App: React.FC = () => {
  const [activeToolId, setActiveToolId] = useState<string>(TOOL_REGISTRY[0].id);
  const [presetQuestion, setPresetQuestion] = useState<string | undefined>(undefined);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      return saved === null ? true : saved === '1';
    } catch {
      return true;
    }
  });
  const [shakeEnabled, setShakeEnabled] = useState<boolean>(false);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [pill, setPill] = useState<PillState>({
    visible: false,
    mode: 'result',
    title: '',
    tone: 'gold',
  });
  const pillTimerRef = useRef<number | null>(null);

  const showPill = useCallback((payload: PillTriggerPayload) => {
    if (pillTimerRef.current) {
      window.clearTimeout(pillTimerRef.current);
      pillTimerRef.current = null;
    }
    setPill({
      visible: true,
      mode: payload.mode,
      title: payload.title,
      subtitle: payload.subtitle,
      tone: payload.tone ?? 'gold',
    });

    if (payload.mode === 'result') {
      const wait = payload.durationMs ?? 2400;
      pillTimerRef.current = window.setTimeout(() => {
        setPill((prev) => ({ ...prev, visible: false }));
      }, wait);
    }
  }, []);

  const dismissPill = useCallback(() => {
    if (pillTimerRef.current) {
      window.clearTimeout(pillTimerRef.current);
      pillTimerRef.current = null;
    }
    setPill((prev) => ({ ...prev, visible: false }));
  }, []);

  useEffect(() => {
    return () => {
      if (pillTimerRef.current) window.clearTimeout(pillTimerRef.current);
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
      showPill({ mode: 'result', title: '摇一摇已关闭', tone: 'silver', durationMs: 1600 });
      return;
    }
    const granted = await requestPermission();
    if (granted) {
      setShakeEnabled(true);
      showPill({
        mode: 'result',
        title: '摇一摇已开启',
        subtitle: '晃动手机即可起掷',
        tone: 'gold',
        durationMs: 2200,
      });
    } else {
      showPill({
        mode: 'result',
        title: '未开启摇一摇',
        subtitle: '当前设备不支持或未授权',
        tone: 'silver',
        durationMs: 2400,
      });
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col altar-backdrop altar-grain text-[#EFE9DC]">
      <DynamicPill pill={pill} onDismiss={dismissPill} />
      <PwaUpdatePrompt />

      {/* 极简透明顶栏（完整避开 iOS 灵动岛/状态栏并扩大触控热区） */}
      <header className="relative z-30 w-full max-w-md mx-auto px-5 safe-header pb-2.5 flex items-center justify-between">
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
            onClick={() => {
              setSoundEnabled((v) => {
                const next = !v;
                showPill({
                  mode: 'result',
                  title: next ? '音效已开启' : '已静音',
                  tone: next ? 'gold' : 'silver',
                  durationMs: 1500,
                });
                return next;
              });
            }}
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

      {/* 主内容区 */}
      <main className="flex-1 flex flex-col">
        <ActiveComponent
          soundEnabled={soundEnabled}
          shakeEnabled={shakeEnabled}
          onRecord={addRecord}
          onPill={showPill}
          presetQuestion={presetQuestion}
          onConsumePreset={() => setPresetQuestion(undefined)}
          onNavigateTool={(toolId, nextQuestion) => {
            if (nextQuestion) setPresetQuestion(nextQuestion);
            setActiveToolId(toolId);
          }}
        />
      </main>

      {/* 极简底部器物切换栏（自适应模块数量，暖金细线指示，避开 iOS 底部横条） */}
      <nav
        aria-label="器物切换"
        className="relative z-30 w-full max-w-md mx-auto px-3 pt-1 safe-nav"
      >
        <div
          className="grid border-t border-stone-800/80 pt-2"
          style={{ gridTemplateColumns: `repeat(${TOOL_REGISTRY.length}, minmax(0, 1fr))` }}
        >
          {TOOL_REGISTRY.map((tool) => {
            const active = tool.id === activeTool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => setActiveToolId(tool.id)}
                className="relative py-2 flex flex-col items-center gap-1.5 cursor-pointer group"
              >
                <span
                  className={`font-serif-cn text-[12.5px] tracking-[0.14em] whitespace-nowrap transition-colors ${
                    active
                      ? 'text-[#EFE9DC]'
                      : 'text-stone-500 group-hover:text-stone-300'
                  }`}
                >
                  {TOOL_REGISTRY.length >= 5 ? tool.shortName : tool.name}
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
