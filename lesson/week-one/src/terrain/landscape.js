// Perspective hillshade for the field guide. Each screen column follows a
// bearing in the same HK1980 height grid used by the experiments. Traverse
// near to far so a nearer ridge hides any lower part of the next one.
const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(max, n))
const mix = (a, b, t) => a + (b - a) * t
export const lionView = {
  x: 835220,
  y: 820500,
  z: 515,
  az: 9,
  fov: 87,
  sky: 0.39,
  height: 1.45,
  sun: 0.87,
  lightY: 0.24,
}
export function landscape(data, w, h, m, camera = lionView) {
  const { x: cx, y: cy, z: cz, az, fov, sky, height, sun } = camera
  const d = Math.PI / 180
  const fx = w / 2 / Math.tan((d * fov) / 2)
  const vx = Math.sin(az * d),
    vy = Math.cos(az * d),
    sx = vy,
    sy = -vx
  const horizon = sky * h,
    lightX = w * sun,
    lightY = h * (camera.lightY ?? 0.28),
    radius = h * (camera.radius ?? 0.107)
  const dust = camera.dust ?? 1,
    lightSide = sun >= 0.5 ? 1 : -1
  let rng = 18215
  function grain() {
    rng = (rng * 16807) % 2147483647
    return rng / 2147483647 - 0.5
  }
  for (let i = 0; i < w; i++) {
    const u = (i + 0.5 - w * 0.5) / fx,
      dx = vx + u * sx,
      dy = vy + u * sy
    const glare = Math.exp(-(((i - lightX) / h) ** 2) * 0.7)
    let bottom = h
    for (let dist = 180; dist < 29500 && bottom > 0; dist += Math.max(6, dist * 0.0048)) {
      const x = cx + dist * dx,
        y = cy + dist * dy
      const z = m.at(x, y)
      if (!Number.isFinite(z)) break
      const ytop = horizon + (fx * height * (cz - z)) / dist
      if (ytop >= bottom) continue
      const top = clamp(Math.floor(ytop), 0, h)
      const near = 1 - Math.exp((-Math.max(0, dist - 900) / 5400) * dust)
      const haze = clamp((dist - 4700) / 17500) ** 0.69
      const scatter = glare * near * (0.72 + 0.28 * haze)
      const r0 = mix(42, 215, haze) + 40 * scatter,
        g0 = mix(123, 224, haze) + 16 * scatter,
        b0 = mix(136, 204, haze) - 22 * scatter
      let r, g, b
      if (z > 0) {
        const delta = 17,
          t = 1 / (2 * delta)
        const gx = (m.at(x + delta, y) - m.at(x - delta, y)) * t
        const gy = (m.at(x, y + delta) - m.at(x, y - delta)) * t
        const slope = Math.hypot(gx, gy)
        const light =
          (-0.85 * lightSide * (gx * sx + gy * sy) - 0.41 * (gx * vx + gy * vy) + 0.17) /
          Math.sqrt(1 + slope * slope)
        let lit = clamp(0.22 + light * 1.13)
        // A few longer rays give the folds and rock faces a directional shadow.
        for (let n = 36; n < 1150 && lit > 0.16; n *= 1.87) {
          if (
            m.at(x + n * (0.88 * sx * lightSide + 0.46 * vx), y + n * (0.88 * sy * lightSide + 0.46 * vy)) >
            z + n * 0.27
          ) {
            lit *= 0.4
            break
          }
        }
        lit = lit ** 1.35
        const rock = clamp((slope - 0.68) * 0.85 + clamp((z - 450) / 500) * 0.37)
        const fleck = grain() * 7
        r = 8 + 143 * lit + rock * 43 + fleck
        g = 54 + 115 * lit + rock * 12 + fleck
        b = 60 + 25 * lit + rock * 19 + fleck
        const hot = clamp(lit - 0.43) * 1.76
        r += hot * 85
        g += hot * 42
        b += hot * 23
      } else {
        const reflection = Math.exp(-(((i - lightX) / h) ** 2) * 2.5) * (0.9 + grain() * 0.27)
        r = 39 + reflection * 109
        g = 134 + reflection * 60
        b = 159 + reflection * 30
      }
      const depth = clamp(near * (1.07 - 0.14 * (z / 850)))
      r = mix(r, r0, depth)
      g = mix(g, g0, depth)
      b = mix(b, b0, depth)
      // Keep fine details in the foreground, with softer distant silhouettes.
      const fog = clamp((ytop / h - 0.55) * 0.25) * near
      r += fog * 50
      g += fog * 69
      b += fog * 66
      for (let j = top; j < bottom; j++) {
        const k = (j * w + i) * 4,
          noise = grain() * 3.9
        data[k] = r + noise
        data[k + 1] = g + noise
        data[k + 2] = b + noise
        data[k + 3] = 255
      }
      bottom = top
    }
    for (let j = 0; j < bottom; j++) {
      const k = (j * w + i) * 4,
        t = clamp(j / horizon) ** 0.86,
        dist = Math.hypot(i - lightX, j - lightY)
      const mist = Math.exp((-dist / h) * 2) * 0.9
      const cloud =
        (Math.sin(i * 0.017 + Math.cos(j * 0.07)) +
          Math.sin(i * 0.029 - j * 0.003) +
          Math.cos(i * 0.01 + j * 0.11)) *
        0.5
      const halo = clamp(1 - mist * 0.95 - (dist < radius ? 1 : 0))
      const noise = grain() * 3 + cloud * 1.8
      data[k] = mix(255, mix(113, 239, t), halo) + noise
      data[k + 1] = mix(249, mix(184, 232, t), halo) + noise
      data[k + 2] = mix(209, mix(206, 198, t), halo) + noise
      if (dist < radius) {
        data[k] = 255
        data[k + 1] = 252
        data[k + 2] = 229
      }
      data[k + 3] = 255
    }
  }
  return (x, y, z) => {
    const forward = (x - cx) * vx + (y - cy) * vy,
      side = (x - cx) * sx + (y - cy) * sy
    return [w * 0.5 + (fx * side) / forward, horizon + (fx * height * (cz - z)) / forward]
  }
}
