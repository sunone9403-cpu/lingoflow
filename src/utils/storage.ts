import type { UserProgress, UserSettings, VocabEngineState } from '../types'
import { createSrsCard } from './srs'

const STORAGE_KEY = 'lingoflow_progress_v3'
const LEGACY_V2_KEY = 'lingoflow_progress_v2'
const DB_NAME = 'lingoflow_idb'
const STORE_NAME = 'kv'

export function todayDateStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function daysSinceStart(startDateStr: string): number {
  const start = new Date(`${startDateStr}T00:00:00`)
  const now = new Date(`${todayDateStr()}T00:00:00`)
  const diff = Math.floor((now.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
  return Math.max(1, diff + 1)
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'paper',
  accent: 'en-US',
  voiceURI: '',
  speechRate: 0.88,
  ambient: 'off',
  chimeEnabled: true,
}

export function createDefaultVocabState(): VocabEngineState {
  return {
    dailyTarget: 100,
    activeListNumber: 1,
    lists: {},
    masteredTotal: 0,
    todayStudiedCount: 0,
    todayReviewedCount: 0,
    lastVocabDate: todayDateStr(),
  }
}

export function createDefaultProgress(): UserProgress {
  const today = todayDateStr()
  const starterDeck: UserProgress['srsDeck'] = {
    evidence: {
      ...createSrsCard('evidence', '证据；根据；迹象', '拉丁词根 vid/vis(看见) + e-(出来) → 让人一眼看见的东西'),
      customExample: 'Clear evidence supports your conclusion.',
    },
    light: {
      ...createSrsCard('light', '光；轻的；点亮', '古英语历史静音 gh 拉长 i → [l][igh][t]'),
      customExample: 'Morning light falls across the desk.',
    },
    nature: {
      ...createSrsCard('nature', '自然；本性', 'V·CV 开音节切法 na|ture + 拉丁尾 -ture (/tʃər/)'),
      customExample: 'Nature follows clear underlying laws.',
    },
  }

  return {
    planStartDate: today,
    completedLessons: [],
    masteredConstellations: [],
    confusedRecords: {},
    lessonCheckpoints: {},
    lastActiveLessonId: null,
    vocab: createDefaultVocabState(),
    reviewedToday: 0,
    lastStudyDate: today,
    totalReviews: 0,
    totalWordsDecoded: 0,
    studyDays: [],
    srsDeck: starterDeck,
    notebook: [
      {
        id: 'welcome-letter',
        type: 'letter',
        title: '第 30 天目标范本 · 给远方朋友的一封信',
        content:
          'Dear Alex,\n\nI am writing to share a quiet milestone: after thirty days of focused study, I can finally write to you in English with clear structure.\n\nInstead of memorizing isolated rules, I started from how English sounds and sentences actually work beneath the surface. Every morning feels calmer now.\n\nWarmly,\nMe',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
    ],
    editorDraft: {
      type: 'letter',
      title: '',
      content: '',
    },
    settings: { ...DEFAULT_SETTINGS },
  }
}

function normalizeProgress(raw: Partial<UserProgress> & Record<string, unknown>): UserProgress {
  const base = createDefaultProgress()
  const today = todayDateStr()
  const rawSettings = (raw.settings ?? {}) as Partial<UserSettings>
  const rawVocab = (raw.vocab ?? {}) as Partial<VocabEngineState>

  const vocab: VocabEngineState = {
    dailyTarget:
      rawVocab.dailyTarget === 150 || rawVocab.dailyTarget === 200 ? rawVocab.dailyTarget : 100,
    activeListNumber:
      typeof rawVocab.activeListNumber === 'number' && rawVocab.activeListNumber >= 1
        ? rawVocab.activeListNumber
        : 1,
    lists: rawVocab.lists && typeof rawVocab.lists === 'object' ? rawVocab.lists : {},
    masteredTotal: typeof rawVocab.masteredTotal === 'number' ? rawVocab.masteredTotal : 0,
    todayStudiedCount:
      rawVocab.lastVocabDate === today && typeof rawVocab.todayStudiedCount === 'number'
        ? rawVocab.todayStudiedCount
        : 0,
    todayReviewedCount:
      rawVocab.lastVocabDate === today && typeof rawVocab.todayReviewedCount === 'number'
        ? rawVocab.todayReviewedCount
        : 0,
    lastVocabDate: today,
  }

  const merged: UserProgress = {
    planStartDate: typeof raw.planStartDate === 'string' ? raw.planStartDate : today,
    completedLessons: Array.isArray(raw.completedLessons) ? raw.completedLessons : [],
    masteredConstellations: Array.isArray(raw.masteredConstellations)
      ? (raw.masteredConstellations as string[])
      : [],
    confusedRecords:
      raw.confusedRecords && typeof raw.confusedRecords === 'object'
        ? (raw.confusedRecords as UserProgress['confusedRecords'])
        : {},
    lessonCheckpoints:
      raw.lessonCheckpoints && typeof raw.lessonCheckpoints === 'object'
        ? (raw.lessonCheckpoints as UserProgress['lessonCheckpoints'])
        : {},
    lastActiveLessonId: typeof raw.lastActiveLessonId === 'string' ? raw.lastActiveLessonId : null,
    vocab,
    reviewedToday: raw.lastStudyDate === today && typeof raw.reviewedToday === 'number' ? raw.reviewedToday : 0,
    lastStudyDate: today,
    totalReviews: typeof raw.totalReviews === 'number' ? raw.totalReviews : 0,
    totalWordsDecoded: typeof raw.totalWordsDecoded === 'number' ? raw.totalWordsDecoded : 0,
    studyDays: Array.isArray(raw.studyDays) ? raw.studyDays : [],
    srsDeck: raw.srsDeck && Object.keys(raw.srsDeck).length > 0 ? raw.srsDeck : base.srsDeck,
    notebook:
      Array.isArray(raw.notebook) && raw.notebook.length > 0
        ? (raw.notebook as UserProgress['notebook']).map((n) => ({
            ...n,
            type: n.type === 'poem' ? 'poem' : n.type === 'letter' ? 'letter' : 'essay',
          }))
        : base.notebook,
    editorDraft:
      raw.editorDraft && typeof raw.editorDraft === 'object'
        ? {
            type:
              (raw.editorDraft as UserProgress['editorDraft']).type === 'poem'
                ? 'poem'
                : (raw.editorDraft as UserProgress['editorDraft']).type === 'essay'
                  ? 'essay'
                  : 'letter',
            title: String((raw.editorDraft as UserProgress['editorDraft']).title ?? ''),
            content: String((raw.editorDraft as UserProgress['editorDraft']).content ?? ''),
            editingId: (raw.editorDraft as UserProgress['editorDraft']).editingId,
          }
        : base.editorDraft,
    settings: {
      theme: rawSettings.theme ?? DEFAULT_SETTINGS.theme,
      accent: rawSettings.accent ?? DEFAULT_SETTINGS.accent,
      voiceURI: rawSettings.voiceURI ?? DEFAULT_SETTINGS.voiceURI,
      speechRate: typeof rawSettings.speechRate === 'number' ? rawSettings.speechRate : DEFAULT_SETTINGS.speechRate,
      ambient: rawSettings.ambient ?? DEFAULT_SETTINGS.ambient,
      chimeEnabled: typeof rawSettings.chimeEnabled === 'boolean' ? rawSettings.chimeEnabled : DEFAULT_SETTINGS.chimeEnabled,
    },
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
    // Migrate notebook & settings cleanly from v2 if present on iPhone
    const legacy = localStorage.getItem(LEGACY_V2_KEY)
    if (legacy) {
      const parsed = JSON.parse(legacy)
      return normalizeProgress({
        notebook: parsed?.notebook,
        settings: parsed?.settings,
        studyDays: parsed?.studyDays,
        totalReviews: parsed?.totalReviews,
        totalWordsDecoded: parsed?.totalWordsDecoded,
      })
    }
  } catch {
    // fallback to clean default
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
      version: 3,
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
  if (!payload || typeof payload !== 'object') {
    throw new Error('备份文件格式不对，请选择语脉导出的 JSON 文件。')
  }
  return normalizeProgress(payload)
}
