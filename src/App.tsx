import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Compass,
  Layers,
  Search,
  Feather,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react'
import type {
  EditorDraft,
  MasterLesson,
  NotebookWork,
  UserProgress,
  UserSettings,
  VocabEngineState,
  VocabItem,
} from './types'
import { loadCmuDictionary } from './utils/phonicsEngine'
import { getDueReviewLists, loadVocab10k } from './utils/vocabEngine'
import { createSrsCard } from './utils/srs'
import { ambientEngine } from './utils/audio'
import { loadProgressFromIdb, loadProgressSync, saveProgress, todayDateStr } from './utils/storage'
import { MasterPathView } from './components/MasterPathView'
import { LessonPlayer } from './components/LessonPlayer'
import { VocabEngineView } from './components/VocabEngineView'
import { DecodeView } from './components/DecodeView'
import { StudioAndLitView } from './components/StudioAndLitView'
import { SettingsModal } from './components/SettingsModal'
import { GrandTheoryModal } from './components/GrandTheoryModal'
import { LessonTutorWorkshop } from './components/DeepTutorWorkshop'
import { LESSON_TUTOR_PACKS } from './data/deepTutorBank'
import { MASTER_LESSONS } from './data/masterCurriculum'

type TabId = 'path' | 'vocab' | 'decode' | 'studio'

export function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgressSync())
  const [tab, setTab] = useState<TabId>('path')
  const [vocabModeHint, setVocabModeHint] = useState<'constellations' | 'lists'>('constellations')
  const [activeLesson, setActiveLesson] = useState<{ lesson: MasterLesson; startStep: number } | null>(null)
  const [directTutorLessonId, setDirectTutorLessonId] = useState<string | null>(null)
  const [grandTheoryOpen, setGrandTheoryOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const [cmuMap, setCmuMap] = useState<Map<string, string> | null>(null)
  const [cmuReady, setCmuReady] = useState(false)
  const [vocab10k, setVocab10k] = useState<VocabItem[]>([])
  const [vocabReady, setVocabReady] = useState(false)

  // Hydrate durable IndexedDB backup on iOS PWA if localStorage was cleared
  useEffect(() => {
    let alive = true
    loadProgressFromIdb().then((idbProg) => {
      if (!alive || !idbProg) return
      setProgress((cur) => {
        if (
          idbProg.completedLessons.length > cur.completedLessons.length ||
          idbProg.vocab.masteredTotal > cur.vocab.masteredTotal
        ) {
          return idbProg
        }
        return cur
      })
    })
    return () => {
      alive = false
    }
  }, [])

  // Load 117,489-word offline CMU dictionary + 10,000-word progressive corpus in parallel
  useEffect(() => {
    let alive = true
    loadCmuDictionary().then((map) => {
      if (!alive) return
      setCmuMap(map)
      setCmuReady(map.size > 0)
    })
    loadVocab10k().then((items) => {
      if (!alive) return
      setVocab10k(items)
      setVocabReady(items.length > 0)
    })
    return () => {
      alive = false
    }
  }, [])

  const vocabByWord = useMemo(() => {
    const m = new Map<string, VocabItem>()
    for (const item of vocab10k) m.set(item.word.toLowerCase(), item)
    return m
  }, [vocab10k])

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', progress.settings.theme)
  }, [progress.settings.theme])

  // Sync offline ambient soundscape
  useEffect(() => {
    ambientEngine.setMode(progress.settings.ambient)
    return () => {
      ambientEngine.stop()
    }
  }, [progress.settings.ambient])

  const commitProgress = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev)
      saveProgress(next)
      return next
    })
  }, [])

  const recordStudyDay = (prev: UserProgress): string[] => {
    const today = todayDateStr()
    return prev.studyDays.includes(today) ? prev.studyDays : [...prev.studyDays, today]
  }

  const handleOpenLesson = useCallback(
    (lesson: MasterLesson, resetToStart = false) => {
      const savedIdx = resetToStart ? 0 : (progress.lessonCheckpoints[lesson.id]?.stepIdx ?? 0)
      commitProgress((prev) => ({
        ...prev,
        lastActiveLessonId: lesson.id,
        lessonCheckpoints: resetToStart
          ? { ...prev.lessonCheckpoints, [lesson.id]: { stepIdx: 0, updatedAt: Date.now() } }
          : prev.lessonCheckpoints,
      }))
      setActiveLesson({ lesson, startStep: savedIdx })
    },
    [progress.lessonCheckpoints, commitProgress]
  )

  const handleSaveCheckpoint = useCallback(
    (lessonId: string, stepIdx: number) => {
      commitProgress((prev) => {
        const existing = prev.lessonCheckpoints[lessonId]
        if (existing && existing.stepIdx === stepIdx && prev.lastActiveLessonId === lessonId) {
          return prev
        }
        return {
          ...prev,
          lastActiveLessonId: lessonId,
          lessonCheckpoints: {
            ...prev.lessonCheckpoints,
            [lessonId]: { stepIdx, updatedAt: Date.now() },
          },
        }
      })
    },
    [commitProgress]
  )

  const handleCompleteLesson = useCallback(
    (lesson: MasterLesson) => {
      commitProgress((prev) => {
        const completedLessons = prev.completedLessons.includes(lesson.id)
          ? prev.completedLessons
          : [...prev.completedLessons, lesson.id]
        const nextCheckpoints = { ...prev.lessonCheckpoints }
        delete nextCheckpoints[lesson.id]
        return {
          ...prev,
          completedLessons,
          lessonCheckpoints: nextCheckpoints,
          lastActiveLessonId: null,
          studyDays: recordStudyDay(prev),
        }
      })
    },
    [commitProgress]
  )

  const handleUpdateVocab = useCallback(
    (updater: (prev: VocabEngineState) => VocabEngineState) => {
      commitProgress((prev) => ({
        ...prev,
        vocab: { ...updater(prev.vocab), lastVocabDate: todayDateStr() },
        studyDays: recordStudyDay(prev),
      }))
    },
    [commitProgress]
  )

  const handleAddSrsWord = useCallback(
    (word: string, zh?: string, note?: string, example?: string) => {
      const key = word.trim().toLowerCase()
      if (!key) return
      commitProgress((prev) => {
        if (prev.srsDeck[key]) return prev
        const card = createSrsCard(key, zh, note)
        card.customExample = example
        return {
          ...prev,
          srsDeck: { ...prev.srsDeck, [key]: card },
        }
      })
    },
    [commitProgress]
  )

  const handleAddFamilyToSrs = useCallback(
    (items: { word: string; zh: string; note: string }[]) => {
      commitProgress((prev) => {
        const nextDeck = { ...prev.srsDeck }
        for (const item of items) {
          const key = item.word.trim().toLowerCase()
          if (key && !nextDeck[key]) {
            nextDeck[key] = createSrsCard(key, item.zh, item.note)
          }
        }
        return { ...prev, srsDeck: nextDeck, studyDays: recordStudyDay(prev) }
      })
    },
    [commitProgress]
  )

  const handleMarkConstellationMastered = useCallback(
    (id: string) => {
      commitProgress((prev) => {
        if (prev.masteredConstellations.includes(id)) return prev
        return {
          ...prev,
          masteredConstellations: [...prev.masteredConstellations, id],
          studyDays: recordStudyDay(prev),
        }
      })
    },
    [commitProgress]
  )

  const handleRecordConfusion = useCallback(
    (branchId: string, lessonId: string, title: string, resolved: boolean) => {
      commitProgress((prev) => ({
        ...prev,
        confusedRecords: {
          ...prev.confusedRecords,
          [branchId]: {
            id: branchId,
            lessonId,
            title,
            resolved,
            updatedAt: Date.now(),
          },
        },
      }))
    },
    [commitProgress]
  )

  const handleUpdateDraft = useCallback(
    (draft: EditorDraft) => {
      commitProgress((prev) => ({ ...prev, editorDraft: draft }))
    },
    [commitProgress]
  )

  const handleSaveWork = useCallback(
    (work: Omit<NotebookWork, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
      const now = Date.now()
      commitProgress((prev) => {
        if (existingId) {
          return {
            ...prev,
            notebook: prev.notebook.map((n) =>
              n.id === existingId ? { ...n, ...work, updatedAt: now } : n
            ),
            studyDays: recordStudyDay(prev),
          }
        }
        const entry: NotebookWork = {
          ...work,
          id: `work-${now}`,
          createdAt: now,
          updatedAt: now,
        }
        return {
          ...prev,
          notebook: [entry, ...prev.notebook],
          studyDays: recordStudyDay(prev),
        }
      })
    },
    [commitProgress]
  )

  const handleDeleteWork = useCallback(
    (id: string) => {
      commitProgress((prev) => ({
        ...prev,
        notebook: prev.notebook.filter((n) => n.id !== id),
      }))
    },
    [commitProgress]
  )

  const handleUpdateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      commitProgress((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }))
    },
    [commitProgress]
  )

  const dueListsCount = getDueReviewLists(progress.vocab).length

  // Full-screen auto-resuming lesson player
  if (activeLesson) {
    return (
      <div className="min-h-full bg-[var(--bg)] text-[var(--ink)]">
        <LessonPlayer
          lesson={activeLesson.lesson}
          initialStepIdx={activeLesson.startStep}
          settings={progress.settings}
          cmuMap={cmuMap}
          onSaveCheckpoint={handleSaveCheckpoint}
          onRecordConfusion={handleRecordConfusion}
          onComplete={handleCompleteLesson}
          onClose={() => setActiveLesson(null)}
          onSaveWork={(w) => handleSaveWork(w)}
        />
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[var(--bg)] text-[var(--ink)] flex flex-col">
      {/* Slim editorial top bar */}
      <header className="sticky top-0 z-30 bg-[var(--bg)]/88 backdrop-blur-md border-b border-[var(--border)] safe-top">
        <div className="max-w-md mx-auto px-5 h-12 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-tight text-[var(--ink)]">语脉</span>
            <span className="font-serif-en text-[12.5px] text-[var(--ink-faint)]">LingoFlow 5.1</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                handleUpdateSettings({
                  ambient: progress.settings.ambient === 'off' ? 'rain' : 'off',
                })
              }
              aria-label="切换放松背景雨声"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                progress.settings.ambient !== 'off'
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-muted)]'
              }`}
            >
              {progress.settings.ambient !== 'off' ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="打开设置"
              className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink-muted)]"
            >
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Active Tab */}
      <main className="flex-1 max-w-md w-full mx-auto px-5 pt-5 pb-24">
        {tab === 'path' && (
          <MasterPathView
            progress={progress}
            onOpenLesson={handleOpenLesson}
            onOpenTutorForLesson={(lid) => setDirectTutorLessonId(lid)}
            onOpenGrandTheory={() => setGrandTheoryOpen(true)}
            onJumpToVocab={(m = 'lists') => {
              setVocabModeHint(m)
              setTab('vocab')
            }}
          />
        )}

        {tab === 'vocab' && (
          <VocabEngineView
            key={vocabModeHint}
            progress={progress}
            vocab10k={vocab10k}
            vocabReady={vocabReady}
            cmuMap={cmuMap}
            initialMode={vocabModeHint}
            onUpdateVocab={handleUpdateVocab}
            onAddHardToSrs={(item) =>
              handleAddSrsWord(item.word, item.zh, item.rootHint || item.tag)
            }
            onAddFamilyToSrs={handleAddFamilyToSrs}
            onMarkConstellationMastered={handleMarkConstellationMastered}
          />
        )}

        {tab === 'decode' && (
          <DecodeView
            progress={progress}
            cmuMap={cmuMap}
            cmuReady={cmuReady}
            vocabByWord={vocabByWord}
            onAddSrsWord={handleAddSrsWord}
            onWordDecoded={() =>
              commitProgress((prev) => ({
                ...prev,
                totalWordsDecoded: prev.totalWordsDecoded + 1,
              }))
            }
          />
        )}

        {tab === 'studio' && (
          <StudioAndLitView
            progress={progress}
            cmuMap={cmuMap}
            onUpdateDraft={handleUpdateDraft}
            onSaveWork={handleSaveWork}
            onDeleteWork={handleDeleteWork}
          />
        )}
      </main>

      {/* Crisp 4-Tab iOS Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-[var(--bg)]/92 backdrop-blur-md border-t border-[var(--border)] safe-bottom">
        <div className="max-w-md mx-auto grid grid-cols-4 h-15 px-3">
          {[
            { id: 'path' as TabId, label: '主线', icon: Compass },
            { id: 'vocab' as TabId, label: '百词', icon: Layers, badge: dueListsCount },
            { id: 'decode' as TabId, label: '解词', icon: Search },
            { id: 'studio' as TabId, label: '读写', icon: Feather },
          ].map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`relative flex flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--ink-faint)]'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" strokeWidth={active ? 2.1 : 1.7} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--warm)] text-white text-[10px] font-semibold flex items-center justify-center">
                      {item.badge}
                    </span>
                  ) : null}
                </div>
                <span className="text-[11px] font-medium leading-none">{item.label}</span>
              </button>
            )
          })}
        </div>
      </nav>

      {/* Direct Deep Tutor Workshop launched from Home unresolved confusion card */}
      {directTutorLessonId && LESSON_TUTOR_PACKS[directTutorLessonId] && (
        <LessonTutorWorkshop
          pack={LESSON_TUTOR_PACKS[directTutorLessonId]}
          lessonTitle={
            MASTER_LESSONS.find((l) => l.id === directTutorLessonId)?.title ?? '卡点深度辅导'
          }
          settings={progress.settings}
          onRecordConfusion={(branchId, title, resolved) =>
            handleRecordConfusion(branchId, directTutorLessonId, title, resolved)
          }
          onClose={() => setDirectTutorLessonId(null)}
        />
      )}

      {/* Unified Four-Axiom Grand Theory Overlay */}
      <GrandTheoryModal
        open={grandTheoryOpen}
        settings={progress.settings}
        onClose={() => setGrandTheoryOpen(false)}
      />

      {/* Settings Sheet */}
      <SettingsModal
        open={settingsOpen}
        progress={progress}
        onClose={() => setSettingsOpen(false)}
        onUpdateSettings={handleUpdateSettings}
        onImportProgress={(next) => {
          saveProgress(next)
          setProgress(next)
        }}
      />
    </div>
  )
}

export default App
