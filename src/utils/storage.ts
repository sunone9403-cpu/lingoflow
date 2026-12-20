import type { LearningProfile, UserProgress, UserSettings } from '../types'
import { createSrsCard } from './srs'
import { STARTER_CUSTOM_PASSAGES } from '../data/chineseCustomData'

const STORAGE_KEY = 'lingoflow_progress_v1'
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
  dailyGoalCards: 10,
  relaxBreathPrompt: true,
}

const STARTER_WORDS = [
  'light', 'time', 'make', 'mind', 'flow', 'rain', 'night', 'home', 'word', 'read',
]

export const DEFAULT_PROFILE: LearningProfile = {
  startLevel: 'alphabet',
  focusGoals: ['phonics', 'accent', 'logic', 'essay', 'poetry'],
  weakSpots: ['vowels', 'ending-e', 'chinglish'],
  dailyMinutes: 10,
}

export function createDefaultProgress(): UserProgress {
  const deck: UserProgress['srsDeck'] = {}
  for (const w of STARTER_WORDS) {
    deck[w] = createSrsCard(w)
  }
  return {
    completedPhonics: [],
    completedLogic: [],
    completedShadowing: [],
    completedRehab: [],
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
        title: '晨光试笔（示例俳句）',
        content: 'Quiet morning light\nSoftly wakes the sleeping words\nNow my voice begins',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
    customPassages: [...STARTER_CUSTOM_PASSAGES],
    profile: { ...DEFAULT_PROFILE },
    settings: { ...DEFAULT_SETTINGS },
  }
}

function normalizeProgress(raw: Partial<UserProgress>): UserProgress {
  const base = createDefaultProgress()
  const today = todayDateStr()
  const merged: UserProgress = {
    ...base,
    ...raw,
    settings: { ...DEFAULT_SETTINGS, ...(raw.settings ?? {}) },
    profile: { ...DEFAULT_PROFILE, ...(raw.profile ?? {}) },
    srsDeck: raw.srsDeck && Object.keys(raw.srsDeck).length > 0 ? raw.srsDeck : base.srsDeck,
    notebook: Array.isArray(raw.notebook) ? raw.notebook : base.notebook,
    customPassages:
      Array.isArray(raw.customPassages) && raw.customPassages.length > 0
        ? raw.customPassages
        : base.customPassages,
    completedPhonics: Array.isArray(raw.completedPhonics) ? raw.completedPhonics : [],
    completedLogic: Array.isArray(raw.completedLogic) ? raw.completedLogic : [],
    completedShadowing: Array.isArray(raw.completedShadowing) ? raw.completedShadowing : [],
    completedRehab: Array.isArray(raw.completedRehab) ? raw.completedRehab : [],
    studyDays: Array.isArray(raw.studyDays) ? raw.studyDays : [],
  }
  if (merged.lastStudyDate !== today) {
    merged.reviewedToday = 0
    merged.lastStudyDate = today
  }
  return merged
}

// Mirror writes to both localStorage (sync instant load) & IndexedDB (durable on iOS PWA)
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
    if (raw) {
      return normalizeProgress(JSON.parse(raw))
    }
  } catch {
    // fall through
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
      version: 1,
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
    throw new Error('备份文件格式不对，请选择语脉导出的 JSON 备份文件。')
  }
  return normalizeProgress(payload)
}
