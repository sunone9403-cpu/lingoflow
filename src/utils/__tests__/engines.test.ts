import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  parseArpa,
  decodeWord,
  findOfflineRhymes,
  scanPoetryLine,
  detectRhymeScheme,
} from '../phonicsEngine'
import {
  alignOrthographicBoxes,
  findOrthographicFamily,
  evaluateBoxSpelling,
  buildSoundBoxTilePool,
} from '../orthographicEngine'
import { analyzeWriting } from '../writingAnalyzer'
import { createSrsCard, reviewSrsCard } from '../srs'
import { RICH_LEXICON_MAP } from '../../data/lexiconIndex'
import { CURRICULUM_UNITS } from '../../data/curriculum'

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

describe('Orthographic Mapping Engine (117k Real CMUdict)', () => {
  const cmu = loadRealCmuMap()

  it('loads 117,489+ offline pronunciation entries', () => {
    expect(cmu.size).toBeGreaterThan(110000)
  })

  it('aligns key English spelling patterns into accurate Elkonin Sound Boxes', () => {
    const cases: [string, string[]][] = [
      ['cat', ['c', 'a', 't']],
      ['light', ['l', 'igh', 't']],
      ['ship', ['sh', 'i', 'p']],
      ['catch', ['c', 'a', 'tch']],
      ['bridge', ['b', 'r', 'i', 'dge']],
      ['through', ['th', 'r', 'ough']],
      ['nature', ['n', 'a', 'ture']],
      ['nation', ['n', 'a', 'tion']],
      ['calm', ['c', 'a', 'lm']],
      ['know', ['kn', 'ow']],
      ['phone', ['ph', 'o', 'n', 'e']],
      ['write', ['wr', 'i', 't', 'e']],
    ]

    for (const [word, expected] of cases) {
      const arpa = cmu.get(word)
      expect(arpa, `CMUdict should contain ${word}`).toBeTruthy()
      const boxes = alignOrthographicBoxes(word, arpa)
      expect(
        boxes.map((b) => b.grapheme),
        `Sound boxes for "${word}"`
      ).toEqual(expected)
    }
  })

  it('detects Magic-E link on split digraphs (make, phone, write, shine)', () => {
    for (const w of ['make', 'phone', 'write', 'shine']) {
      const boxes = alignOrthographicBoxes(w, cmu.get(w))
      const last = boxes[boxes.length - 1]
      expect(last.grapheme).toBe('e')
      expect(last.kind).toBe('silent')
      expect(last.magicLinkTo).toBe(boxes.length - 3)
    }
  })

  it('finds same-pattern word family for batch spelling multiplication', () => {
    const fam = findOrthographicFamily('light', cmu, RICH_LEXICON_MAP, 12)
    const words = fam.samePattern.map((m) => m.word)
    expect(fam.endingPattern).toBe('ight')
    expect(words).toContain('night')
    expect(words).toContain('bright')
    expect(words).toContain('flight')
    expect(words).toContain('sight')
  })

  it('pinpoints exact grapheme error in box-level spelling evaluation', () => {
    const boxes = alignOrthographicBoxes('bright', cmu.get('bright'))
    const ok = evaluateBoxSpelling('bright', boxes)
    expect(ok.allCorrect).toBe(true)

    const bad = evaluateBoxSpelling('brite', boxes)
    expect(bad.allCorrect).toBe(false)
    const ighCheck = bad.checks.find((c) => c.expected === 'igh')
    expect(ighCheck?.ok).toBe(false)
    expect(bad.checks[0].ok).toBe(true) // b
    expect(bad.checks[1].ok).toBe(true) // r
  })

  it('generates shuffled tile pool containing every real grapheme plus distractors', () => {
    const boxes = alignOrthographicBoxes('light', cmu.get('light'))
    const pool = buildSoundBoxTilePool(boxes)
    const texts = pool.map((p) => p.text)
    expect(texts).toContain('l')
    expect(texts).toContain('igh')
    expect(texts).toContain('t')
    expect(pool.length).toBeGreaterThanOrEqual(5)
  })
})

describe('Curriculum, Decoding, Writing & Poetry Engines', () => {
  const cmu = loadRealCmuMap()

  it('has 12 complete progressive units spanning all 4 stages with valid steps', () => {
    expect(CURRICULUM_UNITS.length).toBe(12)
    expect(CURRICULUM_UNITS[0].stage).toBe(1)
    expect(CURRICULUM_UNITS[11].stage).toBe(4)
    for (const u of CURRICULUM_UNITS) {
      expect(u.keyWords.length).toBeGreaterThanOrEqual(4)
      expect(u.steps.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('parses ARPAbet, decodes words, finds offline rhymes, and scans Haiku 5-7-5', () => {
    const p = parseArpa('N EY1 CH ER0')
    expect(p.syllableCount).toBe(2)

    const dec = decodeWord('uncomfortable', cmu, RICH_LEXICON_MAP)
    expect(dec?.word).toBe('uncomfortable')
    expect(dec?.syllables.length).toBeGreaterThanOrEqual(4)

    const rhymes = findOfflineRhymes('glow', cmu, RICH_LEXICON_MAP, 15)
    expect(rhymes.perfect.map((r) => r.word)).toContain('flow')

    const lines = [
      'Silver moonlight falls',
      'Night winds whisper through the pines',
      'Quiet new words bloom',
    ]
    const scans = lines.map((l) => scanPoetryLine(l, cmu))
    expect(scans.map((s) => s.syllables)).toEqual([5, 7, 5])
    expect(detectRhymeScheme(scans).length).toBe(3)
  })

  it('catches Chinglish traps and upgrades in writing analyzer', () => {
    const rep = analyzeWriting('Although it is very quiet, but I open the light. I very like this.')
    const matches = rep.issues.map((i) => i.match.toLowerCase())
    expect(matches.some((m) => m.includes('open the light'))).toBe(true)
    expect(matches.some((m) => m.includes('very like'))).toBe(true)
    expect(matches.some((m) => m.includes('very quiet'))).toBe(true)
  })

  it('advances SRS intervals cleanly on active retrieval ratings', () => {
    const c0 = createSrsCard('light')
    const c1 = reviewSrsCard(c0, 3, 1000)
    expect(c1.intervalDays).toBe(1)
    const c2 = reviewSrsCard(c1, 4, 2000)
    expect(c2.intervalDays).toBe(7)
    const lapsed = reviewSrsCard(c2, 1, 3000)
    expect(lapsed.reps).toBe(0)
  })
})
