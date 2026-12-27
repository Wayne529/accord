import React from 'react';
import type { ZodiacId } from './astroEngine';

/**
 * 12 星座经典天文台单线矢量路径（24x24 标准化画布，零系统 Emoji，锐利高定质感）
 */
export const ZODIAC_SVG_PATHS: Record<ZodiacId, string> = {
  // 白羊座 Aries：对称羊角双弧
  aries:
    'M12 20V9.5C12 6.5 9.8 4.5 7.4 4.5C5.2 4.5 4 6 4 7.7C4 9.1 5 10.1 6.2 10.2 M12 9.5C12 6.5 14.2 4.5 16.6 4.5C18.8 4.5 20 6 20 7.7C20 9.1 19 10.1 17.8 10.2',
  // 金牛座 Taurus：圆环托新月牛角
  taurus:
    'M12 19.5A5 5 0 1 0 12 9.5A5 5 0 1 0 12 19.5Z M6.2 4.8C7.1 7.7 9.3 9.5 12 9.5C14.7 9.5 16.9 7.7 17.8 4.8',
  // 双子座 Gemini：双柱拱梁
  gemini:
    'M5.5 5.2C8 6.5 16 6.5 18.5 5.2 M5.5 18.8C8 17.5 16 17.5 18.5 18.8 M9.2 6.2V17.8 M14.8 6.2V17.8',
  // 巨蟹座 Cancer：双旋互抱
  cancer:
    'M6.8 9.2A2.3 2.3 0 1 0 6.8 4.6A2.3 2.3 0 1 0 6.8 9.2Z M7.8 4.8C12 4.1 16.3 5.8 18.6 9.2 M17.2 19.4A2.3 2.3 0 1 0 17.2 14.8A2.3 2.3 0 1 0 17.2 19.4Z M16.2 19.2C12 19.9 7.7 18.2 5.4 14.8',
  // 狮子座 Leo：狮首圆环与飘逸鬃尾
  leo:
    'M7.2 16.8A2.8 2.8 0 1 0 7.2 11.2A2.8 2.8 0 1 0 7.2 16.8Z M9.2 12C10.5 7.2 13.8 4.8 16.4 6C18.7 7 18.8 10.2 17 13.2C15.5 15.8 15 17.8 16.6 18.8C17.8 19.5 19.4 18.8 19.8 17.4',
  // 处女座 Virgo：三拱优雅手写体与交叉环尾
  virgo:
    'M4.5 6.8C5.4 6.2 6.2 7 6.2 8.2V17.2 M6.2 10C6.2 7.5 8 6.2 9.4 6.2C10.7 6.2 11.4 7.3 11.4 9.2V17.2 M11.4 10C11.4 7.5 13.1 6.2 14.5 6.2C15.8 6.2 16.5 7.3 16.5 9.2V15.4C16.5 17.6 18 19 20 19.4 M16.5 10.5C18.3 9.2 20 9.6 20 11.4C20 13.8 17.2 16.6 13.6 19',
  // 天秤座 Libra：地平线托起旭日天平
  libra:
    'M4.5 18.2H19.5 M4.5 14.2H9.2C8.2 13.3 7.7 12.1 7.7 10.8C7.7 8.4 9.6 6.5 12 6.5C14.4 6.5 16.3 8.4 16.3 10.8C16.3 12.1 15.8 13.3 14.8 14.2H19.5',
  // 天蝎座 Scorpio：三拱接上扬蝎尾箭锋
  scorpio:
    'M4.5 6.8C5.4 6.2 6.2 7 6.2 8.2V17.2 M6.2 10C6.2 7.5 7.9 6.2 9.3 6.2C10.6 6.2 11.3 7.3 11.3 9.2V17.2 M11.3 10C11.3 7.5 13 6.2 14.4 6.2C15.7 6.2 16.4 7.3 16.4 9.2V16C16.4 17.8 17.5 18.6 19.8 17.4 M17.8 15.5L20 17.4L18.1 19.6',
  // 射手座 Sagittarius：斜指苍穹之箭
  sagittarius:
    'M5.2 18.8L18.8 5.2 M12.2 5.2H18.8V11.8 M7.4 11.8L12.2 16.6',
  // 摩羯座 Capricorn：山羊角接盘旋海尾
  capricorn:
    'M4.6 6.5C5.6 5.8 6.6 6.5 7.1 8L9.6 15.6L12.6 8.2C13.6 6.2 15.6 6.4 15.6 8.8V15.4C15.6 17.6 17.1 18.8 18.7 18.5C20.2 18.2 20.6 16.5 19.5 15.4C18.3 14.3 16.5 14.8 15.6 16.2C14.6 17.8 13.2 19 11.4 19.4',
  // 水瓶座 Aquarius：双行灵动水波
  aquarius:
    'M4.2 10L7.3 7.4L10.4 10L13.5 7.4L16.6 10L19.8 7.4 M4.2 16.2L7.3 13.6L10.4 16.2L13.5 13.6L16.6 16.2L19.8 13.6',
  // 双鱼座 Pisces：双月相背、中弦相系
  pisces:
    'M6.2 4.8C9.2 7.8 9.2 16.2 6.2 19.2 M17.8 4.8C14.8 7.8 14.8 16.2 17.8 19.2 M5.5 12H18.5',
};

/** 独立 SVG 矢量星座图标组件（用于卡片、三联栏与详情标题） */
export const ZodiacGlyph: React.FC<{
  id: ZodiacId;
  className?: string;
  strokeWidth?: number;
}> = ({ id, className = 'w-4 h-4', strokeWidth = 1.65 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`inline-block shrink-0 ${className}`}
    aria-hidden="true"
  >
    <path d={ZODIAC_SVG_PATHS[id]} />
  </svg>
);

/** 嵌入式星盘表圈矢量符号（直接渲染在父级 SVG 星盘内，无任何 Emoji） */
export const ZodiacWheelGlyph: React.FC<{
  id: ZodiacId;
  x: number;
  y: number;
  size: number;
  color: string;
  strokeWidth?: number;
}> = ({ id, x, y, size, color, strokeWidth = 1.8 }) => {
  const scale = size / 24;
  return (
    <g
      transform={`translate(${x - size / 2}, ${y - size / 2}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ZODIAC_SVG_PATHS[id]} />
    </g>
  );
};

/** Canvas 矢量绘制函数（供 1080x1920 高清星图海报使用，彻底告别 Emoji） */
export function drawZodiacGlyphOnCanvas(
  ctx: CanvasRenderingContext2D,
  id: ZodiacId,
  cx: number,
  cy: number,
  size: number,
  color: string,
  lineWidth = 1.85
) {
  const scale = size / 24;
  const path = new Path2D(ZODIAC_SVG_PATHS[id]);
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(path);
  ctx.restore();
}
