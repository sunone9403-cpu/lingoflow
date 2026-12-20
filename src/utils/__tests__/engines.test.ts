import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  parseArpa,
  decodeWord,
  findOfflineRhymes,
  scanPoetryLine,
  splitWordIntoSyllables,
} from '../phonicsEngine'
import {
  alignOrthographicBoxes,
  findOrthographicFamily,
  evaluateBoxSpelling,
} from '../orthographicEngine'
import {
  advanceListEbbinghausReview,
  buildAntiInterferenceReviewOrder,
  completeListPass1,
  createEmptyListRecord,
  explainWordOrthography,
  getListWords,
} from '../vocabEngine'
import { analyzeWriting } from '../writingAnalyzer'
import { RICH_LEXICON_MAP } from '../../data/lexiconIndex'
import { MASTER_LESSONS } from '../../data/masterCurriculum'
import { LITERARY_WORKS } from '../../data/literaryTexts'
import { LESSON_TUTOR_PACKS, buildPlainWordWalkthrough } from '../../data/deepTutorBank'
import {
  FOUR_GRAND_AXIOMS,
  GRIMM_BRIDGES,
  ROOT_CONSTELLATIONS,
  UNIVERSAL_PREFIXES,
  findConstellationForWord,
  getCorpusSiblingsForConstellation,
} from '../../data/unifiedSystem'
import type { VocabItem } from '../../types'

function loadRealCmuMap(): Map<string, string> {
  const txtPath = path.resolve(process.cwd(), 'public/cmu-dict.txt')
  const raw = fs.readFileSync(txtPath, 'utf-8')
  const map = new Map<string, string>()
  for (const line of raw.split('\n')) {
    const tab = line.indexOf('\t')
    if (tab > 0) map.set(line.slice(0, tab), line.slice(tab + 1).trim())
  }
  return map
}

function loadRealVocab10k(): VocabItem[] {
  const tsvPath = path.resolve(process.cwd(), 'public/vocab-10k.tsv')
  const raw = fs.readFileSync(tsvPath, 'utf-8')
  const out: VocabItem[] = []
  for (const line of raw.split('\n')) {
    const trimmed = line.trimEnd()
    if (!trimmed) continue
    const cols = trimmed.split('\t')
    const b = Number(cols[3])
    out.push({
      index: out.length,
      word: cols[0],
      ipa: cols[1] || '',
      zh: cols[2] || '',
      band: b === 1 ? 1 : b === 2 ? 2 : b === 3 ? 3 : 4,
      tag: cols[4] || '',
      rootHint: cols[5] || '',
    })
  }
  return out
}

describe('10,000-Word Offline Corpus & Yang Peng 17-Day Engine', () => {
  const vocab = loadRealVocab10k()

  it('ships exactly 10,000 offline frequency-ordered words across 4 progressive bands', () => {
    expect(vocab.length).toBe(10000)
    expect(vocab[0].band).toBe(1)
    expect(vocab[2500].band).toBe(2)
    expect(vocab[4500].band).toBe(3)
    expect(vocab[8500].band).toBe(4)
    const withRoots = vocab.filter((v) => v.rootHint.length > 0).length
    expect(withRoots).toBeGreaterThan(4500)
  })

  it('slices 100-word Lists and schedules Ebbinghaus 12h -> 1d -> 2d -> 4d -> 7d -> 15d reviews', () => {
    const list1 = getListWords(vocab, 1)
    expect(list1.length).toBe(100)

    const now = 1_700_000_000_000
    const rec0 = createEmptyListRecord(1)
    const rec1 = completeListPass1(rec0, now)
    expect(rec1.ebbinghausStage).toBe(1)
    expect(rec1.nextReviewAt).toBe(now + 12 * 3600 * 1000)

    const rec2 = advanceListEbbinghausReview(rec1, ['evidence'], now + 12 * 3600 * 1000)
    expect(rec2.ebbinghausStage).toBe(2)
    expect(rec2.hardWords).toContain('evidence')
  })

  it('applies Yang Peng anti-interference group rotation and hard-word priority', () => {
    const list1 = getListWords(vocab, 1)
    const hardWord = list1[88].word
    const order = buildAntiInterferenceReviewOrder(list1, [hardWord], 1)
    expect(order.length).toBe(100)
    expect(order[0]).toBe(hardWord)
    // First non-hard word should NOT be list1[0] (group rotated!)
    expect(order[1]).not.toBe(list1[0].word)
  })
})

describe('First-Principles Orthography WHY Engine & 117k CMUdict', () => {
  const cmu = loadRealCmuMap()

  it('explains WHY words split & read the way they do (gh history, V·CV, VC·CV, etymology)', () => {
    const lightBoxes = alignOrthographicBoxes('light', cmu.get('light'))
    expect(lightBoxes.map((b) => b.grapheme)).toEqual(['l', 'igh', 't'])
    const lightWhy = explainWordOrthography('light', lightBoxes, ['light'])
    expect(lightWhy.some((p) => p.detail.includes('gh'))).toBe(true)

    const letterBoxes = alignOrthographicBoxes('letter', cmu.get('letter'))
    const letterWhy = explainWordOrthography('letter', letterBoxes, splitWordIntoSyllables('letter'))
    expect(letterWhy.some((p) => p.title.includes('VC·CV'))).toBe(true)

    const evBoxes = alignOrthographicBoxes('evidence', cmu.get('evidence'))
    const evWhy = explainWordOrthography('evidence', evBoxes, ['ev', 'i', 'dence'], '拉丁语词根 vid/vis = 看见')
    expect(evWhy.some((p) => p.title.includes('词源'))).toBe(true)
  })

  it('handles orthographic word families, box-level spelling diff, rhymes, and Chinglish diagnostics', () => {
    const fam = findOrthographicFamily('light', cmu, RICH_LEXICON_MAP, 10)
    expect(fam.samePattern.map((m) => m.word)).toContain('bright')

    const diff = evaluateBoxSpelling('brite', alignOrthographicBoxes('bright', cmu.get('bright')))
    expect(diff.allCorrect).toBe(false)
    expect(diff.checks.find((c) => c.expected === 'igh')?.ok).toBe(false)

    const dec = decodeWord('uncomfortable', cmu, RICH_LEXICON_MAP)
    expect(dec?.syllables.length).toBeGreaterThanOrEqual(4)

    expect(parseArpa('N EY1 CH ER0').syllableCount).toBe(2)
    expect(findOfflineRhymes('glow', cmu, RICH_LEXICON_MAP, 10).perfect.map((r) => r.word)).toContain('flow')
    expect(scanPoetryLine('Shall I compare thee to a summer day', cmu).syllables).toBe(10)

    const rep = analyzeWriting('Although it is very quiet, but I very like reading.')
    expect(rep.issues.length).toBeGreaterThanOrEqual(2)
  })
})

describe('Strict Prerequisite Curriculum, Unified Grand System & Literary Aesthetics', () => {
  const vocab = loadRealVocab10k()

  it('contains 16 lessons (Lesson 0 Grand Axioms + 15 progressive) with ZERO sentence building in Stage 1', () => {
    expect(MASTER_LESSONS.length).toBe(16)
    const stage1 = MASTER_LESSONS.filter((l) => l.stage === 1)
    expect(stage1.length).toBe(6)
    for (const lesson of stage1) {
      for (const step of lesson.steps) {
        expect(step.type).not.toBe('syntax-build')
        expect(step.type).not.toBe('guided-write')
      }
    }
    expect(LITERARY_WORKS.length).toBe(7)
    expect(LITERARY_WORKS.filter((w) => Boolean(w.cnParallel)).length).toBeGreaterThanOrEqual(2)
  })

  it('unifies 4 Grand Axioms, 12 Prefixes, 5 Grimm Bridges, and 24 Mother Root Constellations linked to 10k corpus', () => {
    expect(FOUR_GRAND_AXIOMS.length).toBe(4)
    expect(UNIVERSAL_PREFIXES.length).toBe(12)
    expect(GRIMM_BRIDGES.length).toBe(5)
    expect(ROOT_CONSTELLATIONS.length).toBe(24)

    const spec = findConstellationForWord('perspective')
    expect(spec?.id).toBe('c-spec')
    const siblings = getCorpusSiblingsForConstellation(spec!, vocab, 16)
    expect(siblings.length).toBeGreaterThanOrEqual(8)

    const spir = findConstellationForWord('inspire')
    expect(spir?.id).toBe('c-spir')
  })

  it('ships complete Deep Tutor Packs with plain analogies and drills for ALL 16 lessons', () => {
    for (const lesson of MASTER_LESSONS) {
      const pack = LESSON_TUTOR_PACKS[lesson.id]
      expect(pack, `Missing Deep Tutor Pack for ${lesson.id}`).toBeTruthy()
      expect(pack.branches.length).toBeGreaterThanOrEqual(1)
      for (const b of pack.branches) {
        expect(b.plainAnalogy.length).toBeGreaterThan(10)
        expect(b.stepByStep.length).toBeGreaterThanOrEqual(3)
        expect(b.miniDrill.length).toBeGreaterThanOrEqual(1)
      }
    }
    const steps = buildPlainWordWalkthrough(
      'light',
      ['light'],
      [
        { grapheme: 'l', ipa: '/l/', hint: '/l/', kind: 'consonant' },
        { grapheme: 'igh', ipa: '/aɪ/', hint: 'gh 静音拉长 i', kind: 'digraph' },
        { grapheme: 't', ipa: '/t/', hint: '/t/', kind: 'consonant' },
      ],
      '光'
    )
    expect(steps.length).toBe(3)
  })

  it('enforces ZERO Chinese character phonetic approximations across all lessons, tutor packs, axioms, and literary dissections', () => {
    const bannedSoundCrutches =
      /西[-—·]诶|艾斯|艾姆|莫[-—·]门|扑[-—·]?通|zhuang|da-DUM|COMF-|MO-mənt|[轻吹微]+[嘘嘶滋呃啊玻][声气音]|[「『“"][西诶提艾斯姆玻啊嘶滋呃嘘呵][」』”"]/
    const fullCorpusDump = JSON.stringify({
      MASTER_LESSONS,
      LESSON_TUTOR_PACKS,
      FOUR_GRAND_AXIOMS,
      LITERARY_WORKS,
    })
    expect(bannedSoundCrutches.test(fullCorpusDump)).toBe(false)
  })
})
