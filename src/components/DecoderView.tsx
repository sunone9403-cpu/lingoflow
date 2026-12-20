import { useMemo, useState } from 'react'
import {
  Search,
  Volume2,
  BookmarkPlus,
  BookmarkCheck,
  Sparkles,
  Keyboard,
  CheckCircle2,
  HelpCircle,
  BookOpen,
} from 'lucide-react'
import { decodeWord, findOfflineRhymes } from '../utils/phonicsEngine'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { playGentleChime, speakSpelledOut, speakText } from '../utils/audio'
import type { UserProgress } from '../types'
import { ShadowingRecorder } from './ShadowingRecorder'

interface DecoderViewProps {
  cmuMap: Map<string, string> | null
  cmuReady: boolean
  progress: UserProgress
  initialWord?: string
  onAddToDeck: (word: string, customZh?: string) => void
  onRecordDecode: () => void
}

const SAMPLE_WORDS = [
  'cat',
  'hope',
  'rain',
  'quiet',
  'window',
  'morning',
  'whisper',
  'horizon',
  'perspective',
  'architecture',
  'extraordinary',
]

export function DecoderView({
  cmuMap,
  cmuReady,
  progress,
  initialWord,
  onAddToDeck,
  onRecordDecode,
}: DecoderViewProps) {
  const [query, setQuery] = useState(initialWord || 'hope')
  const [customZh, setCustomZh] = useState('')
  const [spellMode, setSpellMode] = useState(false)
  const [spellInput, setSpellInput] = useState('')
  const [spellResult, setSpellResult] = useState<'idle' | 'ok' | 'retry'>('idle')
  const [showRhymes, setShowRhymes] = useState(false)

  const { accent, voiceURI, speechRate, chimeEnabled } = progress.settings

  const decoded = useMemo(() => {
    return decodeWord(query, cmuMap, RICH_LEXICON_MAP)
  }, [query, cmuMap])

  const rhymes = useMemo(() => {
    if (!showRhymes || !decoded) return null
    return findOfflineRhymes(decoded.word, cmuMap, RICH_LEXICON_MAP, 18)
  }, [showRhymes, decoded, cmuMap])

  const inDeck = decoded ? Boolean(progress.srsDeck[decoded.word]) : false

  const selectWord = (w: string) => {
    setQuery(w)
    setSpellMode(false)
    setSpellInput('')
    setSpellResult('idle')
    setCustomZh('')
    onRecordDecode()
  }

  const handleCheckSpell = () => {
    if (!decoded) return
    if (spellInput.trim().toLowerCase() === decoded.word) {
      setSpellResult('ok')
      playGentleChime('ok', chimeEnabled)
    } else {
      setSpellResult('retry')
      playGentleChime('soft-no', chimeEnabled)
    }
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header & Search */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">见词拆读器</h1>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              {cmuReady
                ? `已离线加载 ${(cmuMap?.size ?? 0).toLocaleString()} 词真音标库 · 任意陌生词即输即拆`
                : '正在加载本地 11 万词音标引擎…'}
            </p>
          </div>
          <span
            className="text-[11px] px-2.5 py-1 rounded-full font-medium"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            100% 离线
          </span>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--ink-muted)' }}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSpellResult('idle')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && decoded) {
                speakText(decoded.word, { rate: speechRate, accent, voiceURI })
                onRecordDecode()
              }
            }}
            placeholder="输入任何陌生英文词，例如 unbelievable"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="w-full pl-10 pr-4 py-3 rounded-2xl text-base outline-none"
            style={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              color: 'var(--ink)',
            }}
          />
        </div>

        {/* Sample quick chips */}
        <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
          示例词（从左到右：从简单 3 字母 → 13 字母长词循序渐进）：
        </p>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          {SAMPLE_WORDS.map((w) => {
            const active = decoded?.word === w
            return (
              <button
                key={w}
                type="button"
                onClick={() => {
                  selectWord(w)
                  speakText(w, { rate: speechRate, accent, voiceURI })
                }}
                className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--card)',
                  color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {w}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Decoded Result Card */}
      {decoded ? (
        <div className="space-y-3.5">
          <div className="card-surface p-5 space-y-4">
            {/* Word + Syllables Display */}
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-serif-en text-3xl font-semibold tracking-tight">
                    {spellMode ? '• • • • •' : decoded.word}
                  </span>
                  {decoded.lexicon && (
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full font-semibold"
                      style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                    >
                      {decoded.lexicon.level} · {decoded.lexicon.pos}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--ink-muted)' }}>
                  <span className="font-mono">{decoded.ipa}</span>
                  <span>·</span>
                  <span>{decoded.syllables.length} 音节</span>
                  <span>·</span>
                  <span className="text-xs font-medium" style={{ color: 'var(--warm)' }}>
                    节奏 {decoded.rhythmPattern}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToDeck(decoded.word, customZh.trim() || undefined)
                  playGentleChime('ok', chimeEnabled)
                }}
                className="pill-btn shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-2 text-xs font-medium"
                style={{
                  backgroundColor: inDeck ? 'var(--accent-soft)' : 'var(--accent)',
                  color: inDeck ? 'var(--accent)' : 'var(--accent-ink)',
                }}
              >
                {inDeck ? <BookmarkCheck className="w-3.5 h-3.5" /> : <BookmarkPlus className="w-3.5 h-3.5" />}
                {inDeck ? '已在词本' : '加入复习'}
              </button>
            </div>

            {/* Colored Syllable Blocks */}
            {!spellMode && (
              <div className="space-y-1.5">
                <div className="text-[11px] flex items-center justify-between" style={{ color: 'var(--ink-muted)' }}>
                  <span>音节切分（暖金块 = 主重读高音拍，点击任意块听发音）</span>
                  <span>{decoded.source === 'rules' ? '规则引擎推算' : '真音标匹配'}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {decoded.syllables.map((syl, idx) => {
                    const isPrimary = idx === decoded.primaryStressIndex
                    return (
                      <button
                        key={`${syl}-${idx}`}
                        type="button"
                        onClick={() => speakText(decoded.word, { rate: 0.62, accent, voiceURI })}
                        className="pill-btn px-3.5 py-2 rounded-xl font-serif-en text-lg font-semibold relative"
                        style={{
                          backgroundColor: isPrimary ? 'var(--warm-soft)' : 'var(--card-soft)',
                          color: isPrimary ? 'var(--warm)' : 'var(--ink)',
                          border: `1.5px solid ${isPrimary ? 'var(--warm)' : 'var(--border)'}`,
                        }}
                      >
                        {syl}
                        {isPrimary && (
                          <span
                            className="block text-[10px] font-sans font-medium -mt-0.5"
                            style={{ color: 'var(--warm)' }}
                          >
                            重读
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Audio Controls */}
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => speakText(decoded.word, { rate: speechRate, accent, voiceURI })}
                className="pill-btn flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Volume2 className="w-4 h-4" />
                标准读
              </button>
              <button
                type="button"
                onClick={() => speakText(decoded.word, { rate: 0.56, accent, voiceURI })}
                className="pill-btn flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                <Volume2 className="w-3.5 h-3.5" />
                慢速听
              </button>
              <button
                type="button"
                onClick={() => speakSpelledOut(decoded.word, { accent, voiceURI })}
                className="pill-btn flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium"
                style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                逐字母拼读
              </button>
            </div>

            {/* Listen & Blind Spell Practice Toggle */}
            <div className="pt-1 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                type="button"
                onClick={() => {
                  const next = !spellMode
                  setSpellMode(next)
                  setSpellInput('')
                  setSpellResult('idle')
                  if (next) speakText(decoded.word, { rate: 0.72, accent, voiceURI })
                }}
                className="pill-btn inline-flex items-center gap-1.5 text-xs font-medium"
                style={{ color: 'var(--accent)' }}
              >
                <Keyboard className="w-3.5 h-3.5" />
                {spellMode ? '退出盲拼，显示原词' : '练「听音能拼」：隐藏单词试拼'}
              </button>

              {spellMode && (
                <div className="mt-2.5 space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={spellInput}
                      onChange={(e) => {
                        setSpellInput(e.target.value)
                        setSpellResult('idle')
                      }}
                      onKeyDown={(e) => e.key === 'Enter' && handleCheckSpell()}
                      placeholder={`听声音拼出 ${decoded.word.length} 个字母…`}
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      className="flex-1 px-3 py-2 rounded-xl text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--card-soft)',
                        border: '1px solid var(--border)',
                        color: 'var(--ink)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={handleCheckSpell}
                      className="pill-btn px-4 py-2 rounded-xl text-xs font-medium"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      核对
                    </button>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    音节提示：{decoded.syllables.map((s) => `${s[0]}${'_'.repeat(Math.max(0, s.length - 1))}`).join(' · ')}
                  </p>
                  {spellResult === 'ok' && (
                    <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--accent)' }}>
                      <CheckCircle2 className="w-4 h-4" />
                      拼得完全正确：{decoded.word}！耳朵和拼写已经连上了。
                    </div>
                  )}
                  {spellResult === 'retry' && (
                    <div className="text-xs" style={{ color: 'var(--warm)' }}>
                      差一点点！再听一遍慢速发音，按音节逐块拼（共 {decoded.syllables.length} 块）。
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Meaning & Deep Core Image (if in rich lexicon) */}
          {decoded.lexicon ? (
            <div className="card-surface p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                <BookOpen className="w-4 h-4" />
                词义与底层画面
              </div>
              <p className="text-base font-semibold">{decoded.lexicon.zh}</p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                <strong style={{ color: 'var(--ink)' }}>核心画面：</strong>
                {decoded.lexicon.coreImage}
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                <strong style={{ color: 'var(--ink)' }}>拼读密码：</strong>
                {decoded.lexicon.phonicsNote}
              </p>
              {decoded.lexicon.rootNote && (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--warm)' }}>
                  <strong>词根溯源：</strong>
                  {decoded.lexicon.rootNote}
                </p>
              )}
              <div className="soft-surface p-3 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif-en text-sm leading-relaxed">{decoded.lexicon.example}</p>
                  <button
                    type="button"
                    onClick={() => speakText(decoded.lexicon!.example, { rate: speechRate, accent, voiceURI })}
                    className="pill-btn shrink-0 p-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    aria-label="朗读例句"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {decoded.lexicon.exampleZh}
                </p>
              </div>
              {decoded.lexicon.collocations.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {decoded.lexicon.collocations.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => speakText(col, { rate: speechRate, accent, voiceURI })}
                      className="pill-btn text-xs px-2.5 py-1 rounded-full"
                      style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              )}
              {decoded.lexicon.nuance && (
                <p
                  className="text-xs leading-relaxed p-2.5 rounded-xl"
                  style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                >
                  母语语感：{decoded.lexicon.nuance}
                </p>
              )}
            </div>
          ) : (
            <div className="card-surface p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--ink-muted)' }}>
                <HelpCircle className="w-4 h-4" />
                该词已在 11.7 万词本地库中完成音标与拼读拆解，可顺手记一条你的中文释义加入复习本：
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customZh}
                  onChange={(e) => setCustomZh(e.target.value)}
                  placeholder="记下你的中文释义或画面联想（可选）"
                  className="flex-1 px-3 py-2 rounded-xl text-xs outline-none"
                  style={{
                    backgroundColor: 'var(--card-soft)',
                    border: '1px solid var(--border)',
                    color: 'var(--ink)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    onAddToDeck(decoded.word, customZh.trim() || undefined)
                    playGentleChime('ok', chimeEnabled)
                  }}
                  className="pill-btn px-3.5 py-2 rounded-xl text-xs font-medium"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  存入词本
                </button>
              </div>
            </div>
          )}

          {/* Active Phonics Rules Breakdown */}
          <div className="card-surface p-4 space-y-2.5">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
              自然拼读规律拆解（为什么这么读）
            </h2>
            {decoded.rules.length > 0 ? (
              <div className="space-y-2">
                {decoded.rules.map((r, i) => (
                  <div key={i} className="soft-surface p-3 flex items-start justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                          {r.tag}
                        </span>
                        <span
                          className="text-[11px] font-mono px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                        >
                          {r.match} → {r.sound}
                        </span>
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                        {r.tip}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                标准基础字母直拼结构：按音节块 {decoded.syllables.join(' · ')} 顺着辅音和元音短/长音自然拼出即可。
              </p>
            )}
          </div>

          {/* Local Voice Shadowing Comparison */}
          <ShadowingRecorder
            referenceText={decoded.word}
            accent={accent}
            voiceURI={voiceURI}
            rate={speechRate}
          />

          {/* Bonus: Instant Offline Rhyme Family */}
          <div className="card-surface p-4 space-y-2.5">
            <button
              type="button"
              onClick={() => setShowRhymes((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-semibold"
              style={{ color: 'var(--accent)' }}
            >
              <span>同韵家族（记忆串词 & 写诗押韵）</span>
              <span>{showRhymes ? '收起' : '展开查看'}</span>
            </button>
            {showRhymes && rhymes && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {rhymes.perfect.length > 0 ? (
                  rhymes.perfect.map((r) => (
                    <button
                      key={r.word}
                      type="button"
                      onClick={() => {
                        selectWord(r.word)
                        speakText(r.word, { rate: speechRate, accent, voiceURI })
                      }}
                      className="pill-btn px-2.5 py-1.5 rounded-xl text-xs"
                      style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
                    >
                      <span className="font-medium">{r.word}</span>
                      {r.zh && (
                        <span className="ml-1 text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                          {r.zh.split('；')[0]}
                        </span>
                      )}
                    </button>
                  ))
                ) : (
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    暂未匹配到常见完全押韵词。
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card-surface p-8 text-center space-y-2">
          <p className="text-sm font-medium">输入任意英文单词开始离线拆解</p>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            支持音节切分、重音高亮、拼读规则说明、慢速/逐字母拼读和本地跟读录音
          </p>
        </div>
      )}
    </div>
  )
}
