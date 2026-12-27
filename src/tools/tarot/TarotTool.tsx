import React, { useState, useMemo, useRef } from 'react';
import {
  Shuffle,
  RotateCcw,
  Sparkles,
  Copy,
  Check,
  Eye,
  BookOpen,
  Maximize2,
  HelpCircle,
  Download,
  Share2,
  X,
} from 'lucide-react';
import type { ToolProps } from '../types';
import {
  MAJOR_ARCANA,
  TAROT_SPREADS,
  buildSpreadSummary,
  type TarotSpreadId,
  type DrawnTarotCard,
} from './tarotData';
import { TarotCardFace, TarotCardBackArt } from './TarotCardFace';
import { generateTarotPoster } from './tarotPoster';
import { haptics } from '../../shared/haptics';
import {
  playTarotShuffleSound,
  playTarotDrawSound,
  playTarotFlipSound,
  playTarotFlipAllSound,
  playTarotBrushTickSound,
} from '../../shared/audio';
import { randomInt } from '../../shared/random';

function shuffleDeck() {
  const deck = [...MAJOR_ARCANA];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export const TarotTool: React.FC<ToolProps> = ({ soundEnabled, onRecord }) => {
  const [spreadId, setSpreadId] = useState<TarotSpreadId>('three_time');
  const [allowReversed, setAllowReversed] = useState(true);
  const [question, setQuestion] = useState('');

  const [phase, setPhase] = useState<'setup' | 'pick' | 'reading' | 'summary'>('setup');
  const [showCompendium, setShowCompendium] = useState(false);
  const [shuffling, setShuffling] = useState(false);
  const [deck, setDeck] = useState(() => shuffleDeck());
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [drawn, setDrawn] = useState<DrawnTarotCard[]>([]);
  const [cardSheetIdx, setCardSheetIdx] = useState<number | null>(null);
  const [zoomedItem, setZoomedItem] = useState<DrawnTarotCard | null>(null);
  const [copied, setCopied] = useState(false);
  const [savingPoster, setSavingPoster] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [reshufflingFan, setReshufflingFan] = useState(false);
  const [rouletteIdx, setRouletteIdx] = useState<number | null>(null);
  const [lastDealtSlot, setLastDealtSlot] = useState<number | null>(null);
  const [showSpreadRules, setShowSpreadRules] = useState(false);
  const [heroShowcaseId, setHeroShowcaseId] = useState<number>(17); // 默认居中聚焦「星星」
  const fanRef = useRef<HTMLDivElement | null>(null);
  const [focusedFanIdx, setFocusedFanIdx] = useState<number>(10);

  const handleFanScroll = () => {
    const el = fanRef.current;
    if (!el) return;
    const centerX = el.scrollLeft + el.clientWidth / 2;
    const children = el.children;
    let closest = focusedFanIdx;
    let minDist = Infinity;
    for (let i = 0; i < children.length; i++) {
      const child = children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - centerX);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }
    if (closest !== focusedFanIdx) {
      setFocusedFanIdx(closest);
    }
  };

  const base = import.meta.env.BASE_URL;
  const spread =
    TAROT_SPREADS.find((s) => s.id === spreadId) ?? TAROT_SPREADS[1];

  const handleStartShuffle = () => {
    haptics.light();
    playTarotShuffleSound(soundEnabled);
    setShuffling(true);
    setPickedIndices([]);
    setDrawn([]);
    setCardSheetIdx(null);
    window.setTimeout(() => {
      setDeck(shuffleDeck());
      setShuffling(false);
      setPhase('pick');
    }, 650);
  };

  const handlePickFromFan = (deckIdx: number) => {
    if (pickedIndices.includes(deckIdx)) return;
    if (pickedIndices.length >= spread.count) return;
    if (rouletteIdx !== null) return;

    haptics.medium();
    playTarotDrawSound(soundEnabled);
    const slotNum = pickedIndices.length;
    const nextPicked = [...pickedIndices, deckIdx];
    setPickedIndices(nextPicked);
    setLastDealtSlot(slotNum);
    window.setTimeout(() => setLastDealtSlot(null), 650);

    if (nextPicked.length === spread.count) {
      const nextDrawn: DrawnTarotCard[] = nextPicked.map((dIdx, posIdx) => ({
        position: spread.positions[posIdx],
        card: deck[dIdx],
        reversed: allowReversed ? randomInt(0, 99) < 35 : false,
        revealed: false,
      }));
      setDrawn(nextDrawn);
      window.setTimeout(() => {
        setPhase('reading');
      }, 620);
    }
  };

  const handleReshuffleInPick = () => {
    if (reshufflingFan || rouletteIdx !== null) return;
    haptics.light();
    playTarotShuffleSound(soundEnabled);
    setReshufflingFan(true);
    setPickedIndices([]);
    window.setTimeout(() => {
      setDeck(shuffleDeck());
      setReshufflingFan(false);
    }, 520);
  };

  const handleMagicRoulettePick = () => {
    if (rouletteIdx !== null || reshufflingFan) return;
    if (pickedIndices.length >= spread.count) return;
    const available = deck
      .map((_, i) => i)
      .filter((i) => !pickedIndices.includes(i));
    if (available.length === 0) return;

    haptics.light();
    let ticks = 0;
    const totalTicks = 7;
    const timer = window.setInterval(() => {
      const randChoice = available[randomInt(0, available.length - 1)];
      setRouletteIdx(randChoice);
      playTarotBrushTickSound(soundEnabled);
      ticks += 1;
      if (ticks >= totalTicks) {
        window.clearInterval(timer);
        const finalChoice = available[randomInt(0, available.length - 1)];
        setRouletteIdx(null);
        // 直接落入当前空槽
        haptics.medium();
        playTarotDrawSound(soundEnabled);
        const slotNum = pickedIndices.length;
        const nextPicked = [...pickedIndices, finalChoice];
        setPickedIndices(nextPicked);
        setLastDealtSlot(slotNum);
        window.setTimeout(() => setLastDealtSlot(null), 650);

        if (nextPicked.length === spread.count) {
          const nextDrawn: DrawnTarotCard[] = nextPicked.map((dIdx, posIdx) => ({
            position: spread.positions[posIdx],
            card: deck[dIdx],
            reversed: allowReversed ? randomInt(0, 99) < 35 : false,
            revealed: false,
          }));
          setDrawn(nextDrawn);
          window.setTimeout(() => {
            setPhase('reading');
          }, 620);
        }
      }
    }, 70);
  };

  const recordIfAllRevealed = (nextDrawn: DrawnTarotCard[]) => {
    if (nextDrawn.every((d) => d.revealed)) {
      const summaryLabel = nextDrawn
        .map((d) => `${d.card.name}${d.reversed ? '(逆)' : ''}`)
        .join(' · ');
      onRecord({
        toolId: 'tarot',
        toolName: `塔罗·${spread.name}`,
        resultLabel: summaryLabel,
        tone: 'positive',
        question: question.trim() || undefined,
        detail: buildSpreadSummary(nextDrawn),
      });
    }
  };

  const handleRevealOne = (idx: number) => {
    const target = drawn[idx];
    if (!target) return;
    // 若已翻开，轻触弹出可关闭的单牌详批抽屉，绝不影响 3D 牌阵布局
    if (target.revealed) {
      setCardSheetIdx(idx);
      return;
    }

    haptics.medium();
    playTarotFlipSound(soundEnabled);
    const next = drawn.map((item, i) =>
      i === idx ? { ...item, revealed: true } : item
    );
    setDrawn(next);
    recordIfAllRevealed(next);
  };

  const handleRevealAll = () => {
    haptics.success();
    const unrevealedCount = drawn.filter((d) => !d.revealed).length;
    playTarotFlipAllSound(soundEnabled, unrevealedCount || drawn.length);
    const next = drawn.map((item) => ({ ...item, revealed: true }));
    setDrawn(next);
    recordIfAllRevealed(next);
  };

  const allRevealed = drawn.length > 0 && drawn.every((d) => d.revealed);
  const spreadSummary = useMemo(
    () => (allRevealed ? buildSpreadSummary(drawn) : ''),
    [allRevealed, drawn]
  );

  const handleCopyReading = async () => {
    if (!allRevealed) return;
    const lines = [
      `【顺意 · 经典韦特塔罗 · ${spread.name}】`,
      question.trim() ? `所问之事：${question.trim()}` : '',
      ...drawn.map(
        (d) =>
          `· ${d.position.label}：${d.card.numeral} ${d.card.name}（${d.reversed ? '逆位' : '正位'}）— ${
            d.reversed ? d.card.reversedMeaning : d.card.uprightMeaning
          }`
      ),
      `综合启示：${spreadSummary}`,
    ].filter(Boolean);
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCreatePoster = async () => {
    if (!allRevealed || savingPoster) return;
    setSavingPoster(true);
    try {
      const url = await generateTarotPoster({
        spread,
        drawn,
        summary: spreadSummary,
        question: question.trim() || undefined,
      });
      setPosterUrl(url);
    } finally {
      setSavingPoster(false);
    }
  };

  const handleShareOrDownloadPoster = async () => {
    if (!posterUrl) return;
    const filename = `accord-tarot-${spread.id}.png`;
    try {
      const resp = await fetch(posterUrl);
      const blob = await resp.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: `顺意塔罗 · ${spread.name}`,
        });
        return;
      }
    } catch {
      // fallback download
    }
    const a = document.createElement('a');
    a.href = posterUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const cardSheetItem = cardSheetIdx !== null ? drawn[cardSheetIdx] ?? null : null;

  return (
    <div className="h-full min-h-0 overflow-hidden flex flex-col w-full max-w-md mx-auto px-4 pt-1">
      {/* 顶部标题 + 22 牌典速查 + 重起一局（固定不滚动） */}
      <div className="shrink-0 flex items-center justify-between border-b border-stone-800/80 pb-2 mb-3">
        <div className="flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#DFC186]" />
          <span className="font-serif-cn text-sm tracking-[0.2em] text-[#F2ECE0]">
            韦特塔罗占卜
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCompendium((v) => !v)}
            className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 border transition-colors cursor-pointer ${
              showCompendium
                ? 'border-[#C8A96E]/75 text-[#E8CE96] bg-[#C8A96E]/15'
                : 'border-stone-800 text-stone-400 hover:text-[#DFC186]'
            }`}
          >
            <BookOpen className="w-3 h-3" />
            <span>{showCompendium ? '返回占卜' : '22牌典'}</span>
          </button>

          {!showCompendium && phase !== 'setup' && (
            <button
              type="button"
              onClick={() => {
                setPhase('setup');
                setPickedIndices([]);
                setDrawn([]);
              }}
              className="inline-flex items-center gap-1 text-[11px] text-stone-400 hover:text-[#E8CE96] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>重占</span>
            </button>
          )}
        </div>
      </div>

      {/* 经典 22 张大阿卡纳图文速查牌典（独立滚动） */}
      {showCompendium ? (
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-5 space-y-3 animate-fade-up">
          <p className="text-[11px] text-stone-400">
            1909 经典韦特（Rider-Waite-Smith）大阿卡纳 22 张原版手绘插画与正逆位关键词速览：
          </p>
          <div className="space-y-2.5">
            {MAJOR_ARCANA.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-3 p-2.5 border border-stone-800/85 bg-[#13100E]/95"
              >
                <img
                  src={`${base}tarot/${c.id}.jpg`}
                  alt={c.name}
                  loading="lazy"
                  className="w-14 h-24 rounded-[3px] object-cover border border-[#C8A96E]/45 shrink-0"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-serif-cn text-sm font-semibold text-[#F4EFE4] tracking-[0.12em]">
                      {c.numeral} · {c.name}
                    </span>
                    <span className="text-[10px] text-stone-500">
                      {c.astro} · {c.element}
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-300 leading-relaxed">
                    <span className="text-[#DFC186] mr-1">正位</span>
                    {c.uprightKeywords.join(' · ')}
                  </p>
                  <p className="text-[11px] text-stone-400 leading-relaxed">
                    <span className="text-purple-300/85 mr-1">逆位</span>
                    {c.reversedKeywords.join(' · ')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* 阶段 1：主视图以 1909 韦特塔罗实体扇面为主角，下方紧凑 5 方格选牌阵 + 规则弹窗 + 固定底部洗牌按钮 */}
          {phase === 'setup' && (() => {
            const heroCards = [
              { id: 0, rot: '-26deg', tx: '-104px', ty: '24px', z: 1 },
              { id: 2, rot: '-13deg', tx: '-54px', ty: '8px', z: 2 },
              { id: 17, rot: '0deg', tx: '0px', ty: '-6px', z: 5 },
              { id: 19, rot: '13deg', tx: '54px', ty: '8px', z: 3 },
              { id: 21, rot: '26deg', tx: '104px', ty: '24px', z: 1 },
            ];
            const focusedHero =
              MAJOR_ARCANA.find((c) => c.id === heroShowcaseId) ?? MAJOR_ARCANA[17];
            const shortNames: Record<TarotSpreadId, string> = {
              single: '单张',
              three_time: '时间流',
              choice: '二选一',
              love_mirror: '爱情阵',
              five_cross: '五牌阵',
            };

            return (
              <div className="flex-1 min-h-0 flex flex-col overflow-hidden animate-fade-up">
                {/* 上半主视觉：大画幅 1909 韦特塔罗沉浸舞台（可点选任意牌欣赏牌意微光） */}
                <div className="relative flex-1 min-h-[240px] flex flex-col items-center justify-between border border-[#C8A96E]/28 bg-gradient-to-b from-[#18130E] via-[#100C09] to-[#0A0807] px-4 py-4 overflow-hidden">
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_46%,rgba(200,169,110,0.2),transparent_72%)]" />
                  <svg
                    viewBox="0 0 260 260"
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 opacity-[0.13] animate-arcane-cw"
                    aria-hidden="true"
                  >
                    <circle cx="130" cy="130" r="122" fill="none" stroke="#C8A96E" strokeWidth="0.9" strokeDasharray="3 6" />
                    <circle cx="130" cy="130" r="94" fill="none" stroke="#DFC186" strokeWidth="0.6" />
                  </svg>

                  <div className="relative z-10 w-full flex items-center justify-between text-[10px] tracking-[0.2em] text-[#C8A96E]/75 uppercase">
                    <span>RIDER-WAITE · 1909</span>
                    <span>22 MAJOR ARCANA</span>
                  </div>

                  {/* 居中大尺寸悬浮五牌扇 */}
                  <div className="relative z-10 flex-1 w-full flex items-center justify-center my-2">
                    {heroCards.map((p, i) => {
                      const isFocused = p.id === heroShowcaseId;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setHeroShowcaseId(p.id)}
                          aria-label={MAJOR_ARCANA[p.id]?.name}
                          className="absolute transition-all duration-500 cursor-pointer focus:outline-none"
                          style={{
                            transform: isFocused
                              ? `translate(${p.tx}, calc(${p.ty} - 14px)) rotate(${p.rot}) scale(1.08)`
                              : `translate(${p.tx}, ${p.ty}) rotate(${p.rot})`,
                            zIndex: isFocused ? 10 : p.z,
                          }}
                        >
                          <div
                            className="animate-tarot-float"
                            style={{ animationDelay: `${-i * 0.9}s` }}
                          >
                            <div
                              className={`p-[2.5px] rounded-[5px] transition-shadow ${
                                isFocused
                                  ? 'bg-gradient-to-b from-[#F7E2AF] via-[#C8A96E] to-[#E6C580] shadow-[0_14px_34px_rgba(0,0,0,0.9),0_0_24px_rgba(200,169,110,0.45)]'
                                  : 'bg-[#C8A96E]/65 shadow-[0_12px_28px_rgba(0,0,0,0.85)]'
                              }`}
                            >
                              <img
                                src={`${base}tarot/${p.id}.jpg`}
                                alt={MAJOR_ARCANA[p.id]?.name ?? ''}
                                className="w-[82px] h-[142px] sm:w-[90px] sm:h-[156px] rounded-[3.5px] object-cover"
                              />
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* 当前聚焦牌的古典神谕微览 */}
                  <div className="relative z-10 text-center space-y-0.5 max-w-[300px]">
                    <p className="font-serif-cn text-xs tracking-[0.2em] text-[#F2D59B]">
                      {focusedHero.numeral} · {focusedHero.name}
                      <span className="text-[10px] text-stone-400 ml-2 font-sans tracking-[0.12em]">
                        {focusedHero.astro} · {focusedHero.element}
                      </span>
                    </p>
                    <p className="text-[11px] text-stone-400 truncate">
                      「{focusedHero.uprightKeywords.join(' · ')}」{focusedHero.actionTip}
                    </p>
                  </div>
                </div>

                {/* 下半紧凑控制区：问事输入 + 5 方格牌阵选择 + 规则弹窗入口 */}
                <div className="shrink-0 pt-3 space-y-3">
                  <input
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    maxLength={40}
                    placeholder="默念所问之事（选填）…"
                    className="w-full bg-transparent border-b border-stone-700 focus:border-[#C8A96E] pb-1.5 text-sm text-[#EFE9DC] placeholder:text-stone-500 focus:outline-none"
                  />

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-stone-400 tracking-[0.14em]">选择牌阵</span>
                      <button
                        type="button"
                        onClick={() => setShowSpreadRules(true)}
                        className="inline-flex items-center gap-1 text-[#DFC186] hover:text-[#F5E1B8] transition-colors cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>玩法与规则</span>
                      </button>
                    </div>

                    {/* 5 格方格牌阵选择器 */}
                    <div className="grid grid-cols-5 gap-1.5">
                      {TAROT_SPREADS.map((s) => {
                        const active = s.id === spreadId;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setSpreadId(s.id)}
                            className={`py-2 px-1 border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                              active
                                ? 'border-[#C8A96E]/85 bg-[#C8A96E]/18 text-[#F5E1B8] shadow-[inset_0_0_12px_rgba(200,169,110,0.16)]'
                                : 'border-stone-800/90 bg-[#12100E] text-stone-400 hover:border-stone-700 hover:text-stone-200'
                            }`}
                          >
                            <span className="font-serif-cn text-[11.5px] font-medium tracking-[0.06em] whitespace-nowrap">
                              {shortNames[s.id]}
                            </span>
                            <span
                              className={`text-[9.5px] tabular-nums ${
                                active ? 'text-[#DFC186]' : 'text-stone-500'
                              }`}
                            >
                              {s.count}张
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 底部绝对固定起占主操作区（永不滚动） */}
                <div className="shrink-0 pt-3 pb-3.5 mt-3 space-y-2 border-t border-stone-800/80">
                  <div className="flex items-center justify-between text-xs">
                    <label className="inline-flex items-center gap-2 text-stone-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowReversed}
                        onChange={(e) => setAllowReversed(e.target.checked)}
                        className="accent-[#C8A96E]"
                      />
                      <span>启用正逆位占卜</span>
                    </label>
                    <span className="text-[11px] text-stone-500 truncate max-w-[160px]">
                      {spread.name} · {spread.count}张牌
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartShuffle}
                    disabled={shuffling}
                    className="w-full py-3.5 inline-flex items-center justify-center gap-2 font-serif-cn text-sm tracking-[0.3em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/16 hover:bg-[#C8A96E]/26 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <Shuffle className={`w-4 h-4 text-[#E8CE96] ${shuffling ? 'animate-spin' : ''}`} />
                    <span>{shuffling ? '正在静心洗牌…' : '静心洗牌 · 展开牌扇'}</span>
                  </button>
                </div>
              </div>
            );
          })()}

          {/* 阶段 2：全屏沉浸式占卜桌（丰满双环星盘祭坛 + 无遮挡阻尼聚焦选牌长廊 + 底部固定按钮） */}
          {phase === 'pick' && (
            <div className="flex-1 min-h-0 flex flex-col justify-between overflow-hidden animate-fade-up">
              {/* 上半区：星月占卜祭坛与大尺寸牌阵落位槽 */}
              <div className="relative flex-1 min-h-0 flex flex-col items-center justify-between border border-[#C8A96E]/28 bg-gradient-to-b from-[#18130E] via-[#100C09] to-[#0B0908] px-3 py-4 overflow-hidden">
                {/* 暖金星云聚光 + 双环反向旋转星盘法阵 */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_52%,rgba(200,169,110,0.18),transparent_72%)]" />
                <svg
                  viewBox="0 0 300 300"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 opacity-[0.16] animate-arcane-cw"
                  aria-hidden="true"
                >
                  <circle cx="150" cy="150" r="138" fill="none" stroke="#C8A96E" strokeWidth="1" strokeDasharray="3 6" />
                  <circle cx="150" cy="150" r="118" fill="none" stroke="#DFC186" strokeWidth="0.65" />
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <line
                      key={deg}
                      x1="150"
                      y1="14"
                      x2="150"
                      y2="28"
                      stroke="#DFC186"
                      strokeWidth="0.9"
                      transform={`rotate(${deg} 150 150)`}
                    />
                  ))}
                </svg>
                <svg
                  viewBox="0 0 300 300"
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 opacity-[0.12] animate-arcane-ccw"
                  aria-hidden="true"
                >
                  <circle cx="150" cy="150" r="110" fill="none" stroke="#DFC186" strokeWidth="0.8" strokeDasharray="12 6 2 6" />
                </svg>

                {/* 顶部牌阵信息与进度指示 */}
                <div className="relative z-10 w-full flex items-center justify-between text-[10px] tracking-[0.16em] text-[#C8A96E]/80 px-1">
                  <span>✦ {spread.name}</span>
                  <span className="tabular-nums">
                    已感应 {pickedIndices.length} / {spread.count}
                  </span>
                </div>

                {/* 中央引导与大尺寸落位卡槽 */}
                <div className="relative z-10 flex flex-col items-center gap-4 my-auto">
                  <div className="text-center space-y-1">
                    <p className="font-serif-cn text-[15px] tracking-[0.2em] text-[#F5DC9F]">
                      {pickedIndices.length < spread.count
                        ? `静心感应 · 抽取第 ${pickedIndices.length + 1} / ${spread.count} 张牌`
                        : '牌阵已成 · 正在开启星盘…'}
                    </p>
                    <p className="text-[11px] text-stone-400">
                      {spread.positions[Math.min(pickedIndices.length, spread.count - 1)]?.label} ·{' '}
                      {spread.positions[Math.min(pickedIndices.length, spread.count - 1)]?.hint}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {spread.positions.map((pos, idx) => {
                      const filled = idx < pickedIndices.length;
                      const isNext = idx === pickedIndices.length;
                      const justDealt = lastDealtSlot === idx;
                      const slotSize =
                        spread.count === 1
                          ? 'w-28 h-48'
                          : spread.count === 5
                            ? 'w-[58px] h-[98px]'
                            : 'w-[86px] h-[146px]';

                      return (
                        <div key={pos.key} className="flex flex-col items-center gap-1.5">
                          <div className={`relative ${slotSize} flex items-center justify-center`}>
                            {justDealt && (
                              <span className="pointer-events-none absolute -inset-2 rounded-lg border border-[#F2D59B] animate-tarot-spark" />
                            )}
                            {filled ? (
                              <div className="w-full h-full animate-tarot-deal">
                                <TarotCardBackArt compact />
                              </div>
                            ) : (
                              <div
                                className={`w-full h-full rounded-[7px] border border-dashed flex flex-col items-center justify-center gap-1.5 transition-all ${
                                  isNext
                                    ? 'border-[#DFC186]/85 bg-[#C8A96E]/12 shadow-[0_0_24px_rgba(200,169,110,0.26)] animate-pulse'
                                    : 'border-stone-700/75 bg-black/30'
                                }`}
                              >
                                <span
                                  className={`text-sm ${
                                    isNext ? 'text-[#F5DC9F]' : 'text-stone-600'
                                  }`}
                                >
                                  ✦
                                </span>
                                <span className="text-[10px] text-stone-400 font-serif-cn">
                                  第 {idx + 1} 位
                                </span>
                              </div>
                            )}
                          </div>
                          <span
                            className={`text-[10.5px] font-serif-cn tracking-[0.12em] ${
                              filled
                                ? 'text-[#E8CE96]'
                                : isNext
                                  ? 'text-[#F4EFE4]'
                                  : 'text-stone-500'
                            }`}
                          >
                            {pos.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 底部微光提示 */}
                <p className="relative z-10 text-[10px] tracking-[0.18em] text-stone-500">
                  {question.trim() ? `默念：${question.trim()}` : '保持呼吸平稳，随直觉落指'}
                </p>
              </div>

              {/* 中下区：带阻尼吸附与居中 3D 抬升特效的 22 张选牌长廊（四周留足净空，绝不裁切遮挡） */}
              <div className="shrink-0 pt-1 pb-2 space-y-1">
                <div
                  ref={fanRef}
                  onScroll={handleFanScroll}
                  className="flex items-center overflow-x-auto no-scrollbar snap-x snap-mandatory px-[38%] pt-7 pb-6"
                  style={{
                    scrollBehavior: 'smooth',
                    WebkitOverflowScrolling: 'touch',
                    perspective: '900px',
                  }}
                >
                  {deck.map((card, idx) => {
                    const pickedOrder = pickedIndices.indexOf(idx);
                    const isPicked = pickedOrder >= 0;
                    const isRoulette = rouletteIdx === idx;
                    const delta = idx - focusedFanIdx;
                    const absDelta = Math.abs(delta);
                    const isCenterFocus = absDelta === 0 && !isPicked;

                    // 滑动阻尼 3D 景深曲线：居中牌抬升放大发亮，两侧顺滑弧落微倾
                    const yShift = isRoulette
                      ? -18
                      : isPicked
                        ? -16
                        : isCenterFocus
                          ? -14
                          : Math.min(14, absDelta * 3.2);
                    const scale = isRoulette
                      ? 1.12
                      : isPicked
                        ? 0.85
                        : isCenterFocus
                          ? 1.09
                          : Math.max(0.92, 1 - absDelta * 0.025);
                    const rotY = Math.max(-22, Math.min(22, -delta * 5));
                    const rotZ = Math.max(-6, Math.min(6, delta * 1.1));

                    return (
                      <button
                        key={card.id}
                        type="button"
                        disabled={isPicked || reshufflingFan}
                        onClick={() => handlePickFromFan(idx)}
                        style={{
                          marginLeft: idx === 0 ? 0 : -18,
                          transform: reshufflingFan
                            ? `translateY(${idx % 2 === 0 ? -12 : 10}px) rotate(${idx % 2 === 0 ? -5 : 5}deg) scale(0.92)`
                            : `translateY(${yShift}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg) scale(${scale})`,
                          opacity: isPicked ? 0.2 : 1,
                          zIndex: isRoulette ? 50 : isCenterFocus ? 40 : 30 - Math.min(25, absDelta),
                          transitionTimingFunction: 'cubic-bezier(0.22, 1.15, 0.36, 1)',
                        }}
                        className={`snap-center shrink-0 w-[68px] h-[116px] rounded-[7px] transition-all duration-300 relative ${
                          isRoulette
                            ? 'ring-2 ring-[#F5DC9F] shadow-[0_0_28px_rgba(242,213,155,0.78)]'
                            : isCenterFocus
                              ? 'ring-1 ring-[#DFC186]/80 shadow-[0_14px_30px_rgba(0,0,0,0.85),0_0_18px_rgba(200,169,110,0.38)] cursor-pointer'
                              : isPicked
                                ? 'cursor-default'
                                : 'cursor-pointer'
                        }`}
                      >
                        <TarotCardBackArt compact />
                      </button>
                    );
                  })}
                </div>
                <p className="text-center text-[10.5px] tracking-[0.14em] text-stone-500">
                  ← 左右滑动感应阻尼牌廊，点击居中亮起之牌抽取 →
                </p>
              </div>

              {/* 底部固定互动按钮条（永不滚动） */}
              <div className="shrink-0 pt-2 pb-3.5 border-t border-stone-800/80 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleReshuffleInPick}
                  disabled={reshufflingFan || rouletteIdx !== null}
                  className="px-4 py-2.5 inline-flex items-center justify-center gap-1.5 text-xs text-stone-300 hover:text-[#E8CE96] border border-stone-800 hover:border-[#C8A96E]/50 disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                >
                  <Shuffle className={`w-3.5 h-3.5 ${reshufflingFan ? 'animate-spin' : ''}`} />
                  <span>再洗一次</span>
                </button>
                <button
                  type="button"
                  onClick={handleMagicRoulettePick}
                  disabled={
                    reshufflingFan ||
                    rouletteIdx !== null ||
                    pickedIndices.length >= spread.count
                  }
                  className="flex-1 py-2.5 inline-flex items-center justify-center gap-1.5 font-serif-cn text-xs tracking-[0.24em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/16 hover:bg-[#C8A96E]/26 active:scale-[0.99] disabled:opacity-40 transition-all cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E8CE96]" />
                  <span>
                    {rouletteIdx !== null ? '星芒牵引中…' : '灵犀代抽一张'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* 阶段 3：空中 3D 悬浮翻牌舞台（翻牌与查看单牌抽屉均 0px 不影响当前布局） */}
          {phase === 'reading' && (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden animate-fade-up">
              <div className="flex-1 min-h-0 flex flex-col pb-2">
                {question.trim() && (
                  <p className="shrink-0 text-xs text-center text-stone-400 mb-2">
                    所问：<span className="text-[#EFE9DC]">{question.trim()}</span>
                  </p>
                )}

                {/* 始终撑满整屏的 3D 悬浮牌阵舞台（无论翻开几张，布局纹丝不动） */}
                <div
                  className="relative flex-1 min-h-0 border border-[#C8A96E]/25 bg-gradient-to-b from-[#17120E]/95 via-[#0F0C09]/95 to-[#090807] px-3 py-5 overflow-hidden flex flex-col items-center justify-between"
                  style={{ perspective: '1100px' }}
                >
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_50%_48%,rgba(200,169,110,0.16),transparent_72%)]" />
                  <svg
                    viewBox="0 0 280 280"
                    className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 opacity-[0.12] animate-arcane-ccw"
                    aria-hidden="true"
                  >
                    <circle cx="140" cy="140" r="126" fill="none" stroke="#C8A96E" strokeWidth="0.9" strokeDasharray="4 7" />
                    <circle cx="140" cy="140" r="88" fill="none" stroke="#DFC186" strokeWidth="0.6" />
                  </svg>

                  {/* 3 张牌：始终保持满屏立体圣三角错落悬浮 */}
                  {spread.count === 3 ? (
                    <div
                      className="relative z-10 flex-1 w-full flex flex-col items-center justify-center gap-2.5"
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      <div className="w-full flex items-center justify-center gap-7">
                        {[0, 1].map((idx) => {
                          const item = drawn[idx];
                          if (!item) return null;
                          const pose =
                            idx === 0
                              ? 'rotateY(14deg) rotateZ(-6deg) translateY(8px)'
                              : 'rotateY(-14deg) rotateZ(6deg) translateY(-6px)';
                          const floatDelay = `${-idx * 1.3}s`;
                          return (
                            <div
                              key={item.position.key}
                              className="flex flex-col items-center gap-1"
                              style={{ transform: pose, transformStyle: 'preserve-3d' }}
                            >
                              <span className="text-[11px] font-serif-cn tracking-[0.16em] text-[#DFC186]/90">
                                {item.position.label}
                              </span>
                              <div className="animate-tarot-float" style={{ animationDelay: floatDelay }}>
                                <TarotCardFace
                                  card={item.card}
                                  reversed={item.reversed}
                                  revealed={item.revealed}
                                  active={cardSheetIdx === idx}
                                  size="md"
                                  onClick={() => handleRevealOne(idx)}
                                />
                              </div>
                              <div
                                className="w-20 h-2 rounded-full bg-black/80 blur-[4px] animate-tarot-shadow"
                                style={{ animationDelay: floatDelay }}
                              />
                              {item.revealed && (
                                <span className="text-[10.5px] font-serif-cn text-[#F4EFE4] -mt-1">
                                  {item.card.name} · 点看牌意
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {drawn[2] && (
                        <div
                          className="flex flex-col items-center gap-1 -mt-2"
                          style={{
                            transform: 'translateZ(28px) rotateX(4deg)',
                            transformStyle: 'preserve-3d',
                          }}
                        >
                          <span className="text-[11px] font-serif-cn tracking-[0.16em] text-[#F2D59B]">
                            {drawn[2].position.label}
                          </span>
                          <div className="animate-tarot-float" style={{ animationDelay: '-2.5s' }}>
                            <TarotCardFace
                              card={drawn[2].card}
                              reversed={drawn[2].reversed}
                              revealed={drawn[2].revealed}
                              active={cardSheetIdx === 2}
                              size="md"
                              onClick={() => handleRevealOne(2)}
                            />
                          </div>
                          <div
                            className="w-24 h-2.5 rounded-full bg-black/80 blur-[5px] animate-tarot-shadow"
                            style={{ animationDelay: '-2.5s' }}
                          />
                          {drawn[2].revealed && (
                            <span className="text-[10.5px] font-serif-cn text-[#F4EFE4] -mt-1">
                              {drawn[2].card.name} · 点看牌意
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div
                      className={`relative z-10 flex-1 flex items-center justify-center ${
                        spread.count === 1
                          ? 'py-2'
                          : 'flex-wrap gap-x-4 gap-y-3 max-w-[340px]'
                      }`}
                      style={{ transformStyle: 'preserve-3d' }}
                    >
                      {drawn.map((item, idx) => {
                        const poses = [
                          'rotateY(14deg) rotateZ(-5deg) translateY(8px)',
                          'translateZ(20px) translateY(-10px)',
                          'rotateY(-14deg) rotateZ(5deg) translateY(8px)',
                          'rotateY(10deg) rotateZ(-3deg) translateY(6px)',
                          'rotateY(-10deg) rotateZ(3deg) translateY(6px)',
                        ];
                        const poseTransform =
                          spread.count === 1
                            ? 'rotateX(4deg) rotateY(-4deg)'
                            : poses[idx] ?? 'none';
                        const floatDelay = `${-idx * 1.15}s`;

                        return (
                          <div
                            key={item.position.key}
                            className="flex flex-col items-center gap-1.5"
                            style={{ transform: poseTransform, transformStyle: 'preserve-3d' }}
                          >
                            <span className="text-[10.5px] font-serif-cn tracking-[0.14em] text-[#DFC186]/90">
                              {item.position.label}
                            </span>
                            <div className="animate-tarot-float" style={{ animationDelay: floatDelay }}>
                              <TarotCardFace
                                card={item.card}
                                reversed={item.reversed}
                                revealed={item.revealed}
                                active={cardSheetIdx === idx}
                                size={spread.count === 1 ? 'lg' : 'sm'}
                                onClick={() => handleRevealOne(idx)}
                              />
                            </div>
                            <div
                              className="w-16 h-2 rounded-full bg-black/80 blur-[4px] animate-tarot-shadow"
                              style={{ animationDelay: floatDelay }}
                            />
                            {item.revealed && (
                              <span className="text-[10.5px] font-serif-cn text-[#EFE9DC] -mt-1">
                                {item.card.name}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <p className="relative z-10 shrink-0 pt-2 text-[11px] tracking-[0.16em] text-stone-400/85 font-serif-cn">
                    {allRevealed
                      ? '轻触任意牌面可看单牌详批 · 点击底部进入总体结果分析页'
                      : '轻触空中牌面逐张翻开，再点已翻开的牌查看单牌详批'}
                  </p>
                </div>
              </div>

              {/* 底部绝对固定操作按钮区（永不滚动） */}
              <div className="shrink-0 pt-2.5 pb-3.5 border-t border-stone-800/80">
                {!allRevealed ? (
                  <button
                    type="button"
                    onClick={handleRevealAll}
                    className="w-full py-3 inline-flex items-center justify-center gap-2 font-serif-cn text-sm tracking-[0.28em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/16 hover:bg-[#C8A96E]/26 active:scale-[0.99] transition-all cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-[#E8CE96]" />
                    <span>一键翻开全部牌面</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPhase('summary')}
                      className="flex-1 py-3 inline-flex items-center justify-center gap-2 font-serif-cn text-sm tracking-[0.24em] text-[#F4EFE4] border border-[#C8A96E]/75 bg-[#C8A96E]/20 hover:bg-[#C8A96E]/30 active:scale-[0.99] transition-all cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-[#E8CE96]" />
                      <span>查看总体结果分析 →</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPhase('setup');
                        setPickedIndices([]);
                        setDrawn([]);
                        setCardSheetIdx(null);
                      }}
                      className="px-4 py-3 text-xs text-stone-300 hover:text-white border border-stone-700 hover:border-stone-500 transition-colors cursor-pointer shrink-0"
                    >
                      重占
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 阶段 4：专属「塔罗总体结果分析页」（全景缩略 + 综合总断 + 逐牌深解 + 固定底栏） */}
          {phase === 'summary' && (
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden animate-fade-up">
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pb-5 space-y-4 pr-0.5">
                {question.trim() && (
                  <p className="text-xs text-stone-400">
                    所问之事：<span className="text-[#EFE9DC]">{question.trim()}</span>
                  </p>
                )}

                {/* 牌阵全景并排 3D 悬浮展示台 */}
                <div
                  className="relative overflow-hidden border border-[#C8A96E]/30 bg-gradient-to-b from-[#17120E] via-[#100C09] to-[#0B0908] px-3 pt-3.5 pb-4 space-y-3"
                  style={{ perspective: '1000px' }}
                >
                  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_65%_at_50%_52%,rgba(200,169,110,0.16),transparent_72%)]" />
                  <div className="relative z-10 flex items-center justify-between text-[11px] text-[#DFC186]">
                    <span className="font-serif-cn tracking-[0.18em]">✦ {spread.name} · 牌阵总览</span>
                    <span className="text-[10px] text-stone-400">点牌可赏高清原画</span>
                  </div>
                  <div
                    className={`relative z-10 flex items-center justify-center pt-3 pb-1 ${
                      drawn.length === 5 ? 'gap-1.5 flex-wrap' : 'gap-3'
                    }`}
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    {drawn.map((item, idx) => {
                      const mid = (drawn.length - 1) / 2;
                      const offset = idx - mid;
                      const rotY = -offset * 12;
                      const rotZ = offset * 3.5;
                      const shiftY = Math.abs(offset) * 8 - (offset === 0 ? 6 : 0);
                      const floatDelay = `${-idx * 1.15}s`;

                      return (
                        <button
                          key={item.position.key}
                          type="button"
                          onClick={() => setZoomedItem(item)}
                          className="flex flex-col items-center gap-1.5 cursor-pointer group focus:outline-none"
                          style={{
                            transform: `translateY(${shiftY}px) rotateY(${rotY}deg) rotateZ(${rotZ}deg)`,
                            transformStyle: 'preserve-3d',
                          }}
                        >
                          <div
                            className="animate-tarot-float"
                            style={{ animationDelay: floatDelay }}
                          >
                            <div
                              className={`relative p-[2.5px] rounded-[5px] transition-all ${
                                offset === 0
                                  ? 'bg-gradient-to-b from-[#F4DCA6] via-[#C8A96E] to-[#E6C580] shadow-[0_12px_28px_rgba(0,0,0,0.85),0_0_18px_rgba(200,169,110,0.35)]'
                                  : 'bg-[#C8A96E]/70 group-hover:bg-[#F2D59B] shadow-[0_10px_24px_rgba(0,0,0,0.8)]'
                              }`}
                            >
                              <img
                                src={`${base}tarot/${item.card.id}.jpg`}
                                alt={item.card.name}
                                className={`${
                                  drawn.length === 5 ? 'w-14 h-24' : 'w-[74px] h-[126px]'
                                } rounded-[3.5px] object-cover ${
                                  item.reversed ? 'rotate-180' : ''
                                }`}
                              />
                              <span
                                className={`absolute top-1 right-1 text-[8px] px-1 rounded-[2px] border ${
                                  item.reversed
                                    ? 'border-purple-400/75 bg-[#1B1124]/90 text-purple-200'
                                    : 'border-[#C8A96E]/80 bg-[#14100C]/88 text-[#F2D59B]'
                                }`}
                              >
                                {item.reversed ? '逆' : '正'}
                              </span>
                            </div>
                          </div>
                          <div
                            className="w-12 h-1.5 rounded-full bg-black/80 blur-[3px] animate-tarot-shadow"
                            style={{ animationDelay: floatDelay }}
                          />
                          <span className="text-[10px] text-stone-400 leading-none">
                            {item.position.label}
                          </span>
                          <span className="font-serif-cn text-[11px] text-[#F4EFE4] leading-none">
                            {item.card.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 综合总断 */}
                <div className="border border-[#C8A96E]/40 bg-[#14110F] p-4 space-y-2">
                  <h4 className="font-serif-cn text-xs tracking-[0.2em] text-[#E8CE96]">
                    ✦ 整体局势总断
                  </h4>
                  <p className="text-xs text-[#EFE9DC] leading-relaxed">{spreadSummary}</p>
                </div>

                {/* 逐牌位完整详批 */}
                <div className="space-y-3">
                  {drawn.map((item, idx) => (
                    <div
                      key={item.position.key}
                      className="border border-stone-800/90 bg-[#12100E]/95 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2 border-b border-stone-800/80 pb-2">
                        <div>
                          <span className="text-[10.5px] text-[#C8A96E] tracking-[0.14em]">
                            第 {idx + 1} 位 · {item.position.label}（{item.position.hint}）
                          </span>
                          <h4 className="font-serif-cn text-sm font-semibold tracking-[0.16em] text-[#F7F1E5] mt-0.5">
                            {item.card.numeral} {item.card.name}（{item.reversed ? '逆位' : '正位'}）
                          </h4>
                        </div>
                        <span className="text-[10px] text-stone-500 shrink-0">
                          {item.card.astro} · {item.card.element}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(item.reversed ? item.card.reversedKeywords : item.card.uprightKeywords).map(
                          (kw) => (
                            <span
                              key={kw}
                              className="text-[10px] px-2 py-0.5 border border-[#C8A96E]/30 bg-[#C8A96E]/8 text-[#E8CE96]"
                            >
                              ✦ {kw}
                            </span>
                          )
                        )}
                      </div>

                      <p className="text-xs text-stone-200 leading-relaxed">
                        {item.reversed ? item.card.reversedMeaning : item.card.uprightMeaning}
                      </p>

                      <div className="space-y-1 text-xs border-l-2 border-[#C8A96E]/45 pl-3">
                        <p className="text-stone-300 leading-relaxed">
                          <span className="text-[#DFC186]">事业：</span>
                          {item.card.careerAdvice}
                        </p>
                        <p className="text-stone-300 leading-relaxed">
                          <span className="text-[#DFC186]">感情：</span>
                          {item.card.loveAdvice}
                        </p>
                        <p className="text-[#EFE9DC] leading-relaxed">
                          <span className="text-[#E8CE96]">行动：</span>
                          {item.card.actionTip}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 结果页底部固定操作栏（生成朋友圈分享图 + 复制 + 回牌阵） */}
              <div className="shrink-0 pt-2.5 pb-3.5 border-t border-stone-800/80 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPhase('reading')}
                  className="px-3 py-2.5 text-xs text-stone-300 hover:text-[#E8CE96] border border-stone-800 transition-colors cursor-pointer shrink-0"
                >
                  ← 牌阵
                </button>
                <button
                  type="button"
                  onClick={handleCreatePoster}
                  disabled={savingPoster}
                  className="flex-1 py-2.5 inline-flex items-center justify-center gap-1.5 font-serif-cn text-xs tracking-[0.2em] text-[#F4EFE4] border border-[#C8A96E]/70 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 active:scale-[0.99] transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#E8CE96]" />
                  <span>{savingPoster ? '正在绘制分享图…' : '生成结果分享图'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyReading}
                  title="复制文字解读"
                  className="px-3 py-2.5 inline-flex items-center justify-center text-xs text-stone-300 hover:text-[#E8CE96] border border-stone-800 transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhase('setup');
                    setPickedIndices([]);
                    setDrawn([]);
                    setCardSheetIdx(null);
                  }}
                  title="再占一局"
                  className="px-3 py-2.5 inline-flex items-center justify-center text-xs text-stone-300 hover:text-white border border-stone-700 transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* 单牌详批可收起底部抽屉（翻牌后点击牌面随时呼出，关闭即回 3D 牌阵，0px 不影响布局） */}
      {cardSheetItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div
            className="absolute inset-0 bg-black/62 backdrop-blur-[3px]"
            onClick={() => setCardSheetIdx(null)}
          />
          <div className="relative z-10 w-full max-w-md max-h-[75dvh] flex flex-col bg-[#151210]/98 border-t border-x border-[#C8A96E]/45 shadow-[0_-20px_60px_rgba(0,0,0,0.82)] animate-fade-up">
            <div className="shrink-0 flex items-start justify-between gap-3 px-5 pt-4 pb-3 border-b border-stone-800/80">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={`${base}tarot/${cardSheetItem.card.id}.jpg`}
                  alt={cardSheetItem.card.name}
                  className={`w-10 h-16 rounded-[3px] object-cover border border-[#C8A96E]/60 shrink-0 ${
                    cardSheetItem.reversed ? 'rotate-180' : ''
                  }`}
                />
                <div className="min-w-0">
                  <span className="text-[10.5px] text-[#C8A96E] tracking-[0.14em]">
                    {cardSheetItem.position.label} · {cardSheetItem.card.astro}（{cardSheetItem.card.element}）
                  </span>
                  <h3 className="font-serif-cn text-base font-semibold tracking-[0.16em] text-[#F7F1E5] mt-0.5 truncate">
                    {cardSheetItem.card.numeral} {cardSheetItem.card.name}（
                    {cardSheetItem.reversed ? '逆位' : '正位'}）
                  </h3>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoomedItem(cardSheetItem)}
                  className="inline-flex items-center gap-1 text-[10.5px] text-[#DFC186] px-2 py-1 border border-[#C8A96E]/40 hover:bg-[#C8A96E]/15 cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>赏画</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCardSheetIdx(null)}
                  aria-label="关闭单牌详批"
                  className="p-1 text-stone-500 hover:text-stone-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3.5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(cardSheetItem.reversed
                  ? cardSheetItem.card.reversedKeywords
                  : cardSheetItem.card.uprightKeywords
                ).map((kw) => (
                  <span
                    key={kw}
                    className="text-[10.5px] px-2 py-0.5 border border-[#C8A96E]/35 bg-[#C8A96E]/8 text-[#E8CE96]"
                  >
                    ✦ {kw}
                  </span>
                ))}
              </div>

              <p className="text-xs text-stone-200 leading-relaxed">
                {cardSheetItem.reversed
                  ? cardSheetItem.card.reversedMeaning
                  : cardSheetItem.card.uprightMeaning}
              </p>

              <div className="space-y-1.5 text-xs border-l-2 border-[#C8A96E]/50 pl-3">
                <p className="text-stone-300 leading-relaxed">
                  <span className="text-[#DFC186]">事业指引：</span>
                  {cardSheetItem.card.careerAdvice}
                </p>
                <p className="text-stone-300 leading-relaxed">
                  <span className="text-[#DFC186]">感情指引：</span>
                  {cardSheetItem.card.loveAdvice}
                </p>
                <p className="text-[#EFE9DC] leading-relaxed">
                  <span className="text-[#E8CE96]">行动建议：</span>
                  {cardSheetItem.card.actionTip}
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2.5 px-5 pt-2.5 pb-[max(1.2rem,env(safe-area-inset-bottom))] border-t border-stone-800/80">
              {allRevealed && (
                <button
                  type="button"
                  onClick={() => {
                    setCardSheetIdx(null);
                    setPhase('summary');
                  }}
                  className="flex-1 py-2.5 font-serif-cn text-xs tracking-[0.2em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 cursor-pointer"
                >
                  进入总体结果分析页 →
                </button>
              )}
              <button
                type="button"
                onClick={() => setCardSheetIdx(null)}
                className={`${
                  allRevealed ? 'px-5' : 'w-full'
                } py-2.5 text-xs text-stone-300 hover:text-white border border-stone-700 cursor-pointer`}
              >
                收起继续翻牌
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 牌阵玩法与规则详情弹窗 */}
      {showSpreadRules && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/72 backdrop-blur-sm"
            onClick={() => setShowSpreadRules(false)}
          />
          <div className="relative z-10 w-full max-w-sm max-h-[75dvh] flex flex-col animate-fade-up border border-[#C8A96E]/45 bg-[#151210]/98 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
            <div className="shrink-0 flex items-center justify-between px-5 pt-4 pb-3 border-b border-stone-800/80">
              <span className="font-serif-cn text-sm tracking-[0.2em] text-[#E8CE96]">
                塔罗牌阵玩法与规则
              </span>
              <button
                type="button"
                onClick={() => setShowSpreadRules(false)}
                aria-label="关闭规则弹窗"
                className="p-1 text-stone-500 hover:text-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-3.5 space-y-3">
              {TAROT_SPREADS.map((s) => {
                const selected = s.id === spreadId;
                return (
                  <div
                    key={s.id}
                    className={`p-3 border space-y-1.5 ${
                      selected
                        ? 'border-[#C8A96E]/65 bg-[#C8A96E]/10'
                        : 'border-stone-800/85 bg-[#12100E]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-cn text-xs font-semibold tracking-[0.14em] text-[#F4EFE4]">
                        {s.name}（{s.count} 张）
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setSpreadId(s.id);
                          setShowSpreadRules(false);
                        }}
                        className="text-[10.5px] text-[#DFC186] hover:underline cursor-pointer"
                      >
                        {selected ? '当前已选' : '使用此阵'}
                      </button>
                    </div>
                    <p className="text-[11.5px] text-stone-300 leading-relaxed">{s.desc}</p>
                    <p className="text-[10.5px] text-stone-500">
                      牌位：{s.positions.map((p) => p.label).join(' → ')}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="shrink-0 px-5 pt-2.5 pb-[max(1.2rem,env(safe-area-inset-bottom))] border-t border-stone-800/80">
              <button
                type="button"
                onClick={() => setShowSpreadRules(false)}
                className="w-full py-2 text-xs text-stone-300 hover:text-white border border-stone-800 cursor-pointer"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 塔罗朋友圈高清分享图预览与保存弹窗 */}
      {posterUrl && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center p-4 bg-black/84 backdrop-blur-md">
          <div className="w-full max-w-xs flex flex-col items-center gap-3 animate-fade-up">
            <div className="w-full flex items-center justify-between text-xs text-stone-300 px-1">
              <span className="font-serif-cn tracking-[0.14em] text-[#E8CE96]">
                长按图片即可保存发朋友圈
              </span>
              <button
                type="button"
                onClick={() => setPosterUrl(null)}
                aria-label="关闭分享图预览"
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full max-h-[68dvh] overflow-hidden border border-[#C8A96E]/40 shadow-2xl bg-[#090807] flex items-center justify-center">
              <img
                src={posterUrl}
                alt="顺意塔罗占卜结果分享图"
                className="w-full h-auto max-h-[68dvh] object-contain select-auto"
                style={{ WebkitTouchCallout: 'default' }}
              />
            </div>

            <button
              type="button"
              onClick={handleShareOrDownloadPoster}
              className="w-full py-2.5 inline-flex items-center justify-center gap-2 font-serif-cn text-xs tracking-[0.22em] text-[#F4EFE4] border border-[#C8A96E]/65 bg-[#C8A96E]/18 hover:bg-[#C8A96E]/28 transition-colors cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-[#E8CE96]" />
              <span>保存 / 分享高清原图</span>
            </button>
          </div>
        </div>
      )}

      {/* 高清韦特原画放大赏析弹窗 */}
      {zoomedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/82 backdrop-blur-md">
          <div className="w-full max-w-xs flex flex-col items-center gap-3 animate-fade-up">
            <div className="w-full flex items-center justify-between text-xs text-stone-300">
              <span className="font-serif-cn tracking-[0.16em] text-[#E8CE96]">
                {zoomedItem.card.numeral} {zoomedItem.card.name}（
                {zoomedItem.reversed ? '逆位' : '正位'}）
              </span>
              <button
                type="button"
                onClick={() => setZoomedItem(null)}
                aria-label="关闭赏画"
                className="p-1 text-stone-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-1.5 rounded-[8px] bg-gradient-to-b from-[#DFC186]/80 via-[#8C6A36]/60 to-[#DFC186]/75 shadow-2xl">
              <img
                src={`${base}tarot/${zoomedItem.card.id}.jpg`}
                alt={zoomedItem.card.name}
                className={`w-64 h-auto rounded-[5px] object-contain ${
                  zoomedItem.reversed ? 'rotate-180' : ''
                }`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
