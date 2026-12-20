import { useEffect, useRef, useState } from 'react'
import { Mic, Square, Play, Volume2, RotateCcw } from 'lucide-react'
import { startLocalRecording, speakText, type RecordingSession } from '../utils/audio'
import type { AccentPref } from '../types'

interface ShadowingRecorderProps {
  referenceText: string
  accent: AccentPref
  voiceURI: string
  rate?: number
  compact?: boolean
}

export function ShadowingRecorder({
  referenceText,
  accent,
  voiceURI,
  rate = 0.88,
  compact = false,
}: ShadowingRecorderProps) {
  const [recording, setRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [level, setLevel] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [comparing, setComparing] = useState(false)

  const sessionRef = useRef<RecordingSession | null>(null)
  const rafRef = useRef<number | null>(null)
  const audioElRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  // Clear old recording when reference text changes
  useEffect(() => {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl)
      setAudioUrl(null)
    }
    setError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referenceText])

  const handleToggleRecord = async () => {
    setError(null)
    if (recording && sessionRef.current) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      setRecording(false)
      setLevel(0)
      const url = await sessionRef.current.stop()
      sessionRef.current = null
      if (url) {
        if (audioUrl) URL.revokeObjectURL(audioUrl)
        setAudioUrl(url)
      }
      return
    }

    try {
      const session = await startLocalRecording()
      sessionRef.current = session
      setRecording(true)
      const loop = () => {
        if (!sessionRef.current) return
        setLevel(sessionRef.current.getLevel())
        rafRef.current = requestAnimationFrame(loop)
      }
      rafRef.current = requestAnimationFrame(loop)
    } catch (e) {
      setError(e instanceof Error ? e.message : '无法开启麦克风，请检查 iPhone Safari 麦克风权限')
    }
  }

  const playMine = () => {
    if (!audioUrl) return
    if (!audioElRef.current) {
      audioElRef.current = new Audio(audioUrl)
    } else {
      audioElRef.current.src = audioUrl
    }
    audioElRef.current.play().catch(() => {})
  }

  const compareNativeThenMine = () => {
    if (!audioUrl) return
    setComparing(true)
    speakText(referenceText, {
      rate,
      accent,
      voiceURI,
      onEnd: () => {
        window.setTimeout(() => {
          playMine()
          setComparing(false)
        }, 260)
      },
    })
  }

  return (
    <div className={compact ? 'space-y-2' : 'soft-surface p-3.5 space-y-2.5'}>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleToggleRecord}
          className="pill-btn inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium"
          style={{
            backgroundColor: recording ? 'var(--danger)' : 'var(--accent)',
            color: '#fff',
          }}
        >
          {recording ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-3.5 h-3.5" />}
          {recording ? '停止录音' : audioUrl ? '重新跟读' : '本地录音跟读'}
        </button>

        {audioUrl && !recording && (
          <>
            <button
              type="button"
              onClick={playMine}
              className="pill-btn inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              <Play className="w-3.5 h-3.5" />
              听我的发音
            </button>
            <button
              type="button"
              onClick={compareNativeThenMine}
              disabled={comparing}
              className="pill-btn inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium"
              style={{ backgroundColor: 'var(--warm-soft)', color: 'var(--warm)' }}
            >
              <Volume2 className="w-3.5 h-3.5" />
              {comparing ? '原声对比中…' : '原声 → 我的对比'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (audioUrl) URL.revokeObjectURL(audioUrl)
                setAudioUrl(null)
              }}
              aria-label="清除录音"
              className="pill-btn p-2 rounded-full"
              style={{ color: 'var(--ink-muted)' }}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {recording && (
        <div className="flex items-center gap-2 pt-1">
          <span className="text-[11px]" style={{ color: 'var(--danger)' }}>
            正在本地录制（不上传云端）
          </span>
          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
            <div
              className="h-full rounded-full transition-all duration-75"
              style={{
                width: `${Math.max(10, Math.round(level * 100))}%`,
                backgroundColor: 'var(--danger)',
              }}
            />
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs leading-relaxed" style={{ color: 'var(--danger)' }}>
          {error}
        </p>
      )}
    </div>
  )
}
