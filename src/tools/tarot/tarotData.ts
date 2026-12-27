export type TarotSpreadId = 'single' | 'three_time' | 'choice' | 'love_mirror' | 'five_cross';

export interface SpreadPosition {
  key: string;
  label: string;
  hint: string;
}

export interface TarotSpread {
  id: TarotSpreadId;
  name: string;
  enName: string;
  count: number;
  desc: string;
  positions: SpreadPosition[];
}

export const TAROT_SPREADS: TarotSpread[] = [
  {
    id: 'single',
    name: '单张指引',
    enName: 'ONE CARD',
    count: 1,
    desc: '聚焦当下核心问题，抽取一张主牌获得直觉启示',
    positions: [{ key: 'core', label: '核心启示', hint: '当下最关键的能量与直接答案' }],
  },
  {
    id: 'three_time',
    name: '时间之流',
    enName: 'PAST · PRESENT · FUTURE',
    count: 3,
    desc: '最经典三张圣三角，完整梳理事情的来龙去脉与走向',
    positions: [
      { key: 'past', label: '过去因缘', hint: '促成现状的根源与过往积累' },
      { key: 'present', label: '当下局势', hint: '此刻正在发生的核心张力' },
      { key: 'future', label: '未来走向', hint: '顺势发展下的趋势与结果' },
    ],
  },
  {
    id: 'choice',
    name: '二选一抉择',
    enName: 'TWO PATHS',
    count: 3,
    desc: '面对两个选项举棋不定时，照见各自的发展轨迹',
    positions: [
      { key: 'mind', label: '当下心境', hint: '你内心真实的顾虑与立足点' },
      { key: 'optionA', label: '选项 A 走向', hint: '选择第一条路径的能量演变' },
      { key: 'optionB', label: '选项 B 走向', hint: '选择第二条路径的能量演变' },
    ],
  },
  {
    id: 'love_mirror',
    name: '爱情关系阵',
    enName: 'HEART MIRROR',
    count: 3,
    desc: '透视双方真实心意、隐秘期待与感情关系走势',
    positions: [
      { key: 'self', label: '你的心意', hint: '你在这段关系里的真实状态与渴望' },
      { key: 'other', label: '对方想法', hint: '对方内心对你的态度与顾虑' },
      { key: 'bond', label: '关系走向', hint: '两人互动的未来演变与建议' },
    ],
  },
  {
    id: 'five_cross',
    name: '五牌深度全维阵',
    enName: 'DEEP FIVE CROSS',
    count: 5,
    desc: '重大事务深度占卜：剖析现状、阻碍、潜意识、建议与结果',
    positions: [
      { key: 'now', label: '核心现状', hint: '事情当下最本质的处境' },
      { key: 'block', label: '眼前阻碍', hint: '横亘在前的考验或盲区' },
      { key: 'sub', label: '潜意识因', hint: '暗中驱动局势的深层原因' },
      { key: 'guide', label: '破局建议', hint: '当下最有利的应对之策' },
      { key: 'outcome', label: '最终走向', hint: '按建议推进后的趋势结果' },
    ],
  },
];

export interface TarotCard {
  id: number;
  numeral: string;
  name: string;
  enName: string;
  element: '火' | '水' | '风' | '土';
  astro: string;
  glyph: string;
  uprightKeywords: string[];
  reversedKeywords: string[];
  uprightMeaning: string;
  reversedMeaning: string;
  careerAdvice: string;
  loveAdvice: string;
  actionTip: string;
}

export const MAJOR_ARCANA: TarotCard[] = [
  {
    id: 0,
    numeral: '0',
    name: '愚者',
    enName: 'THE FOOL',
    element: '风',
    astro: '天王星',
    glyph: '✦',
    uprightKeywords: ['全新启程', '无畏直觉', '无限可能'],
    reversedKeywords: ['冲动草率', '逃避现实', '犹豫止步'],
    uprightMeaning: '一段崭新的旅程正在脚下展开。此时不必被旧经验束缚，带着轻盈的好奇心迈出第一步，宇宙会接住你的勇敢。',
    reversedMeaning: '提醒你审视是否过于理想化或忽略了显而易见的现实风险；也可能是过度害怕犯错而迟迟不敢起跳。',
    careerAdvice: '利跨界试水、开启新项目或跳出舒适区，先小步验证再放大投入。',
    loveAdvice: '保持真诚松弛的心态，放下过往包袱，容易遇见意料之外的新鲜缘分。',
    actionTip: '先迈出低成本的第一步，在行动中修正方向。',
  },
  {
    id: 1,
    numeral: 'I',
    name: '魔术师',
    enName: 'THE MAGICIAN',
    element: '风',
    astro: '水星',
    glyph: '∞',
    uprightKeywords: ['显化创造', '资源齐备', '主动掌控'],
    reversedKeywords: ['精力分散', '信心不足', '言行不一'],
    uprightMeaning: '你手中已经握齐了成事所需的全部要素（意志、技能、人脉与时机），现在是化想法为现实的黄金显化期。',
    reversedMeaning: '能力并不欠缺，但容易因目标太多、自我怀疑或沟通失真而损耗筹码，需重新聚焦核心杠杆。',
    careerAdvice: '主动争取主导权、展示专业方案或启动创意落地，执行力决定回报上限。',
    loveAdvice: '魅力在线、沟通顺畅，主动制造一次高质量互动能迅速拉近距离。',
    actionTip: '把最关键的一件事立刻推进落地，别只停留在构思阶段。',
  },
  {
    id: 2,
    numeral: 'II',
    name: '女祭司',
    enName: 'THE HIGH PRIESTESS',
    element: '水',
    astro: '月亮',
    glyph: '☽',
    uprightKeywords: ['深层直觉', '静观其变', '隐秘真相'],
    reversedKeywords: ['忽略直觉', '信息遮蔽', '情绪压抑'],
    uprightMeaning: '表面之下另有暗流，答案不在喧嚣的外界而在你安静时的第一直觉里。此刻宜守不宜躁，静待水落石出。',
    reversedMeaning: '你可能正刻意回避内心早已察觉的真相，或被流言干扰判断；先沉淀下来倾听自己。',
    careerAdvice: '暂缓仓促拍板，多做幕后调研与底牌核实，看清隐藏条款再行动。',
    loveAdvice: '关系偏含蓄慢热，多留意对方的细微行动而非口头承诺。',
    actionTip: '留出独处时间，相信你反复浮现的那个直觉信号。',
  },
  {
    id: 3,
    numeral: 'III',
    name: '女皇',
    enName: 'THE EMPRESS',
    element: '土',
    astro: '金星',
    glyph: '♀',
    uprightKeywords: ['丰盛滋养', '审美创造', '顺遂开花'],
    reversedKeywords: ['过度操心', '灵感滞涩', '自我忽视'],
    uprightMeaning: '充满生命力与丰盛回报的周期。你此前悉心浇灌的事业、关系或创作，正进入自然生长与收获的肥沃阶段。',
    reversedMeaning: '近期可能对外付出过多而忘了滋养自己，或因急于求成打破了事物自然成熟的节奏。',
    careerAdvice: '利美学、内容、品牌与长期积累型项目，注重品质感会带来溢价回报。',
    loveAdvice: '温暖甜蜜、充满吸引力，享受当下的陪伴与生活仪式感。',
    actionTip: '善待自己的身体与感官，在丰盈松弛的状态下好运最容易靠近。',
  },
  {
    id: 4,
    numeral: 'IV',
    name: '皇帝',
    enName: 'THE EMPEROR',
    element: '火',
    astro: '白羊座',
    glyph: '♈',
    uprightKeywords: ['秩序掌控', '稳健担当', '权威定局'],
    reversedKeywords: ['过度控制', '僵化固执', '缺乏章法'],
    uprightMeaning: '局面需要清晰的规则、边界与铁腕执行。当你用理性架构替代情绪摇摆，就能稳稳立于不败之地。',
    reversedMeaning: '警惕因过度强势引发抵触，或反过来因缺乏纪律与规划而让局势失控。',
    careerAdvice: '适合定制度、控节奏、谈核心资源与承担关键管理职责，务实稳进。',
    loveAdvice: '承诺与安全感是核心，少一点控制欲、多一点温柔倾听会更稳固。',
    actionTip: '写下清晰的边界与行动时间表，按原则果断推进。',
  },
  {
    id: 5,
    numeral: 'V',
    name: '教皇',
    enName: 'THE HIEROPHANT',
    element: '土',
    astro: '金牛座',
    glyph: '♉',
    uprightKeywords: ['传统智慧', '贵人指点', '契约共识'],
    reversedKeywords: ['打破教条', '另辟蹊径', '观念分歧'],
    uprightMeaning: '遵循成熟体系、请教资深前辈或尊重正式契约会为你省去大量弯路，正统路径此刻最稳妥。',
    reversedMeaning: '旧规则已经不再适配你的成长，是时候忠于自己的独立判断，寻找更有活力的解法。',
    careerAdvice: '利考证进修、大平台合作、寻求导师背书或按成熟范式稳步推进。',
    loveAdvice: '三观契合与长远承诺尤为重要，适合认真探讨未来规划。',
    actionTip: '向一位你真正敬重的行家请教，往往一句话就能点破迷津。',
  },
  {
    id: 6,
    numeral: 'VI',
    name: '恋人',
    enName: 'THE LOVERS',
    element: '风',
    astro: '双子座',
    glyph: '♊',
    uprightKeywords: ['灵魂契合', '重要抉择', '真心共鸣'],
    reversedKeywords: ['举棋不定', '价值冲突', '失衡妥协'],
    uprightMeaning: '这既代表强烈的双向吸引与合作默契，也象征一次发自本心的关键抉择——选那个与你价值观真正同频的选项。',
    reversedMeaning: '内心在理智与渴望之间拉扯，或为了讨好外界而做出违背本心的妥协。',
    careerAdvice: '利强强联合与默契搭档，做选择时优先看长期理念是否同频。',
    loveAdvice: '心动与真诚共振的吉兆，坦诚表达心意能迎来正向回应。',
    actionTip: '问自己“如果不在乎他人眼光，我会选哪一个”，答案就在其中。',
  },
  {
    id: 7,
    numeral: 'VII',
    name: '战车',
    enName: 'THE CHARIOT',
    element: '水',
    astro: '巨蟹座',
    glyph: '♋',
    uprightKeywords: ['强势推进', '意志凯旋', '突破僵局'],
    reversedKeywords: ['方向迷失', '用力过猛', '节奏受阻'],
    uprightMeaning: '只要目标笃定、收拢分散的精力，你就能驾驭矛盾力量一路高歌猛进，迎来实打实的阶段性胜利。',
    reversedMeaning: '当前像是在踩油门的同时踩刹车，先校准方向与情绪，再加速冲刺。',
    careerAdvice: '利冲刺业绩、外地拓展、竞标谈判与强势拿下关键里程碑。',
    loveAdvice: '关系需要主动推动破冰，但切忌把个人节奏强加给对方。',
    actionTip: '锁定唯一核心目标，集中火力打穿它。',
  },
  {
    id: 8,
    numeral: 'VIII',
    name: '力量',
    enName: 'STRENGTH',
    element: '火',
    astro: '狮子座',
    glyph: '♌',
    uprightKeywords: ['以柔克刚', '内在定力', '耐心驯服'],
    reversedKeywords: ['自我怀疑', '情绪耗竭', '急躁失衡'],
    uprightMeaning: '真正的掌控不是硬碰硬，而是用笃定的耐心与温柔气场化解阻力。你比自己以为的更有韧性。',
    reversedMeaning: '精力略显透支导致自信动摇，此刻不需要强撑，先恢复内在电量。',
    careerAdvice: '面对棘手合作或高压任务，用温和而坚定的沟通最容易赢得主动权。',
    loveAdvice: '包容与耐心会让感情升温，以柔克刚远胜过争执输赢。',
    actionTip: '深呼吸稳住心神，用温柔而不可动摇的立场应对挑战。',
  },
  {
    id: 9,
    numeral: 'IX',
    name: '隐士',
    enName: 'THE HERMIT',
    element: '土',
    astro: '处女座',
    glyph: '♍',
    uprightKeywords: ['独处自省', '洞见真理', '沉淀蓄力'],
    reversedKeywords: ['过度封闭', '孤立无援', '逃避社交'],
    uprightMeaning: '暂时从外界喧嚣中抽身一步，点亮内在的提灯向内求索。这段沉淀期会为你看清下一阶段真正值得走的路。',
    reversedMeaning: '独处若变成逃避现实的孤岛就会消耗能量，适度向信任的人敞开一扇窗。',
    careerAdvice: '适合复盘方法论、打磨核心壁垒与深度研究，不必急于向外炫耀。',
    loveAdvice: '先厘清自己真正想要的关系模样，高质量独处比勉强凑合更重要。',
    actionTip: '关掉多余社交噪音，给自己一段安静思考与复盘的留白。',
  },
  {
    id: 10,
    numeral: 'X',
    name: '命运之轮',
    enName: 'WHEEL OF FORTUNE',
    element: '火',
    astro: '木星',
    glyph: '☸',
    uprightKeywords: ['转机降临', '顺势而起', '周期更迭'],
    reversedKeywords: ['短暂逆风', '抗拒变化', '旧循环重演'],
    uprightMeaning: '命运的齿轮正在转动，一个意料之外的契机或外部变化即将打破停滞，顺势借力将事半功倍。',
    reversedMeaning: '正处周期低谷或重复旧模式，切忌与大势硬扛，守好底盘静待风向回转。',
    careerAdvice: '敏锐捕捉行业风口与突发机会，灵活应变者最先吃到红利。',
    loveAdvice: '缘分自带奇妙转折，顺其自然往往比刻意强求更有惊喜。',
    actionTip: '拥抱变化而非死守旧局，顺风时果断扬帆。',
  },
  {
    id: 11,
    numeral: 'XI',
    name: '正义',
    enName: 'JUSTICE',
    element: '风',
    astro: '天秤座',
    glyph: '♎',
    uprightKeywords: ['公平裁决', '因果明晰', '理性权衡'],
    reversedKeywords: ['失衡偏颇', '逃避责任', '标准模糊'],
    uprightMeaning: '一切终将回归客观公正与因果对等。你过往种下的诚意与专业会得到公允回馈，当下宜以事实和原则定夺。',
    reversedMeaning: '留意是否存在信息不对等、情感偏心或未厘清的权责漏洞，务求透明。',
    careerAdvice: '利签约合规、绩效评定、法务谈判与权责梳理，白纸黑字最稳妥。',
    loveAdvice: '平等尊重与双向付出是感情长久的基石，有话直说避免积怨。',
    actionTip: '拿掉情绪滤镜，把事实与利弊列在纸面上客观判断。',
  },
  {
    id: 12,
    numeral: 'XII',
    name: '倒吊人',
    enName: 'THE HANGED MAN',
    element: '水',
    astro: '海王星',
    glyph: '♆',
    uprightKeywords: ['换位顿悟', '主动暂停', '以退为进'],
    reversedKeywords: ['无谓拖延', '白白牺牲', '固执内耗'],
    uprightMeaning: '眼前的停滞并非坏事，而是宇宙按下暂停键，邀请你倒过来看世界——换一个完全不同的视角，僵局瞬间松动。',
    reversedMeaning: '如果等待只是出于恐惧而非策略，或一味委屈自己换不来尊重，就该果断结束消耗。',
    careerAdvice: '暂时放缓硬推，从用户或对手视角重新审视方案，往往能发现破局奇招。',
    loveAdvice: '给彼此一点缓冲空间，退后一步反而能看清这段关系的真实分量。',
    actionTip: '尝试用与平时完全相反的思路推演一次这件事。',
  },
  {
    id: 13,
    numeral: 'XIII',
    name: '死神',
    enName: 'DEATH',
    element: '水',
    astro: '天蝎座',
    glyph: '♏',
    uprightKeywords: ['彻底蜕变', '辞旧迎新', '破茧重生'],
    reversedKeywords: ['恋旧难舍', '抗拒转型', '蜕变迟缓'],
    uprightMeaning: '并非终点，而是最彻底的更新与断舍离。告别已经耗尽生命力的旧阶段，新生的曙光才能真正照进来。',
    reversedMeaning: '明明知道旧模式已不再合适却仍紧紧抓着不放，越早体面放手越早轻松。',
    careerAdvice: '适合果断止损、转型升级或彻底重构旧业务，破而后立格局更大。',
    loveAdvice: '要么彻底翻篇告别内耗关系，要么放下旧伤以全新姿态重新相处。',
    actionTip: '清理掉一件一直在消耗你精力的旧事或旧习惯。',
  },
  {
    id: 14,
    numeral: 'XIV',
    name: '节制',
    enName: 'TEMPERANCE',
    element: '火',
    astro: '射手座',
    glyph: '♐',
    uprightKeywords: ['调和平衡', '从容疗愈', '水到渠成'],
    reversedKeywords: ['用力失衡', '急躁冒进', '内外失调'],
    uprightMeaning: '不疾不徐、恰到好处的中庸智慧。把看似对立的资源与情绪温和融合，时间会把一切调制成最醇厚的味道。',
    reversedMeaning: '近期可能陷入极端摇摆（要么过度透支、要么彻底摆烂），先把生活节奏拉回平稳。',
    careerAdvice: '利跨部门协调、资源整合与长期稳健推进，切忌拔苗助长。',
    loveAdvice: '细水长流的默契与互相迁就，是当下最滋养彼此的相处方式。',
    actionTip: '保持克制与耐心，用中庸平稳的节奏持续推进。',
  },
  {
    id: 15,
    numeral: 'XV',
    name: '恶魔',
    enName: 'THE DEVIL',
    element: '土',
    astro: '摩羯座',
    glyph: '♑',
    uprightKeywords: ['欲望执念', '强烈吸引', '看清束缚'],
    reversedKeywords: ['挣脱枷锁', '清醒觉醒', '重掌自由'],
    uprightMeaning: '提示你正视内心的强烈渴望、现实利益或某种难以割舍的执念——看清锁链其实握在自己手里，便不会被其反噬。',
    reversedMeaning: '正在从一段消耗型关系、焦虑执念或不良习惯中清醒抽身，重获主导权。',
    careerAdvice: '商业野心与变现欲望强烈，但务必守住合规边界，警惕看似诱人的短期陷阱。',
    loveAdvice: '吸引力极强但易带占有欲或拉扯感，保持清醒自我才不会迷失。',
    actionTip: '诚实问自己：这件事是出于热爱，还是出于恐惧与不甘？',
  },
  {
    id: 16,
    numeral: 'XVI',
    name: '高塔',
    enName: 'THE TOWER',
    element: '火',
    astro: '火星',
    glyph: '⚡',
    uprightKeywords: ['骤变觉醒', '真相揭露', '打破虚幻'],
    reversedKeywords: ['化险为夷', '延迟崩塌', '暗中调整'],
    uprightMeaning: '一场突如其来的震动正在击碎原本就不稳固的假象。虽然短暂令人措手不及，但它替你扫清了隐患，为真基石腾出空间。',
    reversedMeaning: '风波的冲击力已被大幅缓冲，趁早主动修补脆弱环节，便能平稳过关。',
    careerAdvice: '面对突发变动迅速做应急预案与止损，危中藏机，别死守旧框架。',
    loveAdvice: '积压已久的问题一次性摊开反而是好事，直面真相才能决定去留。',
    actionTip: '主动拆掉摇摇欲坠的旧假设，比被动等它倒塌更有掌控感。',
  },
  {
    id: 17,
    numeral: 'XVII',
    name: '星星',
    enName: 'THE STAR',
    element: '风',
    astro: '水瓶座',
    glyph: '★',
    uprightKeywords: ['希望疗愈', '灵感澄明', '星辰指引'],
    reversedKeywords: ['信心暂低', '自我怀疑', '灵感疲惫'],
    uprightMeaning: '风雨过后的清澈星夜，充满希望、疗愈与纯净灵感。你正走在与灵魂高度契合的方向上，请保持笃定与赤诚。',
    reversedMeaning: '并非前路无光，而是短暂的疲惫遮住了抬头看星的心情，先温柔接纳当下。',
    careerAdvice: '利创意灵感、个人品牌、长远愿景与口碑发酵，真诚是最强通行证。',
    loveAdvice: '清澈坦荡、彼此治愈的温柔氛围，适合敞开心扉分享梦想。',
    actionTip: '保持乐观与纯净初衷，你期待的回响正在靠近。',
  },
  {
    id: 18,
    numeral: 'XVIII',
    name: '月亮',
    enName: 'THE MOON',
    element: '水',
    astro: '双鱼座',
    glyph: '☾',
    uprightKeywords: ['迷雾暗涌', '潜意识梦境', '审慎辨明'],
    reversedKeywords: ['迷雾散去', '真相浮现', '走出不安'],
    uprightMeaning: '月色朦胧、真假难辨，情绪容易放大未知的担忧。此刻不必急着给未明朗的事下定论，边走边验证细节。',
    reversedMeaning: '此前困扰你的猜忌、误会或模糊地带正逐渐清晰，安心感正在回归。',
    careerAdvice: '重要合作或数据务必多方核实，谨防口头承诺与信息差误判。',
    loveAdvice: '避免胡思乱想和过度脑补，把疑问温柔摊开沟通比暗自猜测更有效。',
    actionTip: '区分「真实事实」与「脑海里的想象」，天亮之前先稳住阵脚。',
  },
  {
    id: 19,
    numeral: 'XIX',
    name: '太阳',
    enName: 'THE SUN',
    element: '火',
    astro: '太阳',
    glyph: '☉',
    uprightKeywords: ['光明喜悦', '圆满成功', '坦荡显化'],
    reversedKeywords: ['短暂阴云', '过度乐观', '光芒内敛'],
    uprightMeaning: '塔罗中最温暖璀璨的吉兆之一！阴霾彻底散尽，喜悦、成功、认可与充沛的生命力正迎面而来，尽情绽放吧。',
    reversedMeaning: '好事仍在路上，只是节奏稍慢半拍或自己还没完全放开去享受这份肯定。',
    careerAdvice: '成果高光显化，利公开展示、签约成交、升职嘉奖与扩大影响力。',
    loveAdvice: '明朗坦诚、温暖甜蜜，彼此之间充满正向滋养与安心感。',
    actionTip: '大方站到聚光灯下，自信分享你的热情与成果。',
  },
  {
    id: 20,
    numeral: 'XX',
    name: '审判',
    enName: 'JUDGEMENT',
    element: '火',
    astro: '冥王星',
    glyph: '♇',
    uprightKeywords: ['觉醒召唤', '关键蜕变', '过往回响'],
    reversedKeywords: ['自我苛责', '错失信号', '犹豫不决'],
    uprightMeaning: '一次高维度的清醒觉醒与阶段总结。过往的积累正迎来重要回响，回应内心的召唤，你将迈入全新人生层级。',
    reversedMeaning: '别再反复抓着过去的遗憾苛责自己，原谅旧我才能听见新机会的敲门声。',
    careerAdvice: '适合做关键复盘、迎来重要评估结果或做出跃迁级的职业选择。',
    loveAdvice: '旧人重逢或关系迎来关键定性节点，遵从清醒后的内心选择。',
    actionTip: '回顾过去一年的核心教训，果断回应眼前的新召唤。',
  },
  {
    id: 21,
    numeral: 'XXI',
    name: '世界',
    enName: 'THE WORLD',
    element: '土',
    astro: '土星',
    glyph: '❖',
    uprightKeywords: ['圆满收官', '格局大成', '全新篇章'],
    reversedKeywords: ['临门一脚', '留有尾声', '尚待闭环'],
    uprightMeaning: '一个重要周期迎来圆满闭环与丰硕收获！你已完成这一程的历练，带着完整与从容，准备推开更广阔的世界大门。',
    reversedMeaning: '距离圆满只差最后 10% 的收尾细节，别在终点线前松懈，补齐闭环即大成。',
    careerAdvice: '项目圆满交付、口碑大成、利跨界或走向更大平台与国际视野。',
    loveAdvice: '关系步入稳定成熟与深度契合的圆满期，彼此成就。',
    actionTip: '认真庆祝已经达成的里程碑，再开启下一段更宏大的旅程。',
  },
];

export interface DrawnTarotCard {
  position: SpreadPosition;
  card: TarotCard;
  reversed: boolean;
  revealed: boolean;
}

export function buildSpreadSummary(drawn: DrawnTarotCard[]): string {
  if (drawn.length === 0) return '';
  const reversedCount = drawn.filter((d) => d.reversed).length;
  const elements = drawn.map((d) => d.card.element);
  const elFreq: Record<string, number> = {};
  elements.forEach((e) => {
    elFreq[e] = (elFreq[e] ?? 0) + 1;
  });
  const topEl = Object.entries(elFreq).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '火';

  const elTheme: Record<string, string> = {
    火: '火元素主导，整组牌面充满行动力、突破欲与主观意志，适合主动推进与表态。',
    水: '水元素主导，情绪直觉、人际羁绊与内在感受是核心钥匙，宜柔中带刚、倾听直觉。',
    风: '风元素主导，理性思辨、沟通谈判与信息判断决定胜负，保持清醒客观最有利。',
    土: '土元素主导，务实落地、现金流与长期积累是破局之本，稳扎稳打胜过空想。',
  };

  if (drawn.length === 1) {
    const only = drawn[0];
    return `${only.card.name}（${only.reversed ? '逆位' : '正位'}）作为主牌显现：${elTheme[topEl]} ${only.card.actionTip}`;
  }

  const paceNote =
    reversedCount === 0
      ? '全盘正位顺行，能量流动畅通无阻，顺势推进即可见效。'
      : reversedCount === drawn.length
        ? '全盘逆位提示内在卡点或外部阻力较重，宜先向内调整心态与方案，切忌急躁硬冲。'
        : '正逆位交织，说明局势机缘与考验并存：借正位牌之势推进，同时化解逆位牌提示的隐忧。';

  return `${paceNote} ${elTheme[topEl]}`;
}
