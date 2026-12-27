# 「顺意 · Accord」技术实现文档

> 本文档完整梳理「顺意 · Accord」移动端玄学、决策与趣测 PWA 的整体架构、技术选型、核心模块实现、物理音效引擎、离线海报管线及 iOS PWA 适配方案。

---

## 1. 项目概览与技术栈

- **项目名称**：顺意 · Accord（`accord`）
- **设计语言**：深黑曜石暗调（`#0E0D0C`）+ 复古鎏金（`#C8A96E` / `#DFC186`）+ 宋/衬线古典排版，移动端单手竖屏优先。
- **部署路径**：统一适配子路径 `/accord/`（`vite.config.ts` `base: '/accord/'`、PWA `start_url` / `scope` 均为 `/accord/`）。

### 核心依赖

| 类别 | 技术 / 依赖 | 用途 |
| :--- | :--- | :--- |
| 前端框架 | `React 19` + `TypeScript ~5.7` | 组件化 UI 与严格类型检查（`tsc -b`） |
| 构建与样式 | `Vite 6` + `Tailwind CSS v4`（`@tailwindcss/vite`） | 极速 HMR 热更新与原子化样式 |
| 3D 渲染 | `Three.js`（`@types/three`） | 掷圣杯 3D 桃木物理抛掷、抛硬币 3D 金属旋转、求灵签 3D 竹筒摇签 |
| 东方术数历法 | `iztro` + `lunar-typescript` | 紫微斗数安星排盘；八字四柱/十神/藏干/大运流年；老黄历干支宜忌与十二时辰 |
| PWA 离线能力 | `vite-plugin-pwa`（Workbox `generateSW`） | 全站静态资源离线预缓存（`maximumFileSizeToCacheInBytes: 5 MiB`）、桌面安装与更新提示 |
| 图标体系 | `lucide-react` + 自研纯矢量 SVG | 极简线性 UI 图标、12 星座纯矢量天文符号、木鱼 6 款雕刻形象 |

---

## 2. 目录结构与插件化架构

```text
shunyi/
├── index.html                  # PWA meta（viewport-fit=cover / black-translucent）与入口
├── vite.config.ts              # base: '/accord/' 与 VitePWA Workbox 离线配置
├── public/                     # 静态资源（全部通过 import.meta.env.BASE_URL 引用）
│   ├── icons/                  # 1:1 实景圣杯 PWA 图标（192/512/apple-touch-icon/favicon）
│   ├── hogwarts/               # Apple Vision 抠图分院帽 PNG + 四大学院中世纪徽章 JPG
│   ├── mbti/                   # 16 型人格官方风格矢量 SVG 插画
│   ├── tarot/                  # 1909 经典韦特 22 张大阿卡纳原版插画（0.jpg ~ 21.jpg）
│   └── textures/               # 3D 硬币双面浮雕纹理（阿波罗 / 赫拉克勒斯）
└── src/
    ├── App.tsx                 # 全局外壳（顶栏 + 主视口 + 4+1 底部导航 + 「更多」浮层）
    ├── index.css               # 全局视觉变量、iOS PWA 100lvh 适配、关键帧动画
    ├── components/             # 通用组件（省市区三级选择器、历史抽屉、PWA 安装与更新提示）
    ├── shared/                 # 共享基础设施（物理音效引擎、震动、摇一摇、真随机、全国省市区库）
    └── tools/                  # 插件化功能模块（由 registry.ts 统一注册）
        ├── registry.ts         # 工具注册表（TOOL_REGISTRY）
        ├── types.ts            # 统一 ToolProps / ToolModule 接口
        ├── divine/             # 问卦聚合容器（圣杯 / 硬币 / 灵签）
        ├── jiaobei/            # 3D 掷圣杯（含三圣杯连掷状态机）
        ├── coin/               # 3D 抛硬币
        ├── lots/               # 古典 36 签求灵签
        ├── ziwei/              # 紫微斗数（文墨专业版排盘 + 真太阳时 + 详批）
        ├── tarot/              # 1909 韦特塔罗占卜 + 朋友圈海报
        ├── quiz/               # 趣测馆（霍格沃茨分院 / MBTI 十六型人格）
        ├── bazi/               # 问真八字（四/六柱排盘 + 大运流年 + 喜用详批）
        ├── zodiac/             # 十二星座（天文 Meeus 引擎 + 纯矢量符号 + 星图海报）
        ├── almanac/            # 老黄历（宜忌、方位、神煞、十二时辰）
        ├── dream/              # 周公解梦
        ├── muyu/               # 静心木鱼（6 形象 × 5 材质 × 3 音色）
        └── answers/            # 答案之书（3/4 摊开实体书 + 3D 翻页 + 书签海报）
```

### 导航与视口策略
- **4 + 1 底部固定导航**（`src/App.tsx`）：
  - 主栏 4 项：`问卦`、`紫微`、`塔罗`、`趣测`；
  - 第 5 项：`更多`（点击弹出 2×3 宫格聚合菜单：`问真八字`、`星座`、`黄历`、`解梦`、`木鱼`、`答案之书`）。
- **视口滚动隔离**：
  - 交互舞台类模块（`divine`、`ziwei`、`tarot`、`muyu`、`answers`）在 `<main>` 上锁定 `overflow-hidden`，确保核心主舞台撑满竖屏、底部主按钮绝对固定不随内容滚动；
  - 信息阅读类模块（`bazi`、`zodiac`、`almanac`、`dream`、`quiz`）在 `<main>` 内启用 `overflow-y-auto overscroll-contain` 独立滚动，顶栏与底栏始终固定。

---

## 3. 核心功能模块技术实现

### 3.1 问卦三器（`divine` / `jiaobei` / `coin` / `lots`）
- **3D 掷圣杯（`JiaobeiStage3D.tsx` + `JiaobeiTool.tsx`）**：
  - Three.js 程序化构建双面弯曲桃木筊杯（凸面朱漆 + 平面木纹），引入随机旋转角与弹性落台动画；
  - 结果采用**非侵入式悬浮解析卡**叠于案台下半部，避免挤占布局；
  - 内置「三圣杯」连掷状态机（`0/3 ~ 3/3` 金珠与数字进度条、中断提示与安全重置）。
- **3D 抛硬币（`CoinStage3D.tsx` + `CoinTool.tsx`）**：
  - 自定义双面古典浮雕金属材质（正反面阿波罗 / 赫拉克勒斯纹理），落地人物朝向引入随机平面旋转角；相机距离与抛物线最高点经精确约束，确保竖屏绝不溢出裁切。
- **古典求灵签（`LotsStage3D.tsx` + `LotsTool.tsx`）**：
  - 36 支古典灵签库；摇筒后单签自筒口倾倒定格并虚化签筒，弹出签文、诗意、事业/感情/行动指引。

### 3.2 紫微斗数 · 文墨专业版（`src/tools/ziwei/`）
- **真太阳时引擎（`trueSolarTime.ts`）**：基于天文均时差公式（Equation of Time）+ 出生地经度（东八区基准 120°E）自动校正至分钟级，支持 1 小时颗粒度（24 档时段）并处理跨日偏移。
- **十二宫竖矩形满屏盘（`ZiweiChart.tsx`）**：`grid-cols-4 grid-rows-4 h-full` 高空间利用率排布；中宫 2×2 展示四柱、真太阳时、命主/身主与三方四正连线；支持 `三合 / 飞星 / 四化` 视图切换，底部无缝衔接 `大限 / 流年 / 流月 / 流日` 四级运限条；详批采用底部抽屉弹出，不破坏满屏排盘。

### 3.3 问真八字（`src/tools/bazi/`）
- **历法与命理引擎（`baziEngine.ts`）**：调用 `lunar-typescript` 的 `Solar -> Lunar -> EightChar`（`sect = 2`），精确计算四柱干支、主星十神、地支藏干与藏干十神、十二长生、纳音、空亡、胎元/胎息/命宫/身宫、起运时间与十年大运流年；
- **神煞与旺衰喜用**：内置天乙贵人、文昌、禄神、羊刃、桃花、驿马、华盖、将星查表；按天干/月令/藏干加权计算五行占比，自动判定身旺/身弱、月令格局与喜用/忌神；
- **交互式六柱表（`BaziTool.tsx`）**：支持四柱/六柱（叠入所选大运+流年）同屏对照、大运流年点选联动批断、命理详批与本地多命例管理。

### 3.4 韦特塔罗占卜（`src/tools/tarot/`）
- **1909 韦特原版牌画**：本地离线存储全部 22 张大阿卡纳原画（`public/tarot/0.jpg`~`21.jpg`），并手绘 180° 对称玫瑰百合经典牌背（`TarotCardFace.tsx`），采用真实 CSS 3D `rotateY(180deg)` 翻牌；
- **全流程四阶段体验（`TarotTool.tsx`）**：
  1. 准备页：5 张互动悬浮展示牌 + 5 种牌阵方格 + 玩法规则弹窗 + 22 牌典速查；
  2. 选牌页：双环星盘祭坛 + 阻尼中心聚焦横滑牌廊（`snap-x snap-mandatory`）+ 灵犀代抽轮盘；
  3. 翻牌页：3D 悬浮错位牌阵 + 可关闭单牌详情抽屉（翻牌 0px 布局抖动）；
  4. 总体结果页：并排 3D 悬浮总览 + 综合总断 + **1080×1920 朋友圈分享图**（`tarotPoster.ts`）。

### 3.5 十二星座天文星盘（`src/tools/zodiac/`）
- **天文计算引擎（`astroEngine.ts`）**：基于 Jean Meeus 天文算法纯前端实时计算太阳黄经、月亮黄经与地方恒星时（LST）推算上升星座（Ascendant）；
- **纯矢量天文符号（`ZodiacVectorIcons.tsx`）**：手绘 12 星座 `24×24` 单线 SVG 路径，在星盘表圈、三联规格卡与 Canvas 1080×1920 星图海报（`Path2D`）中彻底替代系统 Emoji。

### 3.6 答案之书（`src/tools/answers/`）
- **3/4 非对称实体摊开书（`AnswersBookTool.tsx`）**：合书态为深海藏蓝烫金硬壳；长按感应或轻点即掀开进入 **左 1/4 贴边渐进毛玻璃斜角纸叠 + 右 3/4 竖版暖黄宣纸正面特写**；
- **动态模糊疾翻与印刷体融纸**：长按时 3 层带动态模糊文字的宣纸以中缝为轴 180° 疾翻，松手后原地零跳变清晰定格；内页文字采用 `mix-blend-multiply` + 松烟暖炭墨色 + 铅字微压痕与棉纸纤维肌理；配 100+ 双语答案库与 1080×1920 书签分享图。

### 3.7 趣测馆、老黄历、解梦与静心木鱼
- **霍格沃茨分院（`HogwartsQuiz.tsx` / `SortingHatEffect.tsx`）**：10 题速测 / 28 题完整版，配合 Apple Vision 神经抠图透明分院帽 + 双环星盘仪式特效 + 复古羊皮纸蜡封录取通知书海报；
- **MBTI 十六型人格（`MbtiQuiz.tsx`）**：7 点里克特量表（20/40 题），集成 16 套官方风格矢量 SVG 插画、四维深度报告（含荣格八维）与黑金信息长图；
- **静心木鱼（`MuyuTool.tsx`）**：6 款雕刻造型（古刹木鱼 / 招财禅猫 / 静心禅蛙 / 清莲禅珠 / 聚财元宝 / 几何鱼灵）× 5 套材质皮肤（30 种组合），支持自定义飘字、自动禅诵与功德持久化；
- **老黄历（`AlmanacTool.tsx`）& 解梦（`DreamTool.tsx`）**：基于 `lunar-typescript` 实时推算每日宜忌、吉神方位、十二时辰；内置关键词匹配周公解梦库。

---

## 4. 共享基础设施与工程亮点

### 4.1 离线物理声学合成引擎（`src/shared/audio.ts`）
零外部音频文件，全部基于 Web Audio API 实时物理建模合成（彻底摒弃刺耳电子蜂鸣）：
- **圣杯木击声**：三角波 + 带通滤波模拟两块木筊先后清脆弹落；
- **竹签击打竹筒声**：3 层滤波白噪（510Hz 中空竹腔共鸣 + 1380Hz 竹壁泛音 + 2650Hz 干竹尖端瞬态）+ 竹签摩擦沙沙声；
- **塔罗纸牌 & 答案之书翻页声**：纯磨砂纸张高通/带通噪声包络 + 纸缘轻弹 + 绒布桌面低频闷响；
- **木鱼三音色**：沉香老檀（288Hz 中空腔体下坠）、清脆樟木（392Hz）、古刹铜磬（528Hz 泛音延音）。

### 4.2 1080×1920 朋友圈高清海报管线
所有分享图（塔罗、答案之书、本命星图、MBTI、霍格沃茨录取书）均采用原生 **HTML5 Canvas 2D 离屏合成**，零第三方截图库（避免 `html2canvas` 字体偏移与跨域白屏），支持：
- iPhone 长按预览图直接存相册；
- 优先调用原生 `navigator.share({ files })`（Web Share API Level 2），不支持时自动降级 `<a download>`。

### 4.3 全国省市区三级地理库（`src/shared/chinaRegions.ts` + `BirthPlacePicker.tsx`）
内置中国 34 个省级行政区（250+ 地级市及主要区县）与海外主要城市精确经纬度与时区，统一复用于紫微斗数、问真八字与十二星座。

### 4.4 iOS Standalone PWA 全屏适配（`src/index.css` + `src/App.tsx`）
- 解决 iOS `viewport-fit=cover` + `black-translucent` 下 `fixed inset-0` 导致底部多出约 59px 空白带的 WebKit 经典 Bug：
  - 普通浏览器使用 `height: 100dvh`；
  - 独立桌面模式（`@media all and (display-mode: standalone)` 与 JS 检测 `navigator.standalone` 挂载 `html.ios-standalone`）强制 `height: 100vh; height: 100lvh;`，导航栏背景严丝合缝贴底，内部通过 `env(safe-area-inset-bottom)` 避让小白条。
- 顶部极简桌面图标引导（`InstallPwaModal.tsx`）：在 `standalone` 模式下自动隐藏，Android/Chrome 触发原生 `beforeinstallprompt`，iOS Safari / 微信内弹出两步安装指引。

---

## 5. 后续规划（Roadmap）
- **周易六爻**：三枚古铜钱 3D 六次起卦 + 64 卦本卦/变卦卦象与白话详批。
- **更多交互玩法备选**：电子上香（流体青烟）、108 颗盘珠手串、小六壬掐指一算、双人合盘。
