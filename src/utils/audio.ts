import type { AccentPref, AmbientSound } from '../types'

// ============================================================
// 1. iOS 18 / iPhone 16 Offline-First Speech Synthesis Engine
// ============================================================

export interface VoiceOption {
  voiceURI: string
  name: string
  lang: string
  localService: boolean
  qualityScore: number
}

const PREMIUM_VOICE_KEYWORDS = [
  'premium',
  'enhanced',
  'siri',
  'ava',
  'zoe',
  'allison',
  'samantha',
  'nicky',
  'aaron',
  'evan',
  'daniel',
  'arthur',
  'serena',
  'stephanie',
  'martha',
  'natural',
  'aria',
  'jenny',
]

function scoreVoice(v: SpeechSynthesisVoice, accent: AccentPref): number {
  const lang = (v.lang || '').toLowerCase()
  const name = (v.name || '').toLowerCase()
  if (!lang.startsWith('en')) return -100

  let score = 0
  if (lang === accent.toLowerCase()) score += 40
  else if (lang.startsWith(accent.slice(0, 2).toLowerCase())) score += 15

  if (v.localService) score += 25 // Prefer 100% offline iOS local voices

  for (let i = 0; i < PREMIUM_VOICE_KEYWORDS.length; i++) {
    if (name.includes(PREMIUM_VOICE_KEYWORDS[i])) {
      score += 35 - i
      break
    }
  }
  if (name.includes('compact') || name.includes('espeak')) score -= 15
  return score
}

export function getEnglishVoices(accent: AccentPref = 'en-US'): VoiceOption[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const raw = window.speechSynthesis.getVoices() || []
  return raw
    .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
    .map((v) => ({
      voiceURI: v.voiceURI,
      name: v.name,
      lang: v.lang,
      localService: v.localService,
      qualityScore: scoreVoice(v, accent),
    }))
    .sort((a, b) => b.qualityScore - a.qualityScore)
}

function resolveVoice(accent: AccentPref, preferredURI?: string): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const raw = window.speechSynthesis.getVoices() || []
  if (preferredURI) {
    const exact = raw.find((v) => v.voiceURI === preferredURI)
    if (exact) return exact
  }
  const ranked = raw
    .filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'))
    .sort((a, b) => scoreVoice(b, accent) - scoreVoice(a, accent))
  return ranked[0] || null
}

let speakTimer: number | null = null

export function stopSpeaking(): void {
  if (speakTimer !== null) {
    window.clearTimeout(speakTimer)
    speakTimer = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore iOS quirks
    }
  }
}

export function speakText(
  text: string,
  options?: {
    rate?: number
    accent?: AccentPref
    voiceURI?: string
    onEnd?: () => void
  }
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onEnd?.()
    return
  }
  const clean = text.replace(/[‿·•]/g, ' ').trim()
  if (!clean) {
    options?.onEnd?.()
    return
  }

  stopSpeaking()

  const run = () => {
    const utter = new SpeechSynthesisUtterance(clean)
    const accent = options?.accent ?? 'en-US'
    utter.lang = accent
    utter.rate = Math.min(1.3, Math.max(0.45, options?.rate ?? 0.9))
    utter.pitch = 1.0
    const v = resolveVoice(accent, options?.voiceURI)
    if (v) utter.voice = v
    if (options?.onEnd) {
      utter.onend = options.onEnd
      utter.onerror = options.onEnd
    }
    try {
      window.speechSynthesis.speak(utter)
    } catch {
      options?.onEnd?.()
    }
  }

  // Slight defer avoids iOS Safari silently dropping utterances after cancel()
  speakTimer = window.setTimeout(run, 30)
}

export function speakSpelledOut(
  word: string,
  options?: { accent?: AccentPref; voiceURI?: string }
): void {
  const letters = word
    .replace(/[^a-zA-Z]/g, '')
    .split('')
    .join(', ')
  if (!letters) return
  speakText(`${letters}. ${word}`, {
    rate: 0.72,
    accent: options?.accent,
    voiceURI: options?.voiceURI,
  })
}

// ============================================================
// 2. Pure Offline Web Audio Calm Chimes & Ambient Soundscape
// ============================================================

let sharedCtx: AudioContext | null = null

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return null
  if (!sharedCtx) {
    sharedCtx = new Ctx()
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

export function playGentleChime(kind: 'tap' | 'ok' | 'complete' | 'soft-no', enabled = true): void {
  if (!enabled) return
  const ctx = getAudioCtx()
  if (!ctx) return

  const now = ctx.currentTime
  const notes =
    kind === 'complete'
      ? [523.25, 659.25, 783.99]
      : kind === 'ok'
        ? [523.25, 659.25]
        : kind === 'soft-no'
          ? [311.13, 277.18]
          : [440]

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + idx * 0.08)
    gain.gain.setValueAtTime(0.0001, now + idx * 0.08)
    gain.gain.exponentialRampToValueAtTime(kind === 'tap' ? 0.03 : 0.055, now + idx * 0.08 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + (kind === 'tap' ? 0.12 : 0.35))
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + idx * 0.08)
    osc.stop(now + idx * 0.08 + 0.4)
  })
}

class AmbientEngine {
  private nodes: AudioNode[] = []
  private stopFns: (() => void)[] = []
  private current: AmbientSound = 'off'

  setMode(mode: AmbientSound): void {
    if (mode === this.current) return
    this.stop()
    this.current = mode
    if (mode === 'off') return

    const ctx = getAudioCtx()
    if (!ctx) return

    const master = ctx.createGain()
    master.gain.setValueAtTime(0.001, ctx.currentTime)
    master.gain.linearRampToValueAtTime(mode === 'hum' ? 0.035 : 0.06, ctx.currentTime + 1.2)
    master.connect(ctx.destination)
    this.nodes.push(master)

    if (mode === 'rain' || mode === 'ocean') {
      // Synthesize 4-second looping pink-ish noise buffer completely offline
      const sampleRate = ctx.sampleRate
      const length = sampleRate * 4
      const buffer = ctx.createBuffer(1, length, sampleRate)
      const data = buffer.getChannelData(0)
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.96900 * b2 + white * 0.1538520
        b3 = 0.86650 * b3 + white * 0.3104856
        b4 = 0.55000 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.0168980
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045
        b6 = white * 0.115926
      }

      const src = ctx.createBufferSource()
      src.buffer = buffer
      src.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = mode === 'rain' ? 'bandpass' : 'lowpass'
      filter.frequency.value = mode === 'rain' ? 900 : 320
      filter.Q.value = mode === 'rain' ? 0.6 : 0.9

      if (mode === 'ocean') {
        const lfo = ctx.createOscillator()
        const lfoGain = ctx.createGain()
        lfo.frequency.value = 0.12 // Calm slow wave breath
        lfoGain.gain.value = 180
        lfo.connect(lfoGain)
        lfoGain.connect(filter.frequency)
        lfo.start()
        this.stopFns.push(() => {
          try { lfo.stop() } catch {}
        })
        this.nodes.push(lfo, lfoGain)
      }

      src.connect(filter)
      filter.connect(master)
      src.start()
      this.stopFns.push(() => {
        try { src.stop() } catch {}
      })
      this.nodes.push(src, filter)
    } else if (mode === 'hum') {
      // Warm calm meditative harmonic pad (C3 + G3)
      for (const freq of [130.81, 196.0, 261.63]) {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sine'
        osc.frequency.value = freq
        g.gain.value = freq === 130.81 ? 0.5 : 0.25
        osc.connect(g)
        g.connect(master)
        osc.start()
        this.stopFns.push(() => {
          try { osc.stop() } catch {}
        })
        this.nodes.push(osc, g)
      }
    }
  }

  stop(): void {
    this.stopFns.forEach((fn) => fn())
    this.stopFns = []
    this.nodes.forEach((n) => {
      try { n.disconnect() } catch {}
    })
    this.nodes = []
    this.current = 'off'
  }
}

export const ambientEngine = new AmbientEngine()

// ============================================================
// 3. Offline Local Shadowing Recorder (iOS Safari + Desktop)
// ============================================================

export interface RecordingSession {
  stop: () => Promise<string | null>
  getLevel: () => number
}

export async function startLocalRecording(): Promise<RecordingSession> {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('当前环境不支持麦克风录音（iPhone 需通过 HTTPS 或添加到主屏幕后使用）')
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

  // Choose iOS-compatible MIME type
  const candidates = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', '']
  let mimeType = ''
  if (typeof MediaRecorder !== 'undefined') {
    for (const c of candidates) {
      if (!c || MediaRecorder.isTypeSupported(c)) {
        mimeType = c
        break
      }
    }
  }

  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
  const chunks: BlobPart[] = []
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data)
  }

  // Optional RMS level meter
  let analyser: AnalyserNode | null = null
  let levelData: Uint8Array<ArrayBuffer> | null = null
  const ctx = getAudioCtx()
  let micSource: MediaStreamAudioSourceNode | null = null
  if (ctx) {
    micSource = ctx.createMediaStreamSource(stream)
    analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    micSource.connect(analyser)
    levelData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount))
  }

  recorder.start()

  return {
    getLevel: () => {
      if (!analyser || !levelData) return 0
      analyser.getByteTimeDomainData(levelData)
      let sum = 0
      for (let i = 0; i < levelData.length; i++) {
        const v = (levelData[i] - 128) / 128
        sum += v * v
      }
      return Math.min(1, Math.sqrt(sum / levelData.length) * 3.5)
    },
    stop: () =>
      new Promise((resolve) => {
        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop())
          try { micSource?.disconnect() } catch {}
          if (chunks.length === 0) {
            resolve(null)
            return
          }
          const blob = new Blob(chunks, { type: mimeType || 'audio/mp4' })
          resolve(URL.createObjectURL(blob))
        }
        try {
          recorder.stop()
        } catch {
          stream.getTracks().forEach((t) => t.stop())
          resolve(null)
        }
      }),
  }
}
