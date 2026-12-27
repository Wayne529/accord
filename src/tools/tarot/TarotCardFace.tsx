import React from 'react';
import type { TarotCard } from './tarotData';

/**
 * 1909 韦特塔罗初版官方「玫瑰与百合（Roses & Lilies）」经典对称牌背重绘：
 * - 180° 上下完全对称（符合真实塔罗盲抽正逆位规范）
 * - 仿初版复古米白裁切边 + 午夜靛墨丝绒底 + 古铜金雕版玫瑰、百合与菱格花藤
 */
export const TarotCardBackArt: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  return (
    <div className="w-full h-full p-[3px] rounded-[7px] bg-gradient-to-b from-[#EDE3CC] via-[#D8CAA8] to-[#E8DEC6] shadow-[0_12px_30px_rgba(0,0,0,0.78)]">
      <div className="relative w-full h-full rounded-[4.5px] overflow-hidden bg-gradient-to-b from-[#171C29] via-[#111520] to-[#171C29] border border-[#3B3022]">
        <svg viewBox="0 0 120 206" className="w-full h-full" aria-hidden="true">
          <defs>
            <pattern
              id="rwsTrellis"
              width="14"
              height="14"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M7 0 L14 7 L7 14 L0 7 Z"
                fill="none"
                stroke="#C8A96E"
                strokeWidth="0.45"
                strokeOpacity="0.28"
              />
              <circle cx="7" cy="7" r="0.8" fill="#DFC186" fillOpacity="0.32" />
            </pattern>
            <radialGradient id="rwsCenterGlow" cx="50%" cy="50%" r="48%">
              <stop offset="0%" stopColor="#D6B26E" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#111520" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* 细密菱格花藤底纹（1909 韦特经典格纹） */}
          <rect x="6" y="6" width="108" height="194" fill="url(#rwsTrellis)" />
          <rect x="6" y="6" width="108" height="194" fill="url(#rwsCenterGlow)" />

          {/* 双层复古雕版金框 */}
          <rect
            x="6"
            y="6"
            width="108"
            height="194"
            rx="3"
            fill="none"
            stroke="#C8A96E"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />
          <rect
            x="10.5"
            y="10.5"
            width="99"
            height="185"
            rx="2"
            fill="none"
            stroke="#DFC186"
            strokeWidth="0.65"
            strokeOpacity="0.55"
          />

          {/* 四角古典卷草与新月徽记（上下对称） */}
          {[
            [18, 18, 1, 1],
            [102, 18, -1, 1],
            [18, 188, 1, -1],
            [102, 188, -1, -1],
          ].map(([x, y, sx, sy], idx) => (
            <g key={idx} transform={`translate(${x},${y}) scale(${sx},${sy})`}>
              <path
                d="M0 14 C0 4 4 0 14 0"
                fill="none"
                stroke="#DFC186"
                strokeWidth="1"
                strokeOpacity="0.8"
              />
              <circle cx="4.5" cy="4.5" r="1.8" fill="#C8A96E" fillOpacity="0.85" />
            </g>
          ))}

          {/* 上下对称：1909 韦特都铎五瓣玫瑰徽章 */}
          {[42, 164].map((ry) => (
            <g key={ry} transform={`translate(60, ${ry})`}>
              <circle cx="0" cy="0" r="15" fill="#141824" stroke="#C8A96E" strokeWidth="0.9" strokeOpacity="0.8" />
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse
                  key={deg}
                  cx="0"
                  cy="-7.5"
                  rx="4.2"
                  ry="6"
                  transform={`rotate(${deg})`}
                  fill="#A63B32"
                  fillOpacity="0.72"
                  stroke="#E8CE96"
                  strokeWidth="0.7"
                />
              ))}
              <circle cx="0" cy="0" r="3.4" fill="#E8CE96" />
              {/* 两侧对称百合花枝 */}
              <path d="M-16 0 C-24 -6 -32 -4 -36 2" fill="none" stroke="#DFC186" strokeWidth="0.8" strokeOpacity="0.75" />
              <path d="M16 0 C24 -6 32 -4 36 2" fill="none" stroke="#DFC186" strokeWidth="0.8" strokeOpacity="0.75" />
              <circle cx="-36" cy="2" r="1.6" fill="#EFE6D2" fillOpacity="0.85" />
              <circle cx="36" cy="2" r="1.6" fill="#EFE6D2" fillOpacity="0.85" />
            </g>
          ))}

          {/* 中心对称：蔷薇十字星盘（玫瑰 + 四方百合花瓣） */}
          <g transform="translate(60, 103)">
            <circle cx="0" cy="0" r="30" fill="#131722" stroke="#C8A96E" strokeWidth="1.1" strokeOpacity="0.85" />
            <circle cx="0" cy="0" r="24" fill="none" stroke="#DFC186" strokeWidth="0.6" strokeDasharray="2 2.5" strokeOpacity="0.7" />
            {/* 四方白百合花瓣 */}
            {[0, 90, 180, 270].map((deg) => (
              <path
                key={deg}
                d="M0 -6 C5 -14 4 -22 0 -27 C-4 -22 -5 -14 0 -6 Z"
                transform={`rotate(${deg})`}
                fill="#EFE6D2"
                fillOpacity="0.82"
                stroke="#C8A96E"
                strokeWidth="0.6"
              />
            ))}
            {/* 斜向四道金芒 */}
            {[45, 135, 225, 315].map((deg) => (
              <polygon
                key={deg}
                points="0,-21 2.2,-9 0,-6 -2.2,-9"
                transform={`rotate(${deg})`}
                fill="#DFC186"
                fillOpacity="0.85"
              />
            ))}
            {/* 中心金玫瑰蕊 */}
            <circle cx="0" cy="0" r="6.5" fill="#9E332A" stroke="#F2DCAC" strokeWidth="1" />
            <circle cx="0" cy="0" r="2.4" fill="#F7E4B8" />
          </g>
        </svg>

        {!compact && (
          <span className="absolute inset-x-0 bottom-2 text-center text-[8px] font-serif-cn tracking-[0.22em] text-[#E8CE96]/85 drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
            轻触翻牌
          </span>
        )}
      </div>
    </div>
  );
};

interface TarotCardFaceProps {
  card: TarotCard;
  reversed: boolean;
  revealed: boolean;
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

/**
 * 1909 经典韦特塔罗（Rider-Waite-Smith）实体质感 3D 翻牌组件：
 * - 背面：1909 初版「玫瑰与百合」复古米白边对称雕版牌背
 * - 正面：高清原版韦特塔罗手绘插画 + 鎏金斜边装裱 + 真实 180° 逆位呈现
 */
export const TarotCardFace: React.FC<TarotCardFaceProps> = ({
  card,
  reversed,
  revealed,
  active = false,
  size = 'md',
  onClick,
}) => {
  const base = import.meta.env.BASE_URL;
  const imgSrc = `${base}tarot/${card.id}.jpg`;

  const dims =
    size === 'lg'
      ? 'w-44 h-[300px]'
      : size === 'sm'
        ? 'w-[98px] h-[168px]'
        : 'w-32 h-[220px]';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${dims} relative select-none cursor-pointer group focus:outline-none`}
      style={{ perspective: '1100px' }}
    >
      <div
        className="relative w-full h-full transition-transform duration-700"
        style={{
          transformStyle: 'preserve-3d',
          transform: revealed ? 'rotateY(180deg)' : 'rotateY(0deg)',
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {/* 牌背：1909 韦特玫瑰与百合对称雕版 */}
        <div
          className="absolute inset-0 group-hover:scale-[1.02] transition-transform"
          style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
        >
          <TarotCardBackArt />
        </div>

        {/* 牌面：1909 原版韦特塔罗高清手绘插画 + 鎏金镶边 */}
        <div
          className={`absolute inset-0 rounded-[7px] p-[3px] transition-all ${
            active
              ? 'bg-gradient-to-b from-[#F4DCA6] via-[#C8A96E] to-[#E6C580] shadow-[0_14px_38px_rgba(0,0,0,0.8),0_0_22px_rgba(200,169,110,0.42)]'
              : 'bg-gradient-to-b from-[#C8A96E]/75 via-[#7A5E32]/65 to-[#C8A96E]/65 shadow-[0_14px_34px_rgba(0,0,0,0.75)]'
          }`}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
          }}
        >
          <div className="relative w-full h-full rounded-[5px] overflow-hidden bg-[#EFE6D2]">
            <img
              src={imgSrc}
              alt={`${card.numeral} ${card.name}`}
              className={`w-full h-full object-cover transition-transform duration-500 ${
                reversed ? 'rotate-180' : ''
              }`}
              style={{ filter: 'sepia(0.08) contrast(1.03)' }}
            />

            {/* 正/逆位精致铜印角标 */}
            <span
              className={`absolute top-1.5 right-1.5 z-20 text-[8.5px] font-serif-cn px-1 py-0.2 rounded-[2px] border shadow-sm ${
                reversed
                  ? 'border-purple-400/75 bg-[#1B1124]/90 text-purple-200'
                  : 'border-[#C8A96E]/80 bg-[#14100C]/88 text-[#F2D59B]'
              }`}
            >
              {reversed ? '逆' : '正'}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
};
