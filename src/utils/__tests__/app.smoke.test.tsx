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
    expect(screen.getByText(/LINGOFLOW/)).toBeTruthy()
    expect(screen.getByText(/TODAY'S CUSTOM PLAN/)).toBeTruthy()

    // 2. Decode tab
    fireEvent.click(screen.getByRole('button', { name: '拆词' }))
    expect(screen.getByText('见词拆读器')).toBeTruthy()

    // 3. Learn tab -> MethodView + ChineseLabView + all progressive subtabs + interactive logic tense grid
    fireEvent.click(screen.getByRole('button', { name: '课程' }))
    expect(screen.getByText('系统课程')).toBeTruthy()
    expect(screen.getByText(/声音切块法/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '母语级路线图' }))
    expect(screen.getByText(/第 1 阶段/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '避开 6 个死背坑' }))
    expect(screen.getByText(/误区 01/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '中式纠偏' }))
    expect(screen.getByText(/中文母语深度定制/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '思维对撞' }))
    expect(screen.getByText(/一逗到底/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '中式急救' }))
    expect(screen.getByText(/open \/ close the light/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '自选精读' }))
    expect(screen.getByText(/导入新材料/)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '02 拼读' }))
    fireEvent.click(screen.getByText(/第一把钥匙/))
    expect(screen.getByText('核心规律')).toBeTruthy()
    fireEvent.click(screen.getByText(/返回拼读/))

    fireEvent.click(screen.getByRole('button', { name: '03 逻辑' }))
    fireEvent.click(screen.getByText(/时间 × 状态九宫格/))
    expect(screen.getByText(/交互式时态九宫格/)).toBeTruthy()
    fireEvent.click(screen.getByText(/返回底层逻辑/))

    fireEvent.click(screen.getByRole('button', { name: '04 词根' }))
    expect(screen.getByText(/spect \/ spic/)).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: '05 跟读' }))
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

    // 6. Settings & Personalization modal
    fireEvent.click(screen.getByRole('button', { name: '今日' }))
    fireEvent.click(screen.getByRole('button', { name: /定制与设置/ }))
    expect(screen.getByText('定制方案与偏好')).toBeTruthy()

    expect(errSpy).not.toHaveBeenCalled()
    errSpy.mockRestore()
  })
})
