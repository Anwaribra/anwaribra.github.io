import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js'

// Original code. Night courtyard rendered in 3D at low resolution, then drawn as dots.
const PURPLE = new THREE.Color(0.545, 0.36, 0.965)
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const gcol = (l) => new THREE.Color(l, l, l)

function glowTexture(stops) {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  for (const [o, col] of stops) g.addColorStop(o, col)
  x.fillStyle = g; x.fillRect(0, 0, 128, 128)
  return new THREE.CanvasTexture(c)
}
function latticeTexture() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 64)
  x.fillStyle = '#4a4a4a'
  for (let i = 0; i <= 4; i++) x.fillRect(i * 32 - 2, 0, 4, 64)
  for (let j = 0; j <= 3; j++) x.fillRect(0, j * 21 - 1.5, 128, 3)
  const t = new THREE.CanvasTexture(c); return t
}
function tileTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const x = c.getContext('2d'); x.fillStyle = '#242424'; x.fillRect(0, 0, 256, 256)
  for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const l = 70 + hash(i * 3 + j * 17) * 50; x.fillStyle = `rgb(${l},${l},${l})`; x.fillRect(i * 16 + 1, j * 16 + 3, 14, 12); x.fillStyle = '#e8e8e8'; x.fillRect(i * 16 + 1, j * 16, 14, 3) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t
}
function stripeTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256
  const x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, 64, 256)
  for (let j = 0; j < 32; j++) { x.fillStyle = j % 2 ? '#d0d0d0' : '#3a3a3a'; x.fillRect(0, j * 8, 64, 5) }
  for (let i = 0; i < 64; i += 8) { x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(i, 0, 1, 256) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t
}

export function createScene(canvas, opt = {}) {
  const DOT = opt.dot || 3.5, ROWS = opt.rows || 96, SS = opt.ss || 3
  const dpr = opt.dpr || 1
  const cols = opt.cols || Math.floor(canvas.clientWidth / DOT)
  canvas.width = cols * DOT * dpr; canvas.height = ROWS * DOT * dpr
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(1); renderer.setSize(canvas.width, canvas.height, false)
  const rt = new THREE.WebGLRenderTarget(cols * SS, ROWS * SS, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter })
  const BG = new THREE.Color(0.012, 0.012, 0.016)

  const scene = new THREE.Scene(); scene.background = BG
  scene.fog = new THREE.FogExp2(0x050508, 0.02)
  const camera = new THREE.PerspectiveCamera(31, cols / ROWS, 0.5, 400)

  // ---------------- lights
  scene.add(new THREE.AmbientLight(0xffffff, 0.1))
  const fill = new THREE.DirectionalLight(0xffffff, 0.16); fill.position.set(-3, 6, 14); scene.add(fill)
  const moonDir = new THREE.DirectionalLight(0xffffff, 0.9 * (opt.moonBoost || 1)); moonDir.position.set(14, 18, -20); scene.add(moonDir)
  const MOON = new THREE.Vector3(26, 11, -70)

  const world = new THREE.Group(); scene.add(world)
  const mirror = new THREE.Group(); mirror.scale.y = -1; scene.add(mirror)
  // Anything added with both() appears above the water and mirrored below it.
  const both = (build) => { const a = build(); world.add(a); const b = build(); mirror.add(b); return [a, b] }
  const std = (l, extra = {}) => new THREE.MeshStandardMaterial({ color: gcol(l), roughness: 0.85, metalness: 0, ...extra })

  // ---------------- ground (bank) and pond
    const PCX = -11, PCZ = 2.0, PRX = 2.0, PRZ = 1.3
  const gTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')
    x.fillStyle = '#262627'; x.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 900; i++) { const l = 40 + Math.floor(hash(i) * 16); x.fillStyle = `rgb(${l},${l},${l + 3})`; x.fillRect(hash(i * 3) * 256, hash(i * 7) * 256, 2, 2) }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.16, 0.16); return t
  })()
  const gShape = new THREE.Shape(); gShape.moveTo(-70, -40); gShape.lineTo(70, -40); gShape.lineTo(70, 60); gShape.lineTo(-70, 60); gShape.closePath()
  const hole = new THREE.Path(); hole.absellipse(PCX, -PCZ, PRX, PRZ, 0, Math.PI * 2, true); gShape.holes.push(hole)
  const ground = new THREE.Mesh(new THREE.ShapeGeometry(gShape, 48), new THREE.MeshStandardMaterial({ map: gTex, color: gcol(0.8), roughness: 0.95, emissive: gcol(0.05) }))
  ground.rotation.x = -Math.PI / 2; world.add(ground)
  const kerb = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.06, 64), new THREE.MeshBasicMaterial({ color: gcol(0.3), side: THREE.DoubleSide })); kerb.rotation.x = -Math.PI / 2; kerb.scale.set(PRX + 0.05, PRZ + 0.05, 1); kerb.position.set(PCX, 0.03, PCZ); world.add(kerb)
  const pondFloor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: 0x020203 })); pondFloor.rotation.x = -Math.PI / 2; pondFloor.position.set(0, -60, 0); world.add(pondFloor)

  // ---------------- hanok
  const [hx, hz] = [-7.5, -9]
  const buildHanok = (hx, hz, rotY, n) => both(() => {
    const g = new THREE.Group(); g.position.set(hx, 0, hz); g.rotation.y = rotY
    const bay = 4, Wd = n * bay
    const plat = new THREE.Mesh(new THREE.BoxGeometry(Wd + 1.6, 0.7, 5.4), std(0.12)); plat.position.y = 0.35; g.add(plat)
    for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.18 * (3 - i), 0.5), std(0.14)); s.position.set(-3 + 3 * i, 0.18 * (3 - i) / 2, 3) ; if (i === 1) g.add(s) }
    const wall = new THREE.Mesh(new THREE.BoxGeometry(Wd, 2.6, 0.3), std(0.16)); wall.position.set(0, 2.0, 0); g.add(wall)
    const lat = latticeTexture()
    for (let i = 0; i < n; i++) {
      const x = -Wd / 2 + bay * (i + 0.5)
      const lit = hash(i + 4) > 0.2
      const mat = new THREE.MeshBasicMaterial({ map: lat, color: gcol(lit ? 1.0 : 0.07) })
      const w = new THREE.Mesh(new THREE.PlaneGeometry(bay - 0.6, 1.9), mat); w.position.set(x, 2.1, 0.17); g.add(w)
      w.userData.win = lit ? i : -1
      g.userData.wins = (g.userData.wins || []); g.userData.wins.push(w)
    }
    for (let i = 0; i <= n; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 0.3), std(0.28)); p.position.set(-Wd / 2 + bay * i, 2.2, 0.3); g.add(p) }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(Wd + 0.4, 0.3, 0.4), std(0.3)); beam.position.set(0, 3.55, 0.3); g.add(beam)
    for (let i = 0; i < Wd * 2.4; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.1), std(0.35)); r.position.set(-Wd / 2 - 0.4 + i * 0.42, 3.55, 1.2); g.add(r) }
    // roof: profile in (s, y), extruded along its length, then upturned at the corners
    const sh = new THREE.Shape()
    sh.moveTo(-3.9, 3.35); sh.quadraticCurveTo(-2.0, 3.2, -0.9, 4.2); sh.quadraticCurveTo(-0.4, 4.8, 0, 5.0)
    sh.quadraticCurveTo(0.4, 4.8, 0.9, 4.2); sh.quadraticCurveTo(2.0, 3.2, 3.9, 3.35)
    sh.lineTo(3.9, 3.15); sh.quadraticCurveTo(1.7, 3.0, 0.7, 3.95); sh.lineTo(-0.7, 3.95); sh.quadraticCurveTo(-1.7, 3.0, -3.9, 3.15); sh.closePath()
    const L = Wd + 3.4
    const geo = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false, curveSegments: 14, steps: 24 })
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) { const z = pos.getZ(i) / L - 0.5, e = Math.pow(Math.abs(z) * 2, 4); pos.setY(i, pos.getY(i) + e * 0.75 * (Math.abs(pos.getX(i)) > 1.2 ? 1 : 0.4)) }
    { const uv = geo.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getZ(i) / 5.5, (pos.getX(i) + pos.getY(i) * 0.7) / 5.5) }
    geo.computeVertexNormals()
    const tex = tileTexture(); tex.repeat.set(1, 1)
    const roof = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, color: gcol(0.62), side: THREE.DoubleSide }))
    roof.rotation.y = Math.PI / 2; roof.position.set(-L / 2, 0, 0.9)
    // after rotation the profile s axis maps to z; shift so the roof is centred over the wall
    g.add(roof)
    for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(L, 0.1, 0.1), new THREE.MeshBasicMaterial({ color: gcol(0.55) })); e.position.set(0, 3.3 + 0.1, 0.9 + sz * 3.85); g.add(e) }
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(L - 1.0, 0.22, 0.4), std(0.6)); ridge.position.set(0, 5.1, 0.9); g.add(ridge)
    for (const sx of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), std(0.7)); o.scale.set(0.8, 1.2, 1.4); o.position.set(sx * (L / 2 - 0.9), 5.35, 0.9); g.add(o) }
    return g
  })
  buildHanok(hx, hz, 0, 5)
  buildHanok(-20.5, -2.5, Math.PI / 2, 3)
  const wins = world.children.find((c) => c.userData.wins).userData.wins
  const winsM = mirror.children.find((c) => c.userData.wins).userData.wins
  const lanternX = [-2, 2].map((s) => hx + s * 4 + 2)
  lanternX.push(hx - 8, hx + 8)
  const lanterns = []
  const lgeo = new THREE.SphereGeometry(0.22, 10, 8)
  for (const lx of lanternX) {
    both(() => {
      const m = new THREE.Mesh(lgeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.24, 0.16, 0.42) })); m.scale.y = 1.4; m.position.set(lx, 3.0, hz + 1.6)
      const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.5, 4), new THREE.MeshBasicMaterial({ color: 0x444444 })); rope.position.set(lx, 3.45, hz + 1.6)
      const g = new THREE.Group(); g.add(m, rope); return g
    })
    lanterns.push(new THREE.Vector3(lx, 3.0, hz + 1.6))
  }
  const pl = []
  for (const lp of lanterns) { const l = new THREE.PointLight(PURPLE, 1.1 * (opt.lampBoost || 1), 9, 1.8); l.position.copy(lp).add(new THREE.Vector3(0, -0.2, 0.6)); world.add(l); pl.push(l) }
  const roofL = new THREE.PointLight(0xffffff, 10, 18, 1.4); roofL.position.set(hx + 2, 6.2, hz + 5); world.add(roofL)
  const wallL = new THREE.PointLight(0xffffff, 0.9 * (opt.winBoost || 1), 9, 1.6); wallL.position.set(hx + 1, 2.4, hz + 5.5); world.add(wallL)
  const key = new THREE.PointLight(0xffffff, 16, 9, 1.4); key.position.set(2.2, 3.2, 6.8); world.add(key)
  const winGlow = new THREE.PointLight(0xffffff, 10 * (opt.winBoost || 1), 16, 1.5); winGlow.position.set(hx, 2.2, hz + 2.2); world.add(winGlow)

  // ---------------- background hills + trees
  both(() => {
    const g = new THREE.Group()
    const hill = (cx, w, h, l, z) => {
      const s = new THREE.Shape(); s.moveTo(-w, -1)
      for (let i = 0; i <= 24; i++) { const u = i / 24, x = -w + 2 * w * u; s.lineTo(x, h * (Math.sin(u * Math.PI) * 0.8 + 0.2 * Math.sin(u * 17 + cx) ** 2)) }
      s.lineTo(w, -1)
      const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: gcol(l), fog: false })); m.position.set(cx, 0, z); return m
    }
    g.add(hill(-30, 42, 9, 0.08, -80), hill(25, 40, 11, 0.1, -90), hill(-5, 60, 5, 0.06, -60))
    const mist = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(160,170,200,0.10)'], [1, 'rgba(160,170,200,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); mist.scale.set(90, 10, 1); mist.position.set(-4, 5.2, -45); g.add(mist)
    return g
  })
  // fence with purple lamps in front of the hanok
  both(() => {
    const g = new THREE.Group()
    for (let x = -26; x <= 8; x += 2.6) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), std(0.35)); post.position.set(x, 0.55, -5.7); g.add(post)
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: PURPLE })); lamp.position.set(x, 1.2, -5.7); g.add(lamp)
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(35, 0.06, 0.06), std(0.45)); rail.position.set(-9, 0.95, -5.7); g.add(rail)
    const rail2 = rail.clone(); rail2.position.y = 0.55; g.add(rail2)
    return g
  })
  // natural trees: canopies built from many varied puffs (no stacked discs)
  const puffGeo = new THREE.SphereGeometry(1, 8, 6)
  const puffMats = {}
  const TB = opt.treeBoost || 1
  const puffMat = (l) => { const k = Math.max(0, Math.round(l * TB * 32)); if (!puffMats[k]) puffMats[k] = std(k / 32, { emissive: gcol(k / 32 * 0.55) }); return puffMats[k] }
  const canopy = (g, layers, prof, o) => {
    const { yBase, yTop, spread = 1, lBase = 0.09, lTop = 0.24, lVar = 0.08, seed = 0 } = o
    let k = 0
    for (let i = 0; i < layers; i++) {
      const u = i / (layers - 1), r = prof(u), y = yBase + (yTop - yBase) * u
      const n = Math.max(2, Math.round(3 + r * 2.6))
      for (let j = 0; j < n; j++) {
        const h1 = hash(seed + k * 5 + 1), h2 = hash(seed + k * 5 + 2), h3 = hash(seed + k * 5 + 3), h4 = hash(seed + k * 5 + 4)
        const ang = (j / n) * Math.PI * 2 + h1 * 1.4, rr = r * (0.35 + 0.65 * h2), s = 0.45 + 0.85 * h3
        const puff = new THREE.Mesh(puffGeo, puffMat(lBase + (lTop - lBase) * u + (h4 - 0.5) * lVar))
        puff.scale.set(s * (0.85 + 0.3 * h1), s * (0.6 + 0.3 * h2), s * (0.85 + 0.3 * h3))
        puff.position.set(Math.cos(ang) * rr * spread, y + (h4 - 0.5) * (yTop - yBase) / layers * 1.2, Math.sin(ang) * rr * spread * 0.8)
        g.add(puff); k++
      }
    }
  }
  // big broadleaf, right bank
  both(() => {
    const g = new THREE.Group(); g.position.set(12.5, 0, -6)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 6.5, 7), std(0.1)); trunk.position.y = 3.1; trunk.rotation.z = 0.07; g.add(trunk)
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.2, 3.4, 6), std(0.09)); limb.position.set(0.9, 4.6, 0.2); limb.rotation.z = -0.5; g.add(limb)
    canopy(g, 6, (u) => 2.6 * Math.pow(Math.sin(Math.PI * (0.1 + 0.8 * u)), 0.9), { yBase: 4.6, yTop: 8.2, spread: 1.15, lBase: 0.14, lTop: 0.38, lVar: 0.1, seed: 31 })
    return g
  })
  // smaller broadleaf behind the hanok, left
  both(() => {
    const g = new THREE.Group(); g.position.set(-19, 0, -13)
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 5.5, 7), std(0.09)); trunk.position.y = 2.7; g.add(trunk)
    canopy(g, 5, (u) => 2.2 * Math.pow(Math.sin(Math.PI * (0.12 + 0.76 * u)), 0.9), { yBase: 3.8, yTop: 6.6, spread: 1.1, lBase: 0.12, lTop: 0.32, lVar: 0.1, seed: 77 })
    return g
  })
  // conifer pines: tapered layered canopy, varied per tree
  const pine = (x, z, sc) => both(() => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); g.rotation.y = hash(x * 3 + z) * 6.28
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.3, 4.5, 7), std(0.11)); trunk.position.y = 2.1; trunk.rotation.z = 0.05; g.add(trunk)
    canopy(g, 8, (u) => 0.25 + 2.3 * Math.pow(1 - u, 1.15), { yBase: 2.8, yTop: 7.2, spread: 1, lBase: 0.15, lTop: 0.42, lVar: 0.11, seed: Math.floor((x + 40) * 13 + (z + 40) * 7) })
    return g
  })
  pine(-14.5, -3.2, 0.62); pine(6.8, -4.6, 0.8); pine(10.5, 1.8, 0.55); pine(-12.5, 2.5, 0.5); pine(-5.5, -5.2, 0.42); pine(3.4, -5.9, 0.65)

  // ---------------- moon + stars + light shafts
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xc0c0c0, fog: false })); moon.position.copy(MOON); scene.add(moon)
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(255,255,255,0.16)'], [0.3, 'rgba(255,255,255,0.07)'], [1, 'rgba(255,255,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }))
  halo.scale.set(44, 44, 1); halo.position.copy(MOON); scene.add(halo)
  const rays = []
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.5 + hash(i) * 3, 70), new THREE.MeshBasicMaterial({ color: gcol(0.02 + hash(i + 3) * 0.02), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }))
    m.position.copy(MOON).add(new THREE.Vector3(0, 0, 0)); m.userData.a = 0.6 + i * 0.35; scene.add(m); rays.push(m)
  }
  const starGeo = new THREE.BufferGeometry(); const sp = []
  for (let i = 0; i < 460; i++) sp.push((hash(i) - 0.5) * 220, 4 + hash(i + 9) * 40, -95 - hash(i + 3) * 30)
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3))
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, sizeAttenuation: false, fog: false })); scene.add(stars)

  // ---------------- tall grass (instanced, wind in the vertex shader)
  const grassMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uL: { value: [0, 1, 2, 3, 4].map((i) => lanterns[Math.min(i, lanterns.length - 1)].clone()) }, uWin: { value: [0, 1, 2, 3, 4].map((i) => new THREE.Vector3(hx - 8 + i * 4, 2.1, hz)) }, uMoon: { value: MOON.clone().normalize() } },
    vertexShader: `
      attribute vec4 aI; // x, z, height, seed
      uniform float uT; varying float vY; varying float vS; varying vec3 vW; varying float vD;
      void main(){
        float h = aI.z; vec3 p = position; float y = p.y; vY = y; vS = aI.w;
        float w = sin(uT*1.3 + aI.x*0.35 + aI.y*0.2) * 0.6 + sin(uT*2.9 + aI.x*0.9 + aI.w*6.0) * 0.25 + 0.25*sin(uT*0.45 + aI.x*0.1);
        float bend = y*y*h*0.34;
        float bw = 0.14 + 0.16*fract(aI.w*7.31); float taper = (1.0 - y)*(1.0 - y);
        vec3 wp = vec3(aI.x + p.x*bw*taper + w*bend, y*h, aI.y + (aI.w-0.5)*bend*0.9);
        vW = wp;
        vec4 mv = modelViewMatrix * vec4(wp, 1.0); vD = -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uL[5]; uniform vec3 uWin[5]; uniform vec3 uMoon; varying float vY; varying float vS; varying vec3 vW; varying float vD;
      void main(){
        float l = (0.05 + 0.17*vY) * (0.5 + 0.85*vS);
        l += 0.05*smoothstep(0.82, 1.0, vY)*vS;
        float wl = 0.0;
        for(int i=0;i<5;i++){ vec3 d = vW - uWin[i]; d.z *= 0.5; wl += exp(-length(d)*0.2); }
        l += wl * (0.04 + 0.5*vY) * (0.5 + 0.8*vS) * 0.28;
        float pur = 0.0;
        for(int i=0;i<5;i++){ float d = distance(vW.xz, uL[i].xz); pur += exp(-d*0.45) * 0.45; }
        vec3 c = vec3(l);
        c += vec3(0.4,0.22,0.9) * clamp(pur,0.0,1.0) * l * 0.3;
        c = mix(c, vec3(0.012,0.012,0.016), clamp(1.0-exp(-vD*0.01), 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
  function grassField(count, area, hMin, hMax, sx = 1) {
    const ghm = opt.grassH || 1; count = Math.round(count * (opt.grassD || 1)); hMin *= ghm; hMax *= ghm
    const base = new THREE.PlaneGeometry(1, 1, 1, 5); base.translate(0, 0.5, 0)
    const g = new THREE.InstancedBufferGeometry(); g.index = base.index
    g.setAttribute('position', base.attributes.position)
    const [x0, x1, z0, z1] = area
    const nc = Math.max(6, Math.round(count / 8))
    const cx = new Float32Array(nc), cz = new Float32Array(nc)
    for (let c = 0; c < nc; c++) { cx[c] = x0 + hash(c * 13 + count) * (x1 - x0); cz[c] = z0 + hash(c * 17 + 5 + count) * (z1 - z0) }
    const cr = Math.min(1.4, Math.max(0.5, (x1 - x0) / 14))
    const a = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      const c = Math.floor(hash(i * 3 + count) * nc) % nc
      const jx = (hash(i * 5 + 1 + count) + hash(i * 19 + 7 + count) - 1) * cr
      const jz = (hash(i * 7 + 2 + count) + hash(i * 23 + 9 + count) - 1) * cr
      a[i * 4] = Math.min(x1, Math.max(x0, cx[c] + jx)); a[i * 4 + 1] = Math.min(z1, Math.max(z0, cz[c] + jz))
      a[i * 4 + 2] = hMin + Math.pow(hash(i * 11 + 3 + count), 1.4) * (hMax - hMin); a[i * 4 + 3] = hash(i * 29 + 4 + count)
    }
    g.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = count
    const m = new THREE.Mesh(g, grassMat); m.frustumCulled = false; return m
  }
  both(() => { const g = new THREE.Group(); g.add(grassField(2600, [-26, 26, -9.6, -6.2], 0.3, 0.95)); return g })
  const fgL = grassField(1400, [-22, -9.5, -2, 4.0], 0.3, 1.0); world.add(fgL)
  const fgR = grassField(3600, [8.5, 22, -2, 4.5], 0.4, 1.5); world.add(fgR)
  const midG = grassField(1600, [-16, 8, -5.6, -4.6], 0.25, 0.7); world.add(midG)
  const fgC = grassField(3000, [-14, 8, 4.2, 7.5], 0.4, 1.5); world.add(fgC)
  const courtG1 = grassField(2200, [-20, 12, -5.5, 0.5], 0.06, 0.26); world.add(courtG1)
  const courtG2 = grassField(1400, [-8, 12, 0.5, 4.2], 0.06, 0.26); world.add(courtG2)
  const path = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 9.5), new THREE.MeshStandardMaterial({ color: gcol(0.34), roughness: 1 })); path.rotation.x = -Math.PI / 2; path.position.set(-1.2, 0.006, -0.8); world.add(path)

  // ---------------- warrior (primitives, procedural animation)
  function makeWarrior() {
    const root = new THREE.Group()
    const body = new THREE.Group(); root.add(body)
    const robeM = new THREE.MeshStandardMaterial({ color: gcol(0.55), roughness: 0.9, emissive: gcol(0.3), side: THREE.DoubleSide })
    const hakM = new THREE.MeshStandardMaterial({ color: gcol(0.3), roughness: 0.9, emissive: gcol(0.16), side: THREE.DoubleSide })
    const darkM = std(0.2), whiteM = new THREE.MeshBasicMaterial({ color: 0xffffff }), hatM = new THREE.MeshBasicMaterial({ color: gcol(0.5), side: THREE.DoubleSide })
    const legs = []
    for (const sx of [-1, 1]) {
      const p = new THREE.Group(); p.position.set(sx * 0.11, 0.78, 0)
      const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.62, 3, 8), darkM); l.position.y = -0.36; p.add(l)
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, 0.3), std(0.55)); f.position.set(0, -0.76, 0.07); p.add(f)
      root.add(p); legs.push(p)
    }
    // tall layered robe: stacked flared panels, each with a bright hem line (reads as ribbed layers in dots)
    const glowM = new THREE.MeshBasicMaterial({ color: 0xffffff })
    const robeTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 128; const x = c.getContext('2d')
      for (let j = 0; j < 128; j++) { const band = Math.floor(j / 16), f = (j % 16) / 16; const l = (band % 2 ? 60 : 230) * (0.55 + 0.45 * Math.min(1, f * 1.4)) + (f > 0.88 ? 40 : 0); x.fillStyle = `rgb(${Math.min(255, l)},${Math.min(255, l)},${Math.min(255, l)})`; x.fillRect(0, j, 8, 1) }
      const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; return t })()
    const rp = []
    for (let i = 0; i <= 28; i++) { const u = i / 28; rp.push(new THREE.Vector2(0.13 + 0.05 * Math.sin(u * 3.0) + 0.145 * Math.pow(u, 1.8) + (u > 0.9 ? 0.02 * Math.sin((u - 0.9) * 60) : 0), 1.44 - 1.2 * u)) }
    const robeMat = new THREE.MeshStandardMaterial({ map: robeTex, emissiveMap: robeTex, color: gcol(0.85), emissive: gcol(0.22), roughness: 0.9, side: THREE.DoubleSide })
    const robeMesh = new THREE.Mesh(new THREE.LatheGeometry(rp, 28), robeMat); robeMesh.scale.z = 0.78; body.add(robeMesh)
    const hak = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.3, 0.03), new THREE.Vector2(0.25, 0.32), new THREE.Vector2(0.2, 0.55)], 20), hakM); hak.scale.z = 0.8; body.add(hak)
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 10), robeM); chest.scale.set(1.0, 0.7, 0.75); chest.position.y = 1.38; body.add(chest)
    for (const sx of [-1, 1]) { const sode = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.16), darkM); sode.position.set(sx * 0.27, 1.52, 0); sode.rotation.z = -sx * 0.25; body.add(sode) }
    const sash = new THREE.Mesh(new THREE.TorusGeometry(0.215, 0.05, 6, 24), glowM); sash.rotation.x = Math.PI / 2; sash.position.y = 0.98; sash.scale.y = 0.8; body.add(sash)
    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), glowM); knot.position.set(0.14, 0.97, 0.16); body.add(knot)
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.012), glowM); tail.position.set(0.15, 0.7, 0.2); tail.rotation.z = 0.1; body.add(tail)
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.025, 5, 14, 3.4), glowM); collar.rotation.x = -1.2; collar.position.set(0, 1.5, 0.05); body.add(collar)
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), std(0.3)); head.position.y = 1.6; body.add(head)
    const hat = new THREE.Group(); hat.position.y = 1.62; body.add(hat)
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.26, 28, 1, true), new THREE.MeshStandardMaterial({ color: gcol(0.32), emissive: gcol(0.1), roughness: 1, side: THREE.DoubleSide })); cone.position.y = 0.15; hat.add(cone)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 6, 48), new THREE.MeshBasicMaterial({ color: gcol(0.6) })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; hat.add(rim)
    const waistGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); waistGlow.scale.set(0.9, 0.7, 1); waistGlow.position.set(0, 0.98, 0.1); body.add(waistGlow)
    const arms = []
    for (const sx of [-1, 1]) {
      const p = new THREE.Group(); p.position.set(sx * 0.26, 1.42, 0)
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), std(0.6)); hand.position.y = -0.64; p.add(hand)
      for (let k = 0; k < 3; k++) { const rb = new THREE.Mesh(new THREE.TorusGeometry(0.09 + k * 0.015, 0.01, 4, 12), new THREE.MeshBasicMaterial({ color: gcol(0.75) })); rb.rotation.x = Math.PI / 2; rb.position.y = -0.08 - k * 0.12; p.add(rb) }
      const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.12, 0.4, 10, 1, true), robeM); sl.position.y = -0.2; p.add(sl)
      const fo = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.22, 3, 6), std(0.4)); fo.position.y = -0.5; p.add(fo)
      body.add(p); arms.push(p)
    }
    // sword in the right hand (+x side): held low in front
    const sword = new THREE.Group(); sword.position.set(0, -0.6, 0.02); sword.rotation.x = -0.35
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.15, 0.016), whiteM); blade.position.y = -0.57; sword.add(blade)
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.055, 1.18, 0.006), new THREE.MeshBasicMaterial({ color: PURPLE })); edge.position.y = -0.58; sword.add(edge)
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.025, 0.05), whiteM); guard.position.y = -0.02; sword.add(guard)
    const tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(150,100,255,0.9)'], [1, 'rgba(150,100,255,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); tip.scale.set(0.8, 0.8, 1); tip.position.y = -1.15; sword.add(tip)
    arms[1].add(sword)
    // sheathed scabbard on the left hip
    const saya = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.85, 0.05), darkM); saya.position.set(-0.24, 0.78, -0.1); saya.rotation.z = 0.5; saya.rotation.x = 0.15; body.add(saya)
    const sayaTip = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.06), std(0.5)); sayaTip.position.set(-0.44, 0.47, -0.12); sayaTip.rotation.z = 0.5; body.add(sayaTip)
    // cloak behind
    const cg = new THREE.PlaneGeometry(0.6, 1.35, 8, 16)
    const cloak = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: gcol(0.36), roughness: 1, emissive: gcol(0.18), side: THREE.DoubleSide })); cloak.position.set(-0.1, 0.82, -0.2); body.add(cloak)
    const base = cg.attributes.position.array.slice()
    root.userData = { legs, arms, body, cloak, base, sword, hat }
    return root
  }
  const warriorPair = [makeWarrior(), makeWarrior()]
  let WX = (opt.startW || [0.4, -1.0])[0], WZ = (opt.startW || [0.4, -1.0])[1]
  for (const [i, w] of warriorPair.entries()) { w.rotation.y = -1.15; w.position.set(WX, 0, WZ); w.scale.setScalar(opt.wscale || 1.45); (i ? mirror : world).add(w) }
  const slashMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.85, 0.85, 0.9), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })
  const slash = new THREE.Mesh(new THREE.TorusGeometry(2.2 * (opt.slashBoost || 1), 0.06, 6, 48, 2.0), slashMat); slash.position.set(WX, 1.2, WZ); scene.add(slash)
  const slashRed = new THREE.Mesh(new THREE.TorusGeometry(2.28 * (opt.slashBoost || 1), 0.025, 6, 48, 2.0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.12, 0.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(slashRed)
  const slashGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(205,205,215,0.9)'], [1, 'rgba(205,205,215,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }))
  slashGlow.scale.set(4, 4, 1); slashGlow.position.set(WX + 1.6, 1.6, WZ - 0.8); scene.add(slashGlow)

  let skillT0 = -1
  let HEAD = -1.15, mv = 0, walkPh = 0, lastT = null, parX = 0, parY = 0
  const ptr = { x: 0, y: 0, has: false, dirty: false }
  const tgt = { x: 0.4, z: -1.0 }
  const ray = new THREE.Raycaster(), gPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitV = new THREE.Vector3()
  let PX = -4, PZ = 0
  const pillar = []
  const crossTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')
    const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,230,230,1)'); g.addColorStop(0.12, 'rgba(255,90,100,0.7)'); g.addColorStop(0.5, 'rgba(255,30,50,0.12)'); g.addColorStop(1, 'rgba(255,30,50,0)')
    x.fillStyle = g; x.fillRect(0, 0, 256, 256)
    const h = x.createLinearGradient(0, 0, 256, 0); h.addColorStop(0, 'rgba(255,60,80,0)'); h.addColorStop(0.5, 'rgba(255,200,205,1)'); h.addColorStop(1, 'rgba(255,60,80,0)')
    x.fillStyle = h; x.fillRect(0, 126, 256, 4)
    const v = x.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(255,60,80,0)'); v.addColorStop(0.5, 'rgba(255,200,205,1)'); v.addColorStop(1, 'rgba(255,60,80,0)')
    x.fillStyle = v; x.fillRect(125, 0, 6, 256)
    return new THREE.CanvasTexture(c)
  })()
  const PH = 6.0 * (opt.pillarH || 1)
  const WB = opt.washBoost || 1
  const lathePts = []
  for (let i = 0; i <= 24; i++) { const y = i / 24; lathePts.push(new THREE.Vector2(0.13 + 1.0 * Math.pow(1 - y, 4.5) + 0.05 * (1 - y), y)) }
  const mkPillar = () => {
    const g = new THREE.Group(); g.position.set(PX, 0, PZ)
    const outer = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.08, 0.16), transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); g.add(outer)
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd0d6, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(core)
    const base = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture([[0, 'rgba(255,40,60,0.95)'], [0.4, 'rgba(255,30,50,0.35)'], [1, 'rgba(255,30,50,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); base.scale.set(3.2, 1.6, 1); base.position.y = 0.15; g.add(base)
    const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: crossTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); flare.scale.set(13, 3.6, 1); g.add(flare)
    g.userData = { outer, core, base, flare }
    return g
  }
  for (const par of [scene, mirror]) { const g = mkPillar(); par.add(g); pillar.push(g) }
  for (const lx of [-12, -6, 0, 6, 11]) { const l = new THREE.PointLight(PURPLE, 0.8, 8, 1.6); l.position.set(lx, 1.6, -4.6); scene.add(l) }
  const wLight = new THREE.PointLight(0xffffff, 7, 9, 1.5); scene.add(wLight)
  const reflTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 128; const x = c.getContext('2d'); const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 128); return new THREE.CanvasTexture(c) })()
  const refl = new THREE.Sprite(new THREE.SpriteMaterial({ map: reflTex, transparent: true, opacity: 0.3 * (opt.reflBoost || 1), depthWrite: false })); refl.scale.set(0.9 * (opt.reflBoost || 1), 2.8 * (opt.reflBoost || 1), 1); scene.add(refl)
  const pillarLight = new THREE.PointLight(new THREE.Color(1, 0.1, 0.2), 0, 8, 1.6); pillarLight.position.set(PX, 1.2, PZ + 0.5); scene.add(pillarLight)
  const NR = 26
  const rsGeo = new THREE.BufferGeometry(); const rsP = new Float32Array(NR * 3), rsC = new Float32Array(NR * 3)
  rsGeo.setAttribute('position', new THREE.BufferAttribute(rsP, 3)); rsGeo.setAttribute('color', new THREE.BufferAttribute(rsC, 3))
  const redSparks = new THREE.Points(rsGeo, new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); redSparks.frustumCulled = false; scene.add(redSparks)
  const sstep = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u) }
  // slash timeline: anticipation (0-0.3s), fast swing (0.3-0.6s), follow-through and settle (0.6-1.5s)
  function swingAt(st) {
    const ant = sstep(0, 0.3, st) * (1 - sstep(0.3, 0.38, st))
    const hit = sstep(0.3, 0.6, st) * (1 - sstep(0.75, 1.5, st))
    return { ant, hit }
  }
  function animWarrior(w, t) {
    const u = w.userData, p = walkPh, st = skillT0 >= 0 && t - skillT0 < 4.6 ? t - skillT0 : -1
    const { ant, hit } = swingAt(st)
    const stepA = (0.1 + 0.5 * mv) * (1 - 0.6 * hit)
    u.legs[0].rotation.x = Math.sin(p) * stepA; u.legs[1].rotation.x = -Math.sin(p) * stepA
    // weight shift, breathing, lean into the strike
    u.body.position.set(Math.sin(p * 0.5) * 0.035 + ant * 0.05 - hit * 0.06, Math.abs(Math.sin(p)) * (0.02 + 0.05 * mv) + Math.sin(t * 1.1) * 0.008, 0)
    u.body.rotation.z = Math.sin(p) * 0.018 + Math.sin(t * 0.6) * 0.01 + ant * 0.07 - hit * 0.05
    u.body.rotation.y = ant * 0.35 - hit * 0.6
    u.hat.rotation.z = Math.sin(t * 0.9) * 0.025 - hit * 0.05
    u.arms[0].rotation.x = 0.15 - Math.sin(p) * (0.25 + 0.3 * mv) + hit * 0.4
    let ang = -0.75 + Math.sin(p * 0.5) * 0.04 + Math.sin(t * 1.1) * 0.015
    ang += ant * 0.85 - hit * 1.75
    u.arms[1].rotation.x = ang; u.arms[1].rotation.z = -0.15 - hit * 0.1
    u.sword.rotation.x = -0.35 - hit * 0.5
    const pos = u.cloak.geometry.attributes.position
    const gust = 1 + 1.4 * hit + 0.5 * ant + 0.7 * mv
    for (let i = 0; i < pos.count; i++) {
      const bx = u.base[i * 3], by = u.base[i * 3 + 1], d = (0.75 - by) / 1.5
      const lag = Math.sin(t * 1.8 - d * 2.2) * 0.12 + Math.sin(t * 3.1 - d * 4 + bx * 2) * 0.05
      pos.setZ(i, -d * (0.2 + lag) * gust - Math.sin(t * 2.4 + by * 4 + bx * 3) * 0.05 * d * gust)
      pos.setX(i, bx * (1 + d * 0.35 * gust) - d * 0.3 * gust + Math.sin(t * 1.6 - d * 3) * 0.06 * d * gust)
    }
    pos.needsUpdate = true
  }

  // ---------------- water overlay: ripples + soft tint
  const ripMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector2(WX, WZ) }, uK: { value: -1 }, uR: { value: new THREE.Vector2(PX, PZ) }, uRK: { value: -1 } },
    vertexShader: 'varying vec3 vP; void main(){ vP=(modelMatrix*vec4(position,1.0)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.0); }',
    fragmentShader: `
      uniform float uT; uniform vec2 uC; uniform float uK; uniform vec2 uR; uniform float uRK; varying vec3 vP;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      void main(){
        vec2 q = vP.xz; float a = 0.0;
        vec2 pe = (q - vec2(${PCX.toFixed(2)}, ${PCZ.toFixed(2)})) / vec2(${PRX.toFixed(2)}, ${PRZ.toFixed(2)}); float inP = 1.0 - smoothstep(0.92, 1.0, length(pe));
        // base ripple rings around the feet, always on
        float d = distance(q, uC); float ph = d*3.0 - uT*1.1;
        a += pow(max(0.0, sin(ph*2.0)), 18.0) * exp(-d*0.5) * 0.7;
        // wandering rings
        for(int i=0;i<5;i++){
          vec2 c = vec2(mix(-4.5,1.5,h(vec2(float(i),1.0))), mix(2.0,5.2,h(vec2(float(i),7.0))));
          float age = fract(uT*0.12 + float(i)*0.2); float dd = distance((q-c)*vec2(1.0,2.6), vec2(0.0));
          a += exp(-pow((dd-age*2.6)*5.0,2.0)) * (1.0-age) * 0.8;
        }
        // slash splash
        if(uK >= 0.0){ float dd = distance(q, uC+vec2(1.2,0.8)); a += exp(-pow((dd-uK*4.0)*2.2,2.0)) * (1.0-uK) * 0.45; }
        // long glints
        float g = pow(max(0.0, sin(q.x*7.0 + sin(q.y*3.0+uT)*2.0 + uT*0.7)), 28.0) * 0.08;
        float rr = 0.0;
        if(uRK >= 0.0){ float d2 = distance((q-uR)*vec2(1.0,1.6), vec2(0.0)); rr = exp(-pow((d2-uRK*6.0)*2.4,2.0))*(1.0-uRK)*0.9 + exp(-d2*1.1)*(1.0-uRK)*0.5; }
        gl_FragColor = vec4(vec3((a + g) * inP) + vec3(rr, rr*0.12, rr*0.22), 1.0);
      }`,
    blending: THREE.AdditiveBlending,
  })
  const pond = new THREE.Mesh(new THREE.CircleGeometry(1, 56), new THREE.MeshBasicMaterial({ color: 0x020204, transparent: true, opacity: 0.55, depthWrite: false })); pond.rotation.x = -Math.PI / 2; pond.scale.set(PRX, PRZ, 1); pond.position.set(PCX, 0.002, PCZ); scene.add(pond)
  const ripples = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), ripMat); ripples.rotation.x = -Math.PI / 2; ripples.position.set(-2, 0.012, 0); scene.add(ripples)
  // the pond has to be below the transparent overlay in draw order
  pond.renderOrder = 1; ripples.renderOrder = 2

  // ---------------- sparks off the sword
  const NS = 54
  const spGeo = new THREE.BufferGeometry(); const spP = new Float32Array(NS * 3), spC = new Float32Array(NS * 3)
  spGeo.setAttribute('position', new THREE.BufferAttribute(spP, 3)); spGeo.setAttribute('color', new THREE.BufferAttribute(spC, 3))
  const sparks = new THREE.Points(spGeo, new THREE.PointsMaterial({ size: 3.2, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sparks.frustumCulled = false; scene.add(sparks)
  const tipV = new THREE.Vector3()
  // ---------------- fireflies
  const FF = 40
  const ffGeo = new THREE.BufferGeometry(); const ffa = new Float32Array(FF * 3)
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffa, 3))
  const ffMat = new THREE.PointsMaterial({ color: 0xffffff, size: 4, sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })
  const ff = new THREE.Points(ffGeo, ffMat); scene.add(ff)

  // sprites: window + lantern glows
  const glowW = glowTexture([[0, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']])
  const glowP = glowTexture([[0, 'rgba(150,100,255,0.9)'], [0.4, 'rgba(120,70,255,0.35)'], [1, 'rgba(120,70,255,0)']])
  const sprites = []
  for (const lp of lanterns) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowP, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(4.2, 4.2, 1); s.position.copy(lp); scene.add(s); sprites.push(s) }
  const wglow = []
  wins.forEach((w, i) => {
    if (w.userData.win < 0) return
    const p = new THREE.Vector3(); w.getWorldPosition(p)
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowW, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); s.scale.set(6.4, 4.2, 1); s.position.copy(p).add(new THREE.Vector3(0, 0, 0.4)); scene.add(s); wglow.push(s)
  })

  // ---------------- dot pass
  const dotMat = new THREE.ShaderMaterial({
    uniforms: { uTex: { value: rt.texture }, uCols: { value: cols }, uRows: { value: ROWS }, uSS: { value: SS }, uRes: { value: new THREE.Vector2(canvas.width, canvas.height) }, uPitch: { value: DOT * dpr } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }',
    fragmentShader: `
      uniform sampler2D uTex; uniform float uCols, uRows, uSS, uPitch; uniform vec2 uRes; varying vec2 vUv;
      void main(){
        vec2 px = vUv * uRes; vec2 cell = floor(px / uPitch); vec2 f = fract(px / uPitch) - 0.5;
        vec3 c = vec3(0.0);
        for(int i=0;i<3;i++) for(int j=0;j<3;j++){
          vec2 o = (vec2(float(i),float(j)) - 1.0) / uSS * 0.8;
          c += texture2D(uTex, (cell + 0.5 + o) / vec2(uCols, uRows)).rgb;
        }
        c /= 9.0;
        float lum = dot(c, vec3(0.299,0.587,0.114));
        float pur = clamp((c.b - (c.r + c.g) * 0.5 - 0.02) * 5.0, 0.0, 1.0);
        float v = clamp(pow(lum, 0.55) * 1.3, 0.0, 1.0); v = smoothstep(0.05, 0.95, v);
        float r = mix(0.1, 0.55, v) * (0.35 + 0.65*smoothstep(0.0, 0.18, v) + 0.0);
        float d = length(f);
        float a = 1.0 - smoothstep(r - 0.06, r + 0.06, d);
        vec3 bg = vec3(0.045, 0.045, 0.05);
        float red = clamp((c.r - (c.g + c.b) * 0.5 - 0.02) * 5.0, 0.0, 1.0);
        vec3 ink = mix(vec3(0.18 + 0.82*v), vec3(0.55,0.36,0.96), pur);
        ink = mix(ink, vec3(0.95,0.2,0.28), red);
        gl_FragColor = vec4(mix(bg, ink, a * (0.25 + 0.75 * max(max(v, pur), red))), 1.0);
      }`,
  })
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), dotMat)
  const post = new THREE.Scene(); post.add(quad); const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const clampT = (x, z) => ({ x: Math.min(7.5, Math.max(-8.3, x)), z: Math.min(3.4, Math.max(-4.2, z)) })
  const trigger = (t) => {
    if (skillT0 >= 0 && t - skillT0 <= 4.6) return false
    const dx = tgt.x - WX, dz = tgt.z - WZ, d = Math.hypot(dx, dz)
    if (ptr.has && d > 0.6) HEAD = Math.atan2(dx, dz)
    const dist = Math.min(5.6, Math.max(3.4, ptr.has ? d : 4.2)), c = clampT(WX + Math.sin(HEAD) * dist, WZ + Math.cos(HEAD) * dist)
    PX = c.x; PZ = Math.max(c.z, -4.4); skillT0 = t; return true
  }
  const pointer = (nx, ny) => { ptr.x = nx; ptr.y = ny; ptr.has = true; ptr.dirty = true }
  // touch: a tap far from the warrior walks him there; a tap on or near him slashes
  const tap = (nx, ny, kind, t) => {
    pointer(nx, ny)
    if (kind !== 'touch') return trigger(t)
    ray.setFromCamera({ x: nx, y: ny }, camera); if (!ray.ray.intersectPlane(gPlane, hitV)) return false
    if (Math.hypot(hitV.x - WX, hitV.z - WZ) < 2.6) { return trigger(t) }
    return false
  }
  function render(t, noDraw) {
    grassMat.uniforms.uT.value = t; ripMat.uniforms.uT.value = t
    const dt = lastT === null ? 0 : Math.min(0.1, Math.max(0, t - lastT)); lastT = t
    const st = skillT0 >= 0 && t - skillT0 < 4.6 ? t - skillT0 : -1
    if (ptr.dirty) { ray.setFromCamera({ x: ptr.x, y: ptr.y }, camera); if (ray.ray.intersectPlane(gPlane, hitV)) { const c = clampT(hitV.x, hitV.z); tgt.x = c.x; tgt.z = c.z } ptr.dirty = false }
    const busy = st >= 0 && st < 1.7
    const dx = tgt.x - WX, dz = tgt.z - WZ, dd = Math.hypot(dx, dz)
    let want = 0
    if (!busy && dd > 0.18) {
      const sp = Math.min(3.2, 0.7 + dd * 1.3); want = Math.min(1, sp / 2.8)
      let da = Math.atan2(dx, dz) - HEAD; da = Math.atan2(Math.sin(da), Math.cos(da)); HEAD += da * Math.min(1, dt * 7)
      const fa = Math.max(0.15, 1 - Math.abs(da) / 1.6); const stp = Math.min(dd, sp * dt * fa); WX += dx / dd * stp; WZ += dz / dd * stp
    }
    mv += (want - mv) * Math.min(1, dt * 7); walkPh += dt * (1.5 + mv * 6)
    for (const w of warriorPair) { w.position.set(WX, 0, WZ); w.rotation.y = HEAD; animWarrior(w, t) }
    ripMat.uniforms.uC.value.set(WX, WZ); ripMat.uniforms.uR.value.set(PX, PZ)
    for (const g of pillar) g.position.set(PX, 0, PZ)
    pillarLight.position.set(PX, 1.2, PZ + 0.5); wLight.position.set(WX, 3.2, WZ + 0.8); refl.position.set(WX, 0.75, WZ + 0.55)
    slash.position.set(WX, 1.4, WZ); slashRed.position.copy(slash.position)
    { const ph = HEAD + 1.15; slashGlow.position.set(WX + 1.6 * Math.cos(ph) - 0.8 * Math.sin(ph) * -1, 1.8, WZ - 1.6 * Math.sin(ph) - 0.8 * Math.cos(ph)) }
    parX += ((ptr.has ? ptr.x : 0) - parX) * Math.min(1, dt * 3); parY += ((ptr.has ? ptr.y : 0) - parY) * Math.min(1, dt * 3)
    ripMat.uniforms.uK.value = st > 0.45 && st < 2.1 ? (st - 0.45) / 1.65 : -1
    const k = st > 0.3 && st < 0.9 ? (st - 0.3) / 0.6 : -1
    const pt = st - 0.5, pOn = st > 0.5
    const rise = sstep(0, 0.35, pt), widen = sstep(0.3, 0.9, pt), thin = sstep(2.5, 3.8, pt)
    const penv = pOn ? rise * (1 - sstep(3.3, 4.4, pt)) * (thin > 0 ? 0.65 + 0.35 * hash(Math.floor(t * 30)) : 1) : 0
    const bt = st - 0.42, burst = st > 0.42 ? sstep(0, 0.12, bt) * (1 - sstep(0.12, 0.9, bt)) : 0
    for (const g of pillar) {
      const ud = g.userData; const H = PH * rise; g.visible = pOn || burst > 0
      const wsc = (0.12 + 0.88 * widen) * (1 - 0.82 * thin) * (1 + 0.06 * Math.sin(t * 25))
      ud.outer.scale.set(wsc, Math.max(0.01, H), wsc); ud.core.scale.set(wsc, Math.max(0.01, H), 1 + 0 * wsc); ud.core.position.y = H / 2
      ud.outer.material.opacity = 0.85 * penv; ud.core.material.opacity = 0.9 * penv
      ud.base.material.opacity = Math.min(1, penv * 0.65 + burst * 0.8); ud.base.scale.set((4.2 + 4 * burst) * WB, (1.9 + 1.6 * burst) * WB, 1)
      ud.flare.material.opacity = penv * (1 - 0.5 * thin); ud.flare.position.y = H; ud.flare.scale.set(11 * (1 + 0.08 * Math.sin(t * 9)) * (1 - 0.4 * thin) * (0.3 + 0.7 * widen), 7.5 * (1 - 0.4 * thin) * (0.3 + 0.7 * widen), 1)
    }
    pillarLight.intensity = 5 * penv + 6 * burst
    ripMat.uniforms.uRK.value = pOn && pt < 2.6 ? pt / 2.6 : -1
    for (let i = 0; i < NR; i++) { const ag = pOn ? (pt * 1.1 + i / NR) % 1 : 1; rsP[i * 3] = PX + (hash(i + 900) - 0.5) * 1.2 * (1 - ag * 0.3); rsP[i * 3 + 1] = 0.2 + ag * (1.2 + hash(i + 901) * 3.5); rsP[i * 3 + 2] = PZ + (hash(i + 902) - 0.5) * 0.8; const f = (1 - ag) * penv; rsC[i * 3] = f; rsC[i * 3 + 1] = f * 0.14; rsC[i * 3 + 2] = f * 0.22 }
    rsGeo.attributes.position.needsUpdate = true; rsGeo.attributes.color.needsUpdate = true
    // sword edge reddens as the skill charges
    const charge = st >= 0 ? sstep(0, 0.3, st) * (1 - sstep(0.9, 2.0, st)) : 0
    for (const w of warriorPair) { const e = w.userData.sword.children[1].material.color; e.setRGB(0.545 + (1 - 0.545) * charge, 0.36 - 0.24 * charge, 0.965 - 0.8 * charge) }
    slashMat.opacity = k >= 0 ? 0.35 * (1 - k) : 0; slashRed.material.opacity = k >= 0 ? 0.95 * (1 - k) : 0; slashGlow.material.opacity = k >= 0 ? 0.25 * (1 - k) : 0
    if (k >= 0) { slash.rotation.set(0.2, 0.6 + (HEAD + 1.15), -1.3 + k * 1.4); slash.scale.setScalar(0.8 + k * 0.4); slashRed.rotation.copy(slash.rotation); slashRed.position.copy(slash.position); slashRed.scale.copy(slash.scale) }
    warriorPair[0].updateMatrixWorld(true)
    warriorPair[0].userData.sword.children[3].getWorldPosition(tipV)
    for (let i = 0; i < NS; i++) {
      const age = (t * (k >= 0 ? 1.8 : 0.9) + i / NS) % 1, burst = k >= 0 ? 2.2 : 1
      const sp = (hash(i + 800) - 0.5) * 1.4 * age * burst
      spP[i * 3] = tipV.x + sp + age * 0.3; spP[i * 3 + 1] = tipV.y + age * (0.5 + hash(i + 801)) * burst - age * age * 0.6; spP[i * 3 + 2] = tipV.z + (hash(i + 802) - 0.5) * 0.8 * age
      const f = (1 - age) * (k >= 0 ? 1 : 0.55)
      if (i % 3 === 0) { spC[i * 3] = 0.55 * f; spC[i * 3 + 1] = 0.36 * f; spC[i * 3 + 2] = 0.96 * f } else { spC[i * 3] = f; spC[i * 3 + 1] = f; spC[i * 3 + 2] = f }
    }
    spGeo.attributes.position.needsUpdate = true; spGeo.attributes.color.needsUpdate = true
    // window flicker
    wins.forEach((w, i) => { if (w.userData.win >= 0) { const f = 0.45 + 0.1 * Math.sin(t * 6 + i * 2.1) + 0.04 * Math.sin(t * 17 + i); w.material.color.setRGB(f * 0.88, f * 0.74, f); winsM[i].material.color.setRGB(f * 0.88, f * 0.74, f) } })
    pl.forEach((l, i) => { l.intensity = 4 * (0.9 + 0.1 * Math.sin(t * 2.3 + i * 1.7)) })
    for (const r of rays) { r.rotation.z = r.userData.a + Math.sin(t * 0.12 + r.userData.a) * 0.04; r.position.copy(MOON); r.position.z -= 0.1 }
    for (let i = 0; i < FF; i++) {
      ffa[i * 3] = ((hash(i) * 44 - 22 + t * 0.35 * (hash(i + 5) - 0.4) + Math.sin(t * 0.5 + i) * 1.3) % 44 + 44) % 44 - 22
      ffa[i * 3 + 1] = 0.4 + hash(i + 7) * 3.2 + Math.sin(t * 0.8 + i * 2) * 0.35
      ffa[i * 3 + 2] = -6 + hash(i + 9) * 11
    }
    ffGeo.attributes.position.needsUpdate = true
    ffMat.opacity = 0.35
    const C = opt.cam || { pos: [1.5, 8.2, 10.2], look: [-1.8, 2.0, -3.4], fov: 46 }; camera.fov = C.fov; camera.updateProjectionMatrix(); camera.position.set(C.pos[0] + parX * 1.4, C.pos[1] + parY * 0.5, C.pos[2]); camera.lookAt(C.look[0] + parX * 0.6, C.look[1], C.look[2])
    if (window.__cam) { camera.fov = window.__cam.fov; camera.updateProjectionMatrix(); camera.position.set(...window.__cam.pos); camera.lookAt(...window.__cam.look) }
    if (noDraw) return
    renderer.setRenderTarget(rt); renderer.render(scene, camera)
    renderer.setRenderTarget(null); renderer.render(post, postCam)
  }
  return { render, renderer, trigger, pointer, tap, _scene: scene, _camera: camera, _THREE: THREE }
        }
