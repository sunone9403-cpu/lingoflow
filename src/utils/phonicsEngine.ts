import type { LexiconEntry } from '../types'

// ============================================================
// ARPAbet -> IPA Mapping (CMU Pronouncing Dictionary)
// ============================================================

const ARPA_VOWELS: Record<string, string> = {
  AA: 'ɑː',
  AE: 'æ',
  AH: 'ʌ',
  AO: 'ɔː',
  AW: 'aʊ',
  AY: 'aɪ',
  EH: 'e',
  ER: 'ɜːr',
  EY: 'eɪ',
  IH: 'ɪ',
  IY: 'iː',
  OW: 'oʊ',
  OY: 'ɔɪ',
  UH: 'ʊ',
  UW: 'uː',
}

const ARPA_CONSONANTS: Record<string, string> = {
  B: 'b',
  CH: 'tʃ',
  D: 'd',
  DH: 'ð',
  F: 'f',
  G: 'ɡ',
  HH: 'h',
  JH: 'dʒ',
  K: 'k',
  L: 'l',
  M: 'm',
  N: 'n',
  NG: 'ŋ',
  P: 'p',
  R: 'r',
  S: 's',
  SH: 'ʃ',
  T: 't',
  TH: 'θ',
  V: 'v',
  W: 'w',
  Y: 'j',
  Z: 'z',
  ZH: 'ʒ',
}

export interface ParsedArpa {
  ipa: string
  syllableCount: number
  stresses: number[] // 0 = unstressed, 1 = primary, 2 = secondary
  primaryStressIndex: number
  rhymeKey: string // phonemes from last stressed vowel (1 or 2, else last vowel) to end
  slantVowel: string // stressed vowel nucleus for slant rhymes
}

export function parseArpa(arpa: string): ParsedArpa {
  const tokens = arpa.trim().split(/\s+/).filter(Boolean)
  const stresses: number[] = []
  const vowelIndices: number[] = []

  tokens.forEach((tok, idx) => {
    const m = tok.match(/^([A-Z]+)([012])$/)
    if (m) {
      stresses.push(Number(m[2]))
      vowelIndices.push(idx)
    }
  })

  // Group into syllables by splitting consonants between vowel nuclei
  const sylPhones: string[][] = []
  let start = 0
  for (let v = 0; v < vowelIndices.length; v++) {
    const vIdx = vowelIndices[v]
    const nextV = v + 1 < vowelIndices.length ? vowelIndices[v + 1] : tokens.length
    let end: number
    if (v + 1 === vowelIndices.length) {
      end = tokens.length
    } else {
      const consCount = nextV - vIdx - 1
      if (consCount <= 1) {
        end = vIdx + 1
      } else {
        // Keep common onset clusters together (e.g., TR, ST, PL, PR, KR, BL, BR, DR, FL, FR, GL, GR, SK, SL, SM, SN, SP, SW, TH R)
        const c2 = tokens[nextV - 2] + '_' + tokens[nextV - 1]
        const validOnset2 = new Set([
          'P_L', 'P_R', 'B_L', 'B_R', 'T_R', 'D_R', 'K_L', 'K_R', 'G_L', 'G_R',
          'F_L', 'F_R', 'TH_R', 'SH_R', 'S_P', 'S_T', 'S_K', 'S_L', 'S_M', 'S_N', 'S_W', 'K_W', 'T_W',
        ])
        end = validOnset2.has(c2) ? nextV - 2 : nextV - 1
      }
    }
    sylPhones.push(tokens.slice(start, end))
    start = end
  }

  const ipaParts = sylPhones.map((group, sIdx) => {
    const stress = stresses[sIdx] ?? 0
    const prefix = stress === 1 ? 'ˈ' : stress === 2 ? 'ˌ' : ''
    const body = group
      .map((tok) => {
        const m = tok.match(/^([A-Z]+)([012])$/)
        if (m) {
          const base = m[1]
          const st = Number(m[2])
          if (base === 'AH' && st === 0) return 'ə'
          if (base === 'ER' && st === 0) return 'ər'
          return ARPA_VOWELS[base] ?? base.toLowerCase()
        }
        return ARPA_CONSONANTS[tok] ?? tok.toLowerCase()
      })
      .join('')
    return prefix + body
  })

  let primaryStressIndex = stresses.indexOf(1)
  if (primaryStressIndex < 0) primaryStressIndex = 0

  // Rhyme key: from last primary-stressed vowel (or last secondary, or last vowel) to end
  let rhymeStart = -1
  for (let i = tokens.length - 1; i >= 0; i--) {
    if (/[1]$/.test(tokens[i])) {
      rhymeStart = i
      break
    }
  }
  if (rhymeStart < 0) {
    for (let i = tokens.length - 1; i >= 0; i--) {
      if (/[012]$/.test(tokens[i])) {
        rhymeStart = i
        break
      }
    }
  }

  const rhymeTokens = rhymeStart >= 0 ? tokens.slice(rhymeStart) : tokens
  const rhymeKey = rhymeTokens.map((t) => t.replace(/[012]$/, '')).join(' ')
  const slantVowel = rhymeTokens[0] ? rhymeTokens[0].replace(/[012]$/, '') : ''

  return {
    ipa: `/${ipaParts.join('.')}/`,
    syllableCount: Math.max(1, stresses.length),
    stresses: stresses.length > 0 ? stresses : [1],
    primaryStressIndex,
    rhymeKey,
    slantVowel,
  }
}

// ============================================================
// Offline CMU Dictionary Loader (117,489 words from /cmu-dict.txt)
// ============================================================

let cmuPromise: Promise<Map<string, string>> | null = null
let cmuCache: Map<string, string> | null = null

export function getLoadedCmuMap(): Map<string, string> | null {
  return cmuCache
}

export async function loadCmuDictionary(): Promise<Map<string, string>> {
  if (cmuCache) return cmuCache
  if (cmuPromise) return cmuPromise

  cmuPromise = fetch('./cmu-dict.txt')
    .then((res) => {
      if (!res.ok) throw new Error('CMU dict load failed')
      return res.text()
    })
    .then((text) => {
      const map = new Map<string, string>()
      const lines = text.split('\n')
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        const tab = line.indexOf('\t')
        if (tab > 0) {
          map.set(line.slice(0, tab), line.slice(tab + 1).trim())
        }
      }
      cmuCache = map
      return map
    })
    .catch(() => {
      const empty = new Map<string, string>()
      cmuCache = empty
      return empty
    })

  return cmuPromise
}

// ============================================================
// Smart English Orthographic Syllabifier & Phonics Rule Detector
// ============================================================

const PREFIXES = [
  'counter', 'inter', 'trans', 'under', 'super', 'multi', 'micro', 'extra',
  'over', 'semi', 'anti', 'auto', 'fore', 'tele', 'sub', 'pre', 'pro',
  'dis', 'mis', 'non', 'out', 'con', 'com', 'per', 'un', 're', 'in', 'im', 'ex', 'de', 'be',
]

const SUFFIXES = [
  'ation', 'ition', 'ution', 'ology', 'ment', 'ness', 'less', 'tion', 'sion',
  'ture', 'sure', 'able', 'ible', 'ious', 'eous', 'ical', 'ship', 'hood',
  'ward', 'wise', 'ence', 'ance', 'ize', 'ise', 'ify', 'ful', 'ous', 'ive',
  'ity', 'ing', 'est', 'ish', 'ary', 'ory', 'ery', 'ly', 'ed', 'er', 'al', 'ic',
]

const ONSET_CLUSTERS = new Set([
  'bl', 'br', 'ch', 'cl', 'cr', 'dr', 'fl', 'fr', 'gh', 'gl', 'gr', 'kn',
  'ph', 'pl', 'pr', 'qu', 'sc', 'sh', 'sk', 'sl', 'sm', 'sn', 'sp', 'st',
  'sw', 'th', 'tr', 'tw', 'wh', 'wr', 'chr', 'phr', 'sch', 'scr', 'shr', 'spl', 'spr', 'str', 'thr',
])

export function estimateSyllableCount(raw: string): number {
  const w = raw.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  if (w.length <= 3) return 1

  let cleaned = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '')
    .replace(/^y/, '')
  const groups = cleaned.match(/[aeiouy]{1,2}/g)
  let count = groups ? groups.length : 1

  // Consonant + le at end counts as a syllable (ta-ble, ap-ple, peo-ple)
  if (/[^aeiouy]le$/.test(w)) count += 1
  // -ia, -io, -eo often split into 2 syllables (ra-di-o, i-de-a, cre-a-tive)
  const hiatus = w.match(/(?:ia|io|eo|ua|uo|iu)/g)
  if (hiatus && !/(?:tion|sion|cious|tious|gious)$/.test(w)) {
    count += hiatus.length
  }
  return Math.max(1, count)
}

export function splitWordIntoSyllables(raw: string, targetCount?: number): string[] {
  const word = raw.toLowerCase().replace(/[^a-z]/g, '')
  if (!word) return []
  const goal = targetCount ?? estimateSyllableCount(word)
  if (goal <= 1 || word.length <= 3) return [word]

  // Split by vowel-nucleus positions and smart consonant boundaries
  const nuclei: { start: number; end: number }[] = []
  let i = 0
  while (i < word.length) {
    const ch = word[i]
    const isY = ch === 'y' && i > 0
    if ('aeiou'.includes(ch) || isY) {
      let j = i + 1
      // Keep vowel teams together unless hiatus
      while (j < word.length && ('aeiou'.includes(word[j]) || (word[j] === 'y' && j === word.length - 1))) {
        const pair = word.slice(j - 1, j + 1)
        if (['ia', 'io', 'eo', 'ua', 'uo', 'iu'].includes(pair) && !/(?:tion|sion|cious|tious)$/.test(word.slice(j - 2))) {
          break
        }
        j++
      }
      nuclei.push({ start: i, end: j })
      i = j
    } else {
      i++
    }
  }

  // Drop trailing silent-e nucleus if it creates too many syllables (except consonant+le)
  if (
    nuclei.length > goal &&
    word.endsWith('e') &&
    !/[^aeiouy]le$/.test(word) &&
    nuclei[nuclei.length - 1].start === word.length - 1
  ) {
    nuclei.pop()
  }

  // Also handle -ed when not preceded by t/d
  if (
    nuclei.length > goal &&
    word.endsWith('ed') &&
    !/[td]ed$/.test(word) &&
    nuclei[nuclei.length - 1].start === word.length - 2
  ) {
    nuclei.pop()
  }

  if (nuclei.length <= 1) return [word]

  const parts: string[] = []
  let cursor = 0
  for (let n = 0; n < nuclei.length - 1; n++) {
    const curEnd = nuclei[n].end
    const nextStart = nuclei[n + 1].start
    const between = word.slice(curEnd, nextStart)

    let splitAt: number
    if (between.length === 0) {
      splitAt = curEnd
    } else if (between.length === 1) {
      // V-CV rule: single consonant goes to next syllable (except after short closed prefix like 'ex', 'in', 'un')
      splitAt = curEnd
    } else if (between.length === 2) {
      if (ONSET_CLUSTERS.has(between)) {
        // Keep digraphs/clusters intact unless doubled letters
        splitAt = between[0] === between[1] ? curEnd + 1 : curEnd
      } else {
        splitAt = curEnd + 1
      }
    } else {
      const lastTwo = between.slice(-2)
      const lastThree = between.slice(-3)
      if (ONSET_CLUSTERS.has(lastThree)) splitAt = nextStart - 3
      else if (ONSET_CLUSTERS.has(lastTwo)) splitAt = nextStart - 2
      else splitAt = curEnd + 1
    }

    if (splitAt > cursor && splitAt < word.length) {
      parts.push(word.slice(cursor, splitAt))
      cursor = splitAt
    }
  }
  if (cursor < word.length) parts.push(word.slice(cursor))

  // Merge tiny trailing/excess fragments if over targetCount
  while (parts.length > goal && parts.length > 1) {
    // Merge shortest adjacent pair
    let bestIdx = parts.length - 2
    let bestLen = Infinity
    for (let k = 0; k < parts.length - 1; k++) {
      const len = parts[k].length + parts[k + 1].length
      if (len < bestLen) {
        bestLen = len
        bestIdx = k
      }
    }
    parts.splice(bestIdx, 2, parts[bestIdx] + parts[bestIdx + 1])
  }

  return parts
}

export interface PhonicsRuleHit {
  tag: string
  match: string
  sound: string
  tip: string
  kind: 'prefix' | 'suffix' | 'vowel' | 'consonant' | 'silent' | 'syllable'
}

export function detectPhonicsRules(raw: string): PhonicsRuleHit[] {
  const w = raw.toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return []
  const hits: PhonicsRuleHit[] = []
  const seen = new Set<string>()
  const push = (hit: PhonicsRuleHit) => {
    const key = `${hit.tag}:${hit.match}`
    if (!seen.has(key)) {
      seen.add(key)
      hits.push(hit)
    }
  }

  // Silent letters
  if (/^kn/.test(w)) push({ tag: '静音字母 kn-', match: 'kn', sound: '/n/', tip: '词首 kn 中的 k 不发音，直接读 /n/（如 know, knife）', kind: 'silent' })
  if (/^wr/.test(w)) push({ tag: '静音字母 wr-', match: 'wr', sound: '/r/', tip: '词首 wr 中的 w 不发音，直接读 /r/（如 write, wrong）', kind: 'silent' })
  if (/^ps/.test(w)) push({ tag: '希腊词首 ps-', match: 'ps', sound: '/s/', tip: '词首 ps 中的 p 不发音（如 psychology）', kind: 'silent' })
  if (/mb$/.test(w)) push({ tag: '静音字母 -mb', match: 'mb', sound: '/m/', tip: '词尾 mb 中的 b 不发音（如 climb, thumb）', kind: 'silent' })
  if (/igh/.test(w)) push({ tag: '固定组合 -igh', match: 'igh', sound: '/aɪ/', tip: 'gh 不发音，i 读长音 /aɪ/（如 light, night, high）', kind: 'vowel' })
  if (/eigh/.test(w)) push({ tag: '固定组合 eigh', match: 'eigh', sound: '/eɪ/', tip: 'gh 不发音，eigh 通常读 /eɪ/（如 eight, weight）', kind: 'vowel' })

  // High-frequency suffixes
  if (/tion$/.test(w)) push({ tag: '高频词尾 -tion', match: 'tion', sound: '/ʃən/', tip: '几乎永远读 /ʃən/，且重音通常落在它前面一个音节！', kind: 'suffix' })
  else if (/sion$/.test(w)) push({ tag: '高频词尾 -sion', match: 'sion', sound: '/ʒən/ 或 /ʃən/', tip: '元音后常读浊音 /ʒən/（vision），辅音后常读 /ʃən/（mission）', kind: 'suffix' })
  if (/ture$/.test(w)) push({ tag: '高频词尾 -ture', match: 'ture', sound: '/tʃər/', tip: '自然拼读固定读 /tʃər/（如 nature, picture, future）', kind: 'suffix' })
  if (/(?:able|ible)$/.test(w)) push({ tag: '形容词尾 -able/-ible', match: w.slice(-4), sound: '/əbəl/', tip: '表示「能够…的」，末尾轻读 /əbəl/', kind: 'suffix' })
  if (/ous$/.test(w)) push({ tag: '形容词尾 -ous', match: 'ous', sound: '/əs/', tip: '表示「充满…的」，词尾轻读 /əs/（如 famous, curious）', kind: 'suffix' })
  if (/ment$/.test(w)) push({ tag: '名词尾 -ment', match: 'ment', sound: '/mənt/', tip: '把动词变成名词，词尾轻读 /mənt/（如 moment, movement）', kind: 'suffix' })
  if (/ity$/.test(w)) push({ tag: '名词尾 -ity', match: 'ity', sound: '/əti/', tip: '表示抽象性质，重音常落在 -ity 前一个音节！', kind: 'suffix' })
  if (/[^aeiouy]le$/.test(w) && w.length >= 4) push({ tag: '辅音+le 音节', match: w.slice(-3), sound: '/əl/', tip: '词尾「辅音+le」自成一个轻读音节（如 ta-ble, sim-ple）', kind: 'syllable' })

  // Magic-E
  if (/[aeiou][^aeiouwxy]e$/.test(w) && !/(?:tion|sion|ture|able|ible|ment|ance|ence)$/.test(w) && w.length >= 4) {
    push({ tag: '魔法哑音 e', match: w.slice(-3), sound: '元音读字母本名', tip: '词尾 e 不发音，把前面的元音「拉长」读成字母本身的名字（如 make, time, hope）', kind: 'vowel' })
  }

  // Consonant digraphs
  if (/sh/.test(w)) push({ tag: '双辅音 sh', match: 'sh', sound: '/ʃ/', tip: '嘴唇微翘轻吹气，类似轻轻嘘声 /ʃ/', kind: 'consonant' })
  if (/ch/.test(w)) push({ tag: '双辅音 ch', match: 'ch', sound: '/tʃ/（希腊词 /k/）', tip: '通常读 /tʃ/（chair）；希腊词源如 architecture/school 读 /k/', kind: 'consonant' })
  if (/th/.test(w)) push({ tag: '咬舌音 th', match: 'th', sound: '/θ/ 或 /ð/', tip: '舌尖轻贴上下齿之间吹气：清音 /θ/（think）或声带震动 /ð/（this）', kind: 'consonant' })
  if (/ph/.test(w)) push({ tag: '希腊组合 ph', match: 'ph', sound: '/f/', tip: '固定读 /f/（如 phone, photo, philosophy）', kind: 'consonant' })
  if (/ng/.test(w)) push({ tag: '后鼻音 ng', match: 'ng', sound: '/ŋ/', tip: '舌根轻抬贴软腭发后鼻音 /ŋ/（如 sing, morning）', kind: 'consonant' })
  if (/qu/.test(w)) push({ tag: '连体组合 qu', match: 'qu', sound: '/kw/', tip: '英语里 q 几乎永远牵着 u，合读 /kw/（如 quiet, question）', kind: 'consonant' })

  // Soft C / Soft G
  if (/c[eiy]/.test(w)) push({ tag: '软 C 规律', match: w.match(/c[eiy]/)![0], sound: '/s/', tip: 'c 遇到 e/i/y 变柔读 /s/（city, center），其余读硬音 /k/', kind: 'consonant' })
  if (/g[eiy]/.test(w) && !/(?:get|give|girl|begin|gift)/.test(w)) {
    push({ tag: '软 G 倾向', match: w.match(/g[eiy]/)![0], sound: '/dʒ/', tip: 'g 遇 e/i/y 常变柔读 /dʒ/（gentle, magic, energy）', kind: 'consonant' })
  }

  // Vowel teams & R-controlled
  const vowelChecks: [RegExp, string, string, string][] = [
    [/ee|ea/, '元音团队 ee/ea', '/iː/', '两个元音并排走，常读长音 /iː/（dream, sleep；少数 ea 读短 /e/ 如 bread）'],
    [/ai|ay/, '元音团队 ai/ay', '/eɪ/', '常读字母 A 本名 /eɪ/（rain, day）'],
    [/oa/, '元音团队 oa', '/oʊ/', '常读字母 O 本名 /oʊ/（boat, road）'],
    [/oo/, '双 o 组合 oo', '/uː/ 或 /ʊ/', '长音 /uː/（moon, food）或短音 /ʊ/（book, look）'],
    [/oi|oy/, '双元音 oi/oy', '/ɔɪ/', '滑动双元音 /ɔɪ/（voice, enjoy）'],
    [/ou|ow/, '双元音 ou/ow', '/aʊ/ 或 /oʊ/', '常读 /aʊ/（sound, now），部分 ow 读 /oʊ/（flow, grow）'],
    [/ar/, 'R 控元音 ar', '/ɑːr/', '老板 R 拉着 a 一起卷舌读 /ɑːr/（star, heart）'],
    [/or/, 'R 控元音 or', '/ɔːr/', 'R 控元音读 /ɔːr/（morning, story）'],
    [/er|ir|ur/, 'R 控元音 er/ir/ur', '/ɜːr/ 或 /ər/', '重读卷舌 /ɜːr/（bird, turn, her），非重读弱化为 /ər/'],
  ]
  for (const [re, tag, sound, tip] of vowelChecks) {
    const m = w.match(re)
    if (m) push({ tag, match: m[0], sound, tip, kind: 'vowel' })
  }

  // Prefix hint for longer words
  if (w.length >= 6) {
    const pref = PREFIXES.find((p) => w.startsWith(p) && w.length - p.length >= 3)
    if (pref) {
      const prefMeaning: Record<string, string> = {
        un: '否定「不/反向」', re: '「再次/回到」', pre: '「提前/在…之前」', dis: '「分开/否定」',
        mis: '「错误地」', inter: '「在…之间/互相」', trans: '「跨越/转换」', over: '「过度/在上方」',
        under: '「在下方/不足」', sub: '「在下方/次级」', pro: '「向前/支持」', con: '「共同/完全」',
        com: '「共同/一起」', ex: '「向外/前任」', de: '「向下/去除」', in: '「向内/否定」', im: '「向内/否定」',
        extra: '「超出常规」', super: '「超级/之上」', auto: '「自动/自我」', anti: '「反对/抗」',
      }
      if (prefMeaning[pref]) {
        push({
          tag: `常见前缀 ${pref}-`,
          match: pref,
          sound: `${pref}-`,
          tip: `前缀 ${pref}- 常表示${prefMeaning[pref]}，先把前缀切开看主干！`,
          kind: 'prefix',
        })
      }
    }
  }

  return hits.slice(0, 6)
}

// Rule-based fallback IPA if a super-rare word isn't in the 117k CMUdict
function fallbackRuleIpa(word: string, syllables: string[]): ParsedArpa {
  const mapped = syllables.map((s) =>
    s
      .replace(/tion$/, 'ʃən')
      .replace(/sion$/, 'ʒən')
      .replace(/ture$/, 'tʃər')
      .replace(/igh/g, 'aɪ')
      .replace(/sh/g, 'ʃ')
      .replace(/ch/g, 'tʃ')
      .replace(/th/g, 'θ')
      .replace(/ph/g, 'f')
      .replace(/ng/g, 'ŋ')
      .replace(/qu/g, 'kw')
      .replace(/ee|ea/g, 'iː')
      .replace(/oo/g, 'uː')
      .replace(/ai|ay/g, 'eɪ')
      .replace(/oa/g, 'oʊ')
      .replace(/ar/g, 'ɑːr')
      .replace(/or/g, 'ɔːr')
      .replace(/er|ir|ur/g, 'ər')
      .replace(/c(?=[eiy])/g, 's')
      .replace(/c/g, 'k')
  )
  const stresses = syllables.map((_, idx) => (idx === 0 ? 1 : 0))
  const ipa = `/${mapped.map((p, idx) => (idx === 0 ? 'ˈ' : '') + p).join('.')}/`
  return {
    ipa,
    syllableCount: syllables.length,
    stresses,
    primaryStressIndex: 0,
    rhymeKey: word.slice(-3).toUpperCase(),
    slantVowel: '',
  }
}

export interface DecodedWordResult {
  word: string
  ipa: string
  syllables: string[]
  stresses: number[]
  primaryStressIndex: number
  source: 'curated' | 'cmudict' | 'rules'
  rules: PhonicsRuleHit[]
  rhythmPattern: string // e.g. "da · DA · da · da"
  lexicon?: LexiconEntry
  rhymeKey: string
}

export function decodeWord(
  rawWord: string,
  cmuMap: Map<string, string> | null,
  coreByWord: Map<string, LexiconEntry>
): DecodedWordResult | null {
  const word = rawWord.trim().toLowerCase().replace(/[^a-z'-]/g, '').replace(/^['-]+|['-]+$/g, '')
  if (!word) return null

  const cleanAlpha = word.replace(/[^a-z]/g, '')
  const curated = coreByWord.get(word) || coreByWord.get(cleanAlpha)
  const arpa = cmuMap?.get(cleanAlpha)
  const parsed = arpa ? parseArpa(arpa) : null

  const syllables = curated
    ? curated.syllables
    : splitWordIntoSyllables(cleanAlpha, parsed?.syllableCount)

  const finalParsed = parsed ?? fallbackRuleIpa(cleanAlpha, syllables)
  const primaryStressIndex = curated
    ? Math.min(curated.stressIndex, Math.max(0, syllables.length - 1))
    : Math.min(finalParsed.primaryStressIndex, Math.max(0, syllables.length - 1))

  const stresses =
    finalParsed.stresses.length === syllables.length
      ? finalParsed.stresses
      : syllables.map((_, idx) => (idx === primaryStressIndex ? 1 : 0))

  const rhythmPattern = stresses
    .map((s) => (s === 1 ? 'DA' : s === 2 ? 'Da' : 'da'))
    .join(' · ')

  return {
    word: cleanAlpha,
    ipa: curated?.ipa || finalParsed.ipa,
    syllables,
    stresses,
    primaryStressIndex,
    source: curated ? 'curated' : arpa ? 'cmudict' : 'rules',
    rules: detectPhonicsRules(cleanAlpha),
    rhythmPattern,
    lexicon: curated,
    rhymeKey: finalParsed.rhymeKey,
  }
}

// ============================================================
// 100% Offline Phonetic Rhyme Finder & Poetry Scansion Engine
// ============================================================

export interface RhymeCandidate {
  word: string
  ipa: string
  syllables: number
  zh?: string
}

export function findOfflineRhymes(
  rawWord: string,
  cmuMap: Map<string, string> | null,
  coreByWord: Map<string, LexiconEntry>,
  limit = 36
): { targetIpa: string; perfect: RhymeCandidate[]; slant: RhymeCandidate[] } {
  const word = rawWord.trim().toLowerCase().replace(/[^a-z]/g, '')
  if (!word || !cmuMap || cmuMap.size === 0) {
    return { targetIpa: '', perfect: [], slant: [] }
  }

  const targetArpa = cmuMap.get(word)
  if (!targetArpa) {
    return { targetIpa: '', perfect: [], slant: [] }
  }
  const target = parseArpa(targetArpa)
  const targetKey = target.rhymeKey
  const targetVowel = target.slantVowel

  const perfectScored: { score: number; item: RhymeCandidate }[] = []
  const slantScored: { score: number; item: RhymeCandidate }[] = []

  // Extract trailing rhyme key quickly without full IPA build for non-matches
  for (const [cand, arpa] of cmuMap.entries()) {
    if (cand === word || cand.length < 2 || cand.length > 13) continue

    const toks = arpa.split(' ')
    let rStart = -1
    for (let i = toks.length - 1; i >= 0; i--) {
      if (toks[i].endsWith('1')) {
        rStart = i
        break
      }
    }
    if (rStart < 0) {
      for (let i = toks.length - 1; i >= 0; i--) {
        if (/[012]$/.test(toks[i])) {
          rStart = i
          break
        }
      }
    }
    if (rStart < 0) continue

    const rToks = toks.slice(rStart)
    const key = rToks.map((t) => t.replace(/[012]$/, '')).join(' ')
    const isPerfect = key === targetKey
    const vowel = rToks[0].replace(/[012]$/, '')
    const isSlant = !isPerfect && vowel === targetVowel && rToks.length === 2 && targetKey.split(' ').length === 2

    if (!isPerfect && !isSlant) continue

    const core = coreByWord.get(cand)
    // Prefer common/curated words & natural poetic length (3..9 chars)
    let score = 0
    if (core) score += 100
    if (cand.length >= 3 && cand.length <= 8) score += 25
    else if (cand.length <= 10) score += 10
    // Slight penalty for obscure consonant endings or plural clones
    if (cand === word + 's' || word === cand + 's') score -= 40

    if (isPerfect) {
      if (perfectScored.length < 250 || score > 50) {
        const p = parseArpa(arpa)
        perfectScored.push({
          score,
          item: { word: cand, ipa: p.ipa, syllables: p.syllableCount, zh: core?.zh },
        })
      }
    } else if (isSlant && (core || (cand.length <= 7 && slantScored.length < 80))) {
      const p = parseArpa(arpa)
      slantScored.push({
        score,
        item: { word: cand, ipa: p.ipa, syllables: p.syllableCount, zh: core?.zh },
      })
    }
  }

  perfectScored.sort((a, b) => b.score - a.score || a.item.syllables - b.item.syllables || a.item.word.localeCompare(b.item.word))
  slantScored.sort((a, b) => b.score - a.score || a.item.syllables - b.item.syllables || a.item.word.localeCompare(b.item.word))

  return {
    targetIpa: target.ipa,
    perfect: perfectScored.slice(0, limit).map((x) => x.item),
    slant: slantScored.slice(0, 18).map((x) => x.item),
  }
}

export interface PoetryLineScansion {
  line: string
  syllables: number
  beats: string // e.g. "· / · / · / · / · /"
  rhymeKey: string
  meterHint: string
}

const FUNCTION_UNSTRESSED = new Set([
  'a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'by', 'for', 'with', 'from',
  'and', 'or', 'but', 'nor', 'as', 'if', 'is', 'am', 'are', 'was', 'were', 'be',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'that', 'this',
])

export function scanPoetryLine(line: string, cmuMap: Map<string, string> | null): PoetryLineScansion {
  const words = line.toLowerCase().match(/[a-z']+/g) ?? []
  if (words.length === 0) {
    return { line, syllables: 0, beats: '', rhymeKey: '', meterHint: '' }
  }

  let totalSyllables = 0
  const beatSymbols: string[] = []
  let lastRhymeKey = ''

  for (const raw of words) {
    const clean = raw.replace(/'/g, '')
    const arpa = cmuMap?.get(clean)
    if (arpa) {
      const p = parseArpa(arpa)
      totalSyllables += p.syllableCount
      lastRhymeKey = p.rhymeKey
      if (p.syllableCount === 1 && FUNCTION_UNSTRESSED.has(clean)) {
        beatSymbols.push('·')
      } else {
        for (const st of p.stresses) {
          beatSymbols.push(st === 1 ? '/' : st === 2 ? 'ˌ' : '·')
        }
      }
    } else {
      const cnt = estimateSyllableCount(clean)
      totalSyllables += cnt
      lastRhymeKey = clean.slice(-3).toUpperCase()
      if (cnt === 1 && FUNCTION_UNSTRESSED.has(clean)) {
        beatSymbols.push('·')
      } else {
        for (let k = 0; k < cnt; k++) {
          beatSymbols.push(k === 0 ? '/' : '·')
        }
      }
    }
  }

  const beats = beatSymbols.join(' ')
  let meterHint = ''
  if (totalSyllables === 10 && beatSymbols.filter((b, idx) => (idx % 2 === 1 ? b === '/' : b === '·')).length >= 7) {
    meterHint = '接近抑扬格五音步'
  } else if (totalSyllables === 5 || totalSyllables === 7) {
    meterHint = `${totalSyllables} 音节（适配俳句节拍）`
  }

  return {
    line,
    syllables: totalSyllables,
    beats,
    rhymeKey: lastRhymeKey,
    meterHint,
  }
}

export function detectRhymeScheme(scans: PoetryLineScansion[]): string[] {
  const map = new Map<string, string>()
  let nextChar = 65 // 'A'
  return scans.map((s) => {
    if (!s.rhymeKey) return ''
    let label = map.get(s.rhymeKey)
    if (!label) {
      label = String.fromCharCode(nextChar)
      nextChar = nextChar < 90 ? nextChar + 1 : 65
      map.set(s.rhymeKey, label)
    }
    return label
  })
}
