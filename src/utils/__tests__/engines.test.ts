import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import {
  decodeWord,
  detectPhonicsRules,
  detectRhymeScheme,
  findOfflineRhymes,
  parseArpa,
  scanPoetryLine,
} from '../phonicsEngine'
import { analyzeWriting } from '../writingAnalyzer'
import { createSrsCard, reviewSrsCard } from '../srs'
import { createDefaultProgress, exportProgressJson, parseImportedProgress } from '../storage'
import { RICH_LEXICON_MAP } from '../../data/lexiconIndex'

function loadTestCmu(): Map<string, string> {
  const txt = fs.readFileSync(path.resolve('public/cmu-dict.txt'), 'utf8')
  const map = new Map<string, string>()
  for (const line of txt.split('\n')) {
    const tab = line.indexOf('\t')
    if (tab > 0) map.set(line.slice(0, tab), line.slice(tab + 1).trim())
  }
  return map
}

const cmu = loadTestCmu()

describe('Offline CMU & Phonics Engine', () => {
  it('loads 117,000+ offline English pronunciations', () => {
    expect(cmu.size).toBeGreaterThan(110000)
  })

  it('converts ARPAbet to IPA and primary stress accurately', () => {
    const parsed = parseArpa(cmu.get('pronunciation')!)
    expect(parsed.syllableCount).toBe(5)
    expect(parsed.primaryStressIndex).toBe(3)
    expect(parsed.ipa).toContain('ˈ')
  })

  it('decodes unfamiliar long words not in core lexicon', () => {
    const res = decodeWord('unbelievable', cmu, RICH_LEXICON_MAP)
    expect(res).not.toBeNull()
    expect(res!.source).toBe('cmudict')
    expect(res!.syllables.length).toBe(5)
    expect(res!.rules.some((r) => r.match === 'un')).toBe(true)
  })

  it('detects phonics rules accurately (silent kn-, -tion, Magic-E)', () => {
    const rules = detectPhonicsRules('knowledge')
    expect(rules.some((r) => r.match === 'kn')).toBe(true)
    const rules2 = detectPhonicsRules('imagination')
    expect(rules2.some((r) => r.match === 'tion')).toBe(true)
  })

  it('finds accurate offline rhymes for poetry writing', () => {
    const res = findOfflineRhymes('light', cmu, RICH_LEXICON_MAP, 30)
    const words = res.perfect.map((r) => r.word)
    expect(words).toContain('night')
    expect(words).toContain('bright')
  })

  it('scans Haiku 5-7-5 and Shakespeare Sonnet 18 10-syllable iambic meter', () => {
    expect(scanPoetryLine('Soft rain on the roof', cmu).syllables).toBe(5)
    expect(scanPoetryLine('Shadows drift across the floor', cmu).syllables).toBe(7)
    expect(scanPoetryLine('Stillness fills the room', cmu).syllables).toBe(5)

    const sonnet = scanPoetryLine("Shall I compare thee to a summer's day?", cmu)
    expect(sonnet.syllables).toBe(10)

    const lines = [
      scanPoetryLine('The woods are lovely, dark and deep,', cmu),
      scanPoetryLine('But I have promises to keep,', cmu),
      scanPoetryLine('And miles to go before I sleep,', cmu),
    ]
    expect(detectRhymeScheme(lines)).toEqual(['A', 'A', 'A'])
  })
})

describe('Offline Writing Analyzer', () => {
  it('catches Chinglish errors and offers native upgrades', () => {
    const report = analyzeWriting(
      'Because i very like quiet nights, so I open the light. The room is very quiet.'
    )
    expect(report.issues.some((i) => i.match.toLowerCase().includes('open the light'))).toBe(true)
    expect(report.issues.some((i) => i.match.toLowerCase().includes('very like'))).toBe(true)
    expect(report.issues.some((i) => i.type === 'upgrade' && i.match === 'very quiet')).toBe(true)
  })

  it('measures multi-sentence prose cadence', () => {
    const report = analyzeWriting(
      'Keep it clean. Notice how a single clear image quietly carries the weight of a whole evening. That stillness is enough.'
    )
    expect(report.sentenceCount).toBe(3)
    expect(report.cadenceLabel).toBe('母语级呼吸节奏')
  })
})

describe('SRS & Backup Persistence', () => {
  it('advances intervals gently and round-trips JSON backups', () => {
    const card = createSrsCard('luminous')
    const r1 = reviewSrsCard(card, 3, 1000)
    expect(r1.intervalDays).toBe(1)
    const r2 = reviewSrsCard(r1, 3, 2000)
    expect(r2.intervalDays).toBe(4)
    const again = reviewSrsCard(r2, 1, 3000)
    expect(again.reps).toBe(0)
    expect(again.dueAt).toBe(3000 + 10 * 60 * 1000)

    const prog = createDefaultProgress()
    const json = exportProgressJson(prog)
    const restored = parseImportedProgress(json)
    expect(Object.keys(restored.srsDeck).length).toBe(Object.keys(prog.srsDeck).length)
    expect(restored.notebook.length).toBe(1)
  })
})
