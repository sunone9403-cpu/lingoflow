import { useMemo, useState } from 'react'
import { Search, Volume2, Bookmark, BookmarkCheck, Sparkles, X, HelpCircle, Network } from 'lucide-react'
import type { UserProgress, VocabItem } from '../types'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { findConstellationForWord } from '../data/unifiedSystem'
import { decodeWord } from '../utils/phonicsEngine'
import { alignOrthographicBoxes, findOrthographicFamily } from '../utils/orthographicEngine'
import { explainWordOrthography } from '../utils/vocabEngine'
import { playGentleChime, speakText } from '../utils/audio'
import { SoundBoxesRow, SoundBoxSpellDrill } from './SoundBoxesRow'
import { WordDeepTutorModal } from './DeepTutorWorkshop'
import { ClickableText } from './ClickableText'

interface DecodeViewProps {
  progress: UserProgress
  cmuMap: Map<string, string> | null
  cmuReady: boolean
  vocabByWord: Map<string, VocabItem>
  onAddSrsWord: (word: string, zh?: string, note?: string, example?: string) => void
  onWordDecoded: () => void
}

const SAMPLE_WORDS = ['evidence', 'inspire', 'perspective', 'light', 'nature', 'through']

export function DecodeView({
  progress,
  cmuMap,
  cmuReady,
  vocabByWord,
  onAddSrsWord,
  onWordDecoded,
}: DecodeViewProps) {
  const [query, setQuery] = useState('evidence')
  const [activeWord, setActiveWord] = useState('evidence')
  const [drillOpen, setDrillOpen] = useState(false)
  const [deepWordOpen, setDeepWordOpen] = useState(false)

  const { settings } = progress

  const decoded = useMemo(() => {
    return decodeWord(activeWord, cmuMap, RICH_LEXICON_MAP)
  }, [activeWord, cmuMap])

  const vocabMeta = decoded ? vocabByWord.get(decoded.word) : undefined

  const boxes = useMemo(() => {
    if (!decoded) return []
    const arpa = cmuMap?.get(decoded.word)
    return alignOrthographicBoxes(decoded.word, arpa)
  }, [decoded, cmuMap])

  const whyPrinciples = useMemo(() => {
    if (!decoded) return []
    const rootHint = decoded.lexicon?.rootNote || vocabMeta?.rootHint
    return explainWordOrthography(decoded.word, boxes, decoded.syllables, rootHint)
  }, [decoded, boxes, vocabMeta])

  const family = useMemo(() => {
    if (!decoded) return { samePattern: [], sameSoundContrast: [], endingPattern: '' }
    return findOrthographicFamily(decoded.word, cmuMap, RICH_LEXICON_MAP, 8)
  }, [decoded, cmuMap])

  const constellation = useMemo(() => {
    if (!decoded) return null
    return findConstellationForWord(decoded.word)
  }, [decoded])

  const zhMeaning = decoded?.lexicon?.zh || vocabMeta?.zh || ''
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
    const firstWhy = whyPrinciples[0]?.title ?? `${boxes.length} 个音盒`
    onAddSrsWord(decoded.word, zhMeaning || undefined, firstWhy, decoded.lexicon?.example)
    playGentleChime('ok', settings.chimeEnabled)
  }

  return (
    <div className="space-y-5 pb-8">
      {/* Header */}
      <div className="px-1">
        <p className="eyebrow">FIRST-PRINCIPLES WORD DECODER</p>
        <h1 className="mt-1 text-[23px] font-semibold tracking-tight text-[var(--ink)]">
          解词：彻底看清「为什么」
        </h1>
        <p className="mt-1 text-[12.5px] text-[var(--ink-muted)]">
          离线查 {cmuReady ? '117,489' : '11 万+'} 词读音与 10,000 词中文词源，逐条讲清为什么这样切、这样读、是这意思。
        </p>
      </div>

      {/* Spotlight Search */}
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
          placeholder="输入任意英文词，如 evidence / light / nature…"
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
          解析
        </button>
      </form>

      {/* Quick samples */}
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

      {decoded && (
        <div className="space-y-4">
          <section className="card-surface p-5 space-y-5">
            {/* Word + IPA + Meaning */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    speakText(decoded.word, { rate: settings.speechRate, accent: settings.accent, voiceURI: settings.voiceURI })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      speakText(decoded.word, { rate: settings.speechRate, accent: settings.accent, voiceURI: settings.voiceURI })
                    }
                  }}
                  className="font-serif-en text-[32px] font-semibold leading-none text-[var(--ink)] cursor-pointer active:text-[var(--accent)]"
                >
                  {decoded.word}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="text-[var(--warm)] font-medium">{decoded.ipa}</span>
                  <span className="text-[var(--ink-faint)]">·</span>
                  <span className="font-serif-en text-[var(--accent)] font-medium">
                    {decoded.syllables.join(' · ')}
                  </span>
                  <span className="text-[var(--ink-faint)]">·</span>
                  <span className="text-[var(--ink-muted)]">{decoded.rhythmPattern}</span>
                </div>
                {zhMeaning && (
                  <div className="mt-2 text-[14.5px] font-medium text-[var(--ink)] leading-snug">
                    {zhMeaning}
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
                {inDeck ? '已收藏' : '收藏难词'}
              </button>
            </div>

            {/* Playback */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  speakText(decoded.word, { rate: 0.62, accent: settings.accent, voiceURI: settings.voiceURI })
                }
                className="h-10 rounded-xl bg-[var(--card-soft)] text-[var(--ink)] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Volume2 className="w-4 h-4 text-[var(--warm)]" />
                慢速听音块
              </button>
              <button
                type="button"
                onClick={() =>
                  speakText(decoded.word, { rate: settings.speechRate, accent: settings.accent, voiceURI: settings.voiceURI })
                }
                className="h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-[13px] font-medium inline-flex items-center justify-center gap-1.5 active:scale-95 transition-transform"
              >
                <Volume2 className="w-4 h-4" />
                自然朗读
              </button>
            </div>

            {/* Sound Boxes */}
            <SoundBoxesRow
              key={decoded.word}
              boxes={boxes}
              word={decoded.word}
              accent={settings.accent}
              voiceURI={settings.voiceURI}
              chimeEnabled={settings.chimeEnabled}
            />

            {/* FIRST-PRINCIPLES "WHY" PANEL (Directly answers "为什么要这样拆") */}
            {whyPrinciples.length > 0 && (
              <div className="space-y-2.5 pt-2 border-t border-[var(--border)]">
                <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--accent)]">
                  <HelpCircle className="w-4 h-4" />
                  底层原理：为什么要这样拆、这样读、是这个意思？
                </div>
                <div className="space-y-2">
                  {whyPrinciples.map((p, idx) => (
                    <div key={idx} className="soft-surface px-3.5 py-2.5 space-y-0.5">
                      <div className="text-[12.5px] font-semibold text-[var(--ink)]">{p.title}</div>
                      <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                        <ClickableText text={p.detail} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                      </p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setDeepWordOpen(true)}
                  className="w-full py-2.5 rounded-xl border border-[var(--warm)]/45 bg-[var(--warm-soft)]/55 text-[12.5px] font-medium text-[var(--warm)]"
                >
                  还是没太懂为什么这样拆？点此逐格白话拆解 + 拼写特训 →
                </button>
              </div>
            )}

            {deepWordOpen && (
              <WordDeepTutorModal
                word={decoded.word}
                ipa={decoded.ipa}
                zh={zhMeaning}
                syllables={decoded.syllables}
                boxes={boxes}
                rootHint={decoded.lexicon?.rootNote || vocabMeta?.rootHint}
                settings={settings}
                onClose={() => setDeepWordOpen(false)}
              />
            )}

            {/* Optional 30s spelling drill */}
            <div className="pt-1 border-t border-[var(--border)]">
              <button
                type="button"
                onClick={() => setDrillOpen((v) => !v)}
                className="w-full h-11 rounded-xl bg-[var(--ink)] text-[var(--bg)] text-[14px] font-medium inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <Sparkles className="w-4 h-4" />
                {drillOpen ? '收起音盒听写' : '按音盒拼写一遍（可选强化）'}
              </button>

              {drillOpen && (
                <div className="mt-4 pt-4 border-t border-[var(--border)]">
                  <SoundBoxSpellDrill
                    key={`drill-${decoded.word}`}
                    word={decoded.word}
                    zh={zhMeaning || `拼写单词（${boxes.length} 个音盒）`}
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

          {/* Etymology Constellation Sibling Web (一通百通同源亲戚网!) */}
          {constellation && (
            <section className="card-surface p-4 border-l-4 border-l-[var(--warm)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--warm)]">
                  <Network className="w-4 h-4" />
                  词源血缘星系：{constellation.root}
                </div>
                <span className="text-[11px] text-[var(--ink-faint)]">懂 1 根通全族</span>
              </div>
              <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                <strong className="text-[var(--ink)]">{constellation.coreImage}</strong> —{' '}
                <ClickableText text={constellation.whyUnifies} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
              </p>
              <div className="flex flex-wrap gap-2">
                {constellation.coreMembers.map((m) => (
                  <button
                    key={m.word}
                    type="button"
                    onClick={() => submitWord(m.word)}
                    className={`px-3 py-1.5 rounded-xl text-[13px] active:scale-95 transition-transform ${
                      m.word === decoded.word
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'bg-[var(--warm-soft)] text-[var(--warm)]'
                    }`}
                  >
                    <span className="font-serif-en font-semibold">{m.word}</span>
                    <span className="ml-1.5 text-[11px] opacity-85">{m.zh.split('；')[0]}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Word Family */}
          {(family.samePattern.length > 0 || family.sameSoundContrast.length > 0) && (
            <section className="card-surface p-4 space-y-3">
              {family.samePattern.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[13.5px] font-semibold text-[var(--ink)]">
                      同拼写词族（共享 <span className="font-serif-en text-[var(--accent)]">-{family.endingPattern}</span>）
                    </h3>
                    <span className="text-[11px] text-[var(--ink-faint)]">懂 1 条规律带一串</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {family.samePattern.map((m) => {
                      const z = m.zh || vocabByWord.get(m.word)?.zh
                      return (
                        <button
                          key={m.word}
                          type="button"
                          onClick={() => submitWord(m.word)}
                          className="px-3 py-1.5 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] text-[13.5px] active:scale-95 transition-transform"
                        >
                          <span className="font-serif-en font-semibold">{m.word}</span>
                          {z && <span className="ml-1.5 text-[11px] opacity-80">{z.split(/[；，,;]/)[0].slice(0, 8)}</span>}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {family.sameSoundContrast.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--border)]">
                  <h3 className="text-[12px] font-medium text-[var(--ink-muted)]">
                    同韵不同拼（写诗押韵 / 区分拼写规律）
                  </h3>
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
