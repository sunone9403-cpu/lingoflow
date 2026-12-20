// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import App from '../../App'

const MOCK_VOCAB_TSV = Array.from({ length: 120 }, (_, i) => {
  const words = ['evidence', 'light', 'nature', 'letter', 'clarity', 'prospect', 'respect', 'bridge', 'simple', 'moment']
  const w = i < words.length ? words[i] : `word${i}`
  return `${w}\t/test/\tn. 释义${i}\t1\t牛津核心\t拉丁词根 vid = 看见`
}).join('\n')

describe('LingoFlow v3 Persistent Progress, Resume, 100-Word Engine & Aesthetics', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    window.scrollTo = vi.fn()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockImplementation((url: string) => {
        if (String(url).includes('vocab-10k')) {
          return Promise.resolve({ ok: true, text: async () => MOCK_VOCAB_TSV })
        }
        return Promise.resolve({
          ok: true,
          text: async () =>
            'evidence\tEH1 V AH0 D AH0 N S\nlight\tL AY1 T\nnight\tN AY1 T\nbright\tB R AY1 T\nnature\tN EY1 CH ER0\n',
        })
      })
    )
  })

  it('auto-saves exact lesson step checkpoint and resumes without restarting from zero', () => {
    const { unmount } = render(<App />)

    // Enter Lesson 1 -> advance from Step 1 to Step 2
    fireEvent.click(screen.getByRole('button', { name: /进入第 1 课/ }))
    expect(screen.getByText(/文字只是声音的乐谱/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /看透原理了，验证一下/ }))
    expect(screen.getByText(/用口腔物理规律判断/)).toBeTruthy()

    // Exit mid-lesson and simulate full page reload on iPhone
    fireEvent.click(screen.getByRole('button', { name: '退出并保存进度' }))
    unmount()

    render(<App />)
    const resumeBtn = screen.getByRole('button', { name: /继续上次进度（第 2\/3 节）/ })
    expect(resumeBtn).toBeTruthy()

    // Clicking resume lands directly on Step 2 (NEVER restarts at Step 1!)
    fireEvent.click(resumeBtn)
    expect(screen.getByText(/用口腔物理规律判断/)).toBeTruthy()
  })

  it('persists exact per-word cursor inside 100-word List across reload', async () => {
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '百词' }))

    const startListBtn = await waitFor(() =>
      screen.getByRole('button', { name: /开始 List 1（100 词微循环）/ })
    )
    fireEvent.click(startListBtn)

    // Advance 2 words
    fireEvent.click(screen.getByRole('button', { name: /看懂了，下一个/ }))
    fireEvent.click(screen.getByRole('button', { name: /看懂了，下一个/ }))
    fireEvent.click(screen.getByRole('button', { name: '退出并保存断点' }))
    unmount()

    // Reopen app -> resumes directly at Word 3!
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '百词' }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /从第 3 词原地继续/ })).toBeTruthy()
    })
  })

  it('shows First-Principles WHY panel in Decoder and Literary Aesthetics in Studio', async () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: '解词' }))
    expect(screen.getByText(/底层原理：为什么要这样拆、这样读、是这个意思？/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '读写' }))
    fireEvent.click(screen.getByRole('button', { name: '文学精读与美学' }))
    expect(screen.getByText(/原版文学精读 × 中西美学对照/)).toBeTruthy()
    expect(screen.getByText(/对照唐诗 · 贾岛《寻隐者不遇》/)).toBeTruthy()
  })
})
