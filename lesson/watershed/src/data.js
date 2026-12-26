import terrain from '../art/terrain.deflate'
import places from '../art/places.deflate'
import flow from '../art/flow.deflate'
import lakes from '../art/water.json'
import { model } from './water.js'
const bytes = (b) => {
  const raw = atob(b)
  const out = new Uint8Array(raw.length)
  for (let i = 0; i < out.length; i++) out[i] = raw.charCodeAt(i)
  return out
}
export function load() {
  return model(bytes(terrain), bytes(places), bytes(flow), lakes)
}
