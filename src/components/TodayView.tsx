import { useMemo } from 'react'
import {
  Volume2,
  CloudRain,
  Waves,
  Sparkles,
  VolumeX,
  ArrowRight,
  SlidersHorizontal,
  Feather,
  BookOpen,
  Search,
  RefreshCw,
  Lightbulb,
} from 'lucide-react'
import { CORE_LEXICON } from '../data/coreLexicon'
import { PHONICS_LESSONS } from '../data/phonicsLessons'
import { LOGIC_LESSONS } from '../data/logicLessons'
import { getDueCards } from '../utils/srs'
import { speakText } from '../utils/audio'
import type { AmbientSound, UserProgress } from '../types'

interface TodayViewProps {
  progress: UserProgress
  cmuCount: number
  onNavigate: (tab: 'today' | 'decode' | 'learn' | 'write' | 'review', sub?: string) => void
  onSetAmbient: (mode: AmbientSound) => void
  onOpenSettings: () => void
  onOpenWordInDecoder: (word: string) => void
}

export function TodayView({
  progress,
  cmuCount,
  onNavigate,
  onSetAmbient,
  onOpenSettings,
  onOpenWordInDecoder,
}: TodayViewProps) {
  const { accent, voiceURI, speechRate, ambient, dailyGoalCards } = progress.settings
  const dueCount = useMemo(() => getDueCards(progress.srsDeck).length, [progress.srsDeck])

  const nextPhonics =
    PHONICS_LESSONS.find((l) => !progress.completedPhonics.includes(l.id)) ?? PHONICS_LESSONS[0]
  const nextLogic =
    LOGIC_LESSONS.find((l) => !progress.completedLogic.includes(l.id)) ?? LOGIC_LESSONS[0]

  // Deterministic "Word of the Day" based on calendar date
  const wordOfDay = useMemo(() => {
    const dayNum = Math.floor(Date.now() / (24 * 60 * 60 * 1000))
    return CORE_LEXICON[dayNum % CORE_LEXICON.length]
  }, [])

  const goalPct = Math.min(100, Math.round((progress.reviewedToday / Math.max(1, dailyGoalCards)) * 100))

  const ambientModes: { id: AmbientSound; label: string; icon: typeof VolumeX }[] = [
    { id: 'off', label: '静音', icon: VolumeX },
    { id: 'rain', label: '轻雨', icon: CloudRain },
    { id: 'ocean', label: '微澜', icon: Waves },
    { id: 'hum', label: '静心', icon: Sparkles },
  ]

  // Compute progressive stage (1 = 26 letters/A0, 2 = Phonics+Logic foundation, 3 = Roots+Flow, 4 = Native mastery)
  const currentStageNum =
    progress.completedPhonics.length < 3
      ? 1
      : progress.completedPhonics.length < 8 || progress.completedLogic.length < 4
        ? 2
        : progress.completedLogic.length < 9
          ? 3
          : 4

  const stageLabels = [
    { n: 1, name: '1 声音启蒙', desc: '26字母 → 简单3字母直拼' },
    { n: 2, name: '2 拼读骨架', desc: '音节切分 → 基础句型逻辑' },
    { n: 3, name: '3 词根流利', desc: '词根成网 → 连读与写短文' },
    { n: 4, name: '4 母语诗文', desc: '细腻语感 → 散文与写诗' },
  ]

  const hour = new Date().getHours()
  const greeting =
    hour < 6 ? '夜深了，放慢呼吸' : hour < 12 ? '早安，轻轻松松开始' : hour < 18 ? '午安，偷闲学十分钟' : '晚安，在静谧里沉淀'

  return (
    <div className="space-y-4 pb-6">
      {/* Top Serene Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
            语脉 · LingoFlow · 完全离线免费
          </p>
          <h1 className="text-2xl font-semibold tracking-tight mt-0.5">{greeting}</h1>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="打开设置"
          className="pill-btn p-2.5 rounded-2xl"
          style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)', color: 'var(--ink)' }}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Prominent Anti-Rote Method Banner */}
      <button
        type="button"
        onClick={() => onNavigate('learn', 'method')}
        className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3 border-l-4"
        style={{ borderLeftColor: 'var(--warm)' }}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center"
            style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
          >
            <Lightbulb className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold" style={{ color: 'var(--warm)' }}>
              先看这里 · 拒绝死记硬背的 5 大核心方法
            </div>
            <p className="text-xs mt-0.5 leading-snug" style={{ color: 'var(--ink-muted)' }}>
              声音切块、画面词根网、3 秒轻回想、乐高语序、大师仿写 + 4 阶段路线图
            </p>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--warm)' }} />
      </button>

      {/* Progressive 4-Stage Ladder (Simple -> Hard) */}
      <div className="card-surface p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
            循序渐进阶梯（当前：第 {currentStageNum} 阶 · 从简单到困难）
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {stageLabels.map((st) => {
            const active = st.n === currentStageNum
            const passed = st.n < currentStageNum
            return (
              <button
                key={st.n}
                type="button"
                onClick={() =>
                  onNavigate(
                    st.n === 4 ? 'write' : 'learn',
                    st.n === 1 ? 'alphabet' : st.n === 2 ? 'phonics' : st.n === 3 ? 'roots' : undefined
                  )
                }
                className="pill-btn p-2 rounded-xl text-left space-y-0.5"
                style={{
                  backgroundColor: active
                    ? 'var(--accent)'
                    : passed
                      ? 'var(--accent-soft)'
                      : 'var(--card-soft)',
                  color: active ? 'var(--accent-ink)' : passed ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                <div className="text-[11px] font-bold leading-tight">{st.name}</div>
                <div className="text-[9px] leading-tight opacity-85">{st.desc}</div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Relaxing Ambient Soundscape Bar */}
      <div className="card-surface p-3.5 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium" style={{ color: 'var(--ink-muted)' }}>
            放松氛围音（本地合成 · 帮大脑进入记忆心流）
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {ambientModes.map(({ id, label, icon: Icon }) => {
            const active = ambient === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSetAmbient(id)}
                className="pill-btn py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--card-soft)',
                  color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                }}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Gentle Daily Progress Card (Zero Streak Guilt) */}
      <div className="card-surface p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--accent)' }}>
              今日轻松节拍（不催促、无惩罚）
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-muted)' }}>
              累计同行 {progress.studyDays.length} 天 · 拼读 {progress.completedPhonics.length}/{PHONICS_LESSONS.length} · 逻辑{' '}
              {progress.completedLogic.length}/{LOGIC_LESSONS.length}
            </p>
          </div>
          <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>
            {progress.reviewedToday}/{dailyGoalCards} 词
          </span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--card-soft)' }}>
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${Math.max(6, goalPct)}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>
      </div>

      {/* Today's 4-Step Gentle Loop (From 26 Letters -> Native Writing & Poetry) */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-semibold px-1" style={{ color: 'var(--ink-muted)' }}>
          今日推荐 10 分钟微循环（按顺序点即可）
        </h2>

        {/* Step 1: 26 Letters or Next Phonics */}
        <button
          type="button"
          onClick={() =>
            onNavigate('learn', progress.completedPhonics.length === 0 ? 'alphabet' : 'phonics')
          }
          className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
            >
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold" style={{ color: 'var(--warm)' }}>
                ① 见词能拼能读 · 3 分钟
              </div>
              <div className="text-sm font-semibold truncate mt-0.5">
                {progress.completedPhonics.length === 0
                  ? '从 26 字母本音板起步（打通发音地基）'
                  : `第 ${nextPhonics.step} 课：${nextPhonics.title}`}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
        </button>

        {/* Step 2: Underlying Logic */}
        <button
          type="button"
          onClick={() => onNavigate('learn', 'logic')}
          className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                ② 吃透底层逻辑 · 3 分钟
              </div>
              <div className="text-sm font-semibold truncate mt-0.5">
                逻辑 {nextLogic.step}：{nextLogic.title}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
        </button>

        {/* Step 3: Gentle SRS Review */}
        <button
          type="button"
          onClick={() => onNavigate('review')}
          className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
                ③ 遗忘曲线复习 · 2 分钟
              </div>
              <div className="text-sm font-semibold truncate mt-0.5">
                {dueCount > 0 ? `今日有 ${dueCount} 个词等你轻松过一遍` : '今日复习已清零 · 可按级扩充新词'}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
        </button>

        {/* Step 4: Write / Poetry */}
        <button
          type="button"
          onClick={() => onNavigate('write')}
          className="pill-btn card-surface w-full p-4 text-left flex items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center"
              style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
            >
              <Feather className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-semibold" style={{ color: 'var(--warm)' }}>
                ④ 写一句英文或三行俳句 · 2 分钟
              </div>
              <div className="text-sm font-semibold truncate mt-0.5">
                离线文章体检 + 11.7 万词真押韵诗社
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-muted)' }} />
        </button>
      </div>

      {/* Serene Word of the Day Card */}
      <div className="card-surface p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold" style={{ color: 'var(--warm)' }}>
            今日一词 · 感受英语画面感
          </span>
          <button
            type="button"
            onClick={() => onOpenWordInDecoder(wordOfDay.word)}
            className="pill-btn inline-flex items-center gap-1 text-xs font-medium"
            style={{ color: 'var(--accent)' }}
          >
            <Search className="w-3.5 h-3.5" /> 深度拆解
          </button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif-en text-2xl font-bold">{wordOfDay.word}</span>
              <span className="font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                {wordOfDay.ipa}
              </span>
            </div>
            <p className="text-sm font-semibold mt-0.5">{wordOfDay.zh}</p>
          </div>
          <button
            type="button"
            onClick={() =>
              speakText(`${wordOfDay.word}. ${wordOfDay.example}`, {
                rate: speechRate,
                accent,
                voiceURI,
              })
            }
            className="pill-btn p-3 rounded-full shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            aria-label="朗读今日一词"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          {wordOfDay.coreImage}
        </p>
        <div className="soft-surface p-3 space-y-0.5">
          <p className="font-serif-en text-sm leading-relaxed">{wordOfDay.example}</p>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {wordOfDay.exampleZh}
          </p>
        </div>
      </div>

      {/* Compact Offline Status Footer */}
      <p className="text-center text-[11px] pt-1" style={{ color: 'var(--ink-muted)' }}>
        本机离线引擎已就绪 · {cmuCount > 0 ? `${cmuCount.toLocaleString()} 词本地真音标库` : '离线规则引擎'} · 零广告零费用
      </p>
    </div>
  )
}
