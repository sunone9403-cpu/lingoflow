export interface WritingIssue {
  type: 'chinglish' | 'grammar' | 'upgrade'
  match: string
  suggestion: string
  reason: string
}

export interface WritingReport {
  wordCount: number
  sentenceCount: number
  avgSentenceLength: number
  sentenceLengths: number[]
  cadenceLabel: string
  cadenceTip: string
  uniqueRatio: number
  issues: WritingIssue[]
}

const CHINGLISH_RULES: { re: RegExp; matchLabel: string; suggestion: string; reason: string }[] = [
  {
    re: /\bopen the light\b/i,
    matchLabel: 'open the light',
    suggestion: 'turn on the light',
    reason: '英文电器开关用 turn on / switch on，open 只用于门窗书本等物理打开。',
  },
  {
    re: /\bclose the light\b/i,
    matchLabel: 'close the light',
    suggestion: 'turn off the light',
    reason: '关灯/关机用 turn off，不用 close。',
  },
  {
    re: /\bvery like\b/i,
    matchLabel: 'very like',
    suggestion: 'really like / love / enjoy ... a lot',
    reason: 'very 不能直接修饰动词 like；母语者把 very 换成 really，或用 like ... very much。',
  },
  {
    re: /\bvery love\b/i,
    matchLabel: 'very love',
    suggestion: 'truly love / adore',
    reason: 'very 修饰形容词/副词，修饰动词 love 用 truly / deeply / really。',
  },
  {
    re: /\blearn knowledge\b/i,
    matchLabel: 'learn knowledge',
    suggestion: 'gain knowledge / learn new things',
    reason: '英语中「获取知识」搭配 gain / acquire knowledge，不直接说 learn knowledge。',
  },
  {
    re: /\baccording to me\b/i,
    matchLabel: 'according to me',
    suggestion: 'in my view / to me / from my perspective',
    reason: 'according to 只用来引用他人或外部来源，说自己观点用 in my view / to me。',
  },
  {
    re: /\bthere have\b/i,
    matchLabel: 'there have',
    suggestion: 'there is / there are',
    reason: '「某地有某物」是存在句，必须用 there be，不能把中文「有」直译成 have。',
  },
  {
    re: /\bbecause\b[^.!?]{2,80}\bso\b/i,
    matchLabel: 'because ... so',
    suggestion: '只保留 because 或只保留 so',
    reason: '英语讲究单向因果连接，because 和 so 不能同时出现在同一句里。',
  },
  {
    re: /\balthough\b[^.!?]{2,80}\bbut\b/i,
    matchLabel: 'although ... but',
    suggestion: '只保留 although 或只保留 but',
    reason: '英语中 although 和 but 二选一，不能像中文「虽然…但是…」成对出现。',
  },
  {
    re: /\b(he|she|it)\s+don't\b/i,
    matchLabel: "he/she/it don't",
    suggestion: "he/she/it doesn't",
    reason: '第三人称单数一般现在时否定用 doesn’t。',
  },
  {
    re: /\bmore\s+better\b/i,
    matchLabel: 'more better',
    suggestion: 'much better / far better',
    reason: 'better 本身就是比较级，加强程度用 much / far，不能加 more。',
  },
  {
    re: /\bin the future days\b/i,
    matchLabel: 'in the future days',
    suggestion: 'in the days ahead / going forward',
    reason: '母语者更常说 in the days ahead 或 in the near future，更利落自然。',
  },
  {
    re: /\bmake a progress\b/i,
    matchLabel: 'make a progress',
    suggestion: 'make progress',
    reason: 'progress 是不可数名词，直接说 make progress（不加 a）。',
  },
  {
    re: /\b(a)\s+([aeiou][a-z]{1,})\b/gi,
    matchLabel: 'a + 元音开头词',
    suggestion: '元音发音前改用 an（如 an apple, an idea；university 等 /j/ 音仍用 a）',
    reason: 'a/an 按「读音」不是按字母选：元音音素前用 an，听起来连贯不卡顿。',
  },
  {
    re: /(?:^|\s)i(?:\s|'m|'ve|'ll|'d)/g,
    matchLabel: '小写 i',
    suggestion: '单独的「我」永远大写为 I',
    reason: '英文里独立主语 I 无论在句首还是句中都必须大写。',
  },
]

const UPGRADE_RULES: { re: RegExp; basic: string; native: string; reason: string }[] = [
  { re: /\bvery good\b/i, basic: 'very good', native: 'solid / remarkable / refreshing / spot-on', reason: '去掉空泛的 very，换成带画面和情感温度的精准形容词。' },
  { re: /\bvery bad\b/i, basic: 'very bad', native: 'rough / dreadful / flawed / disheartening', reason: '区分「糟糕」的具体维度：吃力 rough、有缺陷 flawed、令人泄气 disheartening。' },
  { re: /\bvery big\b/i, basic: 'very big', native: 'vast / immense / towering / sweeping', reason: '广阔用 vast，高耸用 towering，彻底/大规模用 sweeping。' },
  { re: /\bvery small\b/i, basic: 'very small', native: 'tiny / subtle / faint / modest', reason: '物理小用 tiny，细微察觉用 subtle，微弱声音/光线用 faint。' },
  { re: /\bvery tired\b/i, basic: 'very tired', native: 'drained / worn out / exhausted', reason: '母语者口语与散文最爱用 drained（被掏空）和 worn out（筋疲力尽）。' },
  { re: /\bvery quiet\b/i, basic: 'very quiet', native: 'hushed / still / tranquil', reason: '写文章与写诗时，hushed（悄然无声）和 still（万籁俱寂）极有画面感。' },
  { re: /\bvery happy\b/i, basic: 'very happy', native: 'delighted / glowing / at ease / overjoyed', reason: '按情绪浓度挑选：舒心 at ease、喜悦 delighted、由内而外发光 glowing。' },
  { re: /\bvery sad\b/i, basic: 'very sad', native: 'heavy-hearted / wistful / hollow / heartbroken', reason: '淡淡惆怅用 wistful，心里发沉用 heavy-hearted，空落落用 hollow。' },
  { re: /\bvery important\b/i, basic: 'very important', native: 'essential / vital / pivotal', reason: '写观点文章时，essential（核心必备）和 pivotal（转折关键）更有分量。' },
  { re: /\ba lot of\b/i, basic: 'a lot of', native: 'plenty of / a quiet flood of / countless', reason: '口语可用 a lot of，书面文章换成 plenty of 或具象量词更高级。' },
  { re: /\bi think\b/i, basic: 'I think', native: 'I suspect / It strikes me that / In my view', reason: '反复写 I think 会削弱说服力，穿插 It strikes me that 立刻显出母语语感。' },
]

export function analyzeWriting(text: string): WritingReport {
  const trimmed = text.trim()
  if (!trimmed) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      avgSentenceLength: 0,
      sentenceLengths: [],
      cadenceLabel: '等待落笔',
      cadenceTip: '写上 2～3 句英文，系统会在本地离线分析句长节奏、中式直译与母语级润色建议。',
      uniqueRatio: 0,
      issues: [],
    }
  }

  const words = trimmed.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? []
  const wordCount = words.length
  const uniqueSet = new Set(words.map((w) => w.toLowerCase()))
  const uniqueRatio = wordCount > 0 ? Math.round((uniqueSet.size / wordCount) * 100) : 0

  const rawSentences = trimmed
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => /[A-Za-z]/.test(s))
  const sentenceLengths = rawSentences.map((s) => (s.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) ?? []).length)
  const sentenceCount = sentenceLengths.length
  const avgSentenceLength = sentenceCount > 0 ? Math.round((wordCount / sentenceCount) * 10) / 10 : 0

  // Rhythm variance check (native prose varies sentence length!)
  let cadenceLabel = '起步阶段'
  let cadenceTip = '写满 3 句以上后，就能看出你文章的「长短句呼吸节奏」。'
  if (sentenceCount >= 3) {
    const minL = Math.min(...sentenceLengths)
    const maxL = Math.max(...sentenceLengths)
    const spread = maxL - minL
    if (spread >= 6 && avgSentenceLength >= 7 && avgSentenceLength <= 22) {
      cadenceLabel = '母语级呼吸节奏'
      cadenceTip = `句长在 ${minL}～${maxL} 词之间自然起伏，长短句交替，读起来很有画面感和节奏感！`
    } else if (maxL <= 8) {
      cadenceLabel = '偏碎短句'
      cadenceTip = '句子都很干脆清晰；试着用 which / while / because 把相邻两句合成一句，文章会更有流动感。'
    } else if (minL >= 18) {
      cadenceLabel = '长句偏密'
      cadenceTip = '连着几句都超过 18 词，试着在关键结论处插一句 4～6 词的短句（如 "That changed everything."），瞬间提神！'
    } else {
      cadenceLabel = '平稳清晰'
      cadenceTip = `平均句长 ${avgSentenceLength} 词，结构稳当；刻意穿插一句短句与一句带后置修饰的长句会更有文采。`
    }
  }

  const issues: WritingIssue[] = []
  for (const r of CHINGLISH_RULES) {
    const m = trimmed.match(r.re)
    if (m) {
      // Avoid false positive for "a university / a user / a unique / a one / a European"
      if (r.matchLabel === 'a + 元音开头词') {
        const bad = m.find((seg) => !/\ba\s+(?:uni|use|eu|one|once|utensil)/i.test(seg))
        if (!bad) continue
        issues.push({ type: 'grammar', match: bad, suggestion: r.suggestion, reason: r.reason })
      } else {
        issues.push({ type: 'chinglish', match: m[0].trim(), suggestion: r.suggestion, reason: r.reason })
      }
    }
  }

  for (const u of UPGRADE_RULES) {
    if (u.re.test(trimmed)) {
      issues.push({ type: 'upgrade', match: u.basic, suggestion: u.native, reason: u.reason })
    }
  }

  return {
    wordCount,
    sentenceCount,
    avgSentenceLength,
    sentenceLengths,
    cadenceLabel,
    cadenceTip,
    uniqueRatio,
    issues: issues.slice(0, 8),
  }
}
