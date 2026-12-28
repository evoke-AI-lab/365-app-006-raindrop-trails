import { t, rainPlaceEN } from '../../lib/i18n.ts'
import { mappedCode, mappedFrom } from '../week-one/src/preset.js'
import { questionHeader, questionCode } from '../watershed/src/practice.js'
import { lessonAt } from './model.mjs'

const wording = (key, vars) => ({ 'zh-HK': t('zh-HK', key, vars), en: t('en', key, vars) })

const routeName = (site) => site ? { 'zh-HK': site.name, en: rainPlaceEN[site.name] || site.name } : wording('labCustomRain')

// The native map validates terrain and route membership. Rebuild only the
// canonical numeric code here. Never copy the map title or typed responses.
export function terrainTask(source, raw) {
  if (source.id !== '006' || typeof raw !== 'string' || raw.length > 34) return null
  if (source.view === 'main') {
    if (raw === 'RIDGE-LOCAL') {
      return { ...source, code: raw, start: '#ridge', topic: wording('labCustomRidge'), unavailable: 'labNoRidge' }
    }
    const study = mappedFrom(raw)
    if (!study || mappedCode(study) !== raw) return null
    return {
      ...source, code: raw, start: '#' + raw, privateMap: true,
      topic: wording('labCustomRidge'), ask: wording('labCustomRidgeAsk'),
    }
  }
  if (source.view !== 'rain') return null
  const observation = 'RAIN-OBSERVE'
  if (raw === observation || raw.startsWith(observation + '-')) {
    const localPath = raw.slice(observation.length + 1)
    const info = questionHeader(localPath)
    if (raw !== observation && (!info || info.station || !['A', 'B'].includes(info.type) ||
      info.code.match(/.{1,4}/g).join('-') !== localPath)) return null
    const name = routeName(info?.site)
    const localLabel = info && {
      'zh-HK': name['zh-HK'] + ' · ' + info.type,
      en: name.en + ' · ' + info.type,
    }
    return {
      ...source, code: observation, localPath, localLabel, start: '#rain', unavailable: 'labNoPupil',
      topic: wording('labExploreOnly'), ask: wording('labExploreAsk'), doIt: wording('labExploreDo'),
      explain: wording('labExploreExplain'), expect: wording('labExploreExplain'),
    }
  }
  const info = questionHeader(raw)
  if (!info) return null
  const { type, site, station } = info
  const code = info.code.match(/.{1,4}/g).join('-')
  if (site && !station) return lessonAt(source, code)
  const draw = type === 'A' || type === 'B'
  const template = draw ? (type === 'A' ? 'A01E' : 'B01Q') : type === 'D' ? 'D019' : 'M018'
  const original = site ? questionCode({ ...site, legs: [] }, type) : template
  const base = lessonAt(source, original)
  const label = wording(draw ? 'labCustomBasin' : type === 'D' ? 'labCustomFlow' : 'labCustomMeet', { leg: type })
  const name = routeName(site)
  return {
    ...base, code, start: '#' + code, privateMap: !site, station,
    topic: {
      'zh-HK': name['zh-HK'] + ' · ' + label['zh-HK'],
      en: name.en + ' · ' + label.en,
    },
    ask: draw ? wording('labCustomDraw', { leg: type }) : wording('labCustomAsk'),
    coach: [wording('labCoach'), base.coach[1], base.coach[2]],
  }
}
