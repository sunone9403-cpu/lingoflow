import { useEffect, useRef, useState } from 'react'
import { X, Download, Upload, Volume2 } from 'lucide-react'
import type { AccentPref, AmbientSound, ThemeMode, UserProgress, UserSettings } from '../types'
import { getEnglishVoices, speakText, type VoiceOption } from '../utils/audio'
import { exportProgressJson, parseImportedProgress } from '../utils/storage'

interface SettingsModalProps {
  open: boolean
  progress: UserProgress
  onClose: () => void
  onUpdateSettings: (patch: Partial<UserSettings>) => void
  onImportProgress: (next: UserProgress) => void
}

export function SettingsModal({
  open,
  progress,
  onClose,
  onUpdateSettings,
  onImportProgress,
}: SettingsModalProps) {
  const [voices, setVoices] = useState<VoiceOption[]>([])
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const { settings } = progress

  useEffect(() => {
    if (!open) return
    const load = () => setVoices(getEnglishVoices(settings.accent))
    load()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = load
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
    setStatusMsg('已导出本地学习备份。')
  }

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const next = parseImportedProgress(text)
      onImportProgress(next)
      setStatusMsg('已成功恢复学习进度与作品集。')
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : '导入失败，请确认文件格式。')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[var(--bg)] border-t sm:border border-[var(--border-strong)] rounded-t-3xl sm:rounded-3xl max-h-[86vh] overflow-y-auto p-5 safe-bottom space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="eyebrow">PREFERENCES</p>
            <h2 className="text-[18px] font-semibold text-[var(--ink)]">阅读与声音设置</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭设置"
            className="w-9 h-9 rounded-full bg-[var(--card)] border border-[var(--border)] flex items-center justify-center text-[var(--ink-muted)]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme */}
        <div className="space-y-2">
          <div className="text-[13px] font-medium text-[var(--ink)]">纸面主题</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'paper' as ThemeMode, label: '宣纸暖白' },
                { id: 'sage' as ThemeMode, label: '护眼松烟' },
                { id: 'night' as ThemeMode, label: '深夜静读' },
              ]
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`h-10 rounded-xl border text-[13px] font-medium ${
                  settings.theme === t.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Relaxing offline ambient sound */}
        <div className="space-y-2">
          <div className="text-[13px] font-medium text-[var(--ink)]">离线放松背景音（助专注）</div>
          <div className="grid grid-cols-4 gap-1.5">
            {(
              [
                { id: 'off' as AmbientSound, label: '关闭' },
                { id: 'rain' as AmbientSound, label: '细雨' },
                { id: 'ocean' as AmbientSound, label: '海浪' },
                { id: 'hum' as AmbientSound, label: '暖调' },
              ]
            ).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onUpdateSettings({ ambient: a.id })}
                className={`h-9 rounded-xl border text-[12.5px] font-medium ${
                  settings.ambient === a.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        {/* Accent & Voice */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[var(--ink)]">iPhone 离线人声与语速</span>
            <button
              type="button"
              onClick={() =>
                speakText('Soft light shines across the quiet room.', {
                  rate: settings.speechRate,
                  accent: settings.accent,
                  voiceURI: settings.voiceURI,
                })
              }
              className="inline-flex items-center gap-1 text-[12px] text-[var(--accent)] font-medium"
            >
              <Volume2 className="w-3.5 h-3.5" />
              试听
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'en-US' as AccentPref, label: '美式英语 en-US' },
                { id: 'en-GB' as AccentPref, label: '英式英语 en-GB' },
              ]
            ).map((ac) => (
              <button
                key={ac.id}
                type="button"
                onClick={() => onUpdateSettings({ accent: ac.id, voiceURI: '' })}
                className={`h-9 rounded-xl border text-[12.5px] font-medium ${
                  settings.accent === ac.id
                    ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-[var(--border)] bg-[var(--card)] text-[var(--ink-muted)]'
                }`}
              >
                {ac.label}
              </button>
            ))}
          </div>

          {voices.length > 0 && (
            <select
              value={settings.voiceURI}
              onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
              className="w-full h-10 px-3 rounded-xl bg-[var(--card)] border border-[var(--border)] text-[13px] text-[var(--ink)] focus:outline-none"
            >
              <option value="">自动选择最自然离线人声</option>
              {voices.slice(0, 14).map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang}){v.localService ? ' · 离线' : ''}
                </option>
              ))}
            </select>
          )}

          <div className="flex items-center gap-3 pt-1">
            <span className="text-[12px] text-[var(--ink-muted)] shrink-0">
              语速 {settings.speechRate.toFixed(2)}×
            </span>
            <input
              type="range"
              min={0.65}
              max={1.15}
              step={0.05}
              value={settings.speechRate}
              onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
              className="flex-1 accent-[var(--accent)]"
            />
          </div>
          <p className="text-[11.5px] text-[var(--ink-faint)] leading-relaxed">
            小贴士：在 iPhone「设置 → 辅助功能 → 朗读内容 → 声音 → 英语」下载免费增强版 Ava 或 Daniel，离线朗读接近真人。
          </p>
        </div>

        {/* Backup & Restore */}
        <div className="space-y-2 pt-2 border-t border-[var(--border)]">
          <div className="text-[13px] font-medium text-[var(--ink)]">本地进度备份（完全离线私密）</div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="h-10 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] text-[13px] font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4 text-[var(--accent)]" />
              导出备份
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="h-10 rounded-xl bg-[var(--card)] border border-[var(--border-strong)] text-[13px] font-medium text-[var(--ink)] inline-flex items-center justify-center gap-1.5"
            >
              <Upload className="w-4 h-4 text-[var(--warm)]" />
              恢复进度
            </button>
          </div>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
          {statusMsg && <p className="text-[12px] text-[var(--accent)]">{statusMsg}</p>}
        </div>
      </div>
    </div>
  )
}
