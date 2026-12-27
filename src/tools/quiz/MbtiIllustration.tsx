import React from 'react';

interface MbtiIllustrationProps {
  code: string;
  accent: string;
  className?: string;
}

/**
 * 16 型人格经典人物矢量插画（本地化离线 SVG）
 */
export const MbtiIllustration: React.FC<MbtiIllustrationProps> = ({
  code,
  accent,
  className = 'w-36 h-36',
}) => {
  const base = import.meta.env.BASE_URL;
  const src = `${base}mbti/${code.toLowerCase()}.svg`;

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <div
        className="pointer-events-none absolute inset-2 rounded-full blur-2xl opacity-35"
        style={{ backgroundColor: accent }}
      />
      <img
        src={src}
        alt={`${code} 人格插画`}
        className="relative z-10 w-full h-full object-contain select-none drop-shadow-[0_10px_24px_rgba(0,0,0,0.65)]"
      />
    </div>
  );
};
