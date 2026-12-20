import { useMemo } from 'react'
import {
  Volume2,
  CloudRain,
  Waves,
  CircleDot,
  VolumeX,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react'
import { CORE_LEXICON } from '../data/coreLexicon'
import { PHONICS_LESSONS } from '../data/phonicsLessons'
import { LOGIC_LESSONS } from '../data/logicLessons'
import { PHONETIC_REHAB_DRILLS } from '../data/chineseCustomData'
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
  const { profile } = progress
  const dueCount = useMemo(() => getDueCards(progress.srsDeck).length, [progress.srsDeck])

  const nextPhonics =
    PHONICS_LESSONS.find((l) => !progress.completedPhonics.includes(l.id)) ?? PHONICS_LESSONS[0]
  const nextLogic =
    LOGIC_LESSONS.find((l) => !progress.completedLogic.includes(l.id)) ?? LOGIC_LESSONS[0]
  const nextRehab =
    PHONETIC_REHAB_DRILLS.find((d) => !progress.completedRehab.includes(d.id)) ?? PHONETIC_REHAB_DRILLS[0]

  const currentStageNum =
    progress.completedPhonics.length < 3
      ? 1
      : progress.completedPhonics.length < 8 || progress.completedLogic.length < 4
        ? 2
        : progress.completedLogic.length < 9
          ? 3
          : 4

  const stages = [
    { n: 1, code: '01', name: '声音启蒙', sub: 'alphabet' },
    { n: 2, code: '02', name: '拼读骨架', sub: 'phonics' },
    { n: 3, code: '03', name: '词根流利', sub: 'roots' },
    { n: 4, code: '04', name: '母语诗文', sub: 'shadowing' },
  ]

  // Word of the day — pick from A0/A1 first when user is at Stage 1
  const wordOfDay = useMemo(() => {
    const pool =
      currentStageNum === 1
        ? CORE_LEXICON.filter((w) => w.level === 'A0' || w.level === 'A1')
        : CORE_LEXICON
    const dayNum = Math.floor(Date.now() / (24 * 60 * 60 * 1000))
    return pool[dayNum % pool.length]
  }, [currentStageNum])

  const goalPct = Math.min(100, Math.round((progress.reviewedToday / Math.max(1, dailyGoalCards)) * 100))

  const dateLabel = useMemo(() => {
    const d = new Date()
    return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase()
  }, [])

  const hour = new Date().getHours()
  const greeting =
    hour < 6 ? '夜深了，放慢呼吸' : hour < 12 ? '早安，轻声启程' : hour < 18 ? '午后片刻沉淀' : '晚安，平静收尾'

  // Tailor today's queue based on Chinese-native profile & current stage
  const customTasks = useMemo(() => {
    const list: {
      num: string
      kicker: string
      title: string
      meta: string
      action: () => void
    }[] = []

    if (progress.completedPhonics.length === 0) {
      list.push({
        num: '01',
        kicker: '心法先行 · 拒绝死背',
        title: '5 大母语学习法与四阶路线图',
        meta: '3 分钟先建立底层方法',
        action: () => onNavigate('learn', 'method'),
      })
    }

    list.push({
      num: list.length === 0 ? '01' : '02',
      kicker: currentStageNum === 1 ? '基础起手 · 声音解码' : `拼读进阶 · 第 ${nextPhonics.step} 课`,
      title:
        progress.completedPhonics.length === 0
          ? '26 字母本音板：分清字母名与拼读音'
          : nextPhonics.title,
      meta: `${progress.completedPhonics.length}/${PHONICS_LESSONS.length} 课`,
      action: () =>
        onNavigate('learn', progress.completedPhonics.length === 0 ? 'alphabet' : 'phonics'),
    })

    if (profile.focusGoals.includes('accent') || profile.weakSpots.includes('vowels') || profile.weakSpots.includes('ending-e')) {
      list.push({
        num: `0${list.length + 1}`,
        kicker: '中文母语专属纠偏',
        title: nextRehab.title.replace(/^死穴 \d+：/, ''),
        meta: `已攻克 ${progress.completedRehab.length}/${PHONETIC_REHAB_DRILLS.length}`,
        action: () => onNavigate('learn', 'chinese'),
      })
    }

    list.push({
      num: `0${list.length + 1}`,
      kicker: `底层逻辑 · 第 ${nextLogic.step} 课`,
      title: nextLogic.title,
      meta: `${progress.completedLogic.length}/${LOGIC_LESSONS.length} 课`,
      action: () => onNavigate('learn', 'logic'),
    })

    list.push({
      num: `0${list.length + 1}`,
      kicker: '主动轻回想 · 遗忘曲线',
      title: dueCount > 0 ? `复习 ${dueCount} 个到期词卡` : '今日词卡已清零，可扩充新阶词包',
      meta: `今日 ${progress.reviewedToday}/${dailyGoalCards}`,
      action: () => onNavigate('review'),
    })

    if (profile.focusGoals.includes('essay') || profile.focusGoals.includes('poetry')) {
      list.push({
        num: `0${list.length + 1}`,
        kicker: '输出工坊 · 文章与诗歌',
        title: currentStageNum === 1 ? '写 1～2 句 4 词极简英文破冰' : '写一段随笔或三行 5-7-5 俳句',
        meta: `${progress.notebook.length} 篇作品`,
        action: () => onNavigate('write'),
      })
    }

    return list.slice(0, 5)
  }, [progress, currentStageNum, nextPhonics, nextLogic, nextRehab, dueCount, dailyGoalCards, profile, onNavigate])

  const ambientModes: { id: AmbientSound; label: string; icon: typeof VolumeX }[] = [
    { id: 'off', label: '静音', icon: VolumeX },
    { id: 'rain', label: '细雨', icon: CloudRain },
    { id: 'ocean', label: '微澜', icon: Waves },
    { id: 'hum', label: '静心', icon: CircleDot },
  ]

  return (
    <div className="space-y-6 pb-8">
      {/* Editorial Header */}
      <header className="flex items-end justify-between gap-3 pt-1">
        <div>
          <p className="eyebrow">{dateLabel} · LINGOFLOW</p>
          <h1 className="text-[26px] font-semibold tracking-tight leading-tight mt-1">{greeting}</h1>
        </div>
        <button
          type="button"
          onClick={onOpenSettings}
          className="pill-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium"
          style={{
            backgroundColor: 'var(--card)',
            border: '1px solid var(--border)',
            color: 'var(--ink)',
          }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>定制与设置</span>
        </button>
      </header>

      {/* Hero Stage & Rhythm Card */}
      <section className="card-surface p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="eyebrow">CHINESE → NATIVE PATH</p>
            <h2 className="text-base font-semibold tracking-tight">
              第 {currentStageNum} 阶 · {stages[currentStageNum - 1].name}
            </h2>
            <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              中文母语定制 · 每日 {profile.dailyMinutes} 分钟轻节奏 · 已同行 {progress.studyDays.length} 天
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('learn', 'method')}
            className="pill-btn shrink-0 text-xs font-medium px-2.5 py-1.5 rounded-lg"
            style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
          >
            方法总纲
          </button>
        </div>

        {/* 4-Stage Clean Stepper */}
        <div className="grid grid-cols-4 gap-1.5">
          {stages.map((st) => {
            const active = st.n === currentStageNum
            const passed = st.n < currentStageNum
            return (
              <button
                key={st.n}
                type="button"
                onClick={() => onNavigate(st.n === 4 ? 'write' : 'learn', st.sub)}
                className="pill-btn py-2 px-2 rounded-xl text-left transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--accent)'
                    : passed
                      ? 'var(--accent-soft)'
                      : 'var(--card-soft)',
                  color: active ? 'var(--accent-ink)' : passed ? 'var(--accent)' : 'var(--ink-muted)',
                }}
              >
                <div className="text-[10px] font-mono opacity-75">{st.code}</div>
                <div className="text-[11px] font-semibold mt-0.5 truncate">{st.name}</div>
              </button>
            )
          })}
        </div>

        {/* Subtle Daily Hairline Progress */}
        <div className="space-y-1.5 pt-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span style={{ color: 'var(--ink-muted)' }}>今日轻复习进度</span>
            <span className="tabular-nums font-medium" style={{ color: 'var(--ink)' }}>
              {progress.reviewedToday} / {dailyGoalCards}
            </span>
          </div>
          <div className="h-[3px] rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-subtle)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.max(4, goalPct)}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </div>
      </section>

      {/* Today's Customized Queue — Clean Apple Grouped Inset List */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <span className="eyebrow">TODAY&apos;S CUSTOM PLAN</span>
          <button
            type="button"
            onClick={() => onNavigate('learn', 'chinese')}
            className="text-xs font-medium"
            style={{ color: 'var(--accent)' }}
          >
            中文母语纠偏馆 →
          </button>
        </div>

        <div className="grouped-list">
          {customTasks.map((task) => (
            <button
              key={task.num + task.title}
              type="button"
              onClick={task.action}
              className="grouped-row pill-btn w-full px-4 py-3.5 text-left flex items-center justify-between gap-3"
            >
              <div className="flex items-baseline gap-3 min-w-0">
                <span className="font-mono text-xs tabular-nums shrink-0" style={{ color: 'var(--ink-faint)' }}>
                  {task.num}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-medium" style={{ color: 'var(--accent)' }}>
                    {task.kicker}
                  </div>
                  <div className="text-sm font-medium truncate mt-0.5">{task.title}</div>
                  <div className="text-[11px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                    {task.meta}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" strokeWidth={1.6} style={{ color: 'var(--ink-faint)' }} />
            </button>
          ))}
        </div>
      </section>

      {/* Literary Bookplate: Word of the Day */}
      <section className="card-surface p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <span className="eyebrow">WORD OF THE DAY · {wordOfDay.level}</span>
          <button
            type="button"
            onClick={() => onOpenWordInDecoder(wordOfDay.word)}
            className="text-xs font-medium"
            style={{ color: 'var(--accent)' }}
          >
            拆解音节
          </button>
        </div>

        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif-en text-[30px] font-normal tracking-tight leading-none">
              {wordOfDay.word}
            </h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="font-mono text-xs" style={{ color: 'var(--ink-muted)' }}>
                {wordOfDay.ipa}
              </span>
              <span style={{ color: 'var(--ink-faint)' }}>·</span>
              <span className="text-xs font-medium">{wordOfDay.zh}</span>
            </div>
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
            aria-label="朗读今日一词"
            className="pill-btn w-10 h-10 rounded-full shrink-0 flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Volume2 className="w-4 h-4" strokeWidth={1.8} />
          </button>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
          {wordOfDay.coreImage}
        </p>

        <div className="pt-3 border-t space-y-1" style={{ borderColor: 'var(--border)' }}>
          <p className="font-serif-en text-[15px] leading-relaxed">{wordOfDay.example}</p>
          <p className="text-xs" style={{ color: 'var(--ink-muted)' }}>
            {wordOfDay.exampleZh}
          </p>
        </div>
      </section>

      {/* Restrained Ambient Soundscape Bar */}
      <section className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <span className="eyebrow">AMBIENT FOCUS</span>
          <span className="text-[11px]" style={{ color: 'var(--ink-faint)' }}>
            纯本地合成 · 离线 {cmuCount > 0 ? `${(cmuCount / 1000).toFixed(0)}k 词库` : '就绪'}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
          {ambientModes.map(({ id, label, icon: Icon }) => {
            const active = ambient === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSetAmbient(id)}
                className="pill-btn py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1"
                style={{
                  backgroundColor: active ? 'var(--card)' : 'transparent',
                  color: active ? 'var(--ink)' : 'var(--ink-muted)',
                  boxShadow: active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                <Icon className="w-3.5 h-3.5" strokeWidth={1.7} />
                {label}
              </button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
