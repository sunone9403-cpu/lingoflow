import { useMemo, useState } from 'react'
import { Volume2, CheckCircle2, Sparkles, BookOpen, Plus, Trash2, Search } from 'lucide-react'
import {
  CHINGLISH_FIXES,
  CN_EN_COLLISIONS,
  PHONETIC_REHAB_DRILLS,
  STARTER_CUSTOM_PASSAGES,
} from '../data/chineseCustomData'
import { RICH_LEXICON_MAP } from '../data/lexiconIndex'
import { decodeWord } from '../utils/phonicsEngine'
import { playGentleChime, speakText } from '../utils/audio'
import type { CustomPassage, UserProgress } from '../types'
import { ShadowingRecorder } from './ShadowingRecorder'

interface ChineseLabViewProps {
  cmuMap: Map<string, string> | null
  progress: UserProgress
  onCompleteRehab: (id: string) => void
  onSavePassage: (passage: CustomPassage) => void
  onDeletePassage: (id: string) => void
  onAddToDeck: (word: string, customZh?: string) => void
  onOpenWordInDecoder: (word: string) => void
}

export function ChineseLabView({
  cmuMap,
  progress,
  onCompleteRehab,
  onSavePassage,
  onDeletePassage,
  onAddToDeck,
  onOpenWordInDecoder,
}: ChineseLabViewProps) {
  const [section, setSection] = useState<'rehab' | 'collisions' | 'chinglish' | 'reader'>('rehab')
  const [activeDrillIdx, setActiveDrillIdx] = useState(0)
  const [earQuizTarget, setEarQuizTarget] = useState<{ pairIdx: number; side: 'left' | 'right' } | null>(null)
  const [earQuizResult, setEarQuizResult] = useState<'idle' | 'ok' | 'retry'>('idle')
  const [fixFilter, setFixFilter] = useState<'全部' | '动词搭配' | '语法结构' | '口语写作'>('全部')

  // Custom Passage Reader state
  const allPassages =
    progress.customPassages.length > 0 ? progress.customPassages : STARTER_CUSTOM_PASSAGES
  const [selectedPassageId, setSelectedPassageId] = useState<string>(allPassages[0].id)
  const [showNewPassage, setShowNewPassage] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newText, setNewText] = useState('')
  const [tappedWord, setTappedWord] = useState<string>('')

  const { accent, voiceURI, speechRate, chimeEnabled } = progress.settings
  const drill = PHONETIC_REHAB_DRILLS[activeDrillIdx]
  const drillDone = progress.completedRehab.includes(drill.id)

  const activePassage =
    allPassages.find((p) => p.id === selectedPassageId) ?? allPassages[0]

  const tappedDecoded = useMemo(
    () => (tappedWord ? decodeWord(tappedWord, cmuMap, RICH_LEXICON_MAP) : null),
    [tappedWord, cmuMap]
  )

  const filteredFixes =
    fixFilter === '全部'
      ? CHINGLISH_FIXES
      : CHINGLISH_FIXES.filter((f) => f.category === fixFilter)

  const startEarQuiz = () => {
    const pairIdx = Math.floor(Math.random() * drill.pairs.length)
    const side: 'left' | 'right' = Math.random() < 0.5 ? 'left' : 'right'
    setEarQuizTarget({ pairIdx, side })
    setEarQuizResult('idle')
    const p = drill.pairs[pairIdx]
    speakText(side === 'left' ? p.left : p.right, { rate: 0.78, accent, voiceURI })
  }

  const answerEarQuiz = (picked: 'left' | 'right') => {
    if (!earQuizTarget) return
    const ok = picked === earQuizTarget.side
    setEarQuizResult(ok ? 'ok' : 'retry')
    playGentleChime(ok ? 'ok' : 'soft-no', chimeEnabled)
  }

  const handleSaveNewPassage = () => {
    if (!newText.trim()) return
    const item: CustomPassage = {
      id: `psg-${Date.now()}`,
      title: newTitle.trim() || `我的专属英文材料 · ${new Date().toLocaleDateString('zh-CN')}`,
      text: newText.trim(),
      createdAt: Date.now(),
    }
    onSavePassage(item)
    setSelectedPassageId(item.id)
    setNewTitle('')
    setNewText('')
    setShowNewPassage(false)
    playGentleChime('complete', chimeEnabled)
  }

  return (
    <div className="space-y-3.5">
      {/* Banner */}
      <div className="card-surface p-4 space-y-1.5">
        <p className="eyebrow">CHINESE-NATIVE REHAB</p>
        <h2 className="text-sm font-semibold">中文母语深度定制 · 精准切除汉英干扰</h2>
        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          针对汉语母语者的 7 大发音死穴、6 大汉英语法对撞、20 组中式直译急救卡，以及自选英文段落离线点词拆读。
        </p>
      </div>

      {/* 4 Sub-sections */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl" style={{ backgroundColor: 'var(--card-soft)' }}>
        {(
          [
            ['rehab', '发音纠偏'],
            ['collisions', '思维对撞'],
            ['chinglish', '中式急救'],
            ['reader', '自选精读'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setSection(id)}
            className="py-2 rounded-xl text-xs font-semibold"
            style={{
              backgroundColor: section === id ? 'var(--card)' : 'transparent',
              color: section === id ? 'var(--accent)' : 'var(--ink-muted)',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ==================== 1. PHONETIC REHAB ==================== */}
      {section === 'rehab' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {PHONETIC_REHAB_DRILLS.map((d, idx) => {
              const active = idx === activeDrillIdx
              const done = progress.completedRehab.includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveDrillIdx(idx)
                    setEarQuizTarget(null)
                    setEarQuizResult('idle')
                  }}
                  className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--card)',
                    color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                  }}
                >
                  死穴 {idx + 1} {done ? '✓' : ''}
                </button>
              )
            })}
          </div>

          <div className="card-surface p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-sm font-semibold leading-snug">{drill.title}</h2>
              {drillDone && <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />}
            </div>

            <div className="p-3 rounded-xl text-xs leading-relaxed" style={{ backgroundColor: 'var(--danger-soft)' }}>
              <strong style={{ color: 'var(--danger)' }}>中文母语惯性：</strong>
              {drill.cnHabit}
            </div>

            <div className="soft-surface p-3 space-y-1.5 text-xs leading-relaxed">
              <p>
                <strong style={{ color: 'var(--accent)' }}>纠偏要领：</strong>
                {drill.fixKey}
              </p>
              <p style={{ color: 'var(--warm)' }}>
                <strong>中文秒懂类比：</strong>
                {drill.cnAnalogy}
              </p>
            </div>

            {/* Minimal Pairs */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold" style={{ color: 'var(--ink-muted)' }}>
                最小对立词双耳对比（反复点左右两个词，耳朵立刻开窍）：
              </p>
              {drill.pairs.map((p, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(p.left, { rate: 0.74, accent, voiceURI })}
                    className="pill-btn soft-surface p-2.5 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-en font-semibold text-base">{p.left}</span>
                      <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    </div>
                    <div className="text-[11px] font-mono" style={{ color: 'var(--ink-muted)' }}>
                      {p.leftIpa} · {p.leftZh}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakText(p.right, { rate: 0.74, accent, voiceURI })}
                    className="pill-btn soft-surface p-2.5 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-en font-semibold text-base">{p.right}</span>
                      <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--warm)' }} />
                    </div>
                    <div className="text-[11px] font-mono" style={{ color: 'var(--ink-muted)' }}>
                      {p.rightIpa} · {p.rightZh}
                    </div>
                  </button>
                </div>
              ))}
            </div>

            {/* Ear Blind Test */}
            <div className="soft-surface p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
                  双耳盲测：听出刚播的是左边还是右边？
                </span>
                <button
                  type="button"
                  onClick={startEarQuiz}
                  className="pill-btn px-3 py-1.5 rounded-full text-xs font-semibold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  {earQuizTarget ? '下一题' : '出题盲听'}
                </button>
              </div>
              {earQuizTarget && (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => answerEarQuiz('left')}
                      className="pill-btn py-2.5 rounded-xl font-serif-en text-sm font-semibold"
                      style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                    >
                      {drill.pairs[earQuizTarget.pairIdx].left}
                    </button>
                    <button
                      type="button"
                      onClick={() => answerEarQuiz('right')}
                      className="pill-btn py-2.5 rounded-xl font-serif-en text-sm font-semibold"
                      style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                    >
                      {drill.pairs[earQuizTarget.pairIdx].right}
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        const p = drill.pairs[earQuizTarget.pairIdx]
                        speakText(earQuizTarget.side === 'left' ? p.left : p.right, {
                          rate: 0.72,
                          accent,
                          voiceURI,
                        })
                      }}
                      className="underline"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      再听一遍
                    </button>
                    {earQuizResult === 'ok' && (
                      <span className="font-semibold" style={{ color: 'var(--accent)' }}>
                        ✓ 耳朵听准了！
                      </span>
                    )}
                    {earQuizResult === 'retry' && (
                      <span style={{ color: 'var(--warm)' }}>再仔细听一下口型松紧再选</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Practice Sentence + Local Mic Shadowing */}
            <div className="space-y-2 pt-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-serif-en text-sm font-medium">{drill.practiceSentence}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {drill.practiceZh}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(drill.practiceSentence, { rate: 0.8, accent, voiceURI })}
                  className="pill-btn p-2 rounded-full shrink-0"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <ShadowingRecorder
                referenceText={drill.practiceSentence}
                accent={accent}
                voiceURI={voiceURI}
                rate={0.8}
                compact
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onCompleteRehab(drill.id)
                playGentleChime('complete', chimeEnabled)
              }}
              className="pill-btn w-full py-2.5 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: drillDone ? 'var(--accent-soft)' : 'var(--accent)',
                color: drillDone ? 'var(--accent)' : 'var(--accent-ink)',
              }}
            >
              {drillDone ? '✓ 本项死穴已打卡掌握' : '标记本项死穴已攻克'}
            </button>
          </div>
        </div>
      )}

      {/* ==================== 2. CN vs EN STRUCTURAL COLLISIONS ==================== */}
      {section === 'collisions' && (
        <div className="space-y-3">
          {CN_EN_COLLISIONS.map((col) => (
            <div key={col.id} className="card-surface p-4 space-y-2.5 text-xs leading-relaxed">
              <h3 className="text-sm font-semibold">{col.title}</h3>
              <p style={{ color: 'var(--ink-muted)' }}>
                <strong style={{ color: 'var(--ink)' }}>汉语习惯：</strong>
                {col.cnPattern}
              </p>
              <p style={{ color: 'var(--accent)' }}>
                <strong>英语铁律：</strong>
                {col.enRule}
              </p>
              <div className="soft-surface p-3 space-y-1.5">
                <p style={{ color: 'var(--danger)' }}>✗ 中式惯性：{col.trapExample}</p>
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif-en text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                    ✓ 母语重构：{col.nativeExample}
                  </p>
                  <button
                    type="button"
                    onClick={() => speakText(col.nativeExample, { rate: speechRate, accent, voiceURI })}
                    className="pill-btn p-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p style={{ color: 'var(--warm)' }}>口诀：{col.why}</p>
            </div>
          ))}
        </div>
      )}

      {/* ==================== 3. CHINGLISH 20 QUICK FIXES ==================== */}
      {section === 'chinglish' && (
        <div className="space-y-3">
          <div className="flex items-center gap-1.5">
            {(['全部', '动词搭配', '语法结构', '口语写作'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFixFilter(cat)}
                className="pill-btn px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: fixFilter === cat ? 'var(--accent)' : 'var(--card)',
                  color: fixFilter === cat ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredFixes.map((item, idx) => (
              <div key={idx} className="card-surface p-3.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm">{item.cnMeaning}</span>
                  <button
                    type="button"
                    onClick={() => speakText(item.native, { rate: speechRate, accent, voiceURI })}
                    className="pill-btn p-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p style={{ color: 'var(--danger)' }}>✗ 别说：{item.chinglish}</p>
                <p className="font-serif-en text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                  ✓ 地道：{item.native}
                </p>
                <p style={{ color: 'var(--ink-muted)' }}>{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ==================== 4. CUSTOM PASSAGE TAP-TO-DECODE READER ==================== */}
      {section === 'reader' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
              <BookOpen className="w-4 h-4" />
              粘贴你喜欢的任何英文，离线点词拆音节跟读
            </span>
            <button
              type="button"
              onClick={() => setShowNewPassage((v) => !v)}
              className="pill-btn inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Plus className="w-3.5 h-3.5" />
              {showNewPassage ? '收起' : '导入新材料'}
            </button>
          </div>

          {showNewPassage && (
            <div className="card-surface p-4 space-y-2.5">
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="给这段材料起个名字（如：喜欢的电影台词 / 散文摘录）"
                className="w-full px-3 py-2 rounded-xl text-xs outline-none"
                style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
              />
              <textarea
                rows={4}
                value={newText}
                onChange={(e) => setNewText(e.target.value)}
                placeholder="粘贴任意英文句子、短文、歌词或英文诗……"
                className="w-full p-3 rounded-xl font-serif-en text-sm outline-none resize-none"
                style={{
                  backgroundColor: 'var(--card-soft)',
                  border: '1px solid var(--border)',
                  color: 'var(--ink)',
                }}
              />
              <button
                type="button"
                disabled={!newText.trim()}
                onClick={handleSaveNewPassage}
                className="pill-btn w-full py-2.5 rounded-xl text-xs font-semibold disabled:opacity-40"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                保存到离线精读本
              </button>
            </div>
          )}

          {/* Saved passage selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {allPassages.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPassageId(p.id)
                  setTappedWord('')
                }}
                className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium"
                style={{
                  backgroundColor: p.id === activePassage.id ? 'var(--accent)' : 'var(--card)',
                  color: p.id === activePassage.id ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  border: '1px solid var(--border)',
                }}
              >
                {p.title}
              </button>
            ))}
          </div>

          {/* Interactive Tap-Any-Word Passage Card */}
          <div className="card-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{activePassage.title}</h3>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => speakText(activePassage.text, { rate: 0.72, accent, voiceURI })}
                  className="pill-btn px-2.5 py-1 rounded-full text-[11px] font-medium"
                  style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
                >
                  慢读
                </button>
                <button
                  type="button"
                  onClick={() => speakText(activePassage.text, { rate: speechRate, accent, voiceURI })}
                  className="pill-btn p-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                {activePassage.id !== 'sample-passage-1' && (
                  <button
                    type="button"
                    onClick={() => onDeletePassage(activePassage.id)}
                    className="pill-btn p-1.5 rounded-full"
                    style={{ color: 'var(--danger)' }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              点击文中任意陌生词，立刻在下方离线圈出音节、重音和拼读规律：
            </p>

            <div className="soft-surface p-3.5 font-serif-en text-base leading-loose flex flex-wrap gap-x-1.5 gap-y-1">
              {activePassage.text.split(/\s+/).map((tok, i) => {
                const clean = tok.replace(/[^a-zA-Z]/g, '').toLowerCase()
                const active = clean && tappedWord === clean
                return (
                  <button
                    key={`${tok}-${i}`}
                    type="button"
                    onClick={() => {
                      if (!clean) return
                      setTappedWord(clean)
                      speakText(clean, { rate: 0.82, accent, voiceURI })
                    }}
                    className="px-1 rounded-md transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--warm-soft)' : 'transparent',
                      color: active ? 'var(--warm)' : 'var(--ink)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    {tok}
                  </button>
                )
              })}
            </div>

            {/* Instant inline word popup */}
            {tappedDecoded && (
              <div
                className="p-3.5 rounded-2xl space-y-2"
                style={{ backgroundColor: 'var(--accent-soft)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-serif-en text-lg font-bold">{tappedDecoded.word}</span>
                    <span className="ml-2 font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                      {tappedDecoded.ipa}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onAddToDeck(tappedDecoded.word)
                        playGentleChime('ok', chimeEnabled)
                      }}
                      className="pill-btn px-2.5 py-1 rounded-full text-[11px] font-semibold"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      +复习
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenWordInDecoder(tappedDecoded.word)}
                      className="pill-btn p-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--card)', color: 'var(--accent)' }}
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {tappedDecoded.syllables.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-lg font-serif-en text-sm font-semibold"
                      style={{
                        backgroundColor: idx === tappedDecoded.primaryStressIndex ? 'var(--warm)' : 'var(--card)',
                        color: idx === tappedDecoded.primaryStressIndex ? '#fff' : 'var(--ink)',
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
                {tappedDecoded.lexicon && (
                  <p className="text-xs font-medium">{tappedDecoded.lexicon.zh}</p>
                )}
                {tappedDecoded.rules[0] && (
                  <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                    拼读规律：{tappedDecoded.rules[0].tag}（{tappedDecoded.rules[0].tip}）
                  </p>
                )}
              </div>
            )}

            <ShadowingRecorder
              referenceText={activePassage.text}
              accent={accent}
              voiceURI={voiceURI}
              rate={speechRate}
              compact
            />
          </div>
        </div>
      )}
    </div>
  )
}
