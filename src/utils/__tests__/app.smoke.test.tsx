// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react'
import App from '../../App'

const MOCK_VOCAB_TSV = Array.from({ length: 120 }, (_, i) => {
  const words = ['evidence', 'light', 'nature', 'letter', 'clarity', 'prospect', 'respect', 'bridge', 'simple', 'moment']
  const w = i < words.length ? words[i] : `word${i}`
  return `${w}\t/test/\tn. 释义${i}\t1\t牛津核心\t拉丁词根 vid = 看见`
}).join('\n')

describe('LingoFlow 4.0 Unified Grand Theory, Constellations, Resume & Aesthetics', () => {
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
            'evidence\tEH1 V AH0 D AH0 N S\nlight\tL AY1 T\nnight\tN AY1 T\nbright\tB R AY1 T\nnature\tN EY1 CH ER0\ninspire\tIH0 N S P AY1 ER0\n',
        })
      })
    )
  })

  it('opens Grand Theory & Interactive Labs, tracks confusion via Deep Tutor Workshop, and resumes Lesson 0', () => {
    const { unmount } = render(<App />)

    // Open Grand Theory & Interactive Visual Labs
    fireEvent.click(screen.getByRole('button', { name: /总纲与动手实验/ }))
    expect(screen.getByText('英语一通百通 · 底层总纲')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '动手实验' }))
    expect(screen.getByText(/推开「哑音 e」门把手/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '句子电路' }))
    expect(screen.getByText(/英语「唯一电源」电路板/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '格林血缘' }))
    expect(screen.getAllByText(/格林定律/).length).toBeGreaterThanOrEqual(4)
    fireEvent.click(screen.getByRole('button', { name: '关闭总纲' }))

    // Enter Lesson 0 -> open "没懂" Deep Tutor Workshop -> verify confusion tracked on Home!
    fireEvent.click(screen.getByRole('button', { name: /进入第 0 课/ }))
    expect(screen.getByText(/英语不是十万条零碎规则/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /这里没太懂/ }))
    expect(screen.getByText(/抛开术语 · 大白话生活类比/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /2 动手实验/ }))
    expect(screen.getByText(/口腔与声带开关/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '返回原课' }))

    // Advance to Step 2 -> exit -> reload -> verify both unresolved confusion card & exact resume!
    fireEvent.click(screen.getByRole('button', { name: /看透原理了，验证一下/ }))
    expect(screen.getByText(/用刚才的 4 条总律/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '退出并保存进度' }))
    unmount()

    render(<App />)
    expect(screen.getByText(/你标记过「没懂」的卡点/)).toBeTruthy()
    const resumeBtn = screen.getByRole('button', { name: /继续上次进度（第 2\/2 节）/ })
    fireEvent.click(resumeBtn)
    expect(screen.getByText(/用刚才的 4 条总律/)).toBeTruthy()
  })

  it('opens Root Constellation Studio and persists 100-word List cursor across reload', async () => {
    const { unmount } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '百词' }))

    // Default mode: Root Constellations (一通百通)
    expect(screen.getByText(/词源星系 · 记 1 根通 20 词/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /spec \/ spic/ }))
    expect(screen.getByText(/举一反三推词检验/)).toBeTruthy()

    // Switch to Yang Peng 10k rolling lists
    fireEvent.click(screen.getByRole('button', { name: /杨鹏百词/ }))
    const startListBtn = await waitFor(() =>
      screen.getByRole('button', { name: /开始 List 1（100 词微循环）/ })
    )
    fireEvent.click(startListBtn)

    fireEvent.click(screen.getByRole('button', { name: /看懂了，下一个/ }))
    fireEvent.click(screen.getByRole('button', { name: /看懂了，下一个/ }))
    fireEvent.click(screen.getByRole('button', { name: '退出并保存断点' }))
    unmount()

    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '百词' }))
    fireEvent.click(screen.getByRole('button', { name: /杨鹏百词/ }))
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /从第 3 词原地继续/ })).toBeTruthy()
    })
  })

  it('shows Etymology Sibling Web in Decoder and 4-Dimension Aesthetics Matrix in Studio', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: '解词' }))
    expect(screen.getByText(/底层原理：为什么要这样拆、这样读、是这个意思？/)).toBeTruthy()
    expect(screen.getByText(/词源血缘星系：vid \/ vis/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /还是没太懂为什么这样拆/ }))
    expect(screen.getByText(/一步步白话讲透这个词/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '关闭单字深讲' }))

    fireEvent.click(screen.getByRole('button', { name: '读写' }))
    fireEvent.click(screen.getByRole('button', { name: '文学精读与美学' }))
    expect(screen.getByText(/总纲对照：英语文学 vs 中文文学/)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Ernest Hemingway' })).toBeTruthy()
  })
})
