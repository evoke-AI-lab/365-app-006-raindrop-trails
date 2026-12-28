import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { dd365Lessons } from '@/lib/i18n'
import product from '../365.json'
import course from '../lesson/course.json'

const entry = '../lesson/room/model.mjs'
const { card, readCard } = await import(entry)
const answers = ['預測', '過程', '證據']
const ridge = { id: '006', view: 'main' }
const rain = { id: '006', view: 'rain' }

describe('Hong Kong Terrain Lab', () => {
  it('keeps both activities in the registered terrain app', () => {
    expect(product.slug).toBe('raindrop-trails')
    expect(product.repoUrl).toBe('https://github.com/evoke-AI-lab/365-app-006-raindrop-trails')
    expect(product.name.en).toBe('Hong Kong Terrain Lab')
    expect(course.views[0].className).toBe('ridge w1')
    expect(dd365Lessons.main).toMatchObject({
      ...ridge, slug: product.slug, start: '#R01',
      rain: { ...rain, slug: product.slug, start: '#M018' },
    })
  })

  it('opens prior responses only in the activity they belong to', () => {
    for (const [id, view, activity] of [
      ['002', 'main', ridge], ['002', 'rain', rain], ['006', 'main', rain],
    ] as const) {
      const old = JSON.stringify({ format: 'DD365-Response', version: 1, id, view, answers })
      expect(readCard(activity, old)).toEqual(answers)
      expect(() => readCard(activity === rain ? ridge : rain, old)).toThrow()
      expect(() => readCard({ id: '003', view: 'main' }, old)).toThrow()
    }
  })

  it('saves distinct new cards without reusing the legacy water tag', () => {
    for (const activity of [rain, ridge]) {
      const file = card(activity, answers)
      expect(JSON.parse(file)).toMatchObject({ id: '006', view: activity === rain ? 'rain' : 'ridge' })
      expect(readCard(activity, file)).toEqual(answers)
      expect(() => readCard(activity === rain ? ridge : rain, file)).toThrow()
    }
  })

  it('rejects malformed classroom cards and distinguishes them from saved maps', () => {
    const sample = JSON.parse(card(ridge, answers))
    for (const bad of [
      'not json', '[]', '{}', 'null', JSON.stringify({ app: 'ridge', version: 1, state: {} }),
      ...[{ view: 'rain' }, { id: '008' }, { version: 2 }, { answers: [] },
        { answers: [' ', '', ''] }, { answers: ['a', 'b', 2] },
        { answers: ['a', 'b', 'x'.repeat(241)] }, { extra: 'ignore' }]
        .map((values) => JSON.stringify({ ...sample, ...values })),
    ]) expect(() => readCard(ridge, bad)).toThrow()
    expect(readCard(ridge, JSON.stringify(sample))).toEqual(answers)
  })

  it('provides the eight investigations and seven-stop challenge in the built lesson', () => {
    const code = readFileSync('public/work/main.js', 'utf8')
    for (const label of [
      '地形任務', '登山路線設計師', '山影追蹤', '訊號塔選址', '暴雨模擬',
      '海岸線變遷', '地形尋寶', '穿山隧道工程師', '山峰偵探', '七站挑戰', '水塘調度員',
    ]) expect(code).toContain(label)
  })
})

it('serves compact full-dimension harbour sheets on demand from the registered app', async () => {
  const assets = readFileSync('public/work/main.js','utf8')
  const sharp = (await import('sharp')).default
  for (const year of [1892,1947,1963,1970]) {
    const original = await sharp('lesson/week-three/data/harbour/'+year+'.webp').metadata()
    const path = 'resources/map-'+year+(year === 1892 ? '.webp' : '.avif')
    const file = readFileSync('public/work/'+path)
    expect(file.length).toBeLessThan(1_000_000)
    const current = await sharp(file).metadata()
    expect([current.width,current.height]).toEqual([original.width,original.height])
    expect(assets).toContain(path)
  }
})
