export type DreamMood = 'calm' | 'anxious' | 'wonder' | 'sad';

export interface DreamSymbol {
  id: string;
  name: string;
  keywords: string[];
  category: '自然' | '生灵' | '人物' | '身体' | '器物' | '场景';
  omen: '吉兆' | '转机' | '释压' | '警示';
  tone: 'positive' | 'neutral' | 'negative';
  zhougong: string;
  psychology: string;
  advice: string;
}

export const DREAM_MOODS: Array<{ id: DreamMood; label: string; desc: string }> = [
  { id: 'calm', label: '平静温暖', desc: '潜意识趋稳，多主顺遂与内在滋养' },
  { id: 'anxious', label: '紧张焦虑', desc: '现实压力的夜间释放，提示关注边界与精力' },
  { id: 'wonder', label: '奇幻震撼', desc: '创造力与直觉活跃，常预示新视野与转折' },
  { id: 'sad', label: '惆怅怀念', desc: '未完结的情绪回响，适合温柔接纳与翻篇' },
];

export const HOT_DREAM_TAGS = [
  '掉牙',
  '蛇',
  '飞翔',
  '坠落',
  '水与海',
  '考试',
  '被追赶',
  '前任',
  '故人',
  '猫狗',
  '迷路',
  '捡钱',
];

export const DREAM_SYMBOLS: DreamSymbol[] = [
  {
    id: 'tooth',
    name: '掉牙',
    keywords: ['掉牙', '牙齿', '拔牙', '碎牙', '牙松', '蛀牙', '牙掉'],
    category: '身体',
    omen: '转机',
    tone: 'neutral',
    zhougong: '古籍多主「辞旧迎新、蜕变换壳」，亦提醒近期留意家中长辈起居与自身作息。',
    psychology: '牙齿象征掌控感、表达与形象；梦见掉牙常出现在生活面临变动、担心失控或近期咽下太多未说出口的话之时。',
    advice: '不必被民间旧说吓到。近期给自己减压、少熬夜，并顺手问候一下家人近况即可安心。',
  },
  {
    id: 'snake',
    name: '蛇',
    keywords: ['蛇', '蟒蛇', '白蛇', '青蛇', '毒蛇', '被蛇咬'],
    category: '生灵',
    omen: '转机',
    tone: 'positive',
    zhougong: '周公解梦以蛇为「小龙」，多主偏财、灵性直觉觉醒或暗中酝酿的变化；被咬则主受惊后反得突破。',
    psychology: '蛇代表深层生命力、直觉与压抑的欲望或隐患。若梦中不惧，代表你正接纳新的能量；若恐惧，则提示现实中有令你戒备的人或事。',
    advice: '顺应直觉去留意近期出现的新机会，同时在人际合作中保持清醒的防线。',
  },
  {
    id: 'fly',
    name: '飞翔',
    keywords: ['飞', '飞翔', '飞起来', '腾空', '翱翔', '漂浮', '轻功'],
    category: '场景',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '主心志高远、格局打开，困扰多时的束缚正在松动，事业与眼界皆有跃升之象。',
    psychology: '飞翔象征对自由、突破现状与超越日常琐事的强烈渴望，通常出现在你内在能量上升期。',
    advice: '把这份舒展的劲头带进现实，大胆推进那个你一直想尝试的跃迁计划。',
  },
  {
    id: 'fall',
    name: '坠落',
    keywords: ['坠落', '掉下去', '摔倒', '悬崖', '踏空', '失重', '高空'],
    category: '场景',
    omen: '释压',
    tone: 'neutral',
    zhougong: '主心神未定、根基略浮，提示近期做事宜脚踏实地，忌盲目冒进。',
    psychology: '典型的「失控感与疲劳信号」，常与近期工作高压、缺乏安全感或入睡期肌肉放松反射有关。',
    advice: '今晚早点休息，把眼下最让你发慌的那件事列出可控的最小步骤，找回脚踏实地的感觉。',
  },
  {
    id: 'water',
    name: '水与海',
    keywords: ['水', '大海', '海浪', '河流', '游泳', '发大水', '洪水', '溺水', '下雨', '暴雨', '湖'],
    category: '自然',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '水主财源与流动。清水、平静海面主财气顺遂、心境澄明；大水汹涌则主情绪翻涌或大变动将至。',
    psychology: '水是潜意识与情绪的直接镜像。在水中自如代表你正驾驭情绪；挣扎或涨潮则说明内心积压了不少未消化的感受。',
    advice: '顺势而为、切忌硬堵。给自己安排一次安静的独处或泡澡散步，让情绪自然流动排空。',
  },
  {
    id: 'exam',
    name: '考试',
    keywords: ['考试', '考场', '答卷', '迟到', '交白卷', '高考', '面试', '写不完'],
    category: '场景',
    omen: '释压',
    tone: 'neutral',
    zhougong: '主近期面临考核、评判或自我要求偏高，实则提醒你准备已足，莫被焦虑乱了阵脚。',
    psychology: '极常见的「责任感与完美主义梦境」，往往说明你正在现实中在意某次表现、害怕让人失望。',
    advice: '你比自己以为的准备得更充分。把标准从「100分完美」降到「80分先完成」，压力会立刻减半。',
  },
  {
    id: 'chase',
    name: '被追赶',
    keywords: ['追', '追赶', '逃跑', '躲藏', '追杀', '逃命', '跑不动'],
    category: '场景',
    omen: '释压',
    tone: 'negative',
    zhougong: '主心有所避、外有催逼，暗示现实中有一件你在回避但亟待正面解决的事。',
    psychology: '追赶者往往不是别人，而是你一直在逃避的某个截止日期、一段未说清的关系或某个内疚情绪。',
    advice: '越躲越累，今天挑出那件你最不想面对的小事，主动花 15 分钟正面处理掉，焦虑立刻消散。',
  },
  {
    id: 'ex',
    name: '前任与旧爱',
    keywords: ['前任', '前男友', '前女友', '初恋', '复合', '旧爱', '分手'],
    category: '人物',
    omen: '释压',
    tone: 'neutral',
    zhougong: '旧人入梦多主心绪怀旧或过往心结回响，未必代表现实重逢，而是提醒观照当下情感需求。',
    psychology: '前任常代表你曾经某种被爱或受伤的模式；突然梦见，往往是当下的疲惫让你怀念某段轻松的时光，或潜意识在完成最后一次告别。',
    advice: '微笑接纳这份回忆，但不必过度解读为「必须联系」。把温柔留给现在的自己与眼前人。',
  },
  {
    id: 'deceased',
    name: '故人与先人',
    keywords: ['去世', '过世', '死去', '故人', '爷爷', '奶奶', '外公', '外婆', '亡人', '亲人'],
    category: '人物',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '传统以先人慈祥入梦为「荫庇护佑、报平安」之象；若梦中嘱托，多是内心深处最朴素的提醒。',
    psychology: '思念与内在安全感的投射。当你在人生节点需要力量时，潜意识会唤起最疼爱你的人来给你撑腰。',
    advice: '带着这份被惦记的温暖继续前行，有空可点一柱清香或默默念一声平安。',
  },
  {
    id: 'pet',
    name: '猫狗生灵',
    keywords: ['猫', '小猫', '黑猫', '狗', '小狗', '宠物', '咬'],
    category: '生灵',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '犬主忠诚与贵人护持，猫主直觉、灵性与独立边界；温顺亲近主好人缘，受惊扑咬则提醒防小人摩擦。',
    psychology: '猫狗象征亲密陪伴、直觉与被无条件接纳的渴望。',
    advice: '多靠近让你感到轻松真诚的朋友，同时也尊重自己需要独处的猫系边界。',
  },
  {
    id: 'lost',
    name: '迷路与找路',
    keywords: ['迷路', '找不到', '走丢', '迷宫', '回不了家', '赶不上车', '错过车'],
    category: '场景',
    omen: '警示',
    tone: 'neutral',
    zhougong: '主方向未明、心念繁杂，暗示当前处在十字路口，宜先停步辨明主线再前行。',
    psychology: '反映近期选择过多或节奏过快，内心一时失去了清晰坐标。',
    advice: '今天别急着赶路，拿张纸写下「未来三个月只做好哪 1 件事」，方向感马上回来。',
  },
  {
    id: 'money',
    name: '捡钱与财宝',
    keywords: ['捡钱', '发财', '黄金', '金币', '宝石', '钞票', '红包', '中奖', '偷钱', '丢钱'],
    category: '器物',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '见金玉钱财多主价值感提升与机会临门；若梦丢钱，反有「破小耗免大灾」或提醒核查账目之意。',
    psychology: '金钱在梦里往往象征自我价值、能量储备与被认可的渴望。',
    advice: '梳理一下自己的技能变现渠道与收支账本，把注意力放在能产生长期复利的资产上。',
  },
  {
    id: 'fire',
    name: '火焰与光',
    keywords: ['火', '着火', '火灾', '大火', '火焰', '阳光', '日出', '烟花', '蜡烛'],
    category: '自然',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '火主兴旺、名声显赫与破旧立新；火势明朗温暖大吉，浓烟呛人则提醒留意情绪焦躁。',
    psychology: '火焰代表澎湃的激情、创造力，或积蓄已久即将释放的愤怒与决断力。',
    advice: '把这股炽热能量引向一个具体目标或创作上，注意控制沟通火候，切忌急躁伤人。',
  },
  {
    id: 'wedding',
    name: '婚礼与喜宴',
    keywords: ['结婚', '婚礼', '新娘', '新郎', '婚纱', '喜宴', '表白', '谈恋爱'],
    category: '场景',
    omen: '转机',
    tone: 'positive',
    zhougong: '主人生迈入新阶段、缔结重要契约或合作圆满，未必仅指婚恋，亦主事业结盟。',
    psychology: '象征内在两股力量的整合，或对长期承诺、归属感与新身份的期待。',
    advice: '以开放心态迎接即将到来的新关系或新合作，把彼此的约定谈清楚最稳妥。',
  },
  {
    id: 'mountain',
    name: '高山与登攀',
    keywords: ['爬山', '高山', '山顶', '攀登', '楼梯', '电梯', '登高'],
    category: '自然',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '登高望远主步步高升、克服难关后见广阔天地；中途喘息则提醒注意节奏分配。',
    psychology: '代表你正朝着一个有挑战的目标稳步攀升，内心对自我成长抱有明确期待。',
    advice: '不必一口气冲顶，按自己的呼吸节奏一步步稳踩，风景就在前方转角。',
  },
  {
    id: 'mirror',
    name: '镜子与影像',
    keywords: ['镜子', '照镜子', '镜中', '碎镜', '影子', '另一个自己'],
    category: '器物',
    omen: '转机',
    tone: 'neutral',
    zhougong: '明镜主自省明心、看清真相；镜裂则提醒放下对外界评价的过度执着。',
    psychology: '镜子是自我审视与身份认同的象征，说明你正重新认识自己的真实面貌。',
    advice: '多听自己内心的声音，少拿别人的尺子来衡量此刻的你。',
  },
  {
    id: 'blood',
    name: '流血与伤痕',
    keywords: ['流血', '血', '受伤', '伤口', '流鼻血', '出血'],
    category: '身体',
    omen: '转机',
    tone: 'neutral',
    zhougong: '传统周公解梦常以「见红见血」为化煞得财、郁气宣泄之象，不必过度惊慌。',
    psychology: '血液象征生命活力；梦见出血常反映近期精力消耗过大，或某段情绪创伤正在结痂愈合。',
    advice: '给身体补充营养与睡眠，减少消耗型社交，守好自己的元气池。',
  },
  {
    id: 'ghost',
    name: '鬼魅与暗影',
    keywords: ['鬼', '鬼压床', '妖怪', '怪物', '僵尸', '黑影', '噩梦', '灵异'],
    category: '生灵',
    omen: '释压',
    tone: 'negative',
    zhougong: '主心神疲倦、阳气暂弱或受外界杂念惊扰，醒后清心调息即散。',
    psychology: '暗影生物往往是被你压抑在潜意识里的恐惧、疲惫或未说出口的委屈。',
    advice: '多晒太阳、规律作息、睡前少刷紧张内容；也可以在现实中把那件让你心里发毛的事彻底厘清。',
  },
  {
    id: 'dragon',
    name: '龙凤异兽',
    keywords: ['龙', '金龙', '飞龙', '凤凰', '麒麟', '神兽', '大鱼', '鲸鱼', '锦鲤'],
    category: '生灵',
    omen: '吉兆',
    tone: 'positive',
    zhougong: '大吉之兆！龙凤锦鲤入梦主贵人临门、格局跃升，所谋之事易得意外佳缘。',
    psychology: '象征内在极高的潜能、自信与对宏大愿景的向往。',
    advice: '趁这股饱满的心气，把近期最有含金量的一件事果断往前推一步。',
  },
  {
    id: 'house',
    name: '老宅与房屋',
    keywords: ['房子', '老家', '老宅', '新房', '搬家', '装修', '房间', '门', '钥匙'],
    category: '场景',
    omen: '转机',
    tone: 'positive',
    zhougong: '宅舍主根基、家运与安全感；新屋敞亮主运势焕新，老宅入梦主念旧或回溯初心。',
    psychology: '房子在心理学中直接映射你的「内心世界」：发现新房间代表发掘出新潜能，整理房间代表重建秩序。',
    advice: '周末顺手整理一下书桌或卧室，外在环境的清爽会直接带动运势轻盈起来。',
  },
];

export interface DreamAnalysis {
  headline: string;
  omen: '吉兆' | '转机' | '释压' | '警示';
  tone: 'positive' | 'neutral' | 'negative';
  matchedSymbols: DreamSymbol[];
  moodNote: string;
  overallReading: string;
  actionItems: string[];
  copyText: string;
}

export function analyzeDream(rawInput: string, mood: DreamMood): DreamAnalysis {
  const text = rawInput.trim();
  const moodObj = DREAM_MOODS.find((m) => m.id === mood) ?? DREAM_MOODS[0];

  // 多意象精准匹配
  const matched: DreamSymbol[] = [];
  for (const sym of DREAM_SYMBOLS) {
    if (
      sym.name === text ||
      sym.keywords.some((kw) => text.includes(kw))
    ) {
      matched.push(sym);
    }
  }

  // 最多取前 3 个核心意象，保证解读聚焦深刻
  const topMatched = matched.slice(0, 3);

  if (topMatched.length > 0) {
    const primary = topMatched[0];
    const names = topMatched.map((s) => `「${s.name}」`).join('与');

    // 综合吉凶基调
    let omen = primary.omen;
    let tone = primary.tone;
    if (mood === 'calm' && omen === '释压') {
      omen = '转机';
      tone = 'positive';
    } else if (mood === 'anxious' && omen === '吉兆') {
      omen = '转机';
      tone = 'neutral';
    }

    const overallReading =
      topMatched.length === 1
        ? `此梦核心意象为${names}，配合你醒后的「${moodObj.label}」体感，整体指向「${omen}」。${moodObj.desc}；梦境正借由${primary.name}提醒你关照当下的内在节奏与现实抉择。`
        : `此梦交织了${names}多重意象，信息层次颇丰。外象以「${primary.name}」为主导，辅以「${topMatched
            .slice(1)
            .map((s) => s.name)
            .join('、')}」呼应；结合你「${moodObj.label}」的情绪底色，整体属于「${omen}」之梦——说明你正处在旧情绪消化与新方向浮现的交汇点。`;

    const actionItems = topMatched.map((s) => s.advice);
    if (actionItems.length < 2) {
      actionItems.push(
        mood === 'anxious'
          ? '醒后喝一杯温水，今天刻意把日程放缓两成，不急着在疲惫状态做重大拍板。'
          : '顺手把梦里最令你触动的一个画面记下来，它往往藏着你近期最真实的渴望。'
      );
    }

    const copyText = [
      `【顺意 · 解梦记录】`,
      `梦境描述：${text}`,
      `醒后体感：${moodObj.label}`,
      `识别意象：${topMatched.map((s) => s.name).join('、')}（定调：${omen}）`,
      ...topMatched.map(
        (s) => `- ${s.name}｜周公：${s.zhougong}｜心理：${s.psychology}`
      ),
    ].join('\n');

    return {
      headline:
        topMatched.length === 1
          ? `梦入${primary.name} · ${omen}`
          : `${topMatched.map((s) => s.name).join(' × ')} · ${omen}`,
      omen,
      tone,
      matchedSymbols: topMatched,
      moodNote: `${moodObj.label} · ${moodObj.desc}`,
      overallReading,
      actionItems,
      copyText,
    };
  }

  // 无预设词条命中时的深度情绪与原型兜底解梦（永不报“查无此梦”）
  const fallbackOmen: DreamAnalysis['omen'] =
    mood === 'calm' || mood === 'wonder'
      ? '转机'
      : mood === 'anxious'
        ? '释压'
        : '警示';
  const fallbackTone: DreamAnalysis['tone'] =
    mood === 'calm' || mood === 'wonder' ? 'positive' : 'neutral';

  const overallReading = `这是一场高度私人化的意象之梦。虽然未落入刻板的旧籍单字条，但从「${moodObj.label}」的整体体感来看，${moodObj.desc}。潜意识往往用日常碎片拼贴出你白天来不及细想的真实需求——梦里最让你在意的那个人、物或场景，正是当下内心最想被看见的部分。`;

  const actionItems = [
    '回想梦中最清晰的一个瞬间，问自己：「现实里最近有没有一件事，带给我一模一样的感觉？」',
    mood === 'anxious'
      ? '此梦重在夜间情绪泄压，今日宜轻装上阵，把最耗神的一件事拆分处理。'
      : '保持这份敏锐的直觉，近期若遇新念头或小巧合，不妨多留一份心。',
  ];

  const copyText = [
    `【顺意 · 解梦记录】`,
    `梦境描述：${text}`,
    `醒后体感：${moodObj.label}`,
    `定调：${fallbackOmen}（私人意象之梦）`,
    `请结合周公解梦与荣格心理学为我进一步深解这个梦境。`,
  ].join('\n');

  return {
    headline: `夜梦观心 · ${fallbackOmen}`,
    omen: fallbackOmen,
    tone: fallbackTone,
    matchedSymbols: [],
    moodNote: `${moodObj.label} · ${moodObj.desc}`,
    overallReading,
    actionItems,
    copyText,
  };
}
