import React, { useState, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { randomBool } from '../../shared/random';
import { playJiaobeiSound } from '../../shared/audio';
import { haptics } from '../../shared/haptics';
import { useShake } from '../../shared/useShake';
import type { ToolProps } from '../types';
import { JiaobeiStage3D, type CupFace } from './JiaobeiStage3D';

type JiaobeiOutcome = 'sheng' | 'xiao' | 'yin';

interface Guidance {
  label: string;
  en: string;
  facesDesc: string;
  verdict: string;
  actionTitle: string;
  actionGuide: string;
  tone: 'positive' | 'neutral' | 'negative';
  stampColor: string;
}

function getGuidance(
  outcome: JiaobeiOutcome,
  tripleMode: boolean,
  streak: number,
  tripleDone: boolean,
  tripleBroken: boolean
): Guidance {
  if (outcome === 'sheng') {
    if (tripleDone) {
      return {
        label: '三圣圆满',
        en: 'TRIPLE ACCORD',
        facesDesc: '一阳一阴 · 连掷三圣',
        verdict: '心意与天时皆已契合，所问之事得圆满允准。',
        actionTitle: '决断建议 · 笃定前行',
        actionGuide:
          '三圣已成，不必再反复求问。按既定想法稳步推进落地即可，过程中保持初衷与耐心。',
        tone: 'positive',
        stampColor: 'border-[#C8A96E]/70 text-[#E5C88F] bg-[#C8A96E]/10',
      };
    }

    if (tripleMode && streak > 0) {
      const nextStep =
        streak === 1
          ? '初得一圣，已有佳兆。稳住心神，针对同一件事继续掷第二杯。'
          : '已连得两圣，时机渐明。深呼吸，再掷最后一杯以定乾坤。';
      return {
        label: '圣杯',
        en: `ACCORD · ${streak}/3`,
        facesDesc: `一阳一阴 · 连圣 ${streak}/3`,
        verdict: '初显允准之意，当前方向顺遂可行。',
        actionTitle: `决断建议 · 续掷第 ${streak + 1} 杯`,
        actionGuide: nextStep,
        tone: 'positive',
        stampColor: 'border-[#B64232]/80 text-[#E67B6B] bg-[#B64232]/15',
      };
    }

    return {
      label: '圣杯',
      en: 'SHENG BEI · ACCORD',
      facesDesc: '一阳一阴 · 阴阳相合',
      verdict: '允准吉利，所问之事顺遂可行。',
      actionTitle: '决断建议 · 顺势定案',
      actionGuide:
        '若是日常小事，此刻即可拍板行动；若涉及重大抉择（换工作、大额决定等），可开启上方「三圣杯」连掷三圣以进一步确证。',
      tone: 'positive',
      stampColor: 'border-[#B64232]/80 text-[#E67B6B] bg-[#B64232]/15',
    };
  }

  if (outcome === 'xiao') {
    return {
      label: '笑杯',
      en: 'XIAO BEI · UNCLEAR',
      facesDesc: '两阳朝上 · 笑而不语',
      verdict: tripleBroken
        ? '连圣中断。此事尚存变数或问法未明。'
        : '时机未明，或你心中其实早有倾向，只是想再求印证。',
      actionTitle: '决断建议 · 聚焦重问',
      actionGuide:
        '莫急于下结论。请把问题收窄为一个清晰的「是/否」问句（例如明确具体时间或唯一选项），静心片刻后重新再掷。',
      tone: 'neutral',
      stampColor: 'border-[#C8A96E]/60 text-[#D8BC83] bg-[#C8A96E]/10',
    };
  }

  return {
    label: '阴杯',
    en: 'YIN BEI · PAUSE',
    facesDesc: '两阴朝上 · 盖杯示警',
    verdict: tripleBroken
      ? '连圣中断。当前方案恐有隐患，宜暂缓行事。'
      : '否定或时机未至，当前方案暗藏阻力。',
    actionTitle: '决断建议 · 暂缓换策',
    actionGuide:
      '建议先搁置或放弃当前选项。切忌因不甘心而对同一问题反复硬掷；若仍想推进，请调整方案细节或换个时机再问。',
    tone: 'negative',
    stampColor: 'border-stone-500/60 text-stone-300 bg-stone-500/10',
  };
}

function getOutcome(left: CupFace, right: CupFace): JiaobeiOutcome {
  if (left !== right) return 'sheng';
  return left === 'flat' ? 'xiao' : 'yin';
}

export const JiaobeiTool: React.FC<ToolProps> = ({
  soundEnabled,
  shakeEnabled,
  onRecord,
  onIsland,
  presetQuestion,
  onConsumePreset,
}) => {
  const [leftFace, setLeftFace] = useState<CupFace>('convex');
  const [rightFace, setRightFace] = useState<CupFace>('flat');
  const [tossTrigger, setTossTrigger] = useState(0);
  const [tossing, setTossing] = useState(false);

  const [outcome, setOutcome] = useState<JiaobeiOutcome | null>(null);
  const [question, setQuestion] = useState('');
  const [overlayExpanded, setOverlayExpanded] = useState(true);

  React.useEffect(() => {
    if (presetQuestion) {
      setQuestion(presetQuestion);
      onConsumePreset?.();
    }
  }, [presetQuestion, onConsumePreset]);

  const [tripleMode, setTripleMode] = useState(false);
  const [streak, setStreak] = useState(0);
  const [tripleDone, setTripleDone] = useState(false);
  const [tripleBroken, setTripleBroken] = useState(false);

  const pendingResultRef = useRef<{
    res: JiaobeiOutcome;
    nextStreak: number;
    isTripleDone: boolean;
    isBroken: boolean;
  } | null>(null);

  const handleToss = useCallback(() => {
    if (tossing) return;

    const nextLeft: CupFace = randomBool() ? 'flat' : 'convex';
    const nextRight: CupFace = randomBool() ? 'flat' : 'convex';
    const res = getOutcome(nextLeft, nextRight);

    let nextStreak = streak;
    let isTripleDone = false;
    let isBroken = false;

    if (tripleMode) {
      const baseStreak = tripleDone ? 0 : streak;
      if (tripleDone) {
        setStreak(0);
        setTripleDone(false);
        setTripleBroken(false);
      }
      if (res === 'sheng') {
        nextStreak = baseStreak + 1;
        if (nextStreak >= 3) isTripleDone = true;
      } else {
        isBroken = baseStreak > 0;
        nextStreak = 0;
      }
    }

    pendingResultRef.current = { res, nextStreak, isTripleDone, isBroken };
    setLeftFace(nextLeft);
    setRightFace(nextRight);
    setTossing(true);
    setTossTrigger((n) => n + 1);
    haptics.light();
    onIsland?.({ mode: 'loading', shortLabel: '起掷', title: '诚心起掷', tone: 'vermilion' });
  }, [tossing, tripleMode, streak, tripleDone, onIsland]);

  const handleLand = useCallback(() => {
    playJiaobeiSound(soundEnabled);
  }, [soundEnabled]);

  const handleSettled = useCallback(() => {
    const pending = pendingResultRef.current;
    if (!pending) {
      setTossing(false);
      return;
    }

    setOutcome(pending.res);
    setStreak(pending.nextStreak);
    setTripleDone(pending.isTripleDone);
    setTripleBroken(pending.isBroken);
    setTossing(false);
    setOverlayExpanded(true);

    if (pending.isTripleDone || pending.res === 'sheng') {
      haptics.success();
    } else {
      haptics.medium();
    }

    const g = getGuidance(
      pending.res,
      tripleMode,
      pending.nextStreak,
      pending.isTripleDone,
      pending.isBroken
    );

    onIsland?.({
      mode: 'result',
      title: pending.isTripleDone ? '三圣圆满' : g.label,
      subtitle:
        tripleMode && pending.res === 'sheng'
          ? `连圣 ${pending.nextStreak}/3`
          : g.facesDesc.split(' · ')[0],
      tone:
        pending.res === 'sheng'
          ? pending.isTripleDone
            ? 'gold'
            : 'vermilion'
          : pending.res === 'xiao'
            ? 'gold'
            : 'silver',
      durationMs: 2500,
    });

    onRecord({
      toolId: 'jiaobei',
      toolName: '掷圣杯',
      resultLabel: pending.isTripleDone ? '三圣杯' : g.label,
      resultBadge:
        tripleMode && pending.res === 'sheng'
          ? `${pending.nextStreak}/3`
          : undefined,
      tone: g.tone,
      question: question.trim() || undefined,
      detail: g.actionTitle,
    });
  }, [tripleMode, question, onRecord, onIsland]);

  useShake(handleToss, shakeEnabled);

  const toggleTripleMode = () => {
    if (tossing) return;
    setTripleMode((v) => !v);
    setStreak(0);
    setTripleDone(false);
    setTripleBroken(false);
    setOutcome(null);
    pendingResultRef.current = null;
  };

  const resetTripleProgress = () => {
    if (tossing) return;
    setStreak(0);
    setTripleDone(false);
    setTripleBroken(false);
    setOutcome(null);
    pendingResultRef.current = null;
  };

  const guidance = outcome
    ? getGuidance(outcome, tripleMode, streak, tripleDone, tripleBroken)
    : null;

  return (
    <div className="relative h-full min-h-0 overflow-hidden flex flex-col w-full max-w-md mx-auto">
      {/* 顶部极简问事栏与三圣杯微开关（固定不滚动） */}
      <div className="shrink-0 z-10 px-6 pt-1 pb-1 flex items-center justify-between gap-4">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={36}
          placeholder="默念所问之事…"
          className="flex-1 min-w-0 bg-transparent border-b border-stone-700/60 focus:border-[#C8A96E]/70 pb-1.5 text-sm text-[#EFE9DC] placeholder:text-stone-500 focus:outline-none transition-colors"
        />

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTripleMode}
            className={`px-2 py-0.5 text-xs tracking-[0.12em] border transition-colors cursor-pointer ${
              tripleMode
                ? 'border-[#C8A96E]/70 bg-[#C8A96E]/15 text-[#E8CE96]'
                : 'border-stone-800 text-stone-400 hover:text-stone-200 hover:border-stone-700'
            }`}
          >
            三圣杯
          </button>
          {tripleMode && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 border border-[#C8A96E]/35 bg-[#15120F]">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((idx) => (
                  <span
                    key={idx}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      streak >= idx
                        ? 'bg-[#E2C27D] shadow-[0_0_6px_rgba(226,194,125,0.85)]'
                        : 'bg-stone-700/90'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-medium tabular-nums text-[#E8CE96]">
                {streak}/3
              </span>
              {streak > 0 && (
                <button
                  type="button"
                  onClick={resetTripleProgress}
                  aria-label="重置三圣杯计数"
                  title="重置计数"
                  className="text-stone-400 hover:text-[#E8CE96] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 中央撑满竖屏的沉浸 3D 桃木圣杯案台（布局永不跳动，四周留白舒展） */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleToss}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') handleToss();
        }}
        className="relative flex-1 min-h-0 w-full cursor-pointer select-none"
      >
        <JiaobeiStage3D
          leftFace={leftFace}
          rightFace={rightFace}
          tossTrigger={tossTrigger}
          onLand={handleLand}
          onSettled={handleSettled}
        />

        {/* 投掷中的水墨提示 */}
        {tossing && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 text-center">
            <span className="font-serif-cn text-xs tracking-[0.4em] text-[#C8A96E]/85 animate-pulse">
              诚 心 起 掷
            </span>
          </div>
        )}

        {/* 落定后的悬浮结果浮层（直接叠浮在案台下半部，可轻盖部分圣杯，完全不占整体布局高度） */}
        {guidance && !tossing && (
          <div
            className="absolute inset-x-5 bottom-3 z-20 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#14110F]/86 backdrop-blur-md border border-[#C8A96E]/35 shadow-[0_14px_36px_rgba(0,0,0,0.58)] px-4 py-3 space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`shrink-0 font-serif-cn text-sm font-semibold tracking-[0.2em] px-2.5 py-0.5 border ${guidance.stampColor}`}
                  >
                    {guidance.label}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] tracking-[0.14em] text-stone-300 truncate">
                      {guidance.facesDesc}
                    </p>
                    <p className="text-[9.5px] tracking-[0.16em] text-stone-500 uppercase truncate">
                      {guidance.en}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOverlayExpanded((v) => !v)}
                  aria-label={overlayExpanded ? '收起悬浮解析' : '展开悬浮解析'}
                  className="shrink-0 p-1 text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
                >
                  {overlayExpanded ? (
                    <ChevronDown className="w-4 h-4" />
                  ) : (
                    <ChevronUp className="w-4 h-4" />
                  )}
                </button>
              </div>

              {overlayExpanded && (
                <div className="space-y-2 text-[12.5px] leading-relaxed border-t border-stone-800/80 pt-2.5">
                  <p className="text-[#EFE9DC]">{guidance.verdict}</p>
                  <div className="border-l-2 border-[#C8A96E]/55 pl-3 py-0.5">
                    <p className="text-[11px] tracking-[0.15em] text-[#DFC186] mb-0.5">
                      {guidance.actionTitle}
                    </p>
                    <p className="text-[11.5px] text-stone-300/90 leading-relaxed">
                      {guidance.actionGuide}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 底部固定投掷主操作区（始终紧贴底栏上方，单手大拇指顺手触达） */}
      <div className="shrink-0 z-10 px-6 pt-2 pb-3.5 border-t border-stone-800/70">
        <div className="flex flex-col items-center gap-2">
          <p className="text-[11px] tracking-[0.14em] text-stone-500">
            {shakeEnabled
              ? '默念所问 · 轻触案台或晃动手机起掷'
              : '默念所问 · 轻触案台或点击下方起掷'}
          </p>
          <button
            type="button"
            onClick={handleToss}
            disabled={tossing}
            className="w-full py-3 font-serif-cn text-sm tracking-[0.35em] text-[#EFE9DC] border border-[#C8A96E]/50 hover:border-[#C8A96E]/85 bg-[#C8A96E]/[0.08] hover:bg-[#C8A96E]/[0.15] active:scale-[0.99] disabled:opacity-40 transition-all cursor-pointer"
          >
            {tossing
              ? '起掷中…'
              : guidance
                ? tripleDone
                  ? '重 新 问 事'
                  : '再 掷 一 卦'
                : '掷 圣 杯'}
          </button>
        </div>
      </div>
    </div>
  );
};
