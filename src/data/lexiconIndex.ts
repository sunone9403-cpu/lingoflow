import type { LexiconEntry } from '../types'
import { CORE_LEXICON } from './coreLexicon'
import { ROOT_FAMILIES } from './rootFamilies'
import { splitWordIntoSyllables } from '../utils/phonicsEngine'

// Combine curated A0-C2 core lexicon + all derived root-family words into one rich lookup map
const combinedMap = new Map<string, LexiconEntry>()

for (const entry of CORE_LEXICON) {
  combinedMap.set(entry.word.toLowerCase(), entry)
}

for (const fam of ROOT_FAMILIES) {
  for (const m of fam.members) {
    const key = m.word.toLowerCase()
    if (!combinedMap.has(key)) {
      combinedMap.set(key, {
        word: m.word,
        ipa: m.ipa,
        syllables: splitWordIntoSyllables(m.word),
        stressIndex: 0,
        pos: 'word',
        level: 'B2',
        zh: m.zh,
        coreImage: `${fam.root}（${fam.coreMeaning}）→ ${fam.imageHook}`,
        phonicsNote: `词根构词：${m.formula}`,
        rootNote: `${fam.root} (${fam.origin})：${m.formula}`,
        example: m.example,
        exampleZh: `（出自词根家族 ${fam.root} · ${m.zh}）`,
        collocations: [],
      })
    }
  }
}

export const ALL_RICH_LEXICON: LexiconEntry[] = Array.from(combinedMap.values())
export const RICH_LEXICON_MAP: Map<string, LexiconEntry> = combinedMap
