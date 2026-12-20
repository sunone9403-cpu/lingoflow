import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Volume2,
  X,
  RotateCcw,
  Layers,
  Clock,
  Sparkles,
  BookOpen,
} from 'lucide-react'
import type {
  DailyVocabTarget,
  ListProgressRecord,
  UserProgress,
  VocabEngineState,
  VocabItem,
} from '../types'
import {
  EBBINGHAUS_STAGES,
  GROUP_SIZE,
  LIST_SIZE,
  advanceListEbbinghausReview,
  buildAntiInterferenceReviewOrder,
  completeListPass1,
  computeDaysToTarget,
  createEmptyListRecord,
  explainWordOrthography,
  formatTimeUntil,
  getBandMeta,
  getDueReviewLists,
  getListWords,
  getUpcomingReviewLists,
} from '../utils/vocabEngine'
import { alignOrthographicBoxes } from '../utils/orthographicEngine'
import { splitWordIntoSyllables } from '../utils/phonicsEngine'
import { findConstellationForWord } from '../data/unifiedSystem'
import { playGentleChime, speakText, stopSpeaking } from '../utils/audio'
import { RootConstellationStudio } from './RootConstellationStudio'
import { WordDeepTutorModal } from './DeepTutorWorkshop'
import { ClickableText } from './ClickableText'

interface VocabEngineViewProps {
  progress: UserProgress
  vocab10k: VocabItem[]
  vocabReady: boolean
  cmuMap: Map<string, string> | null
  initialMode?: 'constellations' | 'lists'
  onUpdateVocab: (updater: (prev: VocabEngineState) => VocabEngineState) => void
  onAddHardToSrs: (item: VocabItem) => void
  onAddFamilyToSrs: (items: { word: string; zh: string; note: string }[]) => void
  onMarkConstellationMastered: (id: string) => void
}

type ActiveSession =
  | { kind: 'study'; listNumber: number }
  | { kind: 'review'; listNumber: number }
  | null

export function VocabEngineView({
  progress,
  vocab10k,
  vocabReady,
  cmuMap,
  initialMode = 'constellations',
  onUpdateVocab,
  onAddHardToSrs,
  onAddFamilyToSrs,
  onMarkConstellationMastered,
}: VocabEngineViewProps) {
  const [mode, setMode] = useState<'constellations' | 'lists'>(initialMode)
  const [jumpConstellationId, setJumpConstellationId] = useState<string | null>(null)
  const [session, setSession] = useState<ActiveSession>(null)
  const [browseBand, setBrowseBand] = useState<1 | 2 | 3 | 4>(1)
  const [showAllLists, setShowAllLists] = useState(false)

  const vocab = progress.vocab
  const dueLists = useMemo(() => getDueReviewLists(vocab), [vocab])
  const upcomingLists = useMemo(() => getUpcomingReviewLists(vocab), [vocab])

  const activeRec: ListProgressRecord =
    vocab.lists[vocab.activeListNumber] ?? createEmptyListRecord(vocab.activeListNumber)

  const daysTo3k = computeDaysToTarget(vocab.masteredTotal, 3000, vocab.dailyTarget)
  const daysTo9k = computeDaysToTarget(vocab.masteredTotal, 9000, vocab.dailyTarget)

  const handleSetDailyTarget = (target: DailyVocabTarget) => {
    onUpdateVocab((prev) => ({ ...prev, dailyTarget: target }))
  }

  const handleStartList = (listNumber: number) => {
    onUpdateVocab((prev) => ({
      ...prev,
      activeListNumber: listNumber,
      lists: prev.lists[listNumber]
        ? prev.lists
        : { ...prev.lists, [listNumber]: createEmptyListRecord(listNumber) },
    }))
    setSession({ kind: 'study', listNumber })
  }

  const handleStartReview = (listNumber: number) => {
    const words = getListWords(vocab10k, listNumber)
    onUpdateVocab((prev) => {
      const rec = prev.lists[listNumber] ?? createEmptyListRecord(listNumber)
      if (rec.reviewOrder && rec.reviewOrder.length > 0) return prev
      const order = buildAntiInterferenceReviewOrder(words, rec.hardWords, Math.max(1, rec.ebbinghausStage))
      return {
        ...prev,
        lists: {
          ...prev.lists,
          [listNumber]: {
            ...rec,
            reviewOrder: order,
            reviewCursor: rec.reviewCursor ?? 0,
          },
        },
      }
    })
    setSession({ kind: 'review', listNumber })
  }

  if (session?.kind === 'study') {
    const words = getListWords(vocab10k, session.listNumber)
    const rec = vocab.lists[session.listNumber] ?? createEmptyListRecord(session.listNumber)
    return (
      <ListStudySession
        listNumber={session.listNumber}
        words={words}
        record={rec}
        settings={progress.settings}
        cmuMap={cmuMap}
        onSaveRecord={(nextRec, newlyStudiedDelta) => {
          onUpdateVocab((prev) => {
            const nextLists = { ...prev.lists, [session.listNumber]: nextRec }
            const masteredTotal = computeMasteredTotal(nextLists)
            return {
              ...prev,
              lists: nextLists,
              masteredTotal,
              todayStudiedCount: prev.todayStudiedCount + newlyStudiedDelta,
            }
          })
        }}
        onFinishList={() => {
          const nextListNum = Math.min(100, session.listNumber + 1)
          onUpdateVocab((prev) => {
            const cur = prev.lists[session.listNumber] ?? createEmptyListRecord(session.listNumber)
            const finishedRec = completeListPass1(cur)
            const nextLists = { ...prev.lists, [session.listNumber]: finishedRec }
            return {
              ...prev,
              activeListNumber: nextListNum,
              lists: nextLists,
              masteredTotal: computeMasteredTotal(nextLists),
            }
          })
          setSession(null)
        }}
        onAddHardToSrs={onAddHardToSrs}
        onClose={() => {
          stopSpeaking()
          setSession(null)
        }}
      />
    )
  }

  if (session?.kind === 'review') {
    const words = getListWords(vocab10k, session.listNumber)
    const rec = vocab.lists[session.listNumber] ?? createEmptyListRecord(session.listNumber)
    return (
      <ListReviewSession
        listNumber={session.listNumber}
        words={words}
        record={rec}
        settings={progress.settings}
        onSaveReviewCursor={(cursor, missedWord) => {
          onUpdateVocab((prev) => {
            const cur = prev.lists[session.listNumber] ?? createEmptyListRecord(session.listNumber)
            const hardWords =
              missedWord && !cur.hardWords.includes(missedWord)
                ? [...cur.hardWords, missedWord]
                : cur.hardWords
            return {
              ...prev,
              todayReviewedCount: prev.todayReviewedCount + 1,
              lists: {
                ...prev.lists,
                [session.listNumber]: {
                  ...cur,
                  hardWords,
                  reviewCursor: cursor,
                  updatedAt: Date.now(),
                },
              },
            }
          })
        }}
        onCompleteReview={(missedWords) => {
          onUpdateVocab((prev) => {
            const cur = prev.lists[session.listNumber] ?? createEmptyListRecord(session.listNumber)
            const advanced = advanceListEbbinghausReview(cur, missedWords)
            return {
              ...prev,
              lists: { ...prev.lists, [session.listNumber]: advanced },
            }
          })
          setSession(null)
        }}
        onClose={() => {
          stopSpeaking()
          setSession(null)
        }}
      />
    )
  }

  // ============================================================
  // Dashboard: Daily 100/150/200-Word Yang Peng Rolling Hub
  // ============================================================
  const bandRange =
    browseBand === 1 ? [1, 10] : browseBand === 2 ? [11, 30] : browseBand === 3 ? [31, 60] : [61, 100]
  const bandLists = Array.from(
    { length: bandRange[1] - bandRange[0] + 1 },
    (_, i) => bandRange[0] + i
  )

  return (
    <div className="space-y-5 pb-8">
      {/* Clean 2-Mode Toggle: Root Constellations (一通百通) vs Yang Peng 10k Rolling Lists */}
      <div className="p-1 rounded-2xl bg-[var(--bg-subtle)] grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => setMode('constellations')}
          className={`h-10 rounded-xl text-[13.5px] font-medium transition-all ${
            mode === 'constellations'
              ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          词根星系 · 一通百通
        </button>
        <button
          type="button"
          onClick={() => setMode('lists')}
          className={`h-10 rounded-xl text-[13.5px] font-medium transition-all ${
            mode === 'lists'
              ? 'bg-[var(--card)] text-[var(--ink)] shadow-sm'
              : 'text-[var(--ink-muted)]'
          }`}
        >
          杨鹏百词 · 10,000词
        </button>
      </div>

      {mode === 'constellations' ? (
        <RootConstellationStudio
          vocab10k={vocab10k}
          masteredConstellations={progress.masteredConstellations}
          settings={progress.settings}
          initialConstellationId={jumpConstellationId}
          onClearInitial={() => setJumpConstellationId(null)}
          onMarkConstellationMastered={onMarkConstellationMastered}
          onAddFamilyToSrs={onAddFamilyToSrs}
        />
      ) : (
      <>
      {/* Header */}
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="eyebrow">YANG PENG 17-DAY · 10,000 WORDS</p>
          <h1 className="mt-1 text-[23px] font-semibold tracking-tight text-[var(--ink)]">
            百词高频引擎
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[13px] font-semibold text-[var(--accent)] tabular-nums">
            {vocab.masteredTotal} / 10,000 词
          </div>
          <div className="text-[11px] text-[var(--ink-faint)]">
            {vocabReady ? '10,000 词离线就绪' : '正在加载词库…'}
          </div>
        </div>
      </div>

      {/* Daily target selector (100 / 150 / 200 words/day) + timeline math */}
      <section className="card-surface p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-semibold text-[var(--ink)]">每日新词配额</span>
          <div className="flex gap-1.5">
            {([100, 150, 200] as DailyVocabTarget[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => handleSetDailyTarget(t)}
                className={`px-2.5 py-1 rounded-full text-[12px] font-medium tabular-nums ${
                  vocab.dailyTarget === t
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
                }`}
              >
                {t} 词/天
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[12px]">
          <div className="soft-surface px-3 py-2">
            <div className="text-[var(--ink-faint)]">今日已刷新词</div>
            <div className="text-[16px] font-semibold text-[var(--ink)] mt-0.5 tabular-nums">
              {vocab.todayStudiedCount} / {vocab.dailyTarget}
            </div>
          </div>
          <div className="soft-surface px-3 py-2">
            <div className="text-[var(--ink-faint)]">今日乱序复习</div>
            <div className="text-[16px] font-semibold text-[var(--accent)] mt-0.5 tabular-nums">
              {vocab.todayReviewedCount} 词次
            </div>
          </div>
        </div>

        <p className="text-[11.5px] text-[var(--ink-faint)] leading-relaxed">
          按 {vocab.dailyTarget} 词/天估算：距 3,000 词（写信+原版书）还需{' '}
          <strong className="text-[var(--ink)]">{daysTo3k}</strong> 天 · 距 9,000 词（专八线）还需{' '}
          <strong className="text-[var(--ink)]">{daysTo9k}</strong> 天。
        </p>
      </section>

      {/* Priority 1: Ebbinghaus Due Reviews (Review ALWAYS beats New Words!) */}
      {dueLists.length > 0 && (
        <section className="card-surface p-4 border-l-4 border-l-[var(--warm)] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold text-[var(--warm)]">
                杨鹏铁律：到期复习永远优先于背新词
              </div>
              <h2 className="text-[16px] font-semibold text-[var(--ink)] mt-0.5">
                今日到期乱序回扫（{dueLists.length} 个 List）
              </h2>
            </div>
          </div>

          <div className="space-y-2">
            {dueLists.map((rec) => {
              const stageInfo = EBBINGHAUS_STAGES.find((s) => s.stage === rec.ebbinghausStage)
              const hasProgress = (rec.reviewCursor ?? 0) > 0
              return (
                <button
                  key={rec.listNumber}
                  type="button"
                  onClick={() => handleStartReview(rec.listNumber)}
                  className="w-full p-3.5 rounded-xl bg-[var(--warm-soft)] flex items-center justify-between text-left active:scale-[0.99] transition-transform"
                >
                  <div>
                    <div className="text-[14px] font-semibold text-[var(--ink)]">
                      List {rec.listNumber}（100 词）
                    </div>
                    <div className="text-[12px] text-[var(--warm)] mt-0.5">
                      {stageInfo?.label ?? '艾宾浩斯复习'}
                      {hasProgress ? ` · 断点续刷第 ${(rec.reviewCursor ?? 0) + 1} 词` : ' · 自动打乱组序防干扰'}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--warm)] shrink-0" />
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Priority 2: Active New 100-Word List (Instant Checkpoint Resume!) */}
      <section className="card-surface p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
            <Layers className="w-3.5 h-3.5" />
            当前主攻 · List {vocab.activeListNumber}（100 词）
          </span>
          <span className="text-[12px] text-[var(--ink-faint)] tabular-nums">
            第 {Math.min(10, Math.floor(activeRec.studyCursor / GROUP_SIZE) + 1)} / 10 组
          </span>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-[18px] font-semibold text-[var(--ink)]">
            {activeRec.studyCursor > 0 && activeRec.studyCursor < LIST_SIZE
              ? `断点续背：已学到第 ${activeRec.studyCursor} / 100 词`
              : `List ${vocab.activeListNumber} · 高频词 #${(vocab.activeListNumber - 1) * 100 + 1}–${vocab.activeListNumber * 100}`}
          </h2>
          <p className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
            每 10 词为 1 组：快速理解「音节拆因 + 词源构义」→ 立刻 5 分钟遮中文再认 → 满 50 词触发 30 分钟半程回扫，全程每词自动存档。
          </p>
        </div>

        {/* Visual progress bar inside current 100-word List */}
        <div className="space-y-1">
          <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{ width: `${Math.min(100, activeRec.studyCursor)}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-[var(--ink-faint)] tabular-nums">
            <span>{activeRec.studyCursor} / 100 词</span>
            <span>标难 {activeRec.hardWords.length} 词</span>
          </div>
        </div>

        <button
          type="button"
          disabled={!vocabReady || vocab10k.length === 0}
          onClick={() => handleStartList(vocab.activeListNumber)}
          className="w-full h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[15px] font-medium flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] transition-transform"
        >
          {activeRec.studyCursor > 0 && activeRec.studyCursor < LIST_SIZE
            ? `从第 ${activeRec.studyCursor + 1} 词原地继续`
            : `开始 List ${vocab.activeListNumber}（100 词微循环）`}
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Upcoming Ebbinghaus Schedule (Can also review early!) */}
      {upcomingLists.length > 0 && (
        <section className="card-surface p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--ink)]">
              <Clock className="w-4 h-4 text-[var(--accent)]" />
              艾宾浩斯排期队列（{upcomingLists.length}）
            </span>
            <span className="text-[11px] text-[var(--ink-faint)]">点任意项可提前乱序刷</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {upcomingLists.slice(0, 5).map((rec) => {
              const stageInfo = EBBINGHAUS_STAGES.find((s) => s.stage === rec.ebbinghausStage)
              return (
                <button
                  key={rec.listNumber}
                  type="button"
                  onClick={() => handleStartReview(rec.listNumber)}
                  className="w-full py-2.5 flex items-center justify-between text-left text-[13px]"
                >
                  <div>
                    <span className="font-semibold text-[var(--ink)]">List {rec.listNumber}</span>
                    <span className="ml-2 text-[12px] text-[var(--ink-muted)]">{stageInfo?.label}</span>
                  </div>
                  <span className="text-[12px] text-[var(--accent)] font-medium">
                    {rec.nextReviewAt ? formatTimeUntil(rec.nextReviewAt) : ''}
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {/* Expandable 100-List Full 10,000-Word Navigator */}
      <section className="card-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAllLists((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left"
        >
          <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--ink)]">
            <BookOpen className="w-4 h-4 text-[var(--accent)]" />
            查看全部 100 个 List（10,000 词阶梯库）
          </span>
          <span className="text-[12px] text-[var(--ink-faint)]">{showAllLists ? '收起' : '展开'}</span>
        </button>

        {showAllLists && (
          <div className="px-4 pb-4 pt-2 border-t border-[var(--border)] space-y-3">
            <div className="grid grid-cols-4 gap-1.5">
              {([1, 2, 3, 4] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBrowseBand(b)}
                  className={`py-1.5 rounded-lg text-[11.5px] font-medium ${
                    browseBand === b
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
                  }`}
                >
                  {b === 1 ? '核心1千' : b === 2 ? '书信3千' : b === 3 ? '原著6千' : '专八1万'}
                </button>
              ))}
            </div>

            <div className="soft-surface px-3 py-2 text-[12px] text-[var(--ink-muted)]">
              <strong className="text-[var(--ink)]">{getBandMeta(browseBand).title}</strong>（
              {getBandMeta(browseBand).listRange}）：{getBandMeta(browseBand).goal}
            </div>

            <div className="grid grid-cols-5 gap-2">
              {bandLists.map((num) => {
                const r = vocab.lists[num]
                const done = Boolean(r?.completedAt)
                const started = !done && Boolean(r && r.studyCursor > 0)
                return (
                  <button
                    key={num}
                    type="button"
                    onClick={() => handleStartList(num)}
                    className={`py-2 rounded-xl border text-center text-[12.5px] font-medium tabular-nums active:scale-95 transition-transform ${
                      done
                        ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]'
                        : started
                          ? 'border-[var(--warm)]/50 bg-[var(--warm-soft)] text-[var(--warm)]'
                          : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
                    }`}
                  >
                    <div>L{num}</div>
                    <div className="text-[10px] opacity-75">
                      {done ? `轮${r.ebbinghausStage}` : started ? `${r.studyCursor}%` : '100词'}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </section>
      </>
      )}
    </div>
  )
}

function computeMasteredTotal(lists: Record<number, ListProgressRecord>): number {
  return Object.values(lists).reduce((acc, rec) => acc + Math.min(LIST_SIZE, rec.studyCursor), 0)
}

// ============================================================
// Full-Screen Yang Peng 100-Word Study Session (10-Word Micro-Loops!)
// Auto-saves EVERY tap so exiting never resets!
// ============================================================

function ListStudySession({
  listNumber,
  words,
  record,
  settings,
  cmuMap,
  onSaveRecord,
  onFinishList,
  onAddHardToSrs,
  onClose,
}: {
  listNumber: number
  words: VocabItem[]
  record: ListProgressRecord
  settings: UserProgress['settings']
  cmuMap: Map<string, string> | null
  onSaveRecord: (next: ListProgressRecord, newlyStudiedDelta: number) => void
  onFinishList: () => void
  onAddHardToSrs: (item: VocabItem) => void
  onClose: () => void
}) {
  const [cursor, setCursor] = useState(Math.min(record.studyCursor, Math.max(0, words.length - 1)))
  const [phase, setPhase] = useState<'study' | 'group-quiz' | 'half-quiz'>(
    record.halfQuizPending ? 'half-quiz' : record.groupQuizPending ? 'group-quiz' : 'study'
  )
  const [quizQueue, setQuizQueue] = useState<VocabItem[]>(() => {
    if (record.groupQuizPending) {
      const groupEnd = Math.min(words.length, Math.max(GROUP_SIZE, record.studyCursor))
      const groupStart = Math.max(0, groupEnd - GROUP_SIZE)
      return shuffleArray(words.slice(groupStart, groupEnd))
    }
    if (record.halfQuizPending) {
      const end = Math.min(words.length, record.studyCursor)
      const start = Math.max(0, end - 50)
      return shuffleArray(words.slice(start, end)).slice(0, 20)
    }
    return []
  })
  const [quizRevealed, setQuizRevealed] = useState(false)
  const [deepWordOpen, setDeepWordOpen] = useState(false)

  const currentWord = words[cursor]

  const wordPrinciples = useMemo(() => {
    if (!currentWord) {
      return {
        syllables: [] as string[],
        boxes: [] as ReturnType<typeof alignOrthographicBoxes>,
        whyLines: [] as { title: string; detail: string }[],
      }
    }
    const arpa = cmuMap?.get(currentWord.word)
    const boxes = alignOrthographicBoxes(currentWord.word, arpa)
    const syls = splitWordIntoSyllables(currentWord.word)
    const whyLines = explainWordOrthography(currentWord.word, boxes, syls, currentWord.rootHint)
    return { syllables: syls, boxes, whyLines }
  }, [currentWord, cmuMap])

  const advanceStudyWord = (markHard: boolean) => {
    if (!currentWord) return
    playGentleChime(markHard ? 'tap' : 'ok', settings.chimeEnabled)

    const nextCursor = cursor + 1
    const hardWords =
      markHard && !record.hardWords.includes(currentWord.word)
        ? [...record.hardWords, currentWord.word]
        : record.hardWords
    const knownWords =
      !markHard && !record.knownWords.includes(currentWord.word)
        ? [...record.knownWords, currentWord.word]
        : record.knownWords

    if (markHard) onAddHardToSrs(currentWord)

    const hitGroupBoundary = nextCursor % GROUP_SIZE === 0 || nextCursor >= words.length
    const nextRec: ListProgressRecord = {
      ...record,
      studyCursor: nextCursor,
      groupQuizPending: hitGroupBoundary,
      halfQuizPending: false,
      hardWords,
      knownWords,
      updatedAt: Date.now(),
    }
    onSaveRecord(nextRec, 1)

    if (hitGroupBoundary) {
      const gStart = Math.max(0, nextCursor - (nextCursor % GROUP_SIZE === 0 ? GROUP_SIZE : nextCursor % GROUP_SIZE))
      setQuizQueue(shuffleArray(words.slice(gStart, nextCursor)))
      setQuizRevealed(false)
      setPhase('group-quiz')
    } else {
      setCursor(nextCursor)
    }
  }

  const handleQuizAnswer = (knew: boolean) => {
    const head = quizQueue[0]
    if (!head) return
    playGentleChime(knew ? 'ok' : 'soft-no', settings.chimeEnabled)
    setQuizRevealed(false)

    if (!knew) {
      // Put missed word back into the queue so you see it again before passing this micro-loop!
      const nextHard = record.hardWords.includes(head.word)
        ? record.hardWords
        : [...record.hardWords, head.word]
      onSaveRecord({ ...record, hardWords: nextHard, updatedAt: Date.now() }, 0)
      onAddHardToSrs(head)
      setQuizQueue([...quizQueue.slice(1), head])
      return
    }

    const remaining = quizQueue.slice(1)
    if (remaining.length > 0) {
      setQuizQueue(remaining)
      return
    }

    // Completed this micro-quiz!
    if (phase === 'group-quiz') {
      const studied = record.studyCursor
      const hitHalf = studied === 50 || studied >= words.length
      if (hitHalf) {
        // Trigger 30-minute Ebbinghaus 50-word rapid recap (hard words prioritized + sample up to 25)
        const halfStart = studied > 50 ? 50 : 0
        const slice = words.slice(halfStart, studied)
        const hardSet = new Set(record.hardWords)
        const hardInHalf = slice.filter((w) => hardSet.has(w.word))
        const others = shuffleArray(slice.filter((w) => !hardSet.has(w.word)))
        const recap = [...hardInHalf, ...others].slice(0, 25)
        onSaveRecord(
          { ...record, groupQuizPending: false, halfQuizPending: true, updatedAt: Date.now() },
          0
        )
        setQuizQueue(recap)
        setPhase('half-quiz')
        return
      }

      // Continue to next 10-word group
      onSaveRecord({ ...record, groupQuizPending: false, updatedAt: Date.now() }, 0)
      setCursor(Math.min(studied, words.length - 1))
      setPhase('study')
    } else if (phase === 'half-quiz') {
      if (record.studyCursor >= words.length) {
        playGentleChime('complete', settings.chimeEnabled)
        onFinishList()
      } else {
        onSaveRecord({ ...record, halfQuizPending: false, updatedAt: Date.now() }, 0)
        setCursor(Math.min(record.studyCursor, words.length - 1))
        setPhase('study')
      }
    }
  }

  return (
    <div className="min-h-full flex flex-col max-w-md mx-auto px-5 safe-top safe-bottom">
      {/* Top progress bar with explicit auto-save badge */}
      <header className="flex items-center gap-3 py-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="退出并保存断点"
          className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all"
            style={{ width: `${Math.min(100, Math.round((record.studyCursor / Math.max(1, words.length)) * 100))}%` }}
          />
        </div>
        <span className="text-[11.5px] font-medium text-[var(--ink-faint)] tabular-nums shrink-0">
          L{listNumber} · {record.studyCursor}/{words.length} · 已存档
        </span>
      </header>

      {/* PHASE A: Fast 10-Word Understanding Pass (Sound + Orthography WHY + Root WHY) */}
      {phase === 'study' && currentWord && (
        <main className="flex-1 flex flex-col justify-between py-2 pb-6 space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                第 {Math.floor(cursor / GROUP_SIZE) + 1} 组 · 第 {(cursor % GROUP_SIZE) + 1}/10 词
              </span>
              <span className="text-[var(--ink-faint)]">{currentWord.tag}</span>
            </div>

            <div className="card-surface p-5 space-y-4">
              {/* Word + Syllables + IPA + Audio */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(currentWord.word, {
                        rate: settings.speechRate,
                        accent: settings.accent,
                        voiceURI: settings.voiceURI,
                      })
                    }
                    className="font-serif-en text-[34px] font-semibold text-[var(--ink)] leading-none text-left active:text-[var(--accent)]"
                  >
                    {currentWord.word}
                  </button>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
                    <span className="text-[var(--warm)] font-medium">{currentWord.ipa}</span>
                    {wordPrinciples.syllables.length > 1 && (
                      <>
                        <span className="text-[var(--ink-faint)]">·</span>
                        <span className="font-serif-en text-[var(--accent)] font-medium">
                          {wordPrinciples.syllables.join(' · ')}
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakText(currentWord.word, {
                      rate: settings.speechRate,
                      accent: settings.accent,
                      voiceURI: settings.voiceURI,
                    })
                  }
                  className="w-11 h-11 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                >
                  <Volume2 className="w-5 h-5" />
                </button>
              </div>

              {/* Clean Chinese Meaning */}
              <div className="pt-2 border-t border-[var(--border)]">
                <div className="text-[16px] font-semibold text-[var(--ink)] leading-snug">
                  {currentWord.zh}
                </div>
              </div>

              {/* Root Etymology Highlight (if available) */}
              {currentWord.rootHint && (
                <div className="soft-surface px-3.5 py-2.5 space-y-0.5">
                  <div className="text-[11px] font-semibold text-[var(--accent)]">词源构义（为什么是这意思）</div>
                  <div className="text-[13px] text-[var(--ink)] leading-relaxed">
                    <ClickableText text={currentWord.rootHint} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                  </div>
                </div>
              )}

              {/* Live Constellation Link (Bridges 100-word drill to Root Family!) */}
              {(() => {
                const kin = findConstellationForWord(currentWord.word)
                if (!kin) return null
                return (
                  <div className="px-3.5 py-2.5 rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-soft)]/50 space-y-1">
                    <div className="text-[11px] font-semibold text-[var(--accent)]">
                      所属词源星系：{kin.root}（{kin.coreImage}）
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {kin.coreMembers
                        .filter((m) => m.word !== currentWord.word)
                        .slice(0, 5)
                        .map((m) => (
                          <button
                            key={m.word}
                            type="button"
                            onClick={() =>
                              speakText(m.word, {
                                rate: settings.speechRate,
                                accent: settings.accent,
                                voiceURI: settings.voiceURI,
                              })
                            }
                            className="font-serif-en text-[11.5px] px-2 py-0.5 rounded bg-[var(--card)] text-[var(--ink)] active:scale-95 transition-transform"
                          >
                            {m.word} <span className="font-sans text-[10px] text-[var(--ink-muted)]">{m.zh.split('；')[0]}</span>
                          </button>
                        ))}
                    </div>
                  </div>
                )
              })()}

              {/* Concise 1-line Orthography WHY */}
              {wordPrinciples.whyLines[0] && (
                <div className="soft-surface px-3.5 py-2.5 space-y-0.5">
                  <div className="text-[11px] font-semibold text-[var(--warm)]">
                    拆读原理 · {wordPrinciples.whyLines[0].title}
                  </div>
                  <div className="text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
                    <ClickableText text={wordPrinciples.whyLines[0].detail} accent={settings.accent} voiceURI={settings.voiceURI} rate={settings.speechRate} />
                  </div>
                </div>
              )}

              {/* Zero-shame in-place deep walkthrough button */}
              <button
                type="button"
                onClick={() => setDeepWordOpen(true)}
                className="w-full py-2 rounded-xl border border-[var(--warm)]/40 bg-[var(--warm-soft)]/50 text-[12.5px] font-medium text-[var(--warm)]"
              >
                这个词没读懂 / 没看懂怎么拆？原地逐格白话深讲 →
              </button>
            </div>

            {deepWordOpen && (
              <WordDeepTutorModal
                word={currentWord.word}
                ipa={currentWord.ipa}
                zh={currentWord.zh}
                syllables={wordPrinciples.syllables}
                boxes={wordPrinciples.boxes}
                rootHint={currentWord.rootHint}
                settings={settings}
                onClose={() => setDeepWordOpen(false)}
              />
            )}

            <p className="text-center text-[11.5px] text-[var(--ink-faint)]">
              杨鹏速刷心法：每词看懂原理 8–12 秒就过，满 10 词立刻做 5 分钟极速再认！
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => advanceStudyWord(true)}
              className="h-12 rounded-xl border border-[var(--warm)]/45 bg-[var(--warm-soft)] text-[var(--warm)] text-[14px] font-medium active:scale-[0.98] transition-transform"
            >
              较难 · 标红多刷
            </button>
            <button
              type="button"
              onClick={() => advanceStudyWord(false)}
              className="h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              看懂了，下一个
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </main>
      )}

      {/* PHASE B & C: 5-Minute 10-Word Micro-Quiz & 30-Minute Half-List Recap */}
      {(phase === 'group-quiz' || phase === 'half-quiz') && quizQueue[0] && (
        <main className="flex-1 flex flex-col justify-between py-2 pb-6 space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between text-[12px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                {phase === 'group-quiz' ? '5 分钟即时再认（遮中文检验）' : '30 分钟半程乱序回扫'}
              </span>
              <span className="text-[var(--ink-faint)] tabular-nums">剩余 {quizQueue.length} 词</span>
            </div>

            <div className="card-surface p-6 text-center space-y-4">
              <div className="text-[11.5px] text-[var(--ink-faint)]">2 秒内想出中文意思（不考拼写，专攻再认速度）</div>
              <button
                type="button"
                onClick={() =>
                  speakText(quizQueue[0].word, {
                    rate: settings.speechRate,
                    accent: settings.accent,
                    voiceURI: settings.voiceURI,
                  })
                }
                className="font-serif-en text-[36px] font-semibold text-[var(--ink)] active:text-[var(--accent)]"
              >
                {quizQueue[0].word}
              </button>
              <div className="flex items-center justify-center gap-2">
                <span className="text-[13.5px] text-[var(--warm)]">{quizQueue[0].ipa}</span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(quizQueue[0].word, {
                      rate: settings.speechRate,
                      accent: settings.accent,
                      voiceURI: settings.voiceURI,
                    })
                  }
                  className="w-8 h-8 rounded-full bg-[var(--card-soft)] text-[var(--accent)] flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {quizRevealed ? (
                <div className="soft-surface p-4 space-y-1.5 text-left">
                  <div className="text-[15.5px] font-semibold text-[var(--ink)]">{quizQueue[0].zh}</div>
                  {quizQueue[0].rootHint && (
                    <div className="text-[12.5px] text-[var(--accent)]">{quizQueue[0].rootHint}</div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setQuizRevealed(true)}
                  className="mx-auto px-4 py-2 rounded-full bg-[var(--card-soft)] text-[13px] text-[var(--ink-muted)]"
                >
                  想好了，核对中文意思
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (!quizRevealed) {
                  setQuizRevealed(true)
                } else {
                  handleQuizAnswer(false)
                }
              }}
              className="h-12 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)] text-[14px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <RotateCcw className="w-4 h-4" />
              {quizRevealed ? '没记住，放回重刷' : '忘了，看一眼'}
            </button>
            <button
              type="button"
              onClick={() => handleQuizAnswer(true)}
              className="h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <Check className="w-4 h-4" />
              一眼认出
            </button>
          </div>
        </main>
      )}
    </div>
  )
}

// ============================================================
// Full-Screen Ebbinghaus Anti-Interference Shuffled Review Session
// ============================================================

function ListReviewSession({
  listNumber,
  words,
  record,
  settings,
  onSaveReviewCursor,
  onCompleteReview,
  onClose,
}: {
  listNumber: number
  words: VocabItem[]
  record: ListProgressRecord
  settings: UserProgress['settings']
  onSaveReviewCursor: (nextCursor: number, missedWord?: string) => void
  onCompleteReview: (missedWords: string[]) => void
  onClose: () => void
}) {
  const wordByKey = useMemo(() => {
    const m = new Map<string, VocabItem>()
    words.forEach((w) => m.set(w.word, w))
    return m
  }, [words])

  const orderedWords = useMemo(() => {
    const order =
      record.reviewOrder && record.reviewOrder.length > 0
        ? record.reviewOrder
        : buildAntiInterferenceReviewOrder(words, record.hardWords, Math.max(1, record.ebbinghausStage))
    return order.map((w) => wordByKey.get(w)).filter((x): x is VocabItem => Boolean(x))
  }, [record.reviewOrder, record.hardWords, record.ebbinghausStage, words, wordByKey])

  const [cursor, setCursor] = useState(Math.min(record.reviewCursor ?? 0, Math.max(0, orderedWords.length - 1)))
  const [revealed, setRevealed] = useState(false)
  const [missed, setMissed] = useState<string[]>([])

  const cur = orderedWords[cursor]
  const stageMeta = EBBINGHAUS_STAGES.find((s) => s.stage === Math.max(1, record.ebbinghausStage))

  const handleGrade = (knew: boolean) => {
    if (!cur) return
    playGentleChime(knew ? 'ok' : 'soft-no', settings.chimeEnabled)
    const nextMissed = knew ? missed : [...missed, cur.word]
    if (!knew) setMissed(nextMissed)
    setRevealed(false)

    const nextIdx = cursor + 1
    if (nextIdx >= orderedWords.length) {
      playGentleChime('complete', settings.chimeEnabled)
      onCompleteReview(nextMissed)
    } else {
      onSaveReviewCursor(nextIdx, knew ? undefined : cur.word)
      setCursor(nextIdx)
    }
  }

  return (
    <div className="min-h-full flex flex-col max-w-md mx-auto px-5 safe-top safe-bottom">
      <header className="flex items-center gap-3 py-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="退出并保存复习断点"
          className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)] shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--warm)] transition-all"
            style={{ width: `${Math.round(((cursor + 1) / Math.max(1, orderedWords.length)) * 100)}%` }}
          />
        </div>
        <span className="text-[11.5px] font-medium text-[var(--ink-faint)] tabular-nums shrink-0">
          {cursor + 1}/{orderedWords.length} · 已存档
        </span>
      </header>

      {cur && (
        <main className="flex-1 flex flex-col justify-between py-2 pb-6 space-y-4">
          <div className="space-y-4">
            <div className="text-center">
              <span className="inline-flex px-3 py-1 rounded-full bg-[var(--warm-soft)] text-[var(--warm)] text-[12px] font-medium">
                List {listNumber} · {stageMeta?.label ?? '乱序防干扰回扫'}
              </span>
            </div>

            <div className="card-surface p-6 text-center space-y-4">
              <button
                type="button"
                onClick={() =>
                  speakText(cur.word, {
                    rate: settings.speechRate,
                    accent: settings.accent,
                    voiceURI: settings.voiceURI,
                  })
                }
                className="font-serif-en text-[36px] font-semibold text-[var(--ink)] active:text-[var(--accent)]"
              >
                {cur.word}
              </button>
              <div className="flex items-center justify-center gap-2">
                <span className="text-[13.5px] text-[var(--warm)]">{cur.ipa}</span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(cur.word, {
                      rate: settings.speechRate,
                      accent: settings.accent,
                      voiceURI: settings.voiceURI,
                    })
                  }
                  className="w-8 h-8 rounded-full bg-[var(--card-soft)] text-[var(--accent)] flex items-center justify-center"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              {revealed ? (
                <div className="soft-surface p-4 text-left space-y-1.5">
                  <div className="text-[15.5px] font-semibold text-[var(--ink)]">{cur.zh}</div>
                  {cur.rootHint && <div className="text-[12.5px] text-[var(--accent)]">{cur.rootHint}</div>}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="mx-auto px-4 py-2 rounded-full bg-[var(--card-soft)] text-[13px] text-[var(--ink-muted)]"
                >
                  核对中文与词源
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (!revealed) setRevealed(true)
                else handleGrade(false)
              }}
              className="h-12 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)] text-[14px] font-medium active:scale-[0.98] transition-transform"
            >
              {revealed ? '还是模糊（记入难词）' : '没想起来'}
            </button>
            <button
              type="button"
              onClick={() => handleGrade(true)}
              className="h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
            >
              <Check className="w-4 h-4" />
              秒认过关
            </button>
          </div>
        </main>
      )}
    </div>
  )
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
