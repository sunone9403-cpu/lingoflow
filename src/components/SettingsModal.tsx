import { useEffect, useRef, useState } from 'react'
import { X, Volume2, Download, Upload, Smartphone, CheckCircle2 } from 'lucide-react'
import { getEnglishVoices, speakText, type VoiceOption } from '../utils/audio'
import { exportProgressJson, parseImportedProgress } from '../utils/storage'
import type {
  AccentPref,
  FocusGoal,
  LearningProfile,
  ThemeMode,
  UserProgress,
  UserSettings,
  WeakSpot,
} from '../types'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
  progress: UserProgress
  cmuCount: number
  swActive: boolean
  onUpdateSettings: (patch: Partial<UserSettings>) => void
  onUpdateProfile: (patch: Partial<LearningProfile>) => void
  onImportProgress: (imported: UserProgress) => void
}

export function SettingsModal({
  open,
  onClose,
  progress,
  cmuCount,
  swActive,
  onUpdateSettings,
  onUpdateProfile,
  onImportProgress,
}: SettingsModalProps) {
  const [voices, setVoices] = useState<VoiceOption[]>([])
  const [statusMsg, setStatusMsg] = useState('')
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const { settings, profile } = progress

  const toggleGoal = (goal: FocusGoal) => {
    const exists = profile.focusGoals.includes(goal)
    const next = exists
      ? profile.focusGoals.filter((g) => g !== goal)
      : [...profile.focusGoals, goal]
    if (next.length > 0) onUpdateProfile({ focusGoals: next })
  }

  const toggleWeak = (spot: WeakSpot) => {
    const exists = profile.weakSpots.includes(spot)
    const next = exists
      ? profile.weakSpots.filter((w) => w !== spot)
      : [...profile.weakSpots, spot]
    onUpdateProfile({ weakSpots: next })
  }

  useEffect(() => {
    if (!open) return
    const refresh = () => setVoices(getEnglishVoices(settings.accent))
    refresh()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = refresh
    }
  }, [open, settings.accent])

  if (!open) return null

  const handleExport = () => {
    const json = exportProgressJson(progress)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `lingoflow-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatusMsg('备份文件已导出，可保存到 iPhone「文件」App 或 iCloud。')
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const txt = await file.text()
      const parsed = parseImportedProgress(txt)
      onImportProgress(parsed)
      setStatusMsg('学习进度、词本与个人作品本已成功恢复！')
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : '导入失败，请检查文件格式。')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      style={{ backgroundColor: 'rgba(12, 18, 16, 0.55)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl p-5 space-y-5 safe-bottom"
        style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow">PERSONALIZATION &amp; SYSTEM</p>
            <h2 className="text-lg font-semibold mt-0.5">定制方案与偏好</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pill-btn p-2 rounded-full"
            style={{ backgroundColor: 'var(--card)', color: 'var(--ink-muted)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Deep Chinese-Native Learning Profile */}
        <div className="card-surface p-4 space-y-3.5">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
              当前真实起点
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['alphabet', '26字母起步'],
                  ['basic-words', '认少量单词'],
                  ['simple-sentences', '可读简单句'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateProfile({ startLevel: id })}
                  className="pill-btn py-2 rounded-xl text-xs font-medium"
                  style={{
                    backgroundColor: profile.startLevel === id ? 'var(--accent)' : 'var(--card-soft)',
                    color: profile.startLevel === id ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
              主攻方向（多选 · 动态调整首页任务）
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['phonics', '见词拼读'],
                  ['accent', '中文口音纠偏'],
                  ['logic', '底层语法逻辑'],
                  ['speaking', '母语开口'],
                  ['essay', '英文写文章'],
                  ['poetry', '英文写诗'],
                ] as [FocusGoal, string][]
              ).map(([id, label]) => {
                const active = profile.focusGoals.includes(id)
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleGoal(id)}
                    className="pill-btn px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--card-soft)',
                      color: active ? 'var(--accent-ink)' : 'var(--ink-muted)',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
              中文母语重点纠偏项
            </label>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['vowels', '长短元音不分'],
                  ['ending-e', '词尾爱拖“鹅”'],
                  ['th-v-r', '咬舌th/咬唇v'],
                  ['chinglish', '中式直译腔'],
                  ['articles-tense', '冠词与时态'],
                  ['long-sentences', '长难句卡壳'],
                ] as [WeakSpot, string][]
              ).map(([id, label]) => {
                const active = profile.weakSpots.includes(id)
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => toggleWeak(id)}
                    className="pill-btn px-3 py-1.5 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: active ? 'var(--warm-soft)' : 'var(--card-soft)',
                      color: active ? 'var(--warm)' : 'var(--ink-muted)',
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold" style={{ color: 'var(--ink)' }}>
              每日轻松节奏
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([5, 10, 20] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    onUpdateProfile({ dailyMinutes: mins })
                    onUpdateSettings({ dailyGoalCards: mins === 5 ? 6 : mins === 10 ? 10 : 18 })
                  }}
                  className="pill-btn py-2 rounded-xl text-xs font-medium"
                  style={{
                    backgroundColor: profile.dailyMinutes === mins ? 'var(--accent)' : 'var(--card-soft)',
                    color: profile.dailyMinutes === mins ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  }}
                >
                  {mins} 分钟/天
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <label className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            护眼色调
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['paper', '暖纸日间'],
                ['sage', '护眼青岚'],
                ['night', '静夜深色'],
              ] as [ThemeMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ theme: id })}
                className="pill-btn py-2.5 rounded-xl text-xs font-semibold"
                style={{
                  backgroundColor: settings.theme === id ? 'var(--accent)' : 'var(--card)',
                  color: settings.theme === id ? 'var(--accent-ink)' : 'var(--ink)',
                  border: '1px solid var(--border)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Accent & Voice */}
        <div className="space-y-2.5">
          <label className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            离线朗读口音与 iPhone 16 语音引擎
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['en-US', '美式英语 (en-US)'],
                ['en-GB', '英式英语 (en-GB)'],
              ] as [AccentPref, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ accent: id, voiceURI: '' })}
                className="pill-btn py-2 rounded-xl text-xs font-semibold"
                style={{
                  backgroundColor: settings.accent === id ? 'var(--accent)' : 'var(--card)',
                  color: settings.accent === id ? 'var(--accent-ink)' : 'var(--ink)',
                  border: '1px solid var(--border)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <select
              value={settings.voiceURI}
              onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
              className="flex-1 px-3 py-2.5 rounded-xl text-xs outline-none"
              style={{
                backgroundColor: 'var(--card)',
                border: '1px solid var(--border)',
                color: 'var(--ink)',
              }}
            >
              <option value="">自动优选本机最高品质英文语音</option>
              {voices.slice(0, 25).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang}){v.localService ? ' · 离线' : ''}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                speakText('Quiet morning light gently wakes the mind.', {
                  rate: settings.speechRate,
                  accent: settings.accent,
                  voiceURI: settings.voiceURI,
                })
              }
              className="pill-btn px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Volume2 className="w-3.5 h-3.5" /> 试听
            </button>
          </div>

          <div className="soft-surface p-3 text-[11px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            <strong style={{ color: 'var(--accent)' }}>iPhone 16 真人级离线音质秘籍：</strong>
            打开 iPhone「设置 → 辅助功能 → 朗读内容 → 声音 → 英语」，免费下载{' '}
            <strong>Ava (优化)</strong>、<strong>Samantha (优化)</strong> 或英音{' '}
            <strong>Daniel (优化)</strong>，本软件会自动优先调用，飞行模式下也是播音员质感！
          </div>
        </div>

        {/* Speech rate & daily goal */}
        <div className="card-surface p-3.5 space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span>默认语速</span>
              <span className="font-mono font-semibold">{settings.speechRate.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.1}
              step={0.04}
              value={settings.speechRate}
              onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
              className="w-full accent-emerald-700"
            />
          </div>
          <div className="flex items-center justify-between text-xs pt-1">
            <span>轻柔提示音效</span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ chimeEnabled: !settings.chimeEnabled })}
              className="pill-btn px-3 py-1 rounded-full font-semibold"
              style={{
                backgroundColor: settings.chimeEnabled ? 'var(--accent)' : 'var(--card-soft)',
                color: settings.chimeEnabled ? 'var(--accent-ink)' : 'var(--ink-muted)',
              }}
            >
              {settings.chimeEnabled ? '已开启' : '已静音'}
            </button>
          </div>
        </div>

        {/* Offline & iPhone Install Guide */}
        <div className="card-surface p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--accent)' }}>
            <Smartphone className="w-4 h-4" />
            iPhone 16 永久离线安装状态
          </div>
          <div className="flex items-center gap-1.5 text-[11px]" style={{ color: 'var(--ink-muted)' }}>
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
            <span>
              离线内核：{swActive ? 'Service Worker 已激活（可飞行模式运行）' : '本地静态包已就绪'} · 词库{' '}
              {cmuCount.toLocaleString()} 词
            </span>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
            在 iPhone 16 的 <strong>Safari</strong> 打开链接 → 点底部中间「分享」图标 → 选{' '}
            <strong>「添加到主屏幕」</strong> → 点右上角「添加」。从此桌面直接全屏打开，断网永久免费使用、永不过期。
          </p>
        </div>

        {/* JSON Backup / Restore */}
        <div className="space-y-2">
          <label className="text-xs font-semibold" style={{ color: 'var(--ink-muted)' }}>
            进度与作品本备份（防换机或清缓存）
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="pill-btn py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Download className="w-3.5 h-3.5" /> 导出 JSON 备份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="pill-btn py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5"
              style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
            >
              <Upload className="w-3.5 h-3.5" /> 导入恢复备份
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
          {statusMsg && (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--accent)' }}>
              {statusMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
