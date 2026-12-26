import type { ToolModule } from './types';
import { JiaobeiTool } from './jiaobei/JiaobeiTool';
import { CoinTool } from './coin/CoinTool';
import { LotsTool } from './lots/LotsTool';
import { ZiweiTool } from './ziwei/ZiweiTool';
import { DreamTool } from './dream/DreamTool';
import { QuizHubTool } from './quiz/QuizHubTool';

/**
 * 「顺意 · Accord」工具注册表
 * 后续扩展电子木鱼、塔罗等玩法，只需在此追加模块即可自动出现在导航中。
 */
export const TOOL_REGISTRY: ToolModule[] = [
  {
    id: 'jiaobei',
    name: '掷圣杯',
    shortName: '圣杯',
    subtitle: '一阴一阳，问心决疑',
    accent: 'vermilion',
    Component: JiaobeiTool,
  },
  {
    id: 'coin',
    name: '抛硬币',
    shortName: '硬币',
    subtitle: '一念起落，化繁为简',
    accent: 'gold',
    Component: CoinTool,
  },
  {
    id: 'lots',
    name: '求灵签',
    shortName: '灵签',
    subtitle: '古寺摇竹，指点迷津',
    accent: 'gold',
    Component: LotsTool,
  },
  {
    id: 'ziwei',
    name: '紫微盘',
    shortName: '紫微',
    subtitle: '星曜布盘，洞见格局',
    accent: 'gold',
    Component: ZiweiTool,
  },
  {
    id: 'dream',
    name: '解梦占卜',
    shortName: '解梦',
    subtitle: '夜梦观心，古意映照',
    accent: 'gold',
    Component: DreamTool,
  },
  {
    id: 'quiz',
    name: '趣味测试',
    shortName: '趣测',
    subtitle: '魔法分院，照见本心',
    accent: 'gold',
    Component: QuizHubTool,
  },
];
