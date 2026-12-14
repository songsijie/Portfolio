type Note = {
  ipa: string;
  gloss: string;
  hint: string;
  en: string;
  zh: string;
  sketch?: number;
};
export const notes: Partial<Record<string, Note>> = {
  export: {
    ipa: "ɪkˈspɔːrt",
    gloss: "v. 出口；导出",
    hint: "把货物向外运，也可以把文件导出。",
    en: "You can export the file as a PDF.",
    zh: "你可以将文件导出为 PDF。",
    sketch: 0,
  },
  respect: {
    ipa: "rɪˈspekt",
    gloss: "v. 尊重",
    hint: "值得再看一眼，联想为重视、尊重。",
    en: "We respect your decision.",
    zh: "我们尊重你的决定。",
    sketch: 1,
  },
  prospect: {
    ipa: "ˈprɑːspekt",
    gloss: "n. 前景；可能性",
    hint: "向前望，看到未来的可能性。",
    en: "The prospect of travel excites me.",
    zh: "想到有机会旅行，我很兴奋。",
    sketch: 1,
  },
  suspect: {
    ipa: "səˈspekt",
    gloss: "v. 怀疑",
    hint: "想象从下往上打量，心里产生怀疑。",
    en: "I suspect he knows the answer.",
    zh: "我怀疑他知道答案。",
    sketch: 1,
  },
  reform: {
    ipa: "rɪˈfɔːrm",
    gloss: "v. 改革",
    hint: "重新塑造已有的制度。",
    en: "They plan to reform the system.",
    zh: "他们计划改革这一制度。",
    sketch: 2,
  },
  transform: {
    ipa: "trænsˈfɔːrm",
    gloss: "v. 使转变",
    hint: "从一种形态转变成另一种。",
    en: "Light can transform a room.",
    zh: "光线可以让房间焕然一新。",
    sketch: 2,
  },
  formal: {
    ipa: "ˈfɔːrməl",
    gloss: "adj. 正式的",
    hint: "讲究形式、符合礼仪的。",
    en: "This is a formal invitation.",
    zh: "这是一份正式邀请。",
    sketch: 2,
  },
  interact: {
    ipa: "ˌɪntərˈækt",
    gloss: "v. 互动",
    hint: "双方的行动互相影响。",
    en: "Children interact through play.",
    zh: "孩子们通过游戏互动。",
    sketch: 3,
  },
  aspect: {
    ipa: "ˈæspekt",
    gloss: "n. 方面，外观",
    hint: "换个角度看问题，就能发现另一个方面。",
    en: "Cost is only one aspect of the problem.",
    zh: "成本只是问题的一个方面。",
    sketch: 1,
  },
  perspective: {
    ipa: "pərˈspektɪv",
    gloss: "n. 视角，观点，透视法",
    hint: "想象透过一扇窗看世界，窗的位置决定你的视角。",
    en: "Try to see it from her perspective.",
    zh: "试着从她的角度看这件事。",
    sketch: 1,
  },
  retrospection: {
    ipa: "ˌretrəˈspekʃən",
    gloss: "n. 回顾，追忆",
    hint: "retro- 指向过去，回头看走过的路。",
    en: "The old photos prompted a moment of retrospection.",
    zh: "这些老照片让人短暂地陷入回忆。",
    sketch: 1,
  },
  abdicate: {
    ipa: "ˈæbdɪkeɪt",
    gloss: "v. 退位，放弃职责",
    hint: "想到国王把王冠放回桌上的一刻。",
    en: "The king decided to abdicate.",
    zh: "国王决定退位。",
  },
  zone: {
    ipa: "zoʊn",
    gloss: "n. 区域，地带",
    hint: "把地图按时间分区，就得到了 time zone（时区）。",
    en: "We live in the same time zone.",
    zh: "我们住在同一个时区。",
  },
};
