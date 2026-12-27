import React from 'react';

interface MbtiIllustrationProps {
  code: string;
  accent: string;
  className?: string;
}

/**
 * 16 型人格专属「黑金古籍蚀刻风」艺术插画（每型独立象征意象：建筑师、逻辑学家、指挥官…）
 * 兼顾高级艺术策展感、零加载延迟与完美融入暗曜石金界面。
 */
export const MbtiIllustration: React.FC<MbtiIllustrationProps> = ({
  code,
  accent,
  className = 'w-32 h-32',
}) => {
  const renderSymbol = () => {
    switch (code) {
      case 'INTJ': // 建筑师：哥特尖塔 + 黄金圆规 + 棋局星芒
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M80 28 L98 62 L92 124 L68 124 L62 62 Z" fill="currentColor" fillOpacity="0.1" />
            <path d="M80 28 L80 124" strokeOpacity="0.65" />
            <path d="M52 124 L108 124" />
            <path d="M62 62 L98 62" />
            <path d="M80 42 L106 112 M80 42 L54 112" strokeDasharray="3 3" strokeOpacity="0.7" />
            <circle cx="80" cy="42" r="5" fill={accent} stroke="none" />
            <path d="M68 88 L92 88 M71 104 L89 104" strokeOpacity="0.55" />
          </g>
        );
      case 'INTP': // 逻辑学家：折射棱镜 + 量子轨道 + 洞察之眼
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="80,34 118,108 42,108" fill="currentColor" fillOpacity="0.1" />
            <ellipse cx="80" cy="80" rx="44" ry="16" transform="rotate(-24 80 80)" strokeOpacity="0.55" />
            <ellipse cx="80" cy="80" rx="44" ry="16" transform="rotate(24 80 80)" strokeOpacity="0.55" />
            <circle cx="80" cy="80" r="8" fill={accent} fillOpacity="0.85" stroke="none" />
            <circle cx="80" cy="80" r="15" strokeOpacity="0.6" />
          </g>
        );
      case 'ENTJ': // 指挥官：西洋棋王冠 + 权杖剑 + 桂冠
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M50 64 L58 92 L102 92 L110 64 L94 78 L80 50 L66 78 Z" fill="currentColor" fillOpacity="0.14" />
            <line x1="56" y1="102" x2="104" y2="102" />
            <line x1="80" y1="30" x2="80" y2="126" strokeOpacity="0.7" />
            <line x1="66" y1="114" x2="94" y2="114" />
            <circle cx="80" cy="36" r="4.5" fill={accent} stroke="none" />
            <circle cx="50" cy="59" r="3" fill={accent} stroke="none" />
            <circle cx="110" cy="59" r="3" fill={accent} stroke="none" />
          </g>
        );
      case 'ENTP': // 辩论家：双翼天平 + 破壁闪电星火
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M84 30 L58 80 L78 80 L72 126 L104 72 L83 72 Z" fill="currentColor" fillOpacity="0.15" />
            <path d="M40 58 Q56 44 68 56" strokeOpacity="0.6" />
            <path d="M120 102 Q104 116 92 104" strokeOpacity="0.6" />
            <circle cx="52" cy="46" r="3" fill={accent} stroke="none" />
            <circle cx="110" cy="112" r="3" fill={accent} stroke="none" />
          </g>
        );
      case 'INFJ': // 提倡者：孤月提灯 + 星芒光束
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M90 36 A36 36 0 1 0 112 102 A28 28 0 1 1 90 36 Z" fill="currentColor" fillOpacity="0.14" />
            <path d="M88 64 L92 76 L104 80 L92 84 L88 96 L84 84 L72 80 L84 76 Z" fill={accent} stroke="none" />
            <circle cx="106" cy="56" r="2.5" fill={accent} stroke="none" />
            <path d="M56 118 Q80 108 104 118" strokeOpacity="0.5" />
          </g>
        );
      case 'INFP': // 调停者：诗意灵蝶 + 羽翼星尘
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M80 76 C62 42 34 46 38 72 C41 88 64 90 80 82 C96 90 119 88 122 72 C126 46 98 42 80 76 Z" fill="currentColor" fillOpacity="0.13" />
            <path d="M80 82 C66 94 48 112 58 118 C68 124 78 106 80 94 C82 106 92 124 102 118 C112 112 94 94 80 82 Z" fill="currentColor" fillOpacity="0.08" />
            <line x1="80" y1="54" x2="80" y2="112" />
            <circle cx="80" cy="48" r="3.5" fill={accent} stroke="none" />
          </g>
        );
      case 'ENFJ': // 主人公：耀阳圣炬 + 光环射线
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="80" cy="66" r="20" fill="currentColor" fillOpacity="0.14" />
            <circle cx="80" cy="66" r="8" fill={accent} stroke="none" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="80"
                y1="32"
                x2="80"
                y2="40"
                transform={`rotate(${deg} 80 66)`}
                strokeOpacity="0.8"
              />
            ))}
            <path d="M68 96 L80 124 L92 96 Z" fill="currentColor" fillOpacity="0.1" />
          </g>
        );
      case 'ENFP': // 竞选者：展翅灵雀 + 跃动星火
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M36 86 Q56 46 82 70 Q106 42 124 64 Q104 82 86 90 Q78 112 56 118 Q64 96 36 86 Z" fill="currentColor" fillOpacity="0.13" />
            <path d="M80 34 L83 43 L92 46 L83 49 L80 58 L77 49 L68 46 L77 43 Z" fill={accent} stroke="none" />
            <circle cx="114" cy="44" r="3" fill={accent} stroke="none" />
            <circle cx="44" cy="54" r="2.2" fill={accent} stroke="none" />
          </g>
        );
      case 'ISTJ': // 物流师：古典盾徽 + 精密星盘刻度
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M48 40 L112 40 L112 82 C112 104 96 118 80 126 C64 118 48 104 48 82 Z" fill="currentColor" fillOpacity="0.12" />
            <line x1="80" y1="40" x2="80" y2="124" strokeOpacity="0.65" />
            <line x1="48" y1="76" x2="112" y2="76" strokeOpacity="0.65" />
            <polygon points="80,62 92,76 80,90 68,76" fill={accent} fillOpacity="0.85" stroke="none" />
          </g>
        );
      case 'ISFJ': // 守卫者：橄榄枝环 + 暖烛心灯
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M80 42 C66 58 66 74 80 86 C94 74 94 58 80 42 Z" fill={accent} fillOpacity="0.8" stroke="none" />
            <path d="M58 92 L102 92 L96 116 L64 116 Z" fill="currentColor" fillOpacity="0.12" />
            <path d="M44 98 C38 72 48 48 64 38" strokeOpacity="0.65" />
            <path d="M116 98 C122 72 112 48 96 38" strokeOpacity="0.65" />
            <line x1="56" y1="124" x2="104" y2="124" strokeOpacity="0.6" />
          </g>
        );
      case 'ESTJ': // 总经理：神殿双柱 + 秩序天平
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="40,56 80,34 120,56" fill="currentColor" fillOpacity="0.14" />
            <line x1="44" y1="62" x2="116" y2="62" />
            <line x1="54" y1="62" x2="54" y2="114" />
            <line x1="80" y1="62" x2="80" y2="114" />
            <line x1="106" y1="62" x2="106" y2="114" />
            <rect x="42" y="114" width="76" height="8" fill="currentColor" fillOpacity="0.12" />
            <circle cx="80" cy="48" r="4" fill={accent} stroke="none" />
          </g>
        );
      case 'ESFJ': // 执政官：交织圣杯 + 暖光桂环
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M52 44 L108 44 C106 72 96 86 80 90 C64 86 54 72 52 44 Z" fill="currentColor" fillOpacity="0.14" />
            <line x1="80" y1="90" x2="80" y2="118" />
            <line x1="60" y1="118" x2="100" y2="118" />
            <circle cx="80" cy="62" r="7" fill={accent} fillOpacity="0.85" stroke="none" />
          </g>
        );
      case 'ISTP': // 鉴赏家：精密齿轮 + 锋刃罗盘
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="80" cy="80" r="28" fill="currentColor" fillOpacity="0.1" />
            <circle cx="80" cy="80" r="10" fill={accent} fillOpacity="0.85" stroke="none" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <rect
                key={deg}
                x="76"
                y="42"
                width="8"
                height="10"
                transform={`rotate(${deg} 80 80)`}
                fill="currentColor"
                fillOpacity="0.22"
              />
            ))}
            <line x1="42" y1="118" x2="118" y2="42" strokeOpacity="0.7" />
          </g>
        );
      case 'ISFP': // 探险家：山岚莲花 + 艺术画笔
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M80 38 C94 58 94 84 80 102 C66 84 66 58 80 38 Z" fill="currentColor" fillOpacity="0.15" />
            <path d="M80 102 C56 96 42 78 46 58 C62 66 72 80 80 102 Z" fill="currentColor" fillOpacity="0.09" />
            <path d="M80 102 C104 96 118 78 114 58 C98 66 88 80 80 102 Z" fill="currentColor" fillOpacity="0.09" />
            <circle cx="80" cy="68" r="5" fill={accent} stroke="none" />
            <path d="M46 116 Q80 106 114 116" strokeOpacity="0.65" />
          </g>
        );
      case 'ESTP': // 企业家：飞翼罗盘 + 破风箭簇
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="80,28 96,80 80,132 64,80" fill="currentColor" fillOpacity="0.14" />
            <polygon points="28,80 80,68 132,80 80,92" fill="currentColor" fillOpacity="0.08" />
            <circle cx="80" cy="80" r="8" fill={accent} stroke="none" />
          </g>
        );
      default: // ESFP 表演者：璀璨星幕 + 舞台双芒
        return (
          <g stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M80 30 L90 66 L126 80 L90 94 L80 130 L70 94 L34 80 L70 66 Z" fill="currentColor" fillOpacity="0.15" />
            <circle cx="80" cy="80" r="10" fill={accent} stroke="none" />
            <circle cx="48" cy="48" r="3.5" fill={accent} stroke="none" />
            <circle cx="112" cy="112" r="3.5" fill={accent} stroke="none" />
            <circle cx="114" cy="48" r="2.5" fill="currentColor" stroke="none" />
            <circle cx="46" cy="112" r="2.5" fill="currentColor" stroke="none" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 160 160"
      className={className}
      style={{ color: '#E8CE96' }}
      aria-label={`${code} 人格象征插画`}
    >
      {/* 外圈星盘蚀刻环 */}
      <circle
        cx="80"
        cy="80"
        r="74"
        fill="none"
        stroke={accent}
        strokeOpacity="0.35"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
      <circle
        cx="80"
        cy="80"
        r="64"
        fill="none"
        stroke="#C8A96E"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      {/* 四方位小星点 */}
      {[0, 90, 180, 270].map((deg) => (
        <polygon
          key={deg}
          points="80,3 82.5,8 80,11 77.5,8"
          fill="#DFC186"
          fillOpacity="0.7"
          transform={`rotate(${deg} 80 80)`}
        />
      ))}
      {renderSymbol()}
    </svg>
  );
};
