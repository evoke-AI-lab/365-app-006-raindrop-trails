import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { activityText } from '@/lib/i18n'

describe('Classroom 004', () => {
  it('uses the new brand on the toolbar, projection and printout', () => {
    for (const file of ['frame', 'board', 'records']) {
      const source = readFileSync('lesson/room/' + file + '.mjs', 'utf-8')
      expect(source.includes('alt="Open Starling 365"')).toBe(true)
      expect(source.includes('alt="DD365"')).toBe(false)
    }
    for (const variant of ['logo', 'reverse']) {
      const svg = readFileSync('lesson/room/' + variant + '.svg', 'utf8')
      expect(svg).toContain('viewBox="0 0 440 160"')
      expect(svg).toContain('aria-label="Open Starling 365"')
    }
  })

  it('renders the activity controls in either language and keeps unknown labels', () => {
    const labels = [
      [
        '地形剖面',
        'Terrain profile'
      ],
      [
        '核對視線',
        'Check sightline'
      ],
      [
        '最先受阻',
        'First obstruction'
      ],
      [
        '剖面最高點',
        'Highest point'
      ]
    ]
    for (const [zh, en] of labels) {
      expect(activityText('en', zh)).toBe(en)
      expect(activityText('zh-HK', zh)).toBe(zh)
    }
    expect(activityText('en', '示例')).toBe('Example')
    expect(activityText('en', '距 A')).toBe('From A')
    expect(activityText('en', '坡度')).toBe('Slope')
    expect(activityText('en', '高於視線')).toBe('Above line')
    expect(activityText('en', '低於視線')).toBe('Below line')
    expect(activityText('en', '高度 (m)')).toBe('Height (m)')
    expect(activityText('en', '立體高度 × 20')).toBe('Relief × 20')
    expect(activityText('en', '等高距 20 m')).toBe('Contour interval 20 m')
    expect(activityText('en', '從 A 畫山形到 B')).toBe('Sketch from A to B')
    expect(activityText('en', '從 A 向右畫出你預想的山形')).toBe('Sketch the land from A to B')
    expect(activityText('en', '已要求下載，請核對檔案。')).toBe('Check your downloads for the file.')
    expect(activityText('en', '已開啟工作檔')).toBe('Project opened')
    expect(activityText('en', '高度 ×2')).toBe('Relief ×2')
    expect(activityText('en', '地圖視角')).toBe('Map views')
    expect(activityText('en', '高出 195 m')).toBe('195 m above')
    expect(activityText('en', '高出 不足 0.1 m')).toBe('Under 0.1 m')
    expect(activityText('en', 'A-7')).toBe('A-7')
  })
})
