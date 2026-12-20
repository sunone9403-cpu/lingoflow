import type { UserProgress, UserSettings } from '../types'
import { createSrsCard } from './srs'

const STORAGE_KEY = 'lingoflow_progress_v2'
const LEGACY_V1_KEY = 'lingoflow_progress_v1'
const DB_NAME = 'lingoflow_idb'
const STORE_NAME = 'kv'

export function todayDateStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'paper',
  accent: 'en-US',
  voiceURI: '',
  speechRate: 0.88,
  ambient: 'off',
  chimeEnabled: true,
}

const STARTER_WORDS: { word: string; zh: string; note: string; example: string }[] = [
  { word: 'light', zh: '光；点亮；轻盈的', note: '3 个音盒 [l][igh][t]，gh 静音', example: 'Soft light fills the room.' },
  { word: 'time', zh: '时间；时刻', note: '哑音 e 把 i 拉长读 /aɪ/', example: 'Take your time and breathe.' },
  { word: 'make', zh: '做出；让…发生', note: '哑音 e 把 a 拉长读 /eɪ/', example: 'I make tea every morning.' },
  { word: 'home', zh: '家；归属之地', note: '哑音 e 把 o 拉长读 /oʊ/', example: 'Walk slowly back home.' },
  { word: 'quiet', zh: '安静的；沉静的', note: 'qu 连体读 /kw/，双音节 qui-et', example: 'A quiet night calms the mind.' },
  { word: 'night', zh: '夜晚', note: '同 light 词族：n + igh + t', example: 'The stars shine bright at night.' },
]

export function createDefaultProgress(): UserProgress {
  const deck: UserProgress['srsDeck'] = {}
  for (const w of STARTER_WORDS) {
    const card = createSrsCard(w.word, w.zh, w.note)
    card.customExample = w.example
    deck[w.word] = card
  }
  return {
    completedUnits: [],
    reviewedToday: 0,
    lastStudyDate: todayDateStr(),
    totalReviews: 0,
    totalWordsDecoded: 0,
    studyDays: [],
    srsDeck: deck,
    notebook: [
      {
        id: 'welcome-haiku',
        type: 'poem',
        poetryForm: 'haiku',
        title: '窗边微光（示例俳句 5-7-5）',
        content: 'Quiet morning light\nSoftly wakes the sleeping words\nNow my voice begins',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
    settings: { ...DEFAULT_SETTINGS },
  }
}

function normalizeProgress(raw: Partial<UserProgress> & Record<string, unknown>): UserProgress {
  const base = createDefaultProgress()
  const today = todayDateStr()

  const rawSettings = (raw.settings ?? {}) as Partial<UserSettings>
  const merged: UserProgress = {
    completedUnits: Array.isArray(raw.completedUnits) ? raw.completedUnits : [],
    reviewedToday: typeof raw.reviewedToday === 'number' ? raw.reviewedToday : 0,
    lastStudyDate: typeof raw.lastStudyDate === 'string' ? raw.lastStudyDate : today,
    totalReviews: typeof raw.totalReviews === 'number' ? raw.totalReviews : 0,
    totalWordsDecoded: typeof raw.totalWordsDecoded === 'number' ? raw.totalWordsDecoded : 0,
    studyDays: Array.isArray(raw.studyDays) ? raw.studyDays : [],
    srsDeck: raw.srsDeck && Object.keys(raw.srsDeck).length > 0 ? raw.srsDeck : base.srsDeck,
    notebook:
      Array.isArray(raw.notebook) && raw.notebook.length > 0
        ? (raw.notebook as UserProgress['notebook']).map((n) => ({
            ...n,
            type: n.type === 'poem' ? 'poem' : 'essay',
            poetryForm: n.poetryForm === 'haiku' || n.poetryForm === 'quatrain' ? n.poetryForm : 'free',
          }))
        : base.notebook,
    settings: {
      theme: rawSettings.theme ?? DEFAULT_SETTINGS.theme,
      accent: rawSettings.accent ?? DEFAULT_SETTINGS.accent,
      voiceURI: rawSettings.voiceURI ?? DEFAULT_SETTINGS.voiceURI,
      speechRate: typeof rawSettings.speechRate === 'number' ? rawSettings.speechRate : DEFAULT_SETTINGS.speechRate,
      ambient: rawSettings.ambient ?? DEFAULT_SETTINGS.ambient,
      chimeEnabled: typeof rawSettings.chimeEnabled === 'boolean' ? rawSettings.chimeEnabled : DEFAULT_SETTINGS.chimeEnabled,
    },
  }

  if (merged.lastStudyDate !== today) {
    merged.reviewedToday = 0
    merged.lastStudyDate = today
  }
  return merged
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null)
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME)
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export function loadProgressSync(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return normalizeProgress(JSON.parse(raw))
    // Migrate notebook & settings gracefully from v1 if present on user's iPhone
    const legacy = localStorage.getItem(LEGACY_V1_KEY)
    if (legacy) {
      const parsed = JSON.parse(legacy)
      return normalizeProgress({
        srsDeck: parsed?.srsDeck,
        notebook: parsed?.notebook,
        settings: parsed?.settings,
        studyDays: parsed?.studyDays,
        totalReviews: parsed?.totalReviews,
        totalWordsDecoded: parsed?.totalWordsDecoded,
      })
    }
  } catch {
    // ignore corrupted storage
  }
  return createDefaultProgress()
}

export async function loadProgressFromIdb(): Promise<UserProgress | null> {
  const db = await openDb()
  if (!db) return null
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(STORAGE_KEY)
      req.onsuccess = () => {
        if (req.result) resolve(normalizeProgress(req.result))
        else resolve(null)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // ignore quota errors
  }
  openDb().then((db) => {
    if (!db) return
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).put(progress, STORAGE_KEY)
    } catch {
      // ignore
    }
  })
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(
    {
      app: 'LingoFlow',
      version: 2,
      exportedAt: new Date().toISOString(),
      progress,
    },
    null,
    2
  )
}

export function parseImportedProgress(jsonText: string): UserProgress {
  const parsed = JSON.parse(jsonText)
  const payload = parsed?.progress ?? parsed
  if (!payload || typeof payload !== 'object' || !('srsDeck' in payload)) {
    throw new Error('备份文件格式不对，请选择语脉导出的 JSON 文件。')
  }
  return normalizeProgress(payload)
}
