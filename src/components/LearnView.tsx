import { Fragment, useState } from 'react'
import {
  Volume2,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Sparkles,
  RotateCcw,
} from 'lucide-react'
import { ALPHABET_CARDS, CORE_PHONEMES } from '../data/alphabetAndPhonemes'
import { PHONICS_LESSONS } from '../data/phonicsLessons'
import {
  LOGIC_LESSONS,
  TENSE_MATRIX,
  PREPOSITION_SPACE_ITEMS,
  LEGO_EXPANDER_STEPS,
} from '../data/logicLessons'
import { ROOT_FAMILIES } from '../data/rootFamilies'
import { SHADOWING_DIALOGUES } from '../data/shadowingData'
import { playGentleChime, speakText } from '../utils/audio'
import type { LogicLesson, PhonicsLesson, UserProgress } from '../types'
import { ShadowingRecorder } from './ShadowingRecorder'
import { MethodView } from './MethodView'
import { ChineseLabView } from './ChineseLabView'
import type { CustomPassage } from '../types'

type LearnSubTab = 'method' | 'chinese' | 'alphabet' | 'phonics' | 'logic' | 'roots' | 'shadowing'

interface LearnViewProps {
  cmuMap: Map<string, string> | null
  progress: UserProgress
  initialSubTab?: LearnSubTab
  onCompletePhonics: (id: string) => void
  onCompleteLogic: (id: string) => void
  onCompleteShadowing: (id: string) => void
  onCompleteRehab: (id: string) => void
  onSavePassage: (passage: CustomPassage) => void
  onDeletePassage: (id: string) => void
  onAddToDeck: (word: string, customZh?: string) => void
  onOpenWordInDecoder: (word: string) => void
  onJumpFromMethod: (target: { tab: 'decode' | 'learn' | 'write' | 'review'; sub?: string; word?: string }) => void
}

export function LearnView({
  cmuMap,
  progress,
  initialSubTab = 'method',
  onCompletePhonics,
  onCompleteLogic,
  onCompleteShadowing,
  onCompleteRehab,
  onSavePassage,
  onDeletePassage,
  onAddToDeck,
  onOpenWordInDecoder,
  onJumpFromMethod,
}: LearnViewProps) {
  const [subTab, setSubTab] = useState<LearnSubTab>(initialSubTab)
  const [selectedLetterIdx, setSelectedLetterIdx] = useState(0)
  const [alphaMode, setAlphaMode] = useState<'letters' | 'phonemes'>('letters')
  const [activePhonics, setActivePhonics] = useState<PhonicsLesson | null>(null)
  const [activeLogic, setActiveLogic] = useState<LogicLesson | null>(null)
  const [activeShadowIdx, setActiveShadowIdx] = useState(0)
  const [activeLineIdx, setActiveLineIdx] = useState(0)
  const [blindListen, setBlindListen] = useState(false)
  const [expandedRoot, setExpandedRoot] = useState<string>(ROOT_FAMILIES[0].id)

  // Interactive Logic Widget states
  const [selectedTense, setSelectedTense] = useState('present-perfect')
  const [selectedPrep, setSelectedPrep] = useState('in')
  const [legoStep, setLegoStep] = useState(0)

  // Quiz & sentence builder state
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({})
  const [builtChunks, setBuiltChunks] = useState<Record<number, string[]>>({})
  const [chunkCheck, setChunkCheck] = useState<Record<number, 'ok' | 'retry'>>({})

  const { accent, voiceURI, speechRate, chimeEnabled } = progress.settings

  const tabs: { id: LearnSubTab; label: string }[] = [
    { id: 'method', label: '心法' },
    { id: 'chinese', label: '中式纠偏' },
    { id: 'alphabet', label: '01 字母音素' },
    { id: 'phonics', label: '02 拼读' },
    { id: 'logic', label: '03 逻辑' },
    { id: 'roots', label: '04 词根' },
    { id: 'shadowing', label: '05 跟读' },
  ]

  // ================== DETAIL: PHONICS LESSON ==================
  if (activePhonics) {
    const done = progress.completedPhonics.includes(activePhonics.id)
    return (
      <div className="space-y-4 pb-8">
        <button
          type="button"
          onClick={() => {
            setActivePhonics(null)
            setQuizAnswers({})
          }}
          className="pill-btn inline-flex items-center gap-1 text-xs font-medium"
          style={{ color: 'var(--accent)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          返回拼读 12 课
        </button>

        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
            >
              第 {activePhonics.step} 课 · {activePhonics.stage}
            </span>
            {done && (
              <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--accent)' }}>
                <CheckCircle2 className="w-4 h-4" /> 已掌握
              </span>
            )}
          </div>
          <h1 className="text-lg font-semibold leading-snug">{activePhonics.title}</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {activePhonics.subtitle}
          </p>
          <div className="soft-surface p-3.5 space-y-1.5">
            <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              核心规律
            </p>
            <p className="text-sm leading-relaxed">{activePhonics.coreRule}</p>
            <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--ink-muted)' }}>
              为什么管用：{activePhonics.whyItWorks}
            </p>
          </div>
        </div>

        {/* Patterns & tappable word cards */}
        {activePhonics.patterns.map((pat, pIdx) => (
          <div key={pIdx} className="card-surface p-4 space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">{pat.pattern}</h2>
                <span className="text-xs font-mono" style={{ color: 'var(--warm)' }}>
                  {pat.sound}
                </span>
              </div>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                {pat.tip}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {pat.words.map((w) => (
                <button
                  key={w.word}
                  type="button"
                  onClick={() => speakText(w.word, { rate: 0.78, accent, voiceURI })}
                  className="pill-btn soft-surface p-3 text-left space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif-en text-base font-semibold">{w.word}</span>
                    <Volume2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                  </div>
                  <div className="text-[11px] font-medium" style={{ color: 'var(--warm)' }}>
                    {w.split}
                  </div>
                  <div className="text-[11px] font-mono" style={{ color: 'var(--ink-muted)' }}>
                    {w.ipa}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {w.zh}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Contrast Pairs */}
        {activePhonics.contrastPairs && activePhonics.contrastPairs.length > 0 && (
          <div className="card-surface p-4 space-y-2.5">
            <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              耳朵对比训练（点击左右词听细微差异）
            </h2>
            {activePhonics.contrastPairs.map((pair, idx) => (
              <div key={idx} className="soft-surface p-3 space-y-1.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(pair.left, { rate: 0.75, accent, voiceURI })}
                    className="pill-btn flex-1 py-2 rounded-xl font-serif-en font-semibold text-sm flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    {pair.left}
                  </button>
                  <span className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
                    vs
                  </span>
                  <button
                    type="button"
                    onClick={() => speakText(pair.right, { rate: 0.75, accent, voiceURI })}
                    className="pill-btn flex-1 py-2 rounded-xl font-serif-en font-semibold text-sm flex items-center justify-center gap-1.5"
                    style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--warm)' }} />
                    {pair.right}
                  </button>
                </div>
                <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {pair.note}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Mini Quiz */}
        <div className="card-surface p-4 space-y-3">
          <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
            轻松小测（听音检验是否打通）
          </h2>
          {activePhonics.miniQuiz.map((q, qIdx) => {
            const chosen = quizAnswers[qIdx]
            const answered = chosen !== undefined
            const correct = chosen === q.answerIndex
            return (
              <div key={qIdx} className="soft-surface p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium">{q.prompt}</p>
                  <button
                    type="button"
                    onClick={() => speakText(q.targetWord, { rate: 0.72, accent, voiceURI })}
                    className="pill-btn shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 播放
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    let bg = 'var(--card)'
                    let border = 'var(--border)'
                    if (answered) {
                      if (oIdx === q.answerIndex) {
                        bg = 'var(--accent-soft)'
                        border = 'var(--accent)'
                      } else if (oIdx === chosen) {
                        bg = 'var(--danger-soft)'
                        border = 'var(--danger)'
                      }
                    }
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                          playGentleChime(oIdx === q.answerIndex ? 'ok' : 'soft-no', chimeEnabled)
                        }}
                        className="pill-btn py-2 px-3 rounded-xl text-xs font-medium text-center"
                        style={{ backgroundColor: bg, border: `1px solid ${border}` }}
                      >
                        {opt}
                      </button>
                    )
                  })}
                </div>
                {answered && (
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: correct ? 'var(--accent)' : 'var(--warm)' }}
                  >
                    {correct ? '答对了！' : '再听一次感受一下：'}
                    {q.explain}
                  </p>
                )}
              </div>
            )
          })}

          <button
            type="button"
            onClick={() => {
              onCompletePhonics(activePhonics.id)
              playGentleChime('complete', chimeEnabled)
              setActivePhonics(null)
              setQuizAnswers({})
            }}
            className="pill-btn w-full py-3 rounded-2xl text-sm font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {done ? '已学完 · 返回列表' : '完成本课并标记掌握'}
          </button>
        </div>
      </div>
    )
  }

  // ================== DETAIL: LOGIC LESSON ==================
  if (activeLogic) {
    const done = progress.completedLogic.includes(activeLogic.id)
    return (
      <div className="space-y-4 pb-8">
        <button
          type="button"
          onClick={() => {
            setActiveLogic(null)
            setBuiltChunks({})
            setChunkCheck({})
          }}
          className="pill-btn inline-flex items-center gap-1 text-xs font-medium"
          style={{ color: 'var(--accent)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          返回底层逻辑 10 课
        </button>

        <div className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span
              className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              逻辑第 {activeLogic.step} 课
            </span>
            {done && (
              <span className="inline-flex items-center gap-1 text-xs font-medium" style={{ color: 'var(--accent)' }}>
                <CheckCircle2 className="w-4 h-4" /> 已打通
              </span>
            )}
          </div>
          <h1 className="text-lg font-semibold leading-snug">{activeLogic.title}</h1>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            {activeLogic.subtitle}
          </p>
          <div className="soft-surface p-3.5 text-sm leading-relaxed">
            {activeLogic.coreInsight}
          </div>
        </div>

        {/* Interactive Lab: 3x4 Tense Matrix */}
        {activeLogic.interactiveType === 'tense-grid' && (
          <div className="card-surface p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              <Sparkles className="w-4 h-4" />
              交互式时态九宫格（点击任意格子，秒懂画面本质）
            </div>
            <div className="overflow-x-auto">
              <div className="grid grid-cols-4 gap-1.5 min-w-[310px] text-[11px]">
                <div className="font-semibold py-1" style={{ color: 'var(--ink-muted)' }}>
                  视角 \ 时间
                </div>
                {TENSE_MATRIX.times.map((t) => (
                  <div key={t.id} className="font-semibold text-center py-1" style={{ color: 'var(--accent)' }}>
                    {t.label.split(' ')[0]}
                  </div>
                ))}
                {TENSE_MATRIX.aspects.map((asp) => (
                  <Fragment key={asp.id}>
                    <div
                      className="flex items-center font-medium pr-1 leading-tight"
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      {asp.label}
                    </div>
                    {TENSE_MATRIX.times.map((t) => {
                      const key = `${t.id}-${asp.id}`
                      const active = selectedTense === key
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setSelectedTense(key)
                            const cell = TENSE_MATRIX.cells[key]
                            if (cell) speakText(cell.en, { rate: speechRate, accent, voiceURI })
                          }}
                          className="pill-btn py-2.5 px-1.5 rounded-xl text-center font-medium"
                          style={{
                            backgroundColor: active ? 'var(--accent)' : 'var(--card-soft)',
                            color: active ? 'var(--accent-ink)' : 'var(--ink)',
                            border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                          }}
                        >
                          {active ? '查看中' : '点看'}
                        </button>
                      )
                    })}
                  </Fragment>
                ))}
              </div>
            </div>
            {TENSE_MATRIX.cells[selectedTense] && (
              <div className="soft-surface p-3.5 space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-serif-en text-base font-semibold">
                    {TENSE_MATRIX.cells[selectedTense].en}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(TENSE_MATRIX.cells[selectedTense].en, { rate: speechRate, accent, voiceURI })
                    }
                    className="pill-btn p-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-xs">{TENSE_MATRIX.cells[selectedTense].zh}</p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--warm)' }}>
                  画面直觉：{TENSE_MATRIX.cells[selectedTense].image}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Interactive Lab: Preposition Spatial Map */}
        {activeLogic.interactiveType === 'preposition-space' && (
          <div className="card-surface p-4 space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              <Sparkles className="w-4 h-4" />
              交互式介词空间意象图（点任意介词看几何逻辑）
            </div>
            <div className="grid grid-cols-3 gap-2">
              {PREPOSITION_SPACE_ITEMS.map((item) => {
                const active = selectedPrep === item.prep
                return (
                  <button
                    key={item.prep}
                    type="button"
                    onClick={() => {
                      setSelectedPrep(item.prep)
                      speakText(item.prep, { rate: 0.85, accent, voiceURI })
                    }}
                    className="pill-btn p-2.5 rounded-xl text-center space-y-0.5"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--card-soft)',
                      color: active ? 'var(--accent-ink)' : 'var(--ink)',
                    }}
                  >
                    <div className="font-mono text-sm">{item.glyph}</div>
                    <div className="font-serif-en font-semibold text-base">{item.prep}</div>
                  </button>
                )
              })}
            </div>
            {(() => {
              const cur = PREPOSITION_SPACE_ITEMS.find((p) => p.prep === selectedPrep)!
              return (
                <div className="soft-surface p-3.5 space-y-1.5 text-xs">
                  <p className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                    {cur.prep} · {cur.metaphor}
                  </p>
                  <p>
                    <strong>物理空间：</strong>
                    <span className="font-serif-en">{cur.spatial}</span>
                  </p>
                  <p>
                    <strong>抽象引申：</strong>
                    <span className="font-serif-en">{cur.abstract}</span>
                  </p>
                  <p className="leading-relaxed pt-1" style={{ color: 'var(--warm)' }}>
                    {cur.tip}
                  </p>
                </div>
              )
            })()}
          </div>
        )}

        {/* Interactive Lab: Lego Post-Modifier Expander */}
        {activeLogic.interactiveType === 'lego-expander' && (
          <div className="card-surface p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--accent)' }}>
                <Sparkles className="w-4 h-4" />
                乐高长句展开器（点 1→4 看 3 词长成 22 词）
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {LEGO_EXPANDER_STEPS.map((st, idx) => (
                <button
                  key={st.level}
                  type="button"
                  onClick={() => {
                    setLegoStep(idx)
                    speakText(st.text, { rate: 0.85, accent, voiceURI })
                  }}
                  className="pill-btn py-2 rounded-xl text-xs font-semibold"
                  style={{
                    backgroundColor: legoStep === idx ? 'var(--accent)' : 'var(--card-soft)',
                    color: legoStep === idx ? 'var(--accent-ink)' : 'var(--ink)',
                  }}
                >
                  第 {idx + 1} 层
                </button>
              ))}
            </div>
            {(() => {
              const cur = LEGO_EXPANDER_STEPS[legoStep]
              return (
                <div className="soft-surface p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold" style={{ color: 'var(--warm)' }}>
                      {cur.level}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakText(cur.text, { rate: 0.85, accent, voiceURI })}
                      className="pill-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      <Volume2 className="w-3.5 h-3.5" /> 听整句
                    </button>
                  </div>
                  <p className="font-serif-en text-base leading-relaxed">{cur.text}</p>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {cur.zh}
                  </p>
                  <p className="text-xs leading-relaxed pt-1" style={{ color: 'var(--accent)' }}>
                    新增挂件：「{cur.added}」—— {cur.why}
                  </p>
                </div>
              )
            })()}
          </div>
        )}

        {/* CN vs EN Contrast */}
        <div className="card-surface p-4 space-y-3">
          <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
            中式直译 vs 母语思维对撞
          </h2>
          {activeLogic.cnVsEn.map((item, idx) => (
            <div key={idx} className="soft-surface p-3.5 space-y-2 text-xs">
              <p className="font-medium">中文想法：{item.cnThinking}</p>
              <p style={{ color: 'var(--danger)' }}>✗ 常见直译：{item.wrongLiteral}</p>
              <div className="flex items-start justify-between gap-2">
                <p className="font-serif-en text-sm font-semibold" style={{ color: 'var(--accent)' }}>
                  ✓ 母语表达：{item.nativeWay}
                </p>
                <button
                  type="button"
                  onClick={() => speakText(item.nativeWay, { rate: speechRate, accent, voiceURI })}
                  className="pill-btn shrink-0 p-1.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                底层原因：{item.why}
              </p>
            </div>
          ))}
        </div>

        {/* Core Patterns */}
        <div className="card-surface p-4 space-y-2.5">
          <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
            核心规律模型
          </h2>
          {activeLogic.keyPatterns.map((kp, idx) => (
            <div key={idx} className="soft-surface p-3.5 space-y-1">
              <p className="text-xs font-semibold">{kp.formula}</p>
              <div className="flex items-start justify-between gap-2 pt-0.5">
                <p className="font-serif-en text-sm">{kp.example}</p>
                <button
                  type="button"
                  onClick={() => speakText(kp.example, { rate: speechRate, accent, voiceURI })}
                  className="pill-btn shrink-0 p-1 rounded-full"
                  style={{ color: 'var(--accent)' }}
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                {kp.exampleZh}
              </p>
              <p className="text-[11px]" style={{ color: 'var(--warm)' }}>
                {kp.breakdown}
              </p>
            </div>
          ))}
        </div>

        {/* Interactive Sentence Builder */}
        <div className="card-surface p-4 space-y-3">
          <h2 className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
            动手搭乐高造句（按英语底层语序点选语块）
          </h2>
          {activeLogic.practiceSentences.map((ps, sIdx) => {
            const chosen = builtChunks[sIdx] ?? []
            const remaining = ps.chunks.filter((c) => !chosen.includes(c))
            const status = chunkCheck[sIdx]
            return (
              <div key={sIdx} className="soft-surface p-3.5 space-y-2.5">
                <p className="text-sm font-medium">{ps.cnPrompt}</p>
                <p className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                  思路提示：{ps.hint}
                </p>

                {/* Assembled slot */}
                <div
                  className="min-h-[44px] p-2.5 rounded-xl flex flex-wrap gap-1.5 items-center"
                  style={{ backgroundColor: 'var(--card)', border: '1px dashed var(--border)' }}
                >
                  {chosen.length === 0 ? (
                    <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                      点击下方语块拼出母语句子…
                    </span>
                  ) : (
                    chosen.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() =>
                          setBuiltChunks((prev) => ({
                            ...prev,
                            [sIdx]: (prev[sIdx] ?? []).filter((x) => x !== c),
                          }))
                        }
                        className="pill-btn px-2.5 py-1 rounded-lg font-serif-en text-sm font-medium"
                        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {c}
                      </button>
                    ))
                  )}
                </div>

                {/* Available chunks (shuffled deterministically by length/char) */}
                <div className="flex flex-wrap gap-1.5">
                  {[...remaining]
                    .sort((a, b) => a.length - b.length || b.localeCompare(a))
                    .map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          setBuiltChunks((prev) => ({ ...prev, [sIdx]: [...(prev[sIdx] ?? []), c] }))
                          setChunkCheck((prev) => {
                            const copy = { ...prev }
                            delete copy[sIdx]
                            return copy
                          })
                        }}
                        className="pill-btn px-3 py-1.5 rounded-xl font-serif-en text-sm"
                        style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                      >
                        {c}
                      </button>
                    ))}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={chosen.length !== ps.chunks.length}
                    onClick={() => {
                      const joined = chosen.join(' ').trim()
                      const ok = joined.toLowerCase() === ps.answer.toLowerCase()
                      setChunkCheck((prev) => ({ ...prev, [sIdx]: ok ? 'ok' : 'retry' }))
                      playGentleChime(ok ? 'ok' : 'soft-no', chimeEnabled)
                      if (ok) speakText(ps.answer, { rate: speechRate, accent, voiceURI })
                    }}
                    className="pill-btn px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    核对并朗读
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBuiltChunks((prev) => ({ ...prev, [sIdx]: [] }))
                      setChunkCheck((prev) => {
                        const copy = { ...prev }
                        delete copy[sIdx]
                        return copy
                      })
                    }}
                    className="pill-btn p-2 rounded-xl text-xs"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {status === 'ok' && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--accent)' }}>
                    ✓ 非常地道！{ps.logicNote}
                  </p>
                )}
                {status === 'retry' && (
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--warm)' }}>
                    语序再微调一下（提示：英语先把核心骨架抛出来，地点和时间往后挂）。
                  </p>
                )}
              </div>
            )
          })}

          <button
            type="button"
            onClick={() => {
              onCompleteLogic(activeLogic.id)
              playGentleChime('complete', chimeEnabled)
              setActiveLogic(null)
              setBuiltChunks({})
              setChunkCheck({})
            }}
            className="pill-btn w-full py-3 rounded-2xl text-sm font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {done ? '已打通 · 返回列表' : '完成本课并标记打通'}
          </button>
        </div>
      </div>
    )
  }

  // ================== MAIN LEARN TABS ==================
  const curLetter = ALPHABET_CARDS[selectedLetterIdx]
  const curShadow = SHADOWING_DIALOGUES[activeShadowIdx]
  const curShadowLine = curShadow.lines[Math.min(activeLineIdx, curShadow.lines.length - 1)]

  return (
    <div className="space-y-4 pb-6">
      <div className="space-y-2.5">
        <h1 className="text-xl font-semibold tracking-tight">系统课程</h1>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {tabs.map((t) => {
            const active = subTab === t.id
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubTab(t.id)}
                className="pill-btn shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--card)',
                  color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* SUBTAB 0: ANTI-ROTE LEARNING METHODS */}
      {subTab === 'method' && (
        <MethodView
          progress={progress}
          onJump={(target) => {
            if (target.tab === 'learn' && target.sub) {
              setSubTab(target.sub as LearnSubTab)
            } else {
              onJumpFromMethod(target)
            }
          }}
        />
      )}

      {/* SUBTAB 0.5: CHINESE-NATIVE DEEP CUSTOMIZATION LAB */}
      {subTab === 'chinese' && (
        <ChineseLabView
          cmuMap={cmuMap}
          progress={progress}
          onCompleteRehab={onCompleteRehab}
          onSavePassage={onSavePassage}
          onDeletePassage={onDeletePassage}
          onAddToDeck={onAddToDeck}
          onOpenWordInDecoder={onOpenWordInDecoder}
        />
      )}

      {/* SUBTAB 1: 26 LETTERS & 44 PHONEMES */}
      {subTab === 'alphabet' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl" style={{ backgroundColor: 'var(--card-soft)' }}>
            <button
              type="button"
              onClick={() => setAlphaMode('letters')}
              className="py-2 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: alphaMode === 'letters' ? 'var(--card)' : 'transparent',
                color: alphaMode === 'letters' ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              26 字母本音板（零基础起点）
            </button>
            <button
              type="button"
              onClick={() => setAlphaMode('phonemes')}
              className="py-2 rounded-xl text-xs font-semibold"
              style={{
                backgroundColor: alphaMode === 'phonemes' ? 'var(--card)' : 'transparent',
                color: alphaMode === 'phonemes' ? 'var(--accent)' : 'var(--ink-muted)',
              }}
            >
              核心音素与口型图谱
            </button>
          </div>

          {alphaMode === 'letters' ? (
            <>
              <div className="card-surface p-3.5">
                <p className="text-[11px] mb-2.5" style={{ color: 'var(--ink-muted)' }}>
                  暖金底 = 5 大元音（A E I O U，英语所有音节的心脏）。点任意字母听发音与口型：
                </p>
                <div className="grid grid-cols-7 gap-1.5">
                  {ALPHABET_CARDS.map((card, idx) => {
                    const active = idx === selectedLetterIdx
                    return (
                      <button
                        key={card.letter}
                        type="button"
                        onClick={() => {
                          setSelectedLetterIdx(idx)
                          speakText(`${card.letter}. ${card.shortExample.word}`, {
                            rate: 0.78,
                            accent,
                            voiceURI,
                          })
                        }}
                        className="pill-btn aspect-square rounded-xl flex flex-col items-center justify-center font-serif-en font-semibold text-base"
                        style={{
                          backgroundColor: active
                            ? 'var(--accent)'
                            : card.isVowel
                              ? 'var(--warm-soft)'
                              : 'var(--card-soft)',
                          color: active
                            ? 'var(--accent-ink)'
                            : card.isVowel
                              ? 'var(--warm)'
                              : 'var(--ink)',
                          border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                        }}
                      >
                        {card.letter}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Selected Letter Coaching Card */}
              <div className="card-surface p-5 space-y-3.5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-serif-en text-4xl font-bold">
                        {curLetter.letter} {curLetter.letter.toLowerCase()}
                      </span>
                      <span className="text-xs font-mono" style={{ color: 'var(--ink-muted)' }}>
                        字母名 {curLetter.nameIpa}
                      </span>
                    </div>
                    <p className="text-sm font-semibold mt-1" style={{ color: 'var(--accent)' }}>
                      拼读本音 {curLetter.soundIpa} · {curLetter.soundHint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(curLetter.shortExample.word, { rate: 0.72, accent, voiceURI })
                    }
                    className="pill-btn p-2.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="soft-surface p-3 space-y-1.5 text-xs leading-relaxed">
                  <p>
                    <strong>口腔动作：</strong>
                    {curLetter.mouthTip}
                  </p>
                  <p style={{ color: 'var(--warm)' }}>
                    <strong>避坑提醒：</strong>
                    {curLetter.trapNote}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => speakText(curLetter.shortExample.word, { rate: 0.75, accent, voiceURI })}
                    className="pill-btn soft-surface p-3 text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-serif-en text-base font-semibold">
                        {curLetter.shortExample.word}
                      </span>
                      <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {curLetter.shortExample.zh}
                    </p>
                  </button>
                  {curLetter.longExample && (
                    <button
                      type="button"
                      onClick={() =>
                        speakText(curLetter.longExample!.word.split('/')[0], {
                          rate: 0.75,
                          accent,
                          voiceURI,
                        })
                      }
                      className="pill-btn soft-surface p-3 text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif-en text-base font-semibold">
                          {curLetter.longExample.word}
                        </span>
                        <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--warm)' }} />
                      </div>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                        {curLetter.longExample.zh}
                      </p>
                    </button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-2.5">
              {CORE_PHONEMES.map((ph) => (
                <div key={ph.symbol} className="card-surface p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-base font-bold px-2.5 py-0.5 rounded-lg"
                        style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                      >
                        {ph.symbol}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                        常见拼写：{ph.spellings.join(' / ')}
                      </span>
                    </div>
                    {ph.pairSymbol && (
                      <span className="text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        对照 {ph.pairSymbol}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                    {ph.mouthTip}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {ph.examples.map((ex) => (
                      <button
                        key={ex.word}
                        type="button"
                        onClick={() => speakText(ex.word, { rate: 0.78, accent, voiceURI })}
                        className="pill-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs"
                        style={{ backgroundColor: 'var(--card-soft)' }}
                      >
                        <Volume2 className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                        <span className="font-serif-en font-medium">{ex.word}</span>
                        <span style={{ color: 'var(--ink-muted)' }}>{ex.zh}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 2: PHONICS 12 LESSONS */}
      {subTab === 'phonics' && (
        <div className="space-y-2.5">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            已完成 {progress.completedPhonics.length} / {PHONICS_LESSONS.length} 课 · 按顺序学完，任何陌生词都能切音节、找重音、直接拼读。
          </p>
          {PHONICS_LESSONS.map((lesson) => {
            const done = progress.completedPhonics.includes(lesson.id)
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActivePhonics(lesson)}
                className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: done ? 'var(--accent-soft)' : 'var(--warm-soft)',
                        color: done ? 'var(--accent)' : 'var(--warm)',
                      }}
                    >
                      第 {lesson.step} 课 · {lesson.stage}
                    </span>
                    {done && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}
                  </div>
                  <h3 className="text-sm font-semibold">{lesson.title}</h3>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {lesson.subtitle}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
              </button>
            )
          })}
        </div>
      )}

      {/* SUBTAB 3: LOGIC 10 LESSONS */}
      {subTab === 'logic' && (
        <div className="space-y-2.5">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            已打通 {progress.completedLogic.length} / {LOGIC_LESSONS.length} 课 · 用画面感、空间几何与乐高骨架彻底吃透英语思维。
          </p>
          {LOGIC_LESSONS.map((lesson) => {
            const done = progress.completedLogic.includes(lesson.id)
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveLogic(lesson)}
                className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: done ? 'var(--accent-soft)' : 'var(--card-soft)',
                        color: done ? 'var(--accent)' : 'var(--ink-muted)',
                      }}
                    >
                      逻辑 {lesson.step}
                    </span>
                    {lesson.interactiveType && lesson.interactiveType !== 'none' && (
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
                      >
                        含交互图解
                      </span>
                    )}
                    {done && <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}
                  </div>
                  <h3 className="text-sm font-semibold">{lesson.title}</h3>
                  <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {lesson.subtitle}
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
              </button>
            )
          })}
        </div>
      )}

      {/* SUBTAB 4: ROOT FAMILIES */}
      {subTab === 'roots' && (
        <div className="space-y-2.5">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            英语偏旁部首：记住 16 个核心词根，像顺藤摸瓜一样成串记住高阶散文与诗歌词汇。
          </p>
          {ROOT_FAMILIES.map((fam) => {
            const open = expandedRoot === fam.id
            return (
              <div key={fam.id} className="card-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedRoot(open ? '' : fam.id)}
                  className="w-full p-4 text-left flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-serif-en text-base font-bold" style={{ color: 'var(--accent)' }}>
                        {fam.root}
                      </span>
                      <span className="text-xs font-medium">= {fam.coreMeaning}</span>
                    </div>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {fam.imageHook}
                    </p>
                  </div>
                  <span className="text-xs shrink-0" style={{ color: 'var(--ink-muted)' }}>
                    {open ? '收起' : `${fam.members.length} 词`}
                  </span>
                </button>
                {open && (
                  <div className="px-4 pb-4 space-y-2 border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    {fam.members.map((m) => (
                      <div key={m.word} className="soft-surface p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-baseline gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenWordInDecoder(m.word)}
                              className="font-serif-en text-base font-semibold underline decoration-dotted"
                            >
                              {m.word}
                            </button>
                            <span className="text-[11px] font-mono" style={{ color: 'var(--ink-muted)' }}>
                              {m.ipa}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => speakText(m.word, { rate: speechRate, accent, voiceURI })}
                            className="pill-btn p-1.5 rounded-full"
                            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs font-medium" style={{ color: 'var(--warm)' }}>
                          {m.formula} → {m.zh}
                        </p>
                        <p className="font-serif-en text-xs" style={{ color: 'var(--ink-muted)' }}>
                          {m.example}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* SUBTAB 5: NATIVE SHADOWING STUDIO */}
      {subTab === 'shadowing' && (
        <div className="space-y-3.5">
          {/* Dialogue selector chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {SHADOWING_DIALOGUES.map((d, idx) => {
              const active = idx === activeShadowIdx
              const done = progress.completedShadowing.includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setActiveShadowIdx(idx)
                    setActiveLineIdx(0)
                  }}
                  className="pill-btn shrink-0 px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--card)',
                    color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                    border: `1px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                  }}
                >
                  <span>{d.level}</span>
                  <span>{d.titleZh}</span>
                  {done && <span>✓</span>}
                </button>
              )
            })}
          </div>

          <div className="card-surface p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-serif-en text-base font-semibold">{curShadow.title}</h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                  {curShadow.titleZh} · {curShadow.focusTip}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBlindListen((v) => !v)}
                className="pill-btn shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs"
                style={{ backgroundColor: 'var(--card-soft)', color: 'var(--ink)' }}
              >
                {blindListen ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {blindListen ? '显示字幕' : '盲听遮字幕'}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  speakText(curShadow.lines.map((l) => l.text).join(' '), {
                    rate: speechRate,
                    accent,
                    voiceURI,
                  })
                }
                className="pill-btn flex-1 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Volume2 className="w-4 h-4" />
                整篇母语朗读
              </button>
              <button
                type="button"
                onClick={() => {
                  onCompleteShadowing(curShadow.id)
                  playGentleChime('complete', chimeEnabled)
                }}
                className="pill-btn px-3.5 py-2.5 rounded-xl text-xs font-medium"
                style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
              >
                打卡本篇
              </button>
            </div>

            {/* Lines list */}
            <div className="space-y-2">
              {curShadow.lines.map((line, lIdx) => {
                const selected = lIdx === activeLineIdx
                return (
                  <div
                    key={lIdx}
                    onClick={() => setActiveLineIdx(lIdx)}
                    className="p-3.5 rounded-2xl space-y-1.5 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected ? 'var(--accent-soft)' : 'var(--card-soft)',
                      border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`font-serif-en text-sm leading-relaxed font-medium ${
                          blindListen ? 'blur-sm select-none' : ''
                        }`}
                      >
                        {line.text}
                      </p>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveLineIdx(lIdx)
                            speakText(line.text, { rate: 0.68, accent, voiceURI })
                          }}
                          className="pill-btn px-2 py-1 rounded-lg text-[10px] font-medium"
                          style={{ backgroundColor: 'var(--card)', color: 'var(--ink-muted)' }}
                        >
                          慢
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveLineIdx(lIdx)
                            speakText(line.text, { rate: speechRate, accent, voiceURI })
                          }}
                          className="pill-btn p-1.5 rounded-full"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    {!blindListen && (
                      <>
                        <p className="text-[11px] font-mono leading-relaxed" style={{ color: 'var(--warm)' }}>
                          语流连读：{line.connectedText}
                        </p>
                        <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
                          {line.zh}
                        </p>
                        <p className="text-[11px]" style={{ color: 'var(--accent)' }}>
                          节奏提示：{line.rhythmNote}
                        </p>
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Local recorder bound to selected line */}
          <div className="space-y-1.5">
            <p className="text-xs font-medium px-1" style={{ color: 'var(--ink-muted)' }}>
              当前跟读句：第 {activeLineIdx + 1} 句（录下自己的声音与原声对比）
            </p>
            <ShadowingRecorder
              referenceText={curShadowLine.text}
              accent={accent}
              voiceURI={voiceURI}
              rate={speechRate}
            />
          </div>
        </div>
      )}
    </div>
  )
}
