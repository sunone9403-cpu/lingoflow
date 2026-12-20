import { useMemo, useState } from 'react'
import { Search, Volume2, Bookmark, BookmarkCheck, Sparkles, X } from 'lucide-react'
import type { UserProgress } from '../types'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { decodeWord } from '../utils/phonicsEngine'
import { alignOrthographicBoxes, findOrthographicFamily } from '../utils/orthographicEngine'
import { playGentleChime, speakText } from '../utils/audio'
import { SoundBoxesRow, SoundBoxSpellDrill } from './SoundBoxesRow'

interface DecodeViewProps {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  cmuReady: boolean
  onAddSrsWord: (word: string, zh?: string, note?: string, example?: string) => void
  onWordDecoded: () => void
}

const SAMPLE_WORDS = ['light', 'nature', 'through', 'quiet', 'bridge', 'philosophy']

export function DecodeView({
  progress,
  cmuMap,
  cmuReady,
  onAddSrsWord,
  onWordDecoded,
}: DecodeViewProps) {
  const [query, setQuery] = useState('light')
  const [activeWord, setActiveWord] = useState('light')
  const [drillOpen, setDrillOpen] = useState(false)

  const { settings } = progress

  const decoded = useMemo(() => {
    return decodeWord(activeWord, cmuMap, RICH_LEXICON_MAP)
  }, [activeWord, cmuMap])

  const boxes = useMemo(() => {
    if (!decoded) return []
    const arpa = cmuMap?.get(decoded.word)
    return alignOrthographicBoxes(decoded.word, arpa)
  }, [decoded, cmuMap])

  const family = useMemo(() => {
    if (!decoded) return { samePattern: [], sameSoundContrast: [], endingPattern: '' }
    return findOrthographicFamily(decoded.word, cmuMap, RICH_LEXICON_MAP, 8)
  }, [decoded, cmuMap])

  const inDeck = decoded ? Boolean(progress.srsDeck[decoded.word]) : false

  const submitWord = (raw: string) => {
    const clean = raw.trim().toLowerCase().replace(/[^a-z'-]/g, '')
    if (!clean) return
    setQuery(clean)
    setActiveWord(clean)
    setDrillOpen(false)
    onWordDecoded()
    playGentleChime('tap', settings.chimeEnabled)
    speakText(clean, { rate: settings.speechRate, accent: settings.accent, voiceURI: settings.voiceURI })
  }

  const handleSave = () => {
    if (!decoded) return
    const boxFormula = boxes.map((b) => `[${b.grapheme}]`).join(' ')
    onAddSrsWord(
      decoded.word,
      decoded.lexicon?.zh,
      `${boxes.length} 个音盒 ${boxFormula}`,
      decoded.lexicon?.example
    )
    playGentleChime('ok', settings.chimeEnabled)
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="px-1">
        <p className="eyebrow">ORTHOGRAPHIC DECODER</p>
        <h1 className="mt-1 text-[24px] font-semibold tracking-tight text-[var(--ink)]">
          陌生词拆音拼写
        </h1>
        <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
          输入任意英文词（离线支持 {cmuReady ? '117,489' : '11 万+'} 词），自动拆成音素盒与同族词。
        </p>
      </div>

      {/* Clean Spotlight Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submitWord(query)
        }}
        className="card-surface p-2 flex items-center gap-2"
      >
        <Search className="w-4.5 h-4.5 text-[var(--ink-faint)] ml-2.5 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="输入任何陌生单词，如 through / beautiful…"
          className="flex-1 h-10 bg-transparent text-[16px] font-serif-en text-[var(--ink)] placeholder:font-sans placeholder:text-[13.5px] placeholder:text-[var(--ink-faint)] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="清空"
            className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--ink-faint)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        <button
          type="submit"
          className="h-10 px-4 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[13.5px] font-medium shrink-0 active:scale-95 transition-transform"
        >
          拆音
        </button>
      </form>

      {/* Quick sample pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {SAMPLE_WORDS.map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => submitWord(w)}
            className={`px-3 py-1.5 rounded-full text-[13px] font-serif-en shrink-0 transition-colors ${
              activeWord === w
                ? 'bg-[var(--ink)] text-[var(--bg)]'
                : 'bg-[var(--card)] border border-[var(--border)] text-[var(--ink-muted)]'
            }`}
          >
            {w}
          </button>
        ))}
      </div>

      {/* Decoded Sound-Box Card */}
      {decoded && (
        <div className="space-y-4">
          <section className="card-surface p-5 space-y-5">
            {/* Word + IPA + Actions */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif-en text-[32px] font-semibold leading-none text-[var(--ink)]">
                  {decoded.word}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="text-[var(--warm)] font-medium">{decoded.ipa}</span>
                  <span className="text-[var(--ink-faint)]">·</span>
                  <span className="text-[var(--ink-muted)]">{decoded.rhythmPattern}</span>
                </div>
                {decoded.lexicon?.zh && (
                  <div className="mt-1.5 text-[14.5px] font-medium text-[var(--ink)]">
                    {decoded.lexicon.zh}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleSave}
                className={`h-9 px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1.5 shrink-0 active:scale-95 transition-all ${
                  inDeck
                    ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink-muted)]'
                }`}
              >
                {inDeck ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                {inDeck ? '已在复习本' : '收入复习'}
              </button>
            </div>

            {/* Playback buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  speakText(decoded.word, { rate: 0.62, accent: settings.accent, voiceURI: settings.voiceURI })
                }
                className="h-10 rounded-xl bg-[var(--card-soft)] text-[var(--ink)] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Volume2 className="w-4 h-4 text-[var(--warm)]" />
                慢速听清音块
              </button>
              <button
                type="button"
                onClick={() =>
                  speakText(decoded.word, { rate: settings.speechRate, accent: settings.accent, voiceURI: settings.voiceURI })
                }
                className="h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Volume2 className="w-4 h-4" />
                自然连读
              </button>
            </div>

            {/* Elkonin Sound-Grapheme Boxes */}
            <div className="pt-1">
              <SoundBoxesRow
                key={decoded.word}
                boxes={boxes}
                word={decoded.word}
                accent={settings.accent}
                voiceURI={settings.voiceURI}
                chimeEnabled={settings.chimeEnabled}
              />
            </div>

            {/* Core Image & Example if in curated lexicon */}
            {decoded.lexicon && (
              <div className="soft-surface p-3.5 space-y-1.5 text-[13px]">
                <div className="text-[var(--ink)] leading-relaxed">
                  <span className="text-[var(--warm)] font-medium mr-1.5">画面钩子</span>
                  {decoded.lexicon.coreImage}
                </div>
                {decoded.lexicon.rootNote && (
                  <div className="text-[var(--ink-muted)] leading-relaxed">
                    <span className="text-[var(--accent)] font-medium mr-1.5">词根结构</span>
                    {decoded.lexicon.rootNote}
                  </div>
                )}
                {decoded.lexicon.example && (
                  <button
                    type="button"
                    onClick={() =>
                      speakText(decoded.lexicon!.example, {
                        rate: settings.speechRate,
                        accent: settings.accent,
                        voiceURI: settings.voiceURI,
                      })
                    }
                    className="w-full pt-1.5 mt-1 border-t border-[var(--border)] text-left"
                  >
                    <div className="font-serif-en text-[14.5px] text-[var(--ink)]">{decoded.lexicon.example}</div>
                    <div className="text-[12px] text-[var(--ink-faint)] mt-0.5">{decoded.lexicon.exampleZh}</div>
                  </button>
                )}
              </div>
            )}

            {/* Toggleable 30-Second Orthographic Spelling Drill */}
            <div className="pt-1 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setDrillOpen((v) => !v)}
                className="w-full h-11 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-[14px] font-medium inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                {drillOpen ? '收起拼写训练' : '用音素盒 30 秒练会拼写'}
              </button>

              {drillOpen && (
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <SoundBoxSpellDrill
                    key={`drill-${decoded.word}`}
                    word={decoded.word}
                    zh={decoded.lexicon?.zh ?? `拼写单词（${boxes.length} 个音盒）`}
                    ipa={decoded.ipa}
                    boxes={boxes}
                    accent={settings.accent}
                    voiceURI={settings.voiceURI}
                    chimeEnabled={settings.chimeEnabled}
                    compact
                  />
                </div>
              )}
            </div>
          </section>

          {/* Orthographic Word Family: Learn 1 Pattern -> Unlock 6+ Words */}
          {(family.samePattern.length > 0 || family.sameSoundContrast.length > 0) && (
            <section className="card-surface p-4 space-y-3.5">
              {family.samePattern.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                      同拼写词族（共享 <span className="font-serif-en text-[var(--accent)]">-{family.endingPattern}</span>）
                    </h3>
                    <span className="text-[11px] text-[var(--ink-faint)]">记 1 个带一串</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {family.samePattern.map((m) => (
                      <button
                        key={m.word}
                        type="button"
                        onClick={() => submitWord(m.word)}
                        className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-[13.5px] active:scale-95 transition-transform"
                      >
                        <span className="font-serif-en font-semibold">{m.word}</span>
                        {m.zh && <span className="ml-1.5 text-[11px] opacity-80">{m.zh.split(/[；，,]/)[0]}</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {family.sameSoundContrast.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[12.5px] font-medium text-[var(--ink-muted)]">
                      同韵不同拼（写诗押韵 / 拼写防混）
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {family.sameSoundContrast.map((m) => (
                      <button
                        key={m.word}
                        type="button"
                        onClick={() => submitWord(m.word)}
                        className="px-2.5 py-1 rounded-lg bg-[var(--card-soft)] text-[var(--ink-muted)] font-serif-en text-[13px] active:scale-95 transition-transform"
                      >
                        {m.word}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  )
}
