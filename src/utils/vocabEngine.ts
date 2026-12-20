import type {
  DailyVocabTarget,
  ListProgressRecord,
  OrthographyPrinciple,
  SoundBox,
  VocabEngineState,
  VocabItem,
} from '../types'

// ============================================================
// 1. Offline 10,000-Word Frequency & Etymology Corpus Loader
// ============================================================

let vocabCache: VocabItem[] | null = null
let vocabPromise: Promise<VocabItem[]> | null = null
let vocabByWordCache: Map<string, VocabItem> | null = null

export function getLoadedVocab(): VocabItem[] | null {
  return vocabCache
}

export function getVocabByWord(word: string): VocabItem | undefined {
  return vocabByWordCache?.get(word.toLowerCase())
}

export async function loadVocab10k(): Promise<VocabItem[]> {
  if (vocabCache) return vocabCache
  if (vocabPromise) return vocabPromise

  vocabPromise = fetch('./vocab-10k.tsv')
    .then((res) => {
      if (!res.ok) throw new Error('vocab-10k load failed')
      return res.text()
    })
    .then((text) => {
      const items: VocabItem[] = []
      const map = new Map<string, VocabItem>()
      const lines = text.split('\n')
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trimEnd()
        if (!line) continue
        const cols = line.split('\t')
        if (cols.length < 4) continue
        const bandNum = Number(cols[3])
        const band: 1 | 2 | 3 | 4 =
          bandNum === 1 ? 1 : bandNum === 2 ? 2 : bandNum === 3 ? 3 : 4
        const item: VocabItem = {
          index: items.length,
          word: cols[0],
          ipa: cols[1] || '',
          zh: cols[2] || '',
          band,
          tag: cols[4] || '',
          rootHint: cols[5] || '',
        }
        items.push(item)
        map.set(item.word.toLowerCase(), item)
      }
      vocabCache = items
      vocabByWordCache = map
      return items
    })
    .catch(() => {
      vocabCache = []
      vocabByWordCache = new Map()
      return []
    })

  return vocabPromise
}

// ============================================================
// 2. Yang Peng 17-Day Ebbinghaus Rolling Scheduler (100/150/200/day)
// ============================================================

export const LIST_SIZE = 100
export const GROUP_SIZE = 10

// Ebbinghaus review stages after Pass 1 completes:
// Stage 1: 12 hours later (shuffled order to defeat proactive/retroactive interference!)
// Stage 2: +1 day
// Stage 3: +2 days
// Stage 4: +4 days
// Stage 5: +7 days
// Stage 6: +15 days
// Stage 7: Solidified in long-term memory
const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

export const EBBINGHAUS_STAGES: { stage: number; label: string; delayMs: number }[] = [
  { stage: 1, label: '第 1 轮 · 12 小时乱序回扫', delayMs: 12 * HOUR_MS },
  { stage: 2, label: '第 2 轮 · 第 1 天艾宾浩斯复习', delayMs: 1 * DAY_MS },
  { stage: 3, label: '第 3 轮 · 第 2 天艾宾浩斯复习', delayMs: 2 * DAY_MS },
  { stage: 4, label: '第 4 轮 · 第 4 天艾宾浩斯复习', delayMs: 4 * DAY_MS },
  { stage: 5, label: '第 5 轮 · 第 7 天艾宾浩斯复习', delayMs: 7 * DAY_MS },
  { stage: 6, label: '第 6 轮 · 第 15 天终极巩固', delayMs: 15 * DAY_MS },
]

export function getBandMeta(band: 1 | 2 | 3 | 4): { title: string; listRange: string; goal: string } {
  switch (band) {
    case 1:
      return { title: '第一阶 · 核心生存 1000', listRange: 'List 1–10', goal: '日常高频主干词，打通开口与短文阅读' }
    case 2:
      return { title: '第二阶 · 30天书信阅读 3000', listRange: 'List 11–30', goal: '覆盖原版书 90% 词次，30天写信读原著' }
    case 3:
      return { title: '第三阶 · 六级与原著 6000', listRange: 'List 31–60', goal: '畅读报刊与现代小说，摆脱高频查词' }
    case 4:
      return { title: '第四阶 · 专八与文学 10000', listRange: 'List 61–100', goal: '直抵专八（TEM-8）与英美文学词汇线' }
  }
}

export function getListWords(vocab: VocabItem[], listNumber: number, size = LIST_SIZE): VocabItem[] {
  const start = Math.max(0, (listNumber - 1) * size)
  return vocab.slice(start, start + size)
}

export function createEmptyListRecord(listNumber: number): ListProgressRecord {
  return {
    listNumber,
    studyCursor: 0,
    groupQuizPending: false,
    halfQuizPending: false,
    hardWords: [],
    knownWords: [],
    ebbinghausStage: 0,
    updatedAt: Date.now(),
  }
}

export function completeListPass1(rec: ListProgressRecord, now = Date.now()): ListProgressRecord {
  return {
    ...rec,
    studyCursor: LIST_SIZE,
    groupQuizPending: false,
    halfQuizPending: false,
    completedAt: rec.completedAt ?? now,
    ebbinghausStage: Math.max(1, rec.ebbinghausStage),
    nextReviewAt: now + EBBINGHAUS_STAGES[0].delayMs, // 12h shuffled review
    updatedAt: now,
  }
}

export function advanceListEbbinghausReview(
  rec: ListProgressRecord,
  missedWords: string[],
  now = Date.now()
): ListProgressRecord {
  const nextStage = Math.min(7, Math.max(1, rec.ebbinghausStage) + 1)
  const stageMeta = EBBINGHAUS_STAGES.find((s) => s.stage === nextStage)
  const hardSet = new Set([...rec.hardWords, ...missedWords])
  return {
    ...rec,
    hardWords: Array.from(hardSet),
    ebbinghausStage: nextStage,
    nextReviewAt: stageMeta ? now + stageMeta.delayMs : undefined,
    reviewCursor: 0,
    reviewOrder: undefined,
    updatedAt: now,
  }
}

export function getDueReviewLists(state: VocabEngineState, now = Date.now()): ListProgressRecord[] {
  return Object.values(state.lists)
    .filter((r) => r.ebbinghausStage >= 1 && r.ebbinghausStage <= 6 && r.nextReviewAt !== undefined && r.nextReviewAt <= now)
    .sort((a, b) => (a.nextReviewAt ?? 0) - (b.nextReviewAt ?? 0))
}

export function getUpcomingReviewLists(state: VocabEngineState, now = Date.now()): ListProgressRecord[] {
  return Object.values(state.lists)
    .filter((r) => r.ebbinghausStage >= 1 && r.ebbinghausStage <= 6 && r.nextReviewAt !== undefined && r.nextReviewAt > now)
    .sort((a, b) => (a.nextReviewAt ?? 0) - (b.nextReviewAt ?? 0))
}

// Yang Peng Anti-Interference Order Permutation:
// Never review a List in the exact same order it was learned!
// Shifts group blocks & prioritizes hard words first to defeat proactive/retroactive interference.
export function buildAntiInterferenceReviewOrder(
  words: VocabItem[],
  hardWords: string[],
  stage: number
): string[] {
  const hardSet = new Set(hardWords)
  // Split into 10 groups of 10, rotate groups by stage offset (e.g. stage 1 starts at group 5 -> 5..9, 0..4)
  const groups: VocabItem[][] = []
  for (let i = 0; i < words.length; i += GROUP_SIZE) {
    groups.push(words.slice(i, i + GROUP_SIZE))
  }
  const shift = groups.length > 0 ? ((stage * 3 + 2) % groups.length) : 0
  const rotated = [...groups.slice(shift), ...groups.slice(0, shift)].flat()

  // Hard words come first inside the review so peak attention hits weak links
  const hardList = rotated.filter((w) => hardSet.has(w.word))
  const restList = rotated.filter((w) => !hardSet.has(w.word))
  return [...hardList, ...restList].map((w) => w.word)
}

export function formatTimeUntil(ts: number, now = Date.now()): string {
  const diff = ts - now
  if (diff <= 0) return '现在到期'
  const hours = Math.round(diff / HOUR_MS)
  if (hours < 24) return `${Math.max(1, hours)} 小时后`
  const days = Math.round(diff / DAY_MS)
  return `${days} 天后`
}

export function computeDaysToTarget(mastered: number, targetWords: number, dailyTarget: DailyVocabTarget): number {
  const remaining = Math.max(0, targetWords - mastered)
  return Math.ceil(remaining / dailyTarget)
}

// ============================================================
// 3. First-Principles "WHY Does It Split & Read Like This?"
// Answers the user's exact question: "我不明白为什么要这样拆，我要知道为什么"
// ============================================================

export function explainWordOrthography(
  rawWord: string,
  boxes: SoundBox[],
  syllables: string[],
  rootHint?: string
): OrthographyPrinciple[] {
  const w = rawWord.toLowerCase().replace(/[^a-z]/g, '')
  const principles: OrthographyPrinciple[] = []

  // 1. Syllable cutting law (WHY it splits into syllables here)
  if (syllables.length === 1) {
    const hasMagicE = boxes.some((b) => typeof b.magicLinkTo === 'number')
    if (hasMagicE) {
      principles.push({
        title: '开音节哑音 e 律（元音大推移）',
        detail: `末尾的 e 本身不发音，但它把单音节从「闭门」变成「开门」——迫使前面的元音念出字母本名（长音），而不是短音。`,
      })
    } else if (/^[bcdfghjklmnpqrstvwxyz]*[aeiou][bcdfghjklmnpqrstvwxyz]+$/.test(w)) {
      principles.push({
        title: '闭音节关门律（单辅音封尾）',
        detail: `这个单音节词以辅音字母收尾，像「关上门」把中间元音压短，所以元音发短促的闭音节音，不读字母名。`,
      })
    } else {
      principles.push({
        title: '单音节音核聚合律',
        detail: `全词只有 1 个发声元音核心，所以一口气滑读完成，只需按「声母起音 → 元音核 → 尾音收口」分成 ${boxes.length} 个音盒。`,
      })
    }
  } else {
    // Explain exact multi-syllable boundary rule
    const splitStr = syllables.join(' · ')
    if (/[^aeiouy]le$/.test(w)) {
      principles.push({
        title: `词尾「辅音+le」成节律（${splitStr}）`,
        detail: `英语里词尾出现「辅音+le」时，必须连同它前面那个辅音一起切下来，自成一个轻读尾音节 /əl/。`,
      })
    } else if (/(?:tion|sion|ture|ment|able|ible|ness|less|ity|ous)$/.test(w)) {
      principles.push({
        title: `拉丁词尾先剥离律（${splitStr}）`,
        detail: `长词拆解的第一刀永远是先切掉固定后缀（如 -tion / -ture / -ment / -able），它读音恒定；切完后剩下的主干立刻退化成熟悉的短音节！`,
      })
    } else {
      const firstEnd = syllables[0]?.slice(-1) ?? ''
      const isOpenFirst = 'aeiouy'.includes(firstEnd)
      principles.push({
        title: isOpenFirst
          ? `V·CV 单辅音归后切法（${splitStr}）`
          : `VC·CV 双辅音居中切法（${splitStr}）`,
        detail: isOpenFirst
          ? `两个元音之间只有 1 个辅音时，英语优先把辅音分给后一音节，让前一音节「敞开门」（开音节），元音更易读长音。`
          : `两个元音之间夹着 2 个辅音（非固定搭档）时，从中间一刀切开，前一音节被辅音「关门」，元音压短。`,
      })
    }
  }

  // 2. Historical & Multi-letter Grapheme Law (WHY 2-4 letters live in 1 sound box!)
  const digraphs = boxes.filter((b) => b.kind === 'digraph' || b.kind === 'chunk')
  if (digraphs.length > 0) {
    const sample = digraphs[0]
    let hist = `「${sample.grapheme}」在英语语音史里只对应 1 个独立音素 ${sample.ipa}，拆成单个字母就会读错，所以正字法必须把它们锁在同一个音盒里整体记忆。`
    if (sample.grapheme === 'igh' || sample.grapheme === 'ough' || sample.grapheme === 'eigh') {
      hist = `为什么有不发音的 gh？古英语时期 gh 曾发舌根抬向软腭摩擦送气的清擦音 /x/，后来人们口语省力不再发这个摩擦音，但印刷术已把拼写定死，于是 gh 留下做「把前面元音拉长」的记号。`
    } else if (sample.grapheme === 'kn' || sample.grapheme === 'wr') {
      hist = `古日耳曼语里 ${sample.grapheme} 的两个字母原本都要发音，后来语速加快、唇舌省力脱落了首辅音，拼写却保留了历史化石。`
    } else if (sample.grapheme === 'ph' || (sample.grapheme === 'ch' && sample.ipa === '/k/') || sample.grapheme === 'rh') {
      hist = `「${sample.grapheme}」是古希腊语借词的身份证：拉丁字母没有对应希腊字母，古罗马人用双字母转写并一直沿用至今。`
    } else if (sample.grapheme === 'tch' || sample.grapheme === 'dge' || sample.grapheme === 'ck') {
      hist = `「${sample.grapheme}」是短元音护卫组合：紧跟在短元音后面，用来明确提醒读者「前面的元音读短音」。`
    }
    principles.push({
      title: `多字母合音原理：为什么 [${sample.grapheme}] 占 1 格`,
      detail: hist,
    })
  }

  // 3. Schwa /ə/ Weakening Law
  if (boxes.some((b) => b.ipa.includes('ə')) && syllables.length >= 2) {
    principles.push({
      title: '省力弱化律：为什么非重读元音全变 /ə/',
      detail: `英语是「重音计时」语言，为了把全部能量集中砸在重读音节上，其余非重读的 a/e/i/o/u 会统一放松塌缩成最省力的中性元音 /ə/。`,
    })
  }

  // 4. Etymology / Morphology Meaning Law (WHY it means what it means!)
  if (rootHint && rootHint.trim()) {
    principles.push({
      title: '词源底层构义（为什么是这个意思）',
      detail: `${rootHint}。英语高级词像汉字偏旁一样由「方向前缀 + 画面词根 + 词性后缀」拼成，看懂根部逻辑，一次能串记整组同源词。`,
    })
  }

  return principles.slice(0, 4)
}
