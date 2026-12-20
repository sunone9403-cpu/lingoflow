// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import App from '../../App'

describe('LingoFlow v2 Interactive App Smoke & Flow', () => {
  afterEach(() => {
    cleanup()
  })

  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        text: async () =>
          'light\tL AY1 T\nnight\tN AY1 T\nbright\tB R AY1 T\nflight\tF L AY1 T\nsight\tS AY1 T\nmake\tM EY1 K\nnature\tN EY1 CH ER0\n',
      })
    )
  })

  it('renders the streamlined 3-tab shell and launches Unit 1 interactive session', () => {
    render(<App />)

    // Clean 3 bottom tabs only
    expect(screen.getByRole('button', { name: '路线' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '拼词' })).toBeTruthy()
    expect(screen.getByRole('button', { name: /巩固/ })).toBeTruthy()

    // Hero CTA launches Unit 1
    const startBtn = screen.getByRole('button', { name: /开始第 1 关/ })
    fireEvent.click(startBtn)

    // Step 1 of Unit 1: Phoneme Discover
    expect(screen.getByText(/拼词用的是「音」，不是字母名/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /听清楚了，下一步/ }))

    // Step 2 of Unit 1: Word Chaining (cat -> hat)
    expect(screen.getByText(/每次只换 1 个音盒/)).toBeTruthy()
    expect(screen.getByText(/换掉开头音/)).toBeTruthy()
  })

  it('decodes unfamiliar words into sound boxes and opens 30s spelling drill', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '拼词' }))

    expect(screen.getByText('陌生词拆音拼写')).toBeTruthy()
    const drillBtn = screen.getByRole('button', { name: /用音素盒 30 秒练会拼写/ })
    fireEvent.click(drillBtn)

    expect(screen.getByText('1 音块拼盒')).toBeTruthy()
    expect(screen.getByText('2 听音盲拼')).toBeTruthy()
  })

  it('switches cleanly between Active Retrieval Review and Essay/Poetry Studio', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /巩固/ }))

    expect(screen.getByText('主动回想复习')).toBeTruthy()
    expect(screen.getByRole('button', { name: '音盒听写' })).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '文章与诗' }))
    expect(screen.getByRole('button', { name: '英文诗' })).toBeTruthy()
    expect(screen.getByRole('button', { name: '富兰克林仿写' })).toBeTruthy()
  })
})
