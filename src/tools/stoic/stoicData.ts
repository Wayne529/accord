export interface StoicQuote {
  text: string;
  author: string;
  source: string;
  reflection: string;
}

export const QUICK_UNCONTROLLABLES = [
  '担心别人的评价与看法',
  '纠结已经发生的遗憾',
  '焦虑还没到来的结果',
  '无法左右他人的情绪',
  '外界节奏比预期更慢',
  '莫名的比较与紧绷感',
];

export const QUICK_CONTROLLABLES = [
  '专注做好手头这一小步',
  '今晚按时休息、照顾好身体',
  '如实表达自己的边界与想法',
  '先喝杯温水，暂停刷手机 20 分钟',
];

export const STOIC_QUOTES: StoicQuote[] = [
  {
    text: '你能主宰的只有自己的念头，而非外界的变故。认清这一点，你就拥有了力量。',
    author: '马可·奥勒留',
    source: '《沉思录》',
    reflection: '把耗在不可控变量上的精力收回，哪怕只收回三成，你就会立刻感到笃定。',
  },
  {
    text: '困扰人的从来不是事情本身，而是我们对事情的看法。',
    author: '爱比克泰德',
    source: '《手册》',
    reflection: '当执念化作青烟散去，剩下的不过是一件可以平静处理的寻常小事。',
  },
  {
    text: '我们在想象中承受的痛苦，远比在现实中经历的多得多。',
    author: '塞涅卡',
    source: '《道德书简》',
    reflection: '不要替尚未发生的明天提前透支今天的心力。',
  },
  {
    text: '物来顺应，未来不迎，当时不杂，既过不恋。',
    author: '曾国藩',
    source: '家书语录',
    reflection: '已过之事不反复回味，未到之事不提前预演，此刻便是全部的道场。',
  },
  {
    text: '此心光明，亦复何言。',
    author: '王阳明',
    source: '《传习录》',
    reflection: '把该做的事做扎实，至于风向和回响，交给时间自己作答。',
  },
  {
    text: '至人之用心若镜，不将不迎，应而不藏，故能胜物而不伤。',
    author: '庄子',
    source: '《应帝王》',
    reflection: '心如明镜，烦恼来时照见它，去时不挽留它，自然不会内耗受伤。',
  },
  {
    text: '竹杖芒鞋轻胜马，谁怕？一蓑烟雨任平生。',
    author: '苏轼',
    source: '《定风波》',
    reflection: '风雨来不来不由你决定，但披蓑从容前行的步调始终握在你自己手里。',
  },
  {
    text: '幸福的秘诀很简单：把你能改变的做到极致，把不能改变的彻底放手。',
    author: '爱比克泰德',
    source: '斯多葛二分法则',
    reflection: '你刚刚已经把不可控的部分交还给了风，接下来只需轻装迈出可控的那一步。',
  },
  {
    text: '凡事但尽人事，余者听其自然；心里松开三分，路反而宽出七分。',
    author: '东方禅意录',
    source: '观心笔记',
    reflection: '过度用力常常把好运推远，松弛专注才是最容易破局的状态。',
  },
  {
    text: '你无法控制海浪的起落，但你可以学会如何掌舵。',
    author: '塞涅卡',
    source: '斯多葛哲思',
    reflection: '稳住此刻的舵，比祈祷海面永远风平浪静更有用。',
  },
];
