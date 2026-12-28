// Local, metric height field. Each surface and its exposed section share the same vertices at z=0.
// Colour and light are illustrative. Only elevation comes from the DTM. Never used to grade a ray.
import * as T from 'three'
import { clamp } from './dom.js'
const surfaceVertex = `
attribute vec4 data;
varying vec4 rel;
varying vec3 coords;
varying float camDist;
void main(){
 coords=position;
 rel=data;
 camDist=length((modelViewMatrix*vec4(position,1.)).xyz);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const noise = `
float seed(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){
 vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
 return mix(mix(seed(a),seed(a+vec2(1,0)),b.x),mix(seed(a+vec2(0,1)),seed(a+1.),b.x),b.y);
}
float fb(vec2 p){return n(p)*.55+n(p*2.1)*.28+n(p*4.35)*.17;}
`
const surfaceFragment = `
varying vec4 rel; varying vec3 coords;
uniform float high;
uniform float haze;
varying float camDist;
uniform float interval;
uniform float layers;
uniform float lengthM;
uniform float sea;
uniform float hour;
uniform float first;
uniform float last;
uniform float channel;
uniform float coverage;
uniform float breadth;
uniform sampler2D cellsInSight;
${noise}
void main(){
 float el=rel.x;
 vec2 gt=coords.xz;
 float h=clamp(el/max(110.,high),0.,1.);
 float hill=clamp(abs(rel.z),0.,1.);
 float light=rel.y;
 float wet=rel.w;
 vec2 ground=gt*sqrt(lengthM)*1.22;
 float crops=fb(ground);
 float slopeRock=smoothstep(.47,.77,hill+crops*.2);
 float cover=fb(gt*10.+2.);
 float tone=clamp(h*.64+cover*.24+crops*.29-.1,0.,1.);
 vec3 forest=mix(vec3(.045,.245,.227),vec3(.22,.478,.276),smoothstep(.03,.52,tone));
 forest=mix(forest,vec3(.77,.79,.356),smoothstep(.49,1.12,tone+.13*hill));
 forest=mix(forest,vec3(.68,.63,.462),slopeRock*.78);
 forest+=vec3(.93,.68,.22)*max(0.,crops-.58)*.25;
 float g=n(vec2(gt.x+el*.0002,gt.y)*470.);
 float pattern=mix(.90,1.045,g)*mix(.86,1.13,fb(ground*2.));
 vec3 land=(forest*pattern)*(light*.69+.58);
 land+=vec3(.05,.094,.146)*max(0.,1.-light);
 land+=vec3(.12,.062,.01)*max(0.,light-.58);
 float band=el/max(1.,interval);
 float contour=abs(fract(band+.5)-.5)/(fwidth(band)+.00001);
 land=mix(land,vec3(.955,.973,.732),layers*(1.-smoothstep(.1,.76,contour))*.48*step(.6,band)*clamp(.46/max(.1,fwidth(band)),.1,1.));
 if(wet>.0&&el>=-1.)land=mix(land,vec3(.14,.71,.72),.26*smoothstep(.05,1.,wet));
 if(el<.14||wet<-.01){
  float shoal=wet<-.01?clamp(1.+wet,0.,1.):1.;
  float ripples=fb(vec2(gt.x*29.,gt.y*170.)+hour*.09);
  float gleam=smoothstep(.79,.93,ripples)*(1.-smoothstep(0.,.52,abs(gt.x-.13)));
  vec3 ocean=mix(vec3(.026,.292,.407),vec3(.05,.653,.672),pow(shoal,1.16));
  ocean=mix(ocean,vec3(.33,.742,.744),.31*fb(gt*5.1)+.19*ripples);
  ocean+=vec3(.1,.135,.13)*(ripples-.45)+vec3(.49,.51,.51)*gleam;
  ocean=mix(ocean,vec3(.9,.965,.86),smoothstep(.89,1.07,shoal+.12*(ripples-.4))*.78);
  land=mix(land,ocean,1.-smoothstep(.06,.14,el)*step(-.01,wet));
 }
 if(channel>0.&&abs(gt.x)<.74){
  float here=1.-smoothstep(.002,.010,abs(gt.y));
  land=mix(land,vec3(.98,.80,.40),here*.52);
 }
 if(coverage>0.){
  vec2 st=.5+.5*vec2(gt.x,gt.y/breadth);
  float region=texture2D(cellsInSight,st).r;
  float detail=dot(land,vec3(.28,.58,.14));
  vec3 glow=mix(vec3(.90,.48,.075),vec3(1.,.966,.557),smoothstep(.20,.85,detail));
  vec3 cool=mix(vec3(.045,.123,.19),vec3(.25,.47,.55),smoothstep(.10,.76,detail));
  float hatch=smoothstep(.76,.95,sin((st.x+st.y*breadth)*344.));
  if(coverage>1.5){
   vec3 base=mix(vec3(.012,.318,.391),vec3(.43,1.,.902),smoothstep(.14,.80,detail));
   vec3 gold=mix(vec3(.813,.294,.067),vec3(1.,.944,.475),smoothstep(.10,.85,detail));
   if(region>.8)land=mix(land,gold,.95);
   else if(region>.22)land=mix(land,base,.93);
   else if(wet>=-.01&&el>.14)land=mix(land,cool,.78);
  }else{
   if(region>.8)land=mix(land,glow,.91);
   else if(region>.22)land=mix(land,cool+hatch*.038,.97);
   else land*=vec3(.67,.81,.93);
  }
 }
 if(haze>.0){
  float atm=smoothstep(.47,3.42,camDist);
  land=mix(land,vec3(.69,.832,.85),.51*smoothstep(.43,2.0,camDist));
  land=mix(land,vec3(.834,.91,.906),atm*atm);
 }
 gl_FragColor=vec4(clamp(land,0.,1.),1.);
}`
const sideVertex = `varying vec3 coords; varying float edge;
attribute float top;void main(){coords=position;edge=top;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`
const sideFragment = `varying vec3 coords; varying float edge;uniform float floorH;uniform float slice;uniform float unit;
${noise}
void main(){
 float x=coords.x+coords.z;
 float y=coords.y-floorH;
 float rolling=fb(vec2(x*1.2,coords.y*2.9));
 float d=fb(vec2(x*4.,coords.y*34.));
 float layer=(coords.y + rolling*.16+sin(x*3.)*.014)*49.;
 float stripe=abs(fract(layer+.5)-.5);
 vec3 rock=mix(vec3(.113,.211,.231),vec3(.49,.382,.269),slice);
 rock*=.68+.24*rolling+.26*d+.055*sin(layer*2.3)+.13*n(coords.xy*158.);
 rock=mix(rock,vec3(.71,.62,.424),.15*(1.-smoothstep(.03,.15,stripe)));
 rock+=vec3(.06,.063,.02)*smoothstep(0.,.24,y);
 rock=mix(rock,vec3(.185,.32,.205),1.-smoothstep(.001,.017,edge-coords.y));
 rock=mix(rock,vec3(.052,.116,.157),1.-smoothstep(.007,.011,y));
 if(slice>.9){
  float k=coords.y/unit;
  float line=1.-smoothstep(.08,1.1,abs(fract(k+.5)-.5)/max(.0001,fwidth(k)));
  rock+=vec3(.21,.20,.15)*line*.52;
 }
 gl_FragColor=vec4(rock,1.);
}`
export function makePlot(c, onLoss, onRestore) {
  const gl = c.getContext('webgl2', {
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
    preserveDrawingBuffer: true,
  })
  if (!gl) return null
  const renderer = new T.WebGLRenderer({
    canvas: c,
    context: gl,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  })
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 80)
  const scene = new T.Scene()
  const perspective = new T.PerspectiveCamera(53, 1, 0.005, 90)
  const ray = new T.Raycaster()
  let eye = cam
  let width = 0,
    height = 0,
    mesh = null,
    ratio = 0
  renderer.setClearColor(0, 0)
  function size(w, h, moving = false) {
    if (!w || !h) return
    const d = moving
      ? Math.min(1.15, 1280 / w, 900 / h)
      : Math.min(Math.max(1.55, window.devicePixelRatio || 1), 2, 2850 / w, 2100 / h)
    if (width === w && height === h && d === ratio) return
    width = w
    height = h
    ratio = d
    renderer.setSize(Math.round(w * d), Math.round(h * d), false)
  }
  function project(x, y, z) {
    const v = new T.Vector3(x, y, z).project(eye)
    return [(v.x + 1) * width * 0.5, (1 - v.y) * height * 0.5, v.z]
  }
  function render(yaw, pitch, zoom, x0, y0, z0, scale, offset = 0) {
    const angle = (yaw * Math.PI) / 180,
      p = (pitch * Math.PI) / 180
    const half = scale / zoom,
      aspect = width / height
    cam.left = -half
    cam.right = half
    cam.top = (half / aspect) * (1 + offset)
    cam.bottom = (half / aspect) * (offset - 1)
    cam.position.set(
      x0 + Math.sin(angle) * Math.cos(p) * 7,
      y0 + 7 * Math.sin(p),
      z0 + Math.cos(angle) * Math.cos(p) * 7,
    )
    cam.lookAt(x0, y0, z0)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    eye = cam
    renderer.render(scene, cam)
  }
  function flight(position, aim, fov = 49) {
    eye = perspective
    eye.aspect = width / height
    eye.fov = fov
    eye.position.set(...position)
    eye.lookAt(...aim)
    eye.updateProjectionMatrix()
    eye.updateMatrixWorld()
    renderer.render(scene, eye)
  }
  function pick(x, y) {
    if (!mesh) return null
    ray.setFromCamera({ x: (x / width) * 2 - 1, y: 1 - (y / height) * 2 }, eye)
    const hit = ray
      .intersectObjects(mesh.root.children, true)
      .find((hit) => hit.object.visible && hit.object.geometry.attributes.data)
    return hit?.point || null
  }
  const lost = (e) => {
      e.preventDefault()
      onLoss?.()
    },
    restored = () => onRestore?.()
  c.addEventListener('webglcontextlost', lost)
  c.addEventListener('webglcontextrestored', restored)
  function remove() {
    if (!mesh) return
    mesh.uniforms.cellsInSight.value?.dispose()
    mesh.root.traverse((s) => {
      if (s.geometry) s.geometry.dispose()
      if (s.material) s.material.dispose()
    })
    scene.remove(mesh.root)
    mesh = null
  }
  return {
    size,
    render,
    project,
    flight,
    pick,
    set: (plot) => {
      remove()
      mesh = plot
      scene.add(plot.root)
    },
    dispose() {
      remove()
      c.removeEventListener('webglcontextlost', lost)
      c.removeEventListener('webglcontextrestored', restored)
      renderer.dispose()
    },
  }
}
// Axis-aligned strips guarantee that the section down the middle is a real edge, including at low LOD.
export function buildPlot(frame, { lift = 2, interval = 20, section = true, water, thin = false, orbit = false } = {}) {
  const { length, depth, sample } = frame
  const nx = Math.min(thin ? 288 : 490, Math.max(224, Math.ceil(length / 8))),
    nz = Math.ceil(nx * depth * 0.5) * 2
  const cells = (nx + 1) * (nz + 1),
    str = nx + 1,
    mid = nz / 2
  const z = new Float32Array(cells),
    dist = new Float32Array(cells),
    pos = new Float32Array(cells * 3),
    data = new Float32Array(cells * 4)
  let high = -1e9,
    lo = 1e9
  const wallSides = []
  for (let j = 0, k = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++, k++) {
      const u = i / nx - 0.5,
        v = (j / nz - 0.5) * depth
      const h = sample(u, v)
      const valid = Number.isFinite(h),
        level = valid ? h : 0
      z[k] = level
      if (!valid || level <= 0.1 || water?.(u, v)) dist[k] = 1e6
      high = Math.max(high, level)
      lo = Math.min(lo, level)
    }
  const step = length / nx,
    wetBand = Math.max(37, Math.min(300, 0.076 * length)) / step
  for (let k = 0; k < cells; k++)
    if (dist[k])
      dist[k] = Math.min(
        dist[k],
        k % str ? dist[k - 1] + 1 : 1e6,
        k >= str ? dist[k - str] + 1 : 1e6,
        k >= str && k % str ? dist[k - str - 1] + 1.42 : 1e6,
      )
  for (let k = cells - 1; k >= 0; k--)
    if (dist[k])
      dist[k] = Math.min(
        dist[k],
        k % str < nx ? dist[k + 1] + 1 : 1e6,
        k + str < cells ? dist[k + str] + 1 : 1e6,
        k + str < cells && k % str < nx ? dist[k + str + 1] + 1.42 : 1e6,
      )
  // Heights use the same origin throughout. Subtract the local pedestal only when orbiting very short profiles.
  const unit = (2 * lift) / length
  const base = lo * unit - 0.092
  const walls = []
  for (let j = 0, k = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++, k++) {
      const z0 = z[k],
        w = i > 0 ? k - 1 : k,
        e = i < nx ? k + 1 : k,
        n = j > 0 ? k - str : k,
        s = j < nz ? k + str : k
      const sx = (z[e] - z[w]) / ((e - w) * step),
        sy = (z[s] - z[n]) / (((s - n) / str) * step)
      let ambient = 0,
        peak = 0
      for (let t = 2; t <= 64; t *= 2) {
        if (i > t && j >= t) {
          const up = z[k - t - str * t] - z0
          peak = Math.max(peak, up / (1.414 * t * step) - 0.39)
        }
        const l = j >= t ? z[k - str * t] : z0,
          r = j + t <= nz ? z[k + str * t] : z0
        ambient += clamp(
          (l + r + (i >= t ? z[k - t] : z0) + (i + t <= nx ? z[k + t] : z0) - 4 * z0) / (step * t * 2),
          -0.75,
          1,
        )
      }
      const light =
        (0.55 + sx * 1.03 + sy * 0.85) / Math.sqrt(1 + 2.5 * (sx * sx + sy * sy)) -
        Math.min(0.49, peak * 0.88) -
        ambient * 0.071
      pos.set([(2 * i) / nx - 1, z0 * unit, ((2 * j) / nz - 1) * depth], 3 * k)
      data.set(
        [z0, clamp(light, -0.69, 1.15), Math.hypot(sx, sy), dist[k] > 0 ? -Math.min(1, dist[k] / wetBand) : 0],
        4 * k,
      )
    }
  const uniforms = {
    coverage: { value: 0 },
    cellsInSight: { value: null },
    breadth: { value: depth },
    haze: { value: 0 },
    high: { value: high },
    interval: { value: interval },
    layers: { value: 1 },
    lengthM: { value: length },
    sea: { value: 0 },
    hour: { value: 0 },
    first: { value: 0 },
    last: { value: 0 },
    channel: { value: 0 },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    vertexShader: surfaceVertex,
    fragmentShader: surfaceFragment,
    side: T.DoubleSide,
  })
  const root = new T.Group()
  const surfaces = []
  const positions = new T.BufferAttribute(pos, 3)
  const shading = new T.BufferAttribute(data, 4)
  const dir = (z0, z1) => Array.from({ length: Math.abs(z1 - z0) + 1 }, (_, i) => z0 + i * Math.sign(z1 - z0))
  const front = new T.Group(),
    back = new T.Group()
  root.add(front, back)
  const wall = (group, path, cut = 0) => {
    const geo = new T.BufferGeometry(),
      coords = [],
      top = [],
      index = []
    for (let i = 0; i < path.length; i++) {
      const o = 3 * path[i],
        x = pos[o],
        y = pos[o + 1],
        z = pos[o + 2],
        b = 2 * i
      coords.push(x, y, z, x, base, z)
      top.push(y, y)
      if (i) index.push(b - 2, b, b + 1, b - 2, b + 1, b - 1)
    }
    geo.setIndex(index)
    geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    geo.setAttribute('top', new T.Float32BufferAttribute(top, 1))
    const side = new T.ShaderMaterial({
      uniforms: { floorH: { value: base }, slice: { value: cut }, unit: { value: unit * interval } },
      vertexShader: sideVertex,
      fragmentShader: sideFragment,
      side: T.DoubleSide,
    })
    const m = new T.Mesh(geo, side)
    group.add(m)
    return m
  }
  function half(group, row, stop) {
    const geo = new T.BufferGeometry(),
      index = new Uint32Array(nx * (stop - row) * 6)
    let k = 0
    for (let j = row; j < stop; j++)
      for (let i = 0; i < nx; i++) {
        const a = j * str + i
        index[k++] = a
        index[k++] = a + str
        index[k++] = a + 1
        index[k++] = a + 1
        index[k++] = a + str
        index[k++] = a + str + 1
      }
    geo.setAttribute('position', positions)
    geo.setAttribute('data', shading)
    geo.setIndex(new T.BufferAttribute(index, 1))
    const surface = new T.Mesh(geo, mat)
    group.add(surface)
    if (orbit) {
      // Collapse interior cells during rotation. Keep every vertex along the cut and walls
      // so the fast surface meets the full-resolution edges without cracks.
      const fast = new T.BufferGeometry()
      const remap = new Uint32Array((stop - row + 1) * str)
      for (let j = row, n = 0; j <= stop; j++)
        for (let i = 0; i <= nx; i++, n++) {
          const edge = i === 0 || i === nx || j === row || j === stop
          remap[n] = edge ? j * str + i : (j - (j - row - 1) % 3) * str + i - (i - 1) % 3
        }
      const coarse = []
      const offset = row * str
      for (let i = 0; i < index.length; i += 3) {
        const a = remap[index[i] - offset], b = remap[index[i + 1] - offset], c = remap[index[i + 2] - offset]
        if (a !== b && b !== c && c !== a) coarse.push(a, b, c)
      }
      fast.setAttribute('position', positions)
      fast.setAttribute('data', shading)
      fast.setIndex(coarse)
      const preview = new T.Mesh(fast, mat)
      preview.visible = false
      group.add(preview)
      surfaces.push({ surface, preview })
    }
    wall(
      group,
      dir(row, stop).map((j) => j * str),
    )
    wall(
      group,
      dir(row, stop).map((j) => j * str + nx),
    )
    wall(
      group,
      dir(0, nx).map((i) => i + (row === 0 ? 0 : stop) * str),
    )
  }
  half(back, 0, mid)
  half(front, mid, nz)
  const slice = wall(
    back,
    dir(0, nx).map((i) => mid * str + i),
    1,
  )
  slice.visible = false
  return {
    root,
    front,
    back,
    high,
    lo,
    unit,
    base,
    uniforms,
    nx,
    nz,
    moving(active) {
      for (const { surface, preview } of surfaces) {
        surface.visible = !active
        preview.visible = active
      }
    },
    sight(m) {
      uniforms.coverage.value = m ? m.mode || 1 : 0
      if (!m) return
      const old = uniforms.cellsInSight.value
      if (old?.image.data !== m.array) {
        old?.dispose()
        const t = new T.DataTexture(m.array, m.nx, m.nz, T.RedFormat)
        t.magFilter = T.NearestFilter
        t.minFilter = T.NearestFilter
        t.generateMipmaps = false
        t.flipY = false
        t.unpackAlignment = 1
        uniforms.cellsInSight.value = t
      }
      const tex = uniforms.cellsInSight.value
      if (tex.userData.cells !== m.done) {
        tex.userData.cells = m.done
        tex.needsUpdate = true
      }
    },
    cut(active) {
      front.visible = !active
      slice.visible = active
      uniforms.channel.value = active ? 1 : 0
    },
    // a and b are fractional coordinates relative to frame centre
    screen(engine, u, v, z) {
      return engine.project(u * 2, z * unit, v * 2)
    },
  }
}
