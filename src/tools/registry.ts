import type { ToolModule } from './types';
import { JiaobeiTool } from './jiaobei/JiaobeiTool';
import { CoinTool } from './coin/CoinTool';

/**
 * 「顺意 · Accord」工具注册表
 * 后续扩展抽签、电子木鱼、塔罗、转盘等玩法，只需在此追加模块即可自动出现在导航中。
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
];
