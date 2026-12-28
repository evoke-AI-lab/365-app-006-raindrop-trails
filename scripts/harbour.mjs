// Keep the source scans and their calibration intact. Only the coastal observation
// needs them. In the hosted app, fetch one sheet when its Image is first requested.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import sharp from 'sharp'

const years = [1892, 1947, 1963, 1970]
const file = year => 'lesson/week-three/data/harbour/' + year + '.webp'
const address = year => '/work/resources/map-' + year + (year === 1892 ? '.webp' : '.avif')

export function harbour(base) {
  return {
    name: 'harbour',
    setup(build) {
      mkdirSync('public/work/resources', { recursive: true })
      build.onLoad({ filter: /\/harbour\/(1892|1947|1963|1970)\.webp$/ }, async args => {
        const year = Number(args.path.slice(-9, -5))
        const webp = readFileSync(file(year))
        // Keep every pixel position. Avoid re-encoding the smallest map.
        const picture = year === 1892 ? webp :
          await sharp(webp).avif({ quality: 56, effort: 4, chromaSubsampling: '4:2:0' }).toBuffer()
        if (picture.length >= 1_000_000) throw Error('Check the transfer size of sheet ' + year)
        writeFileSync('public' + address(year), picture)
        return { loader: 'js', contents: 'export default ' + JSON.stringify(base + address(year)) }
      })
    },
  }
}

// Classroom downloads stay self-contained and use the unmodified originals.
export function inlineMaps(code) {
  for (const year of years) {
    const path = address(year)
    if (!code.includes(path)) throw Error('No location for sheet ' + year)
    code = code.replaceAll(path, 'data:image/webp;base64,' + readFileSync(file(year)).toString('base64'))
  }
  return code
}
