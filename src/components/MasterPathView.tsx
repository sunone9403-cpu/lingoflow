import { useState } from 'react'
import { ArrowRight, Check, ChevronDown, Clock, Compass, HelpCircle, Network, RotateCcw, Sparkles } from 'lucide-react'
import type { MasterLesson, UserProgress } from '../types'
import { MASTER_LESSONS, MASTER_STAGES } from '../data/masterCurriculum'
import { ROOT_CONSTELLATIONS } from '../data/unifiedSystem'
import { daysSinceStart } from '../utils/storage'
import { getDueReviewLists } from '../utils/vocabEngine'
import { SceneArt } from './SceneArt'

interface MasterPathViewProps {
  progress: UserProgress
  onOpenLesson: (lesson: MasterLesson, resetToStart?: boolean) => void
  onOpenTutorForLesson: (lessonId: string) => void
  onJumpToVocab: (mode?: 'constellations' | 'lists') => void
  onOpenGrandTheory: () => void
}

export function MasterPathView({
  progress,
  onOpenLesson,
  onOpenTutorForLesson,
  onJumpToVocab,
  onOpenGrandTheory,
}: MasterPathViewProps) {
  const [showBlueprint, setShowBlueprint] = useState(false)

  const dayNum = daysSinceStart(progress.planStartDate)
  const completedSet = new Set(progress.completedLessons)
  const dueLists = getDueReviewLists(progress.vocab)
  const unresolvedConfusions = Object.values(progress.confusedRecords).filter((c) => !c.resolved)

  // Resume exact paused lesson first; otherwise recommend next incomplete lesson in strict prerequisite order
  const pausedLesson = progress.lastActiveLessonId
    ? MASTER_LESSONS.find(
        (l) =>
          l.id === progress.lastActiveLessonId &&
          !completedSet.has(l.id) &&
          Boolean(progress.lessonCheckpoints[l.id])
      )
    : undefined

  const nextLesson =
    pausedLesson ??
    MASTER_LESSONS.find((l) => !completedSet.has(l.id)) ??
    MASTER_LESSONS[MASTER_LESSONS.length - 1]

  const checkpoint = progress.lessonCheckpoints[nextLesson.id]
  const hasResume = Boolean(checkpoint && checkpoint.stepIdx > 0 && !completedSet.has(nextLesson.id))

  const masteredWords = progress.vocab.masteredTotal
  const pct30 = Math.min(100, Math.round((masteredWords / 3000) * 100))
  const pct90 = Math.min(100, Math.round((masteredWords / 9000) * 100))

  return (
    <div className="space-y-5 pb-8">
      {/* Editorial 180-Day Header */}
      <div className="flex items-end justify-between px-1">
        <div>
          <p className="eyebrow">DAY {dayNum} · 180-DAY BLUEPRINT</p>
          <h1 className="mt-1 text-[23px] font-semibold tracking-tight text-[var(--ink)]">
            底层原理 × 渐进路线
          </h1>
        </div>
        <div className="text-right">
          <div className="text-[13px] font-semibold text-[var(--accent)] tabular-nums">
            {progress.completedLessons.length} / {MASTER_LESSONS.length} 课
          </div>
          <div className="text-[11px] text-[var(--ink-faint)] tabular-nums">
            已推进 {masteredWords} 词
          </div>
        </div>
      </div>

      {/* Compact 30 / 90 / 180 Day Milestone Progress Card */}
      <section className="card-surface p-4 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="soft-surface px-2 py-2.5">
            <div className="text-[10.5px] font-medium text-[var(--warm)]">30 天目标</div>
            <div className="text-[13px] font-semibold text-[var(--ink)] mt-0.5">写信 · 读原著</div>
            <div className="text-[11px] text-[var(--ink-faint)] mt-0.5 tabular-nums">{pct30}%（3千词）</div>
          </div>
          <div className="soft-surface px-2 py-2.5">
            <div className="text-[10.5px] font-medium text-[var(--accent)]">90 天目标</div>
            <div className="text-[13px] font-semibold text-[var(--ink)] mt-0.5">冲刺专八线</div>
            <div className="text-[11px] text-[var(--ink-faint)] mt-0.5 tabular-nums">{pct90}%（9千词）</div>
          </div>
          <div className="soft-surface px-2 py-2.5">
            <div className="text-[10.5px] font-medium text-[var(--ink-muted)]">180 天目标</div>
            <div className="text-[13px] font-semibold text-[var(--ink)] mt-0.5">母语级 · 文学</div>
            <div className="text-[11px] text-[var(--ink-faint)] mt-0.5">美学 · 诗文</div>
          </div>
        </div>

        {/* Unified Grand Theory 1-tap portal + Daily dual-track */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenGrandTheory}
            className="px-3 py-2.5 rounded-xl bg-[var(--warm-soft)] text-left active:scale-[0.98] transition-transform"
          >
            <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--warm)]">
              <Sparkles className="w-3.5 h-3.5" />
              总纲与动手实验
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">四大总律 · 7大交互实验</div>
          </button>

          <button
            type="button"
            onClick={() => onJumpToVocab('constellations')}
            className="px-3 py-2.5 rounded-xl bg-[var(--accent-soft)] text-left active:scale-[0.98] transition-transform"
          >
            <div className="inline-flex items-center gap-1 text-[12px] font-semibold text-[var(--accent)]">
              <Network className="w-3.5 h-3.5" />
              词源星系 {progress.masteredConstellations.length}/{ROOT_CONSTELLATIONS.length}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">记 1 根裂变 20 词</div>
          </button>
        </div>

        {/* Today's dual-track quick action: 100-word/day sync */}
        <button
          type="button"
          onClick={() => onJumpToVocab('lists')}
          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--card-soft)] border border-[var(--border)] flex items-center justify-between text-left active:scale-[0.99] transition-transform"
        >
          <div>
            <div className="text-[13px] font-semibold text-[var(--ink)]">
              今日百词轨道：{progress.vocab.todayStudiedCount} / {progress.vocab.dailyTarget} 词
            </div>
            <div className="text-[11.5px] text-[var(--ink-muted)] mt-0.5">
              {dueLists.length > 0
                ? `有 ${dueLists.length} 个旧 List 到期复习（杨鹏法则：复习优先于新词）`
                : `当前进行到 List ${progress.vocab.activeListNumber} · 自动断点续背`}
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-[var(--accent)] shrink-0" />
        </button>
      </section>

      {/* Unresolved Confusion Points Review Box (Never forgets what confused you!) */}
      {unresolvedConfusions.length > 0 && (
        <section className="card-surface p-4 border-l-4 border-l-[var(--warm)] space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--warm)]">
            <HelpCircle className="w-4 h-4" />
            你标记过「没懂」的卡点（{unresolvedConfusions.length} 项待攻克）
          </div>
          <div className="space-y-1.5">
            {unresolvedConfusions.slice(0, 4).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => c.lessonId && onOpenTutorForLesson(c.lessonId)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--warm-soft)]/55 flex items-center justify-between text-left text-[12.5px] text-[var(--ink)]"
              >
                <span className="truncate pr-2">{c.title}</span>
                <span className="text-[11.5px] text-[var(--warm)] font-medium shrink-0">去深讲 →</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Hero Card: Exact Resume or Next Prerequisite Lesson */}
      <section className="card-surface overflow-hidden">
        <div className="px-5 pt-3.5 pb-2 bg-[var(--card-soft)]/55 border-b border-[var(--border)]">
          <SceneArt scene={nextLesson.scene} className="w-full h-24" />
        </div>
        <div className="p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
              第 {nextLesson.number} 课 · {nextLesson.dayRange}
            </span>
            <span className="inline-flex items-center gap-1 text-[12px] text-[var(--ink-faint)]">
              <Clock className="w-3.5 h-3.5" />
              约 {nextLesson.minutes} 分钟
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-[11.5px] font-medium text-[var(--warm)]">{nextLesson.masterMethod}</div>
            <h2 className="text-[18.5px] font-semibold text-[var(--ink)] leading-snug">
              {nextLesson.title}
            </h2>
            <p className="text-[13px] text-[var(--ink-muted)] leading-relaxed">
              {nextLesson.subtitle}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => onOpenLesson(nextLesson, false)}
              className="flex-1 h-12 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] text-[14.5px] font-medium flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              {hasResume
                ? `继续上次进度（第 ${checkpoint.stepIdx + 1}/${nextLesson.steps.length} 节）`
                : completedSet.has(nextLesson.id)
                  ? `重温第 ${nextLesson.number} 课`
                  : `进入第 ${nextLesson.number} 课`}
              <ArrowRight className="w-4 h-4" />
            </button>
            {hasResume && (
              <button
                type="button"
                onClick={() => onOpenLesson(nextLesson, true)}
                aria-label="从头开始本课"
                className="w-12 h-12 rounded-xl border border-[var(--border-strong)] bg-[var(--card)] text-[var(--ink-muted)] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Collapsible Master Method & Realistic 180-Day Plan Note */}
      <div className="card-surface overflow-hidden">
        <button
          type="button"
          onClick={() => setShowBlueprint((v) => !v)}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left"
        >
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink)]">
            <Compass className="w-4 h-4 text-[var(--warm)]" />
            名师底层体系与 30 / 90 / 180 天真实执行规划
          </span>
          <ChevronDown
            className={`w-4 h-4 text-[var(--ink-faint)] transition-transform ${showBlueprint ? 'rotate-180' : ''}`}
          />
        </button>
        {showBlueprint && (
          <div className="px-4 pb-4 pt-2 border-t border-[var(--border)] space-y-2.5 text-[12.5px] text-[var(--ink-muted)] leading-relaxed">
            <div>
              <strong className="text-[var(--ink)]">一阶（Day 1–7）· 赖世雄语音 + 历史正字法</strong>：先彻底讲清「为什么这么读、为什么这样拆」，绝不在学语法前考句子填空。同步每天 100 词（700 词）。
            </div>
            <div>
              <strong className="text-[var(--ink)]">二阶（Day 8–16）· 旋元佑《语法俱乐部》</strong>：用五大句型 + 时态二维矩阵 + 三大从句 + 非谓语一次性搭完英语骨架（累计 1,600 词）。
            </div>
            <div>
              <strong className="text-[var(--ink)]">三阶（Day 17–30）· 30 天写信与看懂英文书</strong>：累计攻下 3,000 核心高频词（覆盖原版书约 90% 词次），开始英文写信与顺流精读。需每日投入约 2.5 小时。
            </div>
            <div>
              <strong className="text-[var(--ink)]">四阶（Day 31–90）· 90 天冲刺专八线</strong>：杨鹏法滚动推进至 9,000–10,000 词，叠加钱歌川/思果翻译转换与专八长难句手术（需每日 3–4 小时高强度投入）。
            </div>
            <div>
              <strong className="text-[var(--ink)]">五阶（Day 91–180）· 文学美学与准母语精进</strong>：余光中/思果视角剖析中英「建筑 vs 水墨」美学差异，深度精读莎士比亚、弗罗斯特、奥威尔并坚持英文创作。
            </div>
          </div>
        )}
      </div>

      {/* 5-Stage Strict Prerequisite Curriculum List */}
      <div className="space-y-5">
        {MASTER_STAGES.map((stage) => {
          const stageLessons = MASTER_LESSONS.filter((l) => l.stage === stage.id)
          const stageDone = stageLessons.filter((l) => completedSet.has(l.id)).length
          return (
            <div key={stage.id} className="space-y-2.5">
              <div className="px-1 space-y-0.5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-[14.5px] font-semibold text-[var(--ink)]">{stage.name}</h3>
                  <span className="text-[11px] font-medium text-[var(--warm)]">{stage.dayRange}</span>
                </div>
                <p className="text-[12px] text-[var(--ink-muted)] leading-relaxed">{stage.desc}</p>
                <div className="flex items-center justify-between text-[11px] text-[var(--ink-faint)] pt-0.5">
                  <span>{stage.vocabTarget}</span>
                  <span>
                    {stageDone}/{stageLessons.length} 课
                  </span>
                </div>
              </div>

              <div className="grouped-list divide-y divide-[var(--border)]">
                {stageLessons.map((lesson) => {
                  const isDone = completedSet.has(lesson.id)
                  const cp = progress.lessonCheckpoints[lesson.id]
                  const inProgress = !isDone && Boolean(cp && cp.stepIdx > 0)
                  const isCurrent = lesson.id === nextLesson.id

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => onOpenLesson(lesson, false)}
                      className="w-full px-4 py-3.5 flex items-center gap-3.5 text-left active:bg-[var(--card-soft)] transition-colors"
                    >
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[13px] font-semibold ${
                          isDone
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : isCurrent || inProgress
                              ? 'bg-[var(--warm-soft)] text-[var(--warm)] border border-[var(--warm)]/40'
                              : 'bg-[var(--card-soft)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" /> : lesson.number}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-medium text-[var(--ink)] leading-snug">
                          {lesson.title}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-[var(--ink-faint)]">
                          <span>{lesson.dayRange}</span>
                          <span>·</span>
                          <span className="truncate">{lesson.masterMethod}</span>
                          {inProgress && cp && (
                            <span className="text-[var(--warm)] font-medium">
                              · 停在第 {cp.stepIdx + 1}/{lesson.steps.length} 节
                            </span>
                          )}
                        </div>
                      </div>

                      <ArrowRight className="w-4 h-4 text-[var(--ink-faint)] shrink-0" />
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
