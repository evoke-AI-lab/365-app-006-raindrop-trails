import terrain from '../../first-five/art/terrain.deflate'
import places from '../../first-five/art/places.deflate'
import flow from '../art/flow.deflate'
import lakes from '../art/water.json'
import { model } from './water.js'
const bytes = (b) => {
  const raw = atob(b)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < out.length; i++) out[i] = raw.charCodeAt(i)
  return out
}
export function load(shared) {
  return model(shared ?? bytes(terrain), bytes(places), bytes(flow), lakes)
}
