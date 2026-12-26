import React, { useState, useRef } from 'react';
import { Moon, Sparkles, Copy, Check, ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  DREAM_MOODS,
  HOT_DREAM_TAGS,
  analyzeDream,
  type DreamMood,
  type DreamAnalysis,
} from './dreamData';
import { playMagicWhisperSound } from '../../shared/audio';
import { haptics } from '../../shared/haptics';
import type { ToolProps } from '../types';

export const DreamTool: React.FC<ToolProps> = ({
  soundEnabled,
  onRecord,
  onPill,
  onNavigateTool,
}) => {
  const [dreamText, setDreamText] = useState('');
  const [mood, setMood] = useState<DreamMood>('calm');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<DreamAnalysis | null>(null);
  const [copied, setCopied] = useState(false);

  const timerRef = useRef<number | null>(null);

  const handleTagClick = (tag: string) => {
    setDreamText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return `梦见${tag}`;
      if (trimmed.includes(tag)) return prev;
      return `${trimmed}，还有${tag}`;
    });
  };

  const handleAnalyze = () => {
    const clean = dreamText.trim();
    if (!clean || analyzing) return;

    setAnalyzing(true);
    haptics.light();
    playMagicWhisperSound(soundEnabled);
    onPill?.({
      mode: 'loading',
      title: '观梦起象',
      subtitle: '解析潜意识与古意',
      tone: 'gold',
    });

    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      const res = analyzeDream(clean, mood);
      setAnalysis(res);
      setAnalyzing(false);
      haptics.medium();

      onPill?.({
        mode: 'result',
        title: res.headline,
        subtitle: res.matchedSymbols.length > 0 ? `命中 ${res.matchedSymbols.length} 个意象` : '潜意识观心',
        tone: res.omen === '吉兆' ? 'gold' : res.omen === '警示' ? 'vermilion' : 'silver',
        durationMs: 2600,
      });

      onRecord({
        toolId: 'dream',
        toolName: '解梦占卜',
        resultLabel: res.headline,
        resultBadge: res.omen,
        tone: res.tone,
        question: clean.slice(0, 32),
        detail: res.moodNote,
      });
    }, 680);
  };

  const handleCopy = async () => {
    if (!analysis) return;
    try {
      await navigator.clipboard.writeText(analysis.copyText);
      setCopied(true);
      onPill?.({
        mode: 'result',
        title: '已复制解梦记录',
        subtitle: '可粘贴给 AI 进一步深解',
        tone: 'gold',
        durationMs: 2000,
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleVerifyWithJiaobei = () => {
    if (!analysis || !onNavigateTool) return;
    const summary = dreamText.trim().slice(0, 18);
    onNavigateTool('jiaobei', `此梦「${summary}」是否为吉兆`);
  };

  const omenBadgeStyle = (omen: DreamAnalysis['omen']) => {
    if (omen === '吉兆') return 'border-[#C8A96E]/75 text-[#E8CE96] bg-[#C8A96E]/12';
    if (omen === '转机') return 'border-emerald-600/60 text-emerald-300 bg-emerald-950/40';
    if (omen === '警示') return 'border-[#B64232]/80 text-[#E88172] bg-[#B64232]/15';
    return 'border-stone-500/60 text-stone-300 bg-stone-500/10';
  };

  return (
    <div className="flex flex-col flex-1 w-full max-w-md mx-auto px-5 pt-2 pb-4 gap-4 overflow-y-auto">
      {/* 顶部标题 */}
      <div className="flex items-center justify-between border-b border-stone-800/80 pb-2.5">
        <div className="flex items-center gap-2">
          <Moon className="w-4 h-4 text-[#DFC186]" />
          <h2 className="font-serif-cn text-base tracking-[0.22em] text-[#F2ECE0]">
            夜梦占卜
          </h2>
        </div>
        <span className="text-[11px] tracking-[0.12em] text-stone-500">
          周公古意 × 潜意识
        </span>
      </div>

      {/* 输入与情绪区 */}
      {!analysis ? (
        <div className="flex-1 flex flex-col justify-between gap-4 animate-fade-up">
          <div className="space-y-4">
            {/* 梦境描述输入框 */}
            <div className="space-y-1.5">
              <textarea
                rows={4}
                value={dreamText}
                onChange={(e) => setDreamText(e.target.value)}
                maxLength={240}
                placeholder="写下你昨晚的梦境片段（例如：梦见掉牙、在海里游泳、遇到故人或被追赶）…"
                className="w-full resize-none bg-[#141210]/85 border border-stone-800/90 focus:border-[#C8A96E]/65 p-3.5 text-sm leading-relaxed text-[#EFE9DC] placeholder:text-stone-500 focus:outline-none transition-colors"
              />
              <div className="flex items-center justify-between text-[11px] text-stone-500">
                <span>支持多意象混合解析</span>
                <span className="tabular-nums">{dreamText.length}/240</span>
              </div>
            </div>

            {/* 常见梦境快捷意象 */}
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.14em] text-stone-400">常见梦境意象</p>
              <div className="flex flex-wrap gap-1.5">
                {HOT_DREAM_TAGS.map((tag) => {
                  const active = dreamText.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleTagClick(tag)}
                      className={`text-xs px-2.5 py-1 border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A96E]/75 text-[#E8CE96] bg-[#C8A96E]/12'
                          : 'border-stone-800/90 text-stone-400 hover:text-stone-200 hover:border-stone-700 bg-[#12100E]/70'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 醒后体感情绪 */}
            <div className="space-y-2">
              <p className="text-[11px] tracking-[0.14em] text-stone-400">醒后体感情绪</p>
              <div className="grid grid-cols-2 gap-2">
                {DREAM_MOODS.map((m) => {
                  const active = mood === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMood(m.id)}
                      className={`text-left px-3 py-2 border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C8A96E]/75 bg-[#C8A96E]/12 text-[#E8CE96]'
                          : 'border-stone-800/90 bg-[#12100E]/70 text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      <span className="text-xs font-medium block">{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!dreamText.trim() || analyzing}
            className="w-full py-3.5 font-serif-cn text-sm tracking-[0.32em] text-[#EFE9DC] border border-[#C8A96E]/55 bg-[#C8A96E]/12 hover:bg-[#C8A96E]/22 disabled:opacity-35 active:scale-[0.99] transition-all cursor-pointer inline-flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-[#DFC186]" />
            <span>{analyzing ? '观梦起象中…' : '观 梦 解 象'}</span>
          </button>
        </div>
      ) : (
        /* 解梦结果详批 */
        <div className="space-y-4 pb-2 animate-fade-up">
          {/* 定调总览卡 */}
          <div className="border border-[#C8A96E]/40 bg-gradient-to-b from-[#1B1612]/95 to-[#12100E]/95 p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-serif-cn text-xs font-semibold tracking-[0.16em] px-2 py-0.5 border ${omenBadgeStyle(
                      analysis.omen
                    )}`}
                  >
                    {analysis.omen}
                  </span>
                  <h3 className="font-serif-cn text-base font-semibold tracking-[0.14em] text-[#F4EFE4]">
                    {analysis.headline}
                  </h3>
                </div>
                <p className="text-[11px] text-stone-400">{analysis.moodNote}</p>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="shrink-0 inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-[#DFC186] px-2 py-1 border border-stone-800 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-300">已复制</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>复制</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs text-stone-200 leading-relaxed pt-1 border-t border-stone-800/70">
              {analysis.overallReading}
            </p>
          </div>

          {/* 命中意象：周公古意 × 潜意识心理双视角 */}
          {analysis.matchedSymbols.length > 0 && (
            <section className="space-y-2.5">
              <h4 className="font-serif-cn text-xs tracking-[0.18em] text-[#E8CE96]">
                梦境意象双维拆解
              </h4>
              {analysis.matchedSymbols.map((sym) => (
                <div
                  key={sym.id}
                  className="border border-stone-800/90 bg-[#13110F]/90 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif-cn text-sm font-semibold tracking-[0.16em] text-[#F2ECE0]">
                      {sym.name}
                    </span>
                    <span className="text-[10px] text-stone-500">
                      {sym.category}象 · {sym.omen}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs leading-relaxed">
                    <p className="text-stone-300">
                      <strong className="text-[#DFC186] font-medium">周公古意：</strong>
                      {sym.zhougong}
                    </p>
                    <p className="text-stone-400">
                      <strong className="text-stone-200 font-medium">潜意识映照：</strong>
                      {sym.psychology}
                    </p>
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* 醒后行动建议 */}
          <section className="border-l-2 border-[#C8A96E]/55 pl-3 py-1 space-y-1.5 bg-[#C8A96E]/[0.03]">
            <h4 className="text-[11px] tracking-[0.16em] text-[#DFC186] font-medium">
              醒后运势与行动建议
            </h4>
            {analysis.actionItems.map((item, idx) => (
              <p key={idx} className="text-xs text-stone-300 leading-relaxed">
                · {item}
              </p>
            ))}
          </section>

          {/* 底部联动操作：掷圣杯印证 + 再解一梦 */}
          <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between gap-2">
            {onNavigateTool ? (
              <button
                type="button"
                onClick={handleVerifyWithJiaobei}
                className="inline-flex items-center gap-1 text-xs tracking-[0.1em] text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
              >
                <span>掷圣杯问此梦吉凶</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={() => {
                setAnalysis(null);
                setDreamText('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-serif-cn tracking-[0.2em] text-[#DFC186] border border-[#C8A96E]/50 bg-[#C8A96E]/10 px-4 py-1.5 hover:bg-[#C8A96E]/20 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>再解一梦</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
