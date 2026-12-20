// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, fireEvent, screen } from '@testing-library/react'
import { App } from '../../App'

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      text: async () =>
        [
          'architecture\tAA1 R K AH0 T EH2 K CH ER0',
          'light\tL AY1 T',
          'night\tN AY1 T',
          'bright\tB R AY1 T',
          'soft\tS AO1 F T',
          'rain\tR EY1 N',
          'on\tAA1 N',
          'the\tDH AH0',
          'roof\tR UW1 F',
        ].join('\n'),
    })
  )
})

describe('LingoFlow App UI Smoke Test (all 5 tabs & interactive labs)', () => {
  it('renders and navigates across Today, Decode, Learn, Write/Poetry, Review, and Settings without console errors', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<App />)

    // 1. Today tab renders
    expect(screen.getByText(/语脉 · LingoFlow/)).toBeTruthy()
    expect(screen.getByText(/今日推荐 10 分钟微循环/)).toBeTruthy()

    // 2. Decode tab
    fireEvent.click(screen.getByRole('button', { name: '拆词' }))
    expect(screen.getByText('见词拆读器')).toBeTruthy()

    // 3. Learn tab -> MethodView + all 5 progressive subtabs + interactive logic tense grid
    fireEvent.click(screen.getByRole('button', { name: '课程' }))
    expect(screen.getByText('系统课程')).toBeTruthy()
    expect(screen.getByText(/声音切块法/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '母语级路线图' }))
    expect(screen.getByText(/第 1 阶段/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '避开 6 个死背坑' }))
    expect(screen.getByText(/捧着单词表从 A 背到 Z/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '② 拼读12课' }))
    fireEvent.click(screen.getByText(/第一把钥匙/))
    expect(screen.getByText('核心规律')).toBeTruthy()
    fireEvent.click(screen.getByText(/返回拼读/))

    fireEvent.click(screen.getByRole('button', { name: '③ 底层逻辑' }))
    fireEvent.click(screen.getByText(/时间 × 状态九宫格/))
    expect(screen.getByText(/交互式时态九宫格/)).toBeTruthy()
    fireEvent.click(screen.getByText(/返回底层逻辑/))

    fireEvent.click(screen.getByRole('button', { name: '④ 词根家族' }))
    expect(screen.getByText(/spect \/ spic/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '⑤ 母语跟读' }))
    expect(screen.getByText(/整篇母语朗读/)).toBeTruthy()

    // 4. Write & Poetry tab -> Essay + Poetry Studio + Showcase + Notebook
    fireEvent.click(screen.getByRole('button', { name: '写作诗社' }))
    expect(screen.getByText('写作与诗社')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '写诗台' }))
    expect(screen.getByText(/实时音节 & 轻重音节拍尺/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '名诗赏析' }))
    expect(screen.getByText(/整首诗慢速朗诵/)).toBeTruthy()

    // 5. Review tab -> 4 modes & reveal
    fireEvent.click(screen.getByRole('button', { name: '复习' }))
    expect(screen.getByText('遗忘曲线复习')).toBeTruthy()
    fireEvent.click(screen.getByText('揭晓答案与底层画面'))
    expect(screen.getByText('顺畅记住')).toBeTruthy()

    // 6. Settings modal
    fireEvent.click(screen.getByRole('button', { name: '今日' }))
    fireEvent.click(screen.getByRole('button', { name: '打开设置' }))
    expect(screen.getByText('语音、护眼与离线备份')).toBeTruthy()

    expect(errSpy).not.toHaveBeenCalled()
    errSpy.mockRestore()
  })
})
