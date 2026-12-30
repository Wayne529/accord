import type { ToolModule } from './types';
import { DivineHubTool } from './divine/DivineHubTool';
import { AlmanacTool } from './almanac/AlmanacTool';
import { TarotTool } from './tarot/TarotTool';
import { ZiweiTool } from './ziwei/ZiweiTool';
import { ZodiacTool } from './zodiac/ZodiacTool';
import { DreamTool } from './dream/DreamTool';
import { QuizHubTool } from './quiz/QuizHubTool';
import { MuyuTool } from './muyu/MuyuTool';
import { AnswersBookTool } from './answers/AnswersBookTool';
import { BaziTool } from './bazi/BaziTool';
import { StoicFurnaceTool } from './stoic/StoicFurnaceTool';

/**
 * 「顺意 · Accord」一级导航注册表（固定 4 栏克制大类架构）：
 * 问卦（圣杯/硬币/灵签） · 紫微（排盘/流年） · 解梦（夜梦占卜） · 趣测（霍格沃茨分院等）
 */
export const TOOL_REGISTRY: ToolModule[] = [
  {
    id: 'divine',
    name: '问卦',
    shortName: '问卦',
    subtitle: '圣杯 · 硬币 · 灵签',
    accent: 'vermilion',
    Component: DivineHubTool,
  },
  {
    id: 'almanac',
    name: '黄历',
    shortName: '黄历',
    subtitle: '每日宜忌、吉神与十二时辰',
    accent: 'gold',
    Component: AlmanacTool,
  },
  {
    id: 'tarot',
    name: '塔罗',
    shortName: '塔罗',
    subtitle: '大阿卡纳抽牌与牌阵解意',
    accent: 'gold',
    Component: TarotTool,
  },
  {
    id: 'ziwei',
    name: '紫微',
    shortName: '紫微',
    subtitle: '星曜布盘，洞见格局',
    accent: 'gold',
    Component: ZiweiTool,
  },
  {
    id: 'zodiac',
    name: '星座',
    shortName: '星座',
    subtitle: '太阳、月亮与上升星盘',
    accent: 'gold',
    Component: ZodiacTool,
  },
  {
    id: 'dream',
    name: '解梦',
    shortName: '解梦',
    subtitle: '夜梦观心，古意映照',
    accent: 'gold',
    Component: DreamTool,
  },
  {
    id: 'muyu',
    name: '木鱼',
    shortName: '木鱼',
    subtitle: '静心敲击，积攒功德',
    accent: 'gold',
    Component: MuyuTool,
  },
  {
    id: 'answers',
    name: '答案之书',
    shortName: '答案',
    subtitle: '长按感应，翻页见答',
    accent: 'gold',
    Component: AnswersBookTool,
  },
  {
    id: 'bazi',
    name: '问真八字',
    shortName: '八字',
    subtitle: '四柱排盘、大运流年与喜用详批',
    accent: 'gold',
    Component: BaziTool,
  },
  {
    id: 'stoic',
    name: '观心焚炉',
    shortName: '焚炉',
    subtitle: '斯多葛二分，焚化可控之外',
    accent: 'vermilion',
    Component: StoicFurnaceTool,
  },
  {
    id: 'quiz',
    name: '趣测',
    shortName: '趣测',
    subtitle: '魔法分院，照见本心',
    accent: 'gold',
    Component: QuizHubTool,
  },
];
