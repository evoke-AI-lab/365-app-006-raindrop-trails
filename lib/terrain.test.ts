import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { dd365Lessons } from '@/lib/i18n'
import product from '../365.json'
import course from '../lesson/course.json'

const entry = '../lesson/room/model.mjs'
const model = await import(entry)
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

  it('opens a tutorial without switching to a teacher plan or accepting a legacy assignment', () => {
    expect(model.prepTime('?tour=1')).toBe(0)
    expect(model.prepTime('?ddstep=2&ddlang=en')).toBe(0)
    expect(model.prepTime('?prepare=20')).toBe(20)
    expect(model.prepTime('?prepare=5&prepare=10')).toBe(0)
  })

  it('keeps the sightline and water lessons separate on this device', () => {
    const plan = dd365Lessons.main
    const water = plan.rain
    expect(model.lessonAt(plan, 'R02')).toMatchObject({ ...ridge, code: 'R02', start: '#R02' })
    expect(model.lessonAt(water, 'D019')).toMatchObject({ ...rain, code: 'D019', start: '#D019' })
    expect(model.lessonAt(plan, 'D019')).toBe(plan)
    expect(model.lessonAt(water, 'R02')).toBe(water)
    expect(plan.code).toBe('R01')
    expect(water.code).toBe('M018')
  })

  it('omits response-card import, export and the old toolbar in both terrain modes', () => {
    for (const key of ['card', 'readCard', 'mergeCards']) expect(model).not.toHaveProperty(key)
    const frame = readFileSync('lesson/room/frame.mjs', 'utf8')
    expect(frame).toContain('const nav = native.tabs(cfg)')
    expect(frame).not.toContain('originalTerrain')
    const built = readFileSync('public/work/main.js', 'utf8')
    expect(built).not.toMatch(/DD365-Response|dd365card|data-dd365-original/)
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
