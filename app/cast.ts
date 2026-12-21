import * as THREE from "three";

/* The cast: the people, creatures and ships that move through the sets built in world.ts.
   Every scene here is pinned to a window of story time and to where the camera is at that moment. */

type HF = (x: number, z: number) => number;
type U = { value: number };
export type Stage = {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera; small: boolean; dpr: number; uTime: U;
  sprite: (color: string, scale: number) => THREE.Sprite;
  camAt: (t: number, pos: THREE.Vector3, look: THREE.Vector3) => void;
  ship: THREE.Object3D;
  sets: Record<"music" | "trees" | "bel" | "numenor" | "rings" | "shire" | "mordor" | "moria", THREE.Object3D>;
  ground: Record<"bel" | "num" | "shire" | "mordor", HF>;
  water: { mesh: THREE.Object3D; u: { uSurge: U; uSurgeX: U; uBend: U } };
};

const V3 = THREE.Vector3;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const win = (a: number, b: number, c: number, d: number, x: number) => ss(a, b, x) * (1 - ss(c, d, x));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
const C = (hex: string) => new THREE.Color(hex);
const hot = (r: number, g: number, b: number) => new THREE.Color(r, g, b); // any channel above 1.5 glows unlit
function rng(seed: number) {
  let s = seed | 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ───────────────────────── shaders ───────────────────────── */

const SOLID_VERT = /* glsl */ `
  uniform float uTime, uWave;
  attribute vec3 aC; varying vec3 vC, vW;
  void main(){
    vec3 q = position;
    q.z += sin(q.x*1.7 - uTime*6.) * uWave * q.x;
    vec4 p = vec4(q, 1.);
    #ifdef USE_INSTANCING
      p = instanceMatrix * p;
    #endif
    vC = aC;
    #ifdef USE_INSTANCING_COLOR
      vC *= instanceColor;
    #endif
    vec4 w = modelMatrix * p; vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const SOLID_FRAG = /* glsl */ `
  uniform vec3 uAmb, uKey, uKeyDir, uFog, uRim, uPt, uPtCol; uniform float uFogD, uMin, uGain, uPtK, uFogK;
  varying vec3 vC, vW;
  void main(){
    vec3 v = normalize(cameraPosition - vW);
    vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
    if (dot(n, v) < 0.) n = -n;
    vec3 L = uPt - vW;
    vec3 light = uAmb + uMin + uKey * max(dot(n, normalize(uKeyDir)), 0.) + uPtCol * max(dot(n, normalize(L)), 0.) / (1. + dot(L, L) * uPtK);
    vec3 col = vC * light + uRim * pow(1. - max(dot(n, v), 0.), 2.5);
    float em = step(1.5, max(vC.r, max(vC.g, vC.b)));
    col = mix(col, vC, em);
    float d = length(cameraPosition - vW);
    col = mix(col, uFog, min(1., (1. - exp(-uFogD*uFogD*d*d)) * (1. - em*.6) * uFogK));
    gl_FragColor = vec4(col * uGain, 1.);
  }`;
const POINT_FRAG = /* glsl */ `
  varying vec3 vC; varying float vA;
  void main(){ float a = smoothstep(.5, .0, length(gl_PointCoord - .5)); gl_FragColor = vec4(vC * a * a * vA, 1.); }`;
const SMOKE_FRAG = /* glsl */ `
  varying vec3 vC; varying float vA;
  void main(){ float a = smoothstep(.5, .05, length(gl_PointCoord - .5)); gl_FragColor = vec4(vC, a * vA); }`;
const FLOW_VERT = /* glsl */ `
  uniform float uTime, uSize, uAlpha, uFront, uSpeed; attribute vec3 aCol; attribute float aU, aSeed; varying vec3 vC; varying float vA;
  void main(){
    vC = aCol; vA = uAlpha * step(aU, uFront) * (.55 + .45*sin(uTime*uSpeed + aSeed*40. - aU*30.));
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_PointSize = clamp(uSize * (.6 + aSeed) * (30. / -mv.z), 1., 14.);
    gl_Position = projectionMatrix * mv;
  }`;
const PLUME_VERT = /* glsl */ `
  uniform float uTime, uSize, uAlpha, uRise, uDrift; uniform vec3 uCol; attribute float aSeed; varying vec3 vC; varying float vA;
  void main(){
    float ph = fract(uTime*.05*(.6 + aSeed*.8) + aSeed*7.);
    vec3 p = position + vec3(ph*uDrift + sin(ph*6. + aSeed*20.)*uRise*.06, ph*uRise, cos(ph*4. + aSeed*9.)*uRise*.06);
    vC = uCol; vA = uAlpha * ph * (1. - ph) * 4.;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_PointSize = clamp(uSize * (1. + ph*5.) * (60. / -mv.z), 1., 110.);
    gl_Position = projectionMatrix * mv;
  }`;
const SPARK_VERT = /* glsl */ `
  uniform float uTime, uSize, uAlpha, uReach, uGrav; uniform vec3 uO, uAim, uCol; attribute vec3 aDir; attribute float aSeed; varying vec3 vC; varying float vA;
  void main(){
    float ph = fract(uTime*(.6 + aSeed*.7) + aSeed*11.);
    vec3 p = uO + (uAim + aDir*.45) * ph * uReach; p.y -= ph*ph*uGrav;
    vC = uCol * mix(1.6, .5, ph); vA = uAlpha * (1. - ph);
    vec4 mv = viewMatrix * vec4(p, 1.);
    gl_PointSize = clamp(uSize * (.5 + aSeed) * (30. / -mv.z), 1., 14.);
    gl_Position = projectionMatrix * mv;
  }`;
const DRAKE_VERT = /* glsl */ `
  uniform float uTime, uProg, uShow, uBurst, uSize; uniform vec3 uA, uB;
  attribute vec3 aOff, aDir; attribute float aS, aSeed; varying vec3 vC; varying float vA;
  void main(){
    float s = clamp(uProg*1.25 - aS*.25, 0., 1.);
    vec3 along = uB - uA, fw = normalize(along), side = normalize(cross(fw, vec3(0.,1.,0.)));
    float w = smoothstep(.5, .56, s) * (1. - smoothstep(.8, .86, s)), th = (s - .5) / .36 * 6.2832;
    vec3 p = uA + along*s + vec3(0., sin(s*3.1416)*5., 0.);
    p += (vec3(0.,1.,0.)*(1. - cos(th))*4.5 - fw*sin(th)*4.5) * w;
    p += side*aOff.x + vec3(0.,1.,0.)*(aOff.y + abs(aOff.x)*sin(uTime*9.)*aOff.z*.5);
    p += aDir * uBurst * 12.; p.y -= uBurst*uBurst*4.;
    vec3 c = mix(vec3(1.,.25,.05), vec3(1.,.8,.25), aSeed); if (aS < .04) c = vec3(.6, 1., .4);
    vC = c*2.2; vA = uShow * (1. - uBurst) * (.6 + .4*sin(uTime*30. + aSeed*90.)) * step(.001, s);
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_PointSize = clamp(uSize * (.6 + aSeed) * (30. / -mv.z), 1.5, 12.);
    gl_Position = projectionMatrix * mv;
  }`;

/* ───────────────────────── a kit of parts ───────────────────────── */

const cyl = (rt: number, rb: number, h: number, n = 7) => new THREE.CylinderGeometry(rt, rb, h, n);
const cone = (r: number, h: number, n = 7) => new THREE.ConeGeometry(r, h, n);
const ball = (r: number, w = 8, h = 6) => new THREE.SphereGeometry(r, w, h);
const ico = (r: number, d = 0) => new THREE.IcosahedronGeometry(r, d);
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const tris = (v: number[]) => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); return g; };

type Tint = string | THREE.Color;
type Part = { g: THREE.BufferGeometry; c: THREE.Color; m: THREE.Matrix4 };
const tint = (c: Tint) => (typeof c === "string" ? C(c) : c);
const part = (g: THREE.BufferGeometry, c: Tint, x = 0, y = 0, z = 0, rot: number[] = [0, 0, 0], s: number | number[] = 1): Part => {
  const sc = typeof s === "number" ? [s, s, s] : s;
  return { g, c: tint(c), m: new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])), new V3(sc[0], sc[1], sc[2])) };
};
/** A tapered rod from a to b. */
const limb = (c: Tint, a: number[], b: number[], r0: number, r1 = r0, n = 6): Part => {
  const A = new V3(a[0], a[1], a[2]), B = new V3(b[0], b[1], b[2]), d = B.clone().sub(A), len = Math.max(1e-4, d.length());
  const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), d.normalize());
  return { g: cyl(r1, r0, len, n), c: tint(c), m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new V3(1, 1, 1)) };
};
const at = (parts: Part[], x: number, y: number, z: number, ry = 0, s = 1): Part[] => {
  const m = new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new V3(s, s, s));
  return parts.map((p) => ({ ...p, m: m.clone().multiply(p.m) }));
};
/** Bake parts into one coloured geometry: one draw call per figure. */
const solid = (parts: Part[]) => {
  const P: number[] = [], K: number[] = [], v = new V3();
  for (const { g, c, m } of parts) {
    const n = g.index ? g.toNonIndexed() : g, pos = n.attributes.position;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m); P.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute("aC", new THREE.Float32BufferAttribute(K, 3));
  return out;
};

type Pose = "down" | "up" | "hail" | "warn" | "hold" | "walk" | "out";
type Who = {
  robe: string; cloak?: string; skin?: string; hair?: string; long?: boolean; hood?: string; hat?: string; helm?: string; crown?: Tint; beard?: string;
  staff?: string; sword?: Tint; shield?: string; axe?: boolean; bow?: boolean; arms?: Pose; wide?: number; stone?: string; noRight?: boolean;
};
/** A figure one unit tall, facing +z. Its right hand is on -x. */
const person = (w: Who): Part[] => {
  const k = (c: string) => w.stone ?? c;
  const g = w.wide ?? 1, sh = 0.15 * g, top = k(w.cloak ?? w.robe), skin = k(w.skin ?? "#dba882");
  const p: Part[] = [part(cyl(0.1 * g, 0.2 * g, 0.68), k(w.robe), 0, 0.34, 0), part(ball(0.13), top, 0, 0.7, 0, [0, 0, 0], [1.2 * g, 0.7, 0.85 * g]), part(ball(0.09), skin, 0, 0.87, 0)];
  if (w.cloak) p.push(part(cyl(0.13 * g, 0.25 * g, 0.7), k(w.cloak), 0, 0.36, -0.05, [0, 0, 0], [1, 1, 0.72]));
  if (w.hair) { p.push(part(ball(0.097), k(w.hair), 0, 0.895, -0.028)); if (w.long) p.push(part(cyl(0.07, 0.1, 0.32), k(w.hair), 0, 0.73, -0.085)); }
  if (w.hood) p.push(part(cone(0.13, 0.27), k(w.hood), 0, 0.955, -0.025, [-0.3, 0, 0]));
  if (w.hat) p.push(part(cyl(0.22, 0.22, 0.02, 10), k(w.hat), 0, 0.955, 0), part(cone(0.1, 0.38), k(w.hat), 0, 1.15, -0.025, [-0.14, 0, 0]));
  if (w.helm) p.push(part(ball(0.1), k(w.helm), 0, 0.905, 0, [0, 0, 0], [1, 0.92, 1]), part(cone(0.03, 0.12, 5), k(w.helm), 0, 1.03, 0));
  if (w.crown) p.push(part(cyl(0.105, 0.09, 0.05, 8), w.stone ?? w.crown, 0, 0.975, 0));
  if (w.beard) p.push(part(cone(0.075, 0.3), k(w.beard), 0, 0.73, 0.085, [Math.PI - 0.3, 0, 0]));
  const H: Record<Pose, [number[], number[]]> = {
    down: [[-sh - 0.06, 0.36, 0.03], [sh + 0.06, 0.36, 0.03]], up: [[-sh - 0.1, 1.05, 0.04], [sh + 0.1, 1.05, 0.04]],
    hail: [[-sh - 0.12, 1.06, 0.06], [sh + 0.06, 0.36, 0.03]], warn: [[-sh - 0.06, 0.36, 0.03], [sh + 0.03, 0.88, 0.3]],
    hold: [[-0.05, 0.62, 0.26], [0.05, 0.62, 0.26]], walk: [[-sh - 0.07, 0.6, 0.18], [sh + 0.06, 0.36, 0.03]], out: [[-sh - 0.3, 0.74, 0.02], [sh + 0.3, 0.8, 0.02]],
  };
  const [hr, hl] = H[w.arms ?? "down"];
  if (!w.noRight) p.push(limb(top, [-sh, 0.72, 0], hr, 0.04, 0.03), part(ball(0.036), skin, hr[0], hr[1], hr[2]));
  p.push(limb(top, [sh, 0.72, 0], hl, 0.04, 0.03), part(ball(0.036), skin, hl[0], hl[1], hl[2]));
  if (w.arms === "warn") p.push(part(box(0.09, 0.11, 0.02), skin, hl[0], hl[1] + 0.07, hl[2] + 0.02));
  if (w.staff) { const y0 = Math.max(0, hr[1] - 0.62); p.push(limb(k(w.staff), [hr[0] - 0.01, y0, hr[2] + 0.02], [hr[0] - 0.01, y0 + 1.14, hr[2] + 0.02], 0.016)); }
  if (w.sword) { const h = w.staff ? hl : hr; p.push(limb(w.stone ?? w.sword, h, [h[0], h[1] + 0.56, h[2] + 0.12], 0.02, 0.008)); }
  if (w.shield) p.push(part(cyl(0.17, 0.17, 0.03, 10), k(w.shield), hl[0] + 0.03, hl[1] + 0.12, hl[2] + 0.06, [Math.PI / 2, 0, 0]));
  if (w.axe) p.push(limb(k("#5a4630"), [hr[0], hr[1] - 0.25, hr[2]], [hr[0], hr[1] + 0.5, hr[2] + 0.05], 0.016), part(box(0.02, 0.17, 0.2), k("#b8bcc4"), hr[0], hr[1] + 0.44, hr[2] + 0.13));
  if (w.bow) p.push(limb(k("#5a4630"), [0.1, 0.35, -0.14], [-0.1, 0.98, -0.14], 0.012));
  return p;
};
const horse = (c: string, mane = "#2a2018"): Part[] => [
  part(ball(0.2), c, 0, 0.62, 0, [0, 0, 0], [1, 1, 2.3]), limb(c, [0, 0.66, 0.36], [0, 0.98, 0.6], 0.11, 0.07), part(ball(0.1), c, 0, 1.02, 0.7, [0.5, 0, 0], [0.75, 0.8, 1.7]),
  limb(mane, [0, 0.8, 0.3], [0, 1.1, 0.55], 0.05, 0.03), limb(mane, [0, 0.68, -0.44], [0, 0.36, -0.66], 0.04, 0.015),
  limb(c, [0.1, 0.52, 0.34], [0.1, 0, 0.5], 0.045, 0.03), limb(c, [-0.1, 0.52, 0.34], [-0.1, 0, 0.42], 0.045, 0.03),
  limb(c, [0.1, 0.52, -0.34], [0.1, 0, -0.5], 0.05, 0.03), limb(c, [-0.1, 0.52, -0.34], [-0.1, 0, -0.42], 0.05, 0.03),
];
const leafy = (h: number, spread: number, trunk: string, crown: string): Part[] => [
  limb(trunk, [0, 0, 0], [0, h, 0], spread * 0.16, spread * 0.08), part(ico(1, 1), crown, 0, h + spread * 0.5, 0, [0, 0, 0], [spread, spread * 0.8, spread]),
  part(ico(1, 0), crown, spread * 0.5, h + spread * 0.1, spread * 0.2, [1, 2, 0], spread * 0.6), part(ico(1, 0), crown, -spread * 0.45, h + spread * 0.2, -spread * 0.3, [2, 1, 0], spread * 0.6),
];
/** A ship about six units long, bow on +z, waterline at y = 0. */
const boat = (hull: string, sail: Tint, swan = false): Part[] => {
  const p = [part(ball(1, 10, 6), hull, 0, 0.25, 0, [0, 0, 0], [0.85, 0.6, 3]), limb("#6a5a48", [0, 0.4, 0.2], [0, 4, 0.2], 0.07, 0.05), part(box(2.6, 2.3, 0.07), sail, 0, 2.7, 0.32, [0.08, 0, 0]),
    limb(hull, [0, 0.5, 2.7], [0, 1.5, 3.4], 0.2, 0.12), limb(hull, [0, 0.5, -2.7], [0, 1.2, -3.2], 0.2, 0.1)];
  if (swan) p.push(limb("#f4f4f0", [0, 1.4, 3.35], [0, 2.5, 3.6], 0.12, 0.09), limb("#f4f4f0", [0, 2.5, 3.6], [0, 2.75, 4.0], 0.1, 0.07), part(cone(0.06, 0.3, 4), "#e0a030", 0, 2.72, 4.2, [Math.PI / 2, 0, 0]));
  return p;
};
const WING = (() => { // a scalloped wing: shoulder at the origin, tip out on +x, leading edge on +z
  const e = [0.7, 0.07, 0.55], rim = [[1.9, 0, 0.25], [1.45, 0, -0.15], [1.25, 0, -0.6], [0.95, 0, -0.2], [0.7, 0, -0.65], [0.4, 0, -0.25], [0, 0, -0.4], [0, 0, 0.35]], v: number[] = [];
  for (let i = 0; i < rim.length - 1; i++) v.push(...e, ...rim[i], ...rim[i + 1]);
  return tris(v);
})();

/* ───────────────────────── the cast ───────────────────────── */

export function createCast(st: Stage) {
  const { sprite, uTime, small, dpr, camera } = st;
  const wide = window.innerWidth < window.innerHeight ? 0.42 : 1; // keep things nearer the middle on tall screens
  const rnd = rng(2026);
  const I = new THREE.Matrix4();

  const env = { uTime, uAmb: { value: new THREE.Color() }, uKey: { value: new THREE.Color() }, uKeyDir: { value: new V3(0, 1, 0) }, uFog: { value: new THREE.Color() }, uFogD: { value: 0 } };
  const mat = (o: { rim?: string; rimK?: number; min?: number; wave?: number; fog?: number } = {}) => new THREE.ShaderMaterial({
    vertexShader: SOLID_VERT, fragmentShader: SOLID_FRAG, side: THREE.DoubleSide,
    uniforms: { ...env, uRim: { value: C(o.rim ?? "#000000").multiplyScalar(o.rimK ?? 1) }, uMin: { value: o.min ?? 0 }, uGain: { value: 1 }, uFogK: { value: o.fog ?? 1 }, uWave: { value: o.wave ?? 0 }, uPt: { value: new V3() }, uPtCol: { value: new THREE.Color(0, 0, 0) }, uPtK: { value: 0.02 } },
  });
  const lit = mat(), flagMat = mat({ wave: 0.12 });
  const fig = (w: Who, h: number, m: THREE.Material = lit) => { const o = new THREE.Mesh(solid(person(w)), m); o.scale.setScalar(h); return o; };
  const mesh = (parts: Part[], m: THREE.Material = lit) => new THREE.Mesh(solid(parts), m);
  const pointsMat = (vert: string, uniforms: Record<string, THREE.IUniform>, smoke = false) =>
    new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: smoke ? SMOKE_FRAG : POINT_FRAG, uniforms, transparent: true, depthWrite: false, blending: smoke ? THREE.NormalBlending : THREE.AdditiveBlending });
  const seeds = (n: number) => new THREE.Float32BufferAttribute(Array.from({ length: n }, () => rnd()), 1);

  const flow = (parent: THREE.Object3D, P: number[], col: number[], Us: number[], size: number) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aCol", new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute("aU", new THREE.Float32BufferAttribute(Us, 1)); g.setAttribute("aSeed", seeds(Us.length));
    const u = { uTime, uSize: { value: size * dpr }, uAlpha: { value: 1 }, uFront: { value: 2 }, uSpeed: { value: 6 } };
    const pts = new THREE.Points(g, pointsMat(FLOW_VERT, u)); pts.frustumCulled = false; parent.add(pts);
    return { u, pos: g.attributes.position as THREE.BufferAttribute };
  };
  const plume = (parent: THREE.Object3D, P: number[], size: number, rise: number, drift: number, col: THREE.Color, alpha: number) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); g.setAttribute("aSeed", seeds(P.length / 3));
    const u = { uTime, uSize: { value: size * dpr }, uAlpha: { value: alpha }, uRise: { value: rise }, uDrift: { value: drift }, uCol: { value: col } };
    const pts = new THREE.Points(g, pointsMat(PLUME_VERT, u, true)); pts.frustumCulled = false; parent.add(pts);
    return u;
  };
  const sparks = (parent: THREE.Object3D, n: number, size: number, reach: number, grav: number, col: THREE.Color) => {
    const D: number[] = [];
    for (let i = 0; i < n; i++) { const a = rnd() * 6.2832, u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u); D.push(q * Math.cos(a), u, q * Math.sin(a)); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), 3)); g.setAttribute("aDir", new THREE.Float32BufferAttribute(D, 3)); g.setAttribute("aSeed", seeds(n));
    const u = { uTime, uSize: { value: size * dpr }, uAlpha: { value: 0 }, uReach: { value: reach }, uGrav: { value: grav }, uO: { value: new V3() }, uAim: { value: new V3(0, 1, 0) }, uCol: { value: col } };
    const pts = new THREE.Points(g, pointsMat(SPARK_VERT, u)); pts.frustumCulled = false; parent.add(pts);
    return u;
  };

  const bird = (m: THREE.Material, body: string, head: string, wing: string, neck = 0) => {
    const g = new THREE.Group();
    const parts = [part(ico(0.3), body, 0, 0, 0, [0, 0, 0], [0.6, 0.5, 1.8]), part(box(0.45, 0.04, 0.55), body, 0, 0, -0.72), part(ball(0.15), head, 0, 0.08 + neck * 0.2, 0.62 + neck), part(cone(0.05, 0.22, 4), "#e0b040", 0, 0.05 + neck * 0.2, 0.84 + neck, [Math.PI / 2, 0, 0])];
    if (neck) parts.push(limb(body, [0, 0, 0.4], [0, neck * 0.2 + 0.05, 0.6 + neck], 0.12, 0.08), limb(body, [0, 0, -0.6], [0, -0.05, -1 - neck], 0.1, 0.02));
    const wg = solid([{ g: WING, c: C(wing), m: I }]), r = new THREE.Mesh(wg, m), l = new THREE.Mesh(wg, m);
    r.position.x = 0.12; l.position.x = -0.12; l.scale.x = -1;
    g.add(new THREE.Mesh(solid(parts), m), r, l);
    g.userData.wings = [r, l];
    return g;
  };
  const flap = (b: THREE.Object3D, a: number) => { const [r, l] = b.userData.wings as THREE.Mesh[]; r.rotation.z = a; l.rotation.z = -a; };

  const sA = new V3(), sB = new V3(), sM = new THREE.Matrix4(), sL = new THREE.Matrix4(), sQ = new THREE.Quaternion(), sS = new V3(), UP = new V3(0, 1, 0), sE = new THREE.Euler();
  /** A body of linked segments laid along a path: dragons and worms. */
  const serpent = (parent: THREE.Object3D, n: number, m: THREE.Material, col: string, girth: (f: number) => number) => {
    const im = new THREE.InstancedMesh(solid([part(ico(1, 1), col)]), m, n);
    im.frustumCulled = false; parent.add(im);
    return (path: (s: number, o: THREE.Vector3) => void, head: number, gap: number, k: number) => {
      for (let i = 0; i < n; i++) {
        const s = head - i * gap;
        path(s, sA); path(s + gap, sB);
        sL.lookAt(sB, sA, UP); sQ.setFromRotationMatrix(sL);
        const g = girth(i / (n - 1)) * k;
        im.setMatrixAt(i, sM.compose(sA, sQ, sS.set(g, g * 0.8, Math.max(g, sA.distanceTo(sB) * 0.7))));
      }
      im.instanceMatrix.needsUpdate = true;
    };
  };
  const wyrmHead = (m: THREE.Material, col: string, eye: THREE.Color) => mesh([
    part(ico(1, 0), col, 0, 0, 0.3, [0, 0, 0], [0.8, 0.6, 1.5]), part(box(1, 0.25, 1.6), col, 0, -0.5, 0.7, [0.25, 0, 0]),
    limb(col, [0.4, 0.4, -0.3], [0.75, 1.1, -1.4], 0.16, 0.03), limb(col, [-0.4, 0.4, -0.3], [-0.75, 1.1, -1.4], 0.16, 0.03),
    part(ball(0.14), eye, 0.5, 0.25, 0.8), part(ball(0.14), eye, -0.5, 0.25, 0.8),
  ], m);

  /** Many figures in two draw calls: tinted bodies, plain heads. */
  const crowd = (parent: THREE.Object3D, n: number, m: THREE.Material, o: { hood?: boolean; beard?: string; wide?: number; hair?: string; helm?: string; spear?: boolean } = {}) => {
    const w = o.wide ?? 1;
    const bp = [part(cyl(0.1 * w, 0.2 * w, 0.68), "#ffffff", 0, 0.34, 0), part(ball(0.13), "#ffffff", 0, 0.7, 0, [0, 0, 0], [1.2 * w, 0.7, 0.85 * w])];
    if (o.hood) bp.push(part(cone(0.13, 0.27), "#ffffff", 0, 0.955, -0.025, [-0.3, 0, 0]));
    const hp = [part(ball(0.09), "#dba882", 0, 0.87, 0)];
    if (o.hair) hp.push(part(ball(0.097), o.hair, 0, 0.895, -0.028));
    if (o.helm) hp.push(part(ball(0.1), o.helm, 0, 0.905, 0, [0, 0, 0], [1, 0.92, 1]));
    if (o.beard) hp.push(part(cone(0.075, 0.3), o.beard, 0, 0.73, 0.085, [Math.PI - 0.3, 0, 0]));
    if (o.spear) hp.push(limb("#7a6a4a", [-0.2, 0, 0.05], [-0.2, 1.5, 0.05], 0.012), part(cone(0.025, 0.12, 4), "#c8ccd4", -0.2, 1.56, 0.05));
    const body = new THREE.InstancedMesh(solid(bp), m, n), head = new THREE.InstancedMesh(solid(hp), m, n);
    body.frustumCulled = head.frustumCulled = false;
    parent.add(body, head);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), s = new V3(), col = new THREE.Color();
    for (let i = 0; i < n; i++) body.setColorAt(i, col.set("#888888"));
    return {
      set(i: number, x: number, y: number, z: number, ry: number, h: number, tilt = 0) { mm.compose(p.set(x, y, z), q.setFromEuler(e.set(tilt, ry, 0, "YXZ")), s.set(h, h, h)); body.setMatrixAt(i, mm); head.setMatrixAt(i, mm); },
      tint(i: number, c: string) { body.setColorAt(i, col.set(c)); if (body.instanceColor) body.instanceColor.needsUpdate = true; },
      done() { body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true; },
    };
  };
  const banners = (parent: THREE.Object3D, n: number, c: string) => {
    const cloth = new THREE.PlaneGeometry(1.6, 1, 6, 1).translate(0.8, 2.9, 0);
    const im = new THREE.InstancedMesh(solid([limb("#b8a888", [0, 0, 0], [0, 3.4, 0], 0.03), part(cloth, "#ffffff")]), flagMat, n);
    im.frustumCulled = false; parent.add(im);
    const col = C(c);
    for (let i = 0; i < n; i++) im.setColorAt(i, col);
    return im;
  };
  const fleet = (parent: THREE.Object3D, n: number, m: THREE.Material, hull: string, sail: Tint, swan = false) => {
    const im = new THREE.InstancedMesh(solid(boat(hull, sail, swan)), m, n);
    im.frustumCulled = false; parent.add(im);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), s = new V3();
    return { im, set(i: number, x: number, y: number, z: number, ry: number, k: number, pitch = 0, roll = 0) { im.setMatrixAt(i, mm.compose(p.set(x, y, z), q.setFromEuler(e.set(pitch, ry, roll, "YXZ")), s.set(k, k, k))); }, done() { im.instanceMatrix.needsUpdate = true; } };
  };

  /* placing things where the camera will see them */
  const cP = new V3(), cL = new V3();
  const fwd = (t: number) => { st.camAt(t, cP, cL); return cL.sub(cP).setY(0).normalize().clone(); };
  const spot = (t: number, dist: number, lat = 0, hf?: HF, lift = 0) => {
    st.camAt(t, cP, cL);
    const d = cL.sub(cP).normalize(), v = cP.clone().addScaledVector(d, dist);
    v.x += -d.z * lat * wide; v.z += d.x * lat * wide;
    if (hf) v.y = hf(v.x, v.z) + lift; else v.y += lift;
    return v;
  };
  /** Nudge a spot until it stands on dry land. */
  const dry = (hf: HF, v: THREE.Vector3, min = 0.5) => {
    for (let k = 0; k < 60 && hf(v.x, v.z) < min; k++) { const a = k * 2.4, r = 1.5 + k * 0.5; if (hf(v.x + Math.cos(a) * r, v.z + Math.sin(a) * r) >= min) { v.x += Math.cos(a) * r; v.z += Math.sin(a) * r; break; } }
    v.y = hf(v.x, v.z);
    return v;
  };
  const sea = (x: number, z: number) => {
    const u = st.water.u, dx = x - camera.position.x, dz = z - camera.position.z;
    return st.water.mesh.position.y + Math.exp(-(((x - u.uSurgeX.value) / 30) ** 2)) * u.uSurge.value * 30 - u.uBend.value * (dx * dx + dz * dz) * 0.0006;
  };

  type Run = (t: number, time: number) => void;
  const acts: { g: THREE.Group; a: number; b: number; run: Run }[] = [];
  const act = (parent: THREE.Object3D, a: number, b: number, make: (g: THREE.Group) => Run) => { const g = new THREE.Group(); g.visible = false; parent.add(g); acts.push({ g, a, b, run: make(g) }); };
  const { music, trees, bel, numenor, rings, shire, mordor, moria } = st.sets;
  const hB = st.ground.bel, hN = st.ground.num, hS = st.ground.shire, hM = st.ground.mordor;

  /* ══════════ I. the Music ══════════ */

  // The Valar go down into the world: fourteen lights, and one red one that comes last.
  act(music, 1.7, 1.87, (g) => {
    const tints = ["#bfe0ff", "#ffffff", "#7fb0ff", "#9fe8a0", "#ffb070", "#d8d8e8", "#e8c0ff", "#ffe9a8", "#c8d0ff", "#ffd0e0", "#ffd060", "#f0e0c0", "#ffe0f0", "#c0ffd8", "#ff3a1a"];
    const s = tints.map((c) => { const o = sprite(c, 1); g.add(o); return o; });
    return (t, time) => s.forEach((o, i) => {
      const f = ss(1.712 + i * 0.004, 1.775 + i * 0.004, t), a = i * 2.4 + f * 4.4 - time * 0.07, r = mix(52, 9.3, f * (2 - f)), lat = Math.sin(i * 1.9) * 0.9;
      o.position.set(Math.cos(a) * r * Math.cos(lat), r * Math.sin(lat) + (1 - f) * ((i % 5) - 2) * 6, Math.sin(a) * r * Math.cos(lat));
      o.scale.setScalar(0.001 + ss(0, 0.08, f) * mix(3.2, 1.1, f) * (1 - ss(1.82, 1.865, t)) * (1 + 0.15 * Math.sin(time * 4 + i)));
    });
  });
  // The pillars of the Lamps, Illuin in the north and Ormal in the south.
  act(music, 1.83, 1.935, (g) => {
    const m = new THREE.MeshBasicMaterial({ color: C("#6f8098") });
    const n = new THREE.Mesh(cyl(0.05, 0.14, 1.7), m), s = new THREE.Mesh(cyl(0.14, 0.05, 1.7), m);
    n.position.y = 9.8; s.position.y = -9.8; g.add(n, s);
    return (t) => { const k = win(1.84, 1.88, 1.912, 1.922, t); n.scale.set(1, k + 0.001, 1); s.scale.set(1, k + 0.001, 1); };
  });

  /* ══════════ II. the Two Trees ══════════ */

  // Varda kindles the Valacirca, the Sickle of the Valar, as a sign of doom for Melkor.
  act(st.scene, 2.17, 2.47, (g) => {
    const D = new V3(0, 0.5, -0.866), R = new V3(1, 0, 0), Uv = new V3().crossVectors(R, D).normalize();
    const shape = [[-10, 2.4], [-6.2, 3.9], [-2.9, 3.1], [0, 1.5], [0.9, -2.3], [6.3, -2.8], [7.6, 1.3]];
    const at3 = ([x, y]: number[]) => D.clone().multiplyScalar(600).addScaledVector(R, x * 21).addScaledVector(Uv, y * 21 + 150);
    const s = shape.map((p) => { const o = sprite("#eaf2ff", 1); o.position.copy(at3(p)); g.add(o); return o; });
    const lm = new THREE.LineBasicMaterial({ color: C("#9fb8e8"), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([0, 1, 2, 3, 4, 5, 6, 3].map((i) => at3(shape[i]))), lm);
    line.frustumCulled = false; g.add(line);
    return (t, time) => {
      g.position.copy(camera.position);
      const out = 1 - ss(2.41, 2.46, t);
      s.forEach((o, i) => { const k = ss(2.2 + i * 0.013, 2.208 + i * 0.013, t), fl = win(2.2 + i * 0.013, 2.206 + i * 0.013, 2.212 + i * 0.013, 2.23 + i * 0.013, t); o.scale.setScalar(0.001 + k * (24 + fl * 40) * out * (1 + 0.12 * Math.sin(time * 3 + i * 2))); });
      lm.opacity = ss(2.29, 2.32, t) * 0.4 * out;
    };
  });

  // The Great Journey: Vanyar, Noldor and Teleri walking into the light, each host behind its king.
  act(trees, 2.39, 2.53, (g) => {
    const hosts: [number, number[]][] = [[18, [2.2, 1.9, 1.1]], [34, [1.3, 1.6, 2.4]], [44, [1.6, 2.0, 2.0]]];
    const P: number[] = [], K: number[] = [], Us: number[] = [], off: number[] = [], lat: number[] = [];
    hosts.forEach(([n, c], h) => { for (let i = 0; i < n; i++) { P.push(0, -99, 0); const lead = i === 0 ? 2.6 : 1; K.push(c[0] * lead * 1.5, c[1] * lead * 1.5, c[2] * lead * 1.5); Us.push(0); off.push(h * 0.13 + (i === 0 ? 0 : 0.012 + rnd() * 0.085)); lat.push(i === 0 ? 0 : (rnd() - 0.5) * 3.4); } });
    const f = flow(g, P, K, Us, 7);
    f.u.uSpeed.value = 3;
    return (t) => {
      const prog = ss(2.4, 2.51, t) * 1.42;
      for (let i = 0; i < off.length; i++) {
        const u = prog - off[i];
        if (u <= 0 || u >= 1) { f.pos.setY(i, -99); continue; }
        const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u;
        f.pos.setXYZ(i, a * 62 + b * 34 + c * 1 + lat[i] * 0.5, 0.45, a * -52 + b * 4 + c * 12 + lat[i]);
      }
      f.pos.needsUpdate = true;
      f.u.uAlpha.value = win(2.4, 2.42, 2.5, 2.53, t);
    };
  });

  // Fëanor, tall and raven-haired, lifts up the three jewels he has made.
  act(trees, 2.47, 2.69, (g) => {
    const m = mat({ min: 0.05 });
    const f = fig({ robe: "#8a1a12", cloak: "#17141c", hair: "#0b0b10", long: true, arms: "up", crown: "#c8a040" }, 2.5, m);
    f.position.set(0, 0, 2.1); g.add(f);
    g.add(new THREE.Mesh(solid([part(box(1.3, 0.75, 0.8), "#2a2a30", 1.9, 0.37, 2.0), part(box(1.5, 0.12, 1), "#3a3a42", 1.9, 0.8, 2.0), limb("#5a4630", [1.6, 0.9, 2.0], [2.3, 1.2, 2.2], 0.04), part(box(0.2, 0.2, 0.34), "#8a8a92", 2.3, 1.2, 2.2)]), m));
    m.uniforms.uPt.value.set(0, 3.5, 3.4); m.uniforms.uPtK.value = 0.05;
    return (t) => {
      f.scale.setScalar(0.001 + 2.5 * ss(2.47, 2.5, t) * (1 - ss(2.655, 2.69, t)));
      (m.uniforms.uPtCol.value as THREE.Color).setRGB(3.2, 3.2, 3.6).multiplyScalar(ss(2.5, 2.56, t));
    };
  });

  // The Darkening: Melkor strikes each Tree with his black spear, and Ungoliant drinks them dry and swells.
  act(trees, 2.645, 2.8, (g) => {
    const dark = mat({ rim: "#6a4ab8", rimK: 0.45 }), lord = mat({ rim: "#ff5a28", rimK: 0.3 });
    const sp = new THREE.Group(), legs: THREE.Mesh[] = [];
    sp.add(mesh([part(ico(1, 1), "#07060c", 0, 1.5, -1.3, [0, 0, 0], [1.25, 1.05, 1.6]), part(ico(0.7, 1), "#0a0812", 0, 1.3, 0.6, [0, 0, 0], [1, 0.8, 1.1]),
      limb("#0a0812", [0.2, 1.1, 1.2], [0.25, 0.6, 1.6], 0.09, 0.02), limb("#0a0812", [-0.2, 1.1, 1.2], [-0.25, 0.6, 1.6], 0.09, 0.02),
      ...[[0.14, 1.5], [-0.14, 1.5], [0.32, 1.42], [-0.32, 1.42], [0.2, 1.3], [-0.2, 1.3]].map(([x, y]) => part(ball(0.065), hot(4, 0.25, 0.5), x, y, 1.28))], dark));
    const legGeo = solid([limb("#08070d", [0, 0, 0], [1.5, 1.4, 0], 0.17, 0.11), limb("#08070d", [1.5, 1.4, 0], [3.2, -1.3, 0], 0.11, 0.03)]);
    for (let i = 0; i < 8; i++) { const l = new THREE.Mesh(legGeo, dark), side = i < 4 ? 1 : -1, j = i % 4; l.position.set(side * 0.45, 1.3, 0.95 - j * 0.4); l.userData.base = side > 0 ? -0.7 + j * 0.45 : Math.PI + 0.7 - j * 0.45; legs.push(l); sp.add(l); }
    const melkor = fig({ robe: "#08080c", cloak: "#050508", helm: "#101014", crown: "#1a1a20", arms: "hail", skin: "#1a1a1e" }, 7, lord);
    melkor.add(mesh([limb("#030304", [-0.29, 0.1, 0.1], [-0.25, 1.5, 0.02], 0.012), part(cone(0.03, 0.14, 4), "#1a1a22", -0.25, 1.56, 0.02)], lord));
    const blot = new THREE.Sprite(new THREE.SpriteMaterial({ map: darkTexture(), transparent: true, depthWrite: false, fog: false, opacity: 0 }));
    g.add(sp, melkor, blot);
    return (t, time) => {
      const come = ss(2.655, 2.7, t), flee = ss(2.75, 2.795, t), drunk = ss(2.69, 2.76, t), walk = come < 1 || flee > 0 ? 1 : 0.25;
      sp.position.set(mix(-2, 0, come) - flee * 26, 0, mix(-46, 6.5, come) - flee * 80);
      sp.rotation.y = flee * 2.6;
      sp.scale.setScalar(2.1 * (1 + drunk * 0.55));
      legs.forEach((l, i) => { l.rotation.y = (l.userData.base as number) + Math.sin(time * 7 + i * 2.1) * 0.22 * walk; l.rotation.z = Math.sin(time * 7 + i * 2.1 + 1.5) * 0.12 * walk; });
      melkor.position.set(sp.position.x + 6.5, 0, sp.position.z + 2);
      melkor.rotation.y = 0.7 + Math.sin(time * 1.3) * 0.15 * (1 - flee) + flee * 2.4;
      melkor.rotation.x = win(2.7, 2.715, 2.72, 2.74, t) * 0.25;
      blot.position.set(sp.position.x, 8, sp.position.z - 3);
      blot.scale.setScalar(14 + drunk * 58);
      (blot.material as THREE.SpriteMaterial).opacity = Math.max(come * 0.5, drunk * 0.85) * (1 - flee * 0.6);
    };
  });

  // Losgar: Fëanor burns the white swan-ships of the Teleri.
  act(trees, 2.79, 2.94, (g) => {
    const m = mat({ rim: "#ff5a1a", rimK: 0.7, min: 0.03 }), geo = solid(boat("#d8d8d4", "#c8c8c0", true));
    const ships = [[-56, -40, 0.5], [-40, -52, -0.3], [38, -50, 0.4], [54, -42, -0.5], [-24, -70, 0.2], [26, -72, -0.2]].map(([x, z, ry], i) => {
      const o = new THREE.Mesh(geo, m), fire = sprite("#ff6a20", 1), core = sprite("#ffd890", 1);
      o.position.set(x * wide, 0, z); o.rotation.set(0, ry, 0.06 * (i % 2 ? 1 : -1)); o.scale.setScalar(2.2);
      fire.position.set(x * wide, 5, z); core.position.set(x * wide, 3.4, z);
      g.add(o, fire, core);
      return { fire, core, t0: 2.795 + i * 0.008 };
    });
    const torch = flow(g, Array.from({ length: 60 }, (_, i) => [(-48 + i * 1.6 + rnd()) * wide, 1.1, 14 + Math.sin(i * 0.7) * 4]).flat(), Array.from({ length: 60 }, () => [2.2, 1.1, 0.4]).flat(), Array.from({ length: 60 }, () => 0), 2.2);
    torch.u.uSpeed.value = 11;
    return (t, time) => {
      ships.forEach((s, i) => { const b = ss(s.t0, s.t0 + 0.02, t) * (1 - ss(2.9, 2.94, t)), fl = 1 + 0.2 * Math.sin(time * 9 + i * 3) + 0.12 * Math.sin(time * 17 + i); s.fire.scale.setScalar(0.001 + b * 20 * fl); s.core.scale.setScalar(0.001 + b * 7 * fl); });
      torch.u.uAlpha.value = win(2.79, 2.81, 2.9, 2.94, t) * 0.9;
    };
  });

  // The last flower of Telperion and the last fruit of Laurelin rise as the Moon and the Sun.
  act(st.scene, 2.875, 3.0, (g) => {
    const moon = sprite("#e4ebff", 1), sunb = sprite("#ffd070", 1), a = new V3(), b = new V3();
    g.add(moon, sunb);
    return (t) => {
      const m = ss(2.885, 2.95, t), s = ss(2.945, 2.995, t);
      b.copy(camera.position).add(a.set(-0.42, 0.2, -0.88).normalize().multiplyScalar(520));
      moon.position.set(-9, 13, 0).lerp(b, m * m); moon.scale.setScalar(0.001 + ss(2.88, 2.9, t) * mix(3, 30, m));
      b.copy(camera.position).add(a.set(0.5, 0.1, -0.86).normalize().multiplyScalar(520));
      sunb.position.set(9, 12, 0).lerp(b, s * s); sunb.scale.setScalar(0.001 + ss(2.94, 2.955, t) * mix(3, 60, s));
    };
  });

  /* ══════════ III. the First Age ══════════ */

  // Fingolfin's host marches in at the first sunrise under blue and silver banners.
  act(bel, 3.0, 3.15, (g) => {
    const n = small ? 36 : 72, host = crowd(g, n, lit, { helm: "#c8ccd4", spear: true }), c0 = dry(hB, spot(3.07, 46, -2)), f = fwd(3.07), yaw = Math.atan2(f.x, f.z);
    const slot = Array.from({ length: n }, (_, i) => [((i % 6) - 2.5) * 1.5 + rnd() * 0.5, -Math.floor(i / 6) * 1.8 + rnd() * 0.5]);
    for (let i = 0; i < n; i++) host.tint(i, i % 3 ? "#2f4f9a" : "#b8c4d8");
    const flags = banners(g, 6, "#3a62d0"), mm = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw - Math.PI / 2, 0)), p = new V3(), s = new V3(1.5, 1.5, 1.5);
    return (t, time) => {
      const adv = (t - 3.0) * 170;
      for (let i = 0; i < n; i++) {
        const x = c0.x - f.z * slot[i][0] + f.x * (slot[i][1] + adv), z = c0.z + f.x * slot[i][0] + f.z * (slot[i][1] + adv);
        host.set(i, x, Math.max(hB(x, z), 0.1) + Math.abs(Math.sin(time * 5 + i)) * 0.07, z, yaw, 1.9);
        if (i % 12 === 0) flags.setMatrixAt(i / 12, mm.compose(p.set(x + 0.4, Math.max(hB(x, z), 0.1), z), q, s));
      }
      host.done(); flags.instanceMatrix.needsUpdate = true;
    };
  });

  // The reek of Thangorodrim, and the watch-fires of the long siege on the plain below.
  act(bel, 3.0, 3.94, (g) => {
    const P: number[] = [];
    for (const cx of [-22, 0, 22]) for (let i = 0; i < (small ? 16 : 34); i++) P.push(cx + (rnd() - 0.5) * 5, hB(cx, -118) - 2, -118 + (rnd() - 0.5) * 5);
    const reek = plume(g, P, 64, 52, 34, hot(0.03, 0.026, 0.03), 0.8);
    const F: number[] = [], K: number[] = [], Us: number[] = [];
    for (let i = 0; i < 52; i++) { const x = -96 + i * 3.7 + rnd() * 2, z = -58 - 7 * Math.cos(x / 50) + rnd() * 5, h = hB(x, z); if (h > 0.4) { F.push(x, h + 0.7, z); K.push(2.4, 1.3, 0.45); Us.push(0); } }
    const fires = flow(g, F, K, Us, 2.6);
    fires.u.uSpeed.value = 10;
    return (t) => { reek.uAlpha.value = 0.55 + ss(3.2, 3.3, t) * 0.3; fires.u.uAlpha.value = win(3.1, 3.15, 3.23, 3.28, t); };
  });

  // The Battle of Sudden Flame: fire runs down from the peaks, and Glaurung the golden, wingless, crawls before it.
  act(bel, 3.22, 3.46, (g) => {
    const P: number[] = [], K: number[] = [], Us: number[] = [], per = small ? 260 : 620;
    [-22, 0, 22].forEach((cx, r) => { for (let i = 0; i < per; i++) { const u = rnd(), z = -116 + u * 68, x = cx * (1 + u * 1.1) + Math.sin(u * 9 + r * 2) * 5 * u + (rnd() - 0.5) * (1.5 + u * 5); P.push(x, hB(x, z) + 0.5, z); K.push(3, 0.75 + rnd() * 0.5, 0.12); Us.push(u); } });
    const lava = flow(g, P, K, Us, 3.4);
    lava.u.uSpeed.value = 5;
    const gold = mat({ rim: "#ff8a28", rimK: 0.5 });
    const body = serpent(g, 26, gold, "#b8892c", (f) => 0.35 + 1.5 * Math.sin(Math.min(1, f * 1.35 + 0.12) * Math.PI) ** 0.7);
    const head = wyrmHead(gold, "#c0902e", hot(4, 1.2, 0.2));
    head.scale.setScalar(1.7); g.add(head);
    const breath = sparks(g, small ? 90 : 220, 3.4, 16, 2, hot(3, 1, 0.2));
    const path = (s: number, o: THREE.Vector3) => { const z = -104 + s, x = 12 + Math.sin(s * 0.16) * 7; o.set(x, hB(x, z) + 1.2, z); };
    const a = new V3(), b = new V3();
    return (t) => {
      lava.u.uFront.value = ss(3.235, 3.31, t) * 1.05; lava.u.uAlpha.value = win(3.23, 3.26, 3.39, 3.46, t);
      const s = mix(2, 46, ss(3.25, 3.42, t)), k = ss(3.245, 3.27, t) * (1 - ss(3.42, 3.46, t));
      body(path, s, 1.3, k + 0.001);
      path(s + 2.6, a); path(s + 6, b);
      head.position.copy(a); head.lookAt(b); head.scale.setScalar(0.001 + 1.7 * k);
      breath.uO.value.copy(a); breath.uAim.value.copy(b).sub(a).normalize().setY(0.12); breath.uAlpha.value = k;
    };
  });

  // Fingolfin rides alone to the gates of Angband: a star before a tower. Morgoth bears Grond, the Hammer of the Underworld.
  act(bel, 3.27, 3.42, (g) => {
    const p0 = spot(3.3, 74, -27), base = new V3(p0.x, hB(p0.x, p0.z), p0.z);
    const dark = mat({ rim: "#ff5020", rimK: 1.1, fog: 0.4 }), bright = mat({ min: 0.6, rim: "#9fc4ff", rimK: 0.6 });
    const morgoth = new THREE.Group();
    morgoth.add(mesh([...person({ robe: "#08080b", cloak: "#050507", helm: "#0e0e12", skin: "#101014", noRight: true, wide: 1.25 }),
      part(cyl(0.3, 0.3, 0.04, 10), "#040405", 0.27, 0.52, 0.2, [Math.PI / 2, 0, 0]), part(cyl(0.12, 0.105, 0.07, 8), "#0a0a0e", 0, 0.98, 0),
      ...[-0.07, 0, 0.07].map((x) => part(cone(0.02, 0.1, 4), "#0a0a0e", x, 1.06, 0.07)), ...[-0.07, 0, 0.07].map((x) => part(ball(0.018), hot(5, 5, 5.6), x, 1.0, 0.1))], dark));
    const arm = new THREE.Group();
    arm.position.set(-0.2, 0.74, 0);
    arm.add(mesh([limb("#08080b", [0, 0, 0], [0, -0.3, 0.1], 0.05, 0.04), limb("#1a1410", [0, -0.3, 0.1], [0, -0.25, 0.78], 0.02), part(box(0.17, 0.17, 0.3), "#0c0c10", 0, -0.25, 0.8)], dark));
    morgoth.add(arm); morgoth.position.copy(base); morgoth.rotation.y = 0.35 * wide;
    const king = fig({ robe: "#c8d4e8", cloak: "#2a4aa8", helm: "#e0e6f0", shield: "#3a62d0", sword: hot(3, 4, 6), arms: "hail" }, 2.4, bright);
    const ringil = sprite("#bfe0ff", 1), pit = sprite("#ff5a18", 1), crown = sprite("#ffffff", 1);
    g.add(morgoth, king, ringil, pit, crown);
    return (t, time) => {
      const k = ss(3.275, 3.3, t) * (1 - ss(3.395, 3.42, t)), ph = (time * 0.42) % 1;
      morgoth.scale.setScalar(0.001 + 15 * k);
      arm.rotation.x = ph < 0.7 ? mix(0.5, -1.9, ss(0, 0.7, ph)) : mix(-1.9, 0.5, ss(0.7, 0.8, ph));
      crown.position.set(base.x, base.y + 15.3 * k, base.z + 1.6); crown.scale.setScalar(0.001 + 1.9 * k * (1 + 0.15 * Math.sin(time * 5)));
      const dodge = Math.sin(time * 0.9) * 4, kx = base.x + 4 + dodge, kz = base.z + 9 + Math.cos(time * 0.9) * 1.5, live = k * (1 - ss(3.37, 3.39, t));
      king.position.set(kx, hB(kx, kz), kz); king.rotation.y = Math.PI + 0.3; king.scale.setScalar(0.001 + 2.4 * live);
      ringil.position.set(kx + 0.7, king.position.y + 3.4, kz); ringil.scale.setScalar(0.001 + live * 3.6 * (1 + 0.3 * Math.sin(time * 13)));
      pit.position.set(base.x - 2, base.y + 1, base.z + 9); pit.scale.setScalar(0.001 + win(0.78, 0.82, 0.86, 1, ph) * 16 * k);
    };
  });

  // Lúthien Tinúviel dances in the woods of Doriath, in a blue robe, and Beren sees her. Huan the hound waits by him.
  act(bel, 3.37, 3.49, (g) => {
    const c = dry(hB, spot(3.42, 24, -7), 1), shine = mat({ min: 0.42, rim: "#bcd0ff", rimK: 0.5 }), moonlit = mat({ min: 0.3 });
    const lu = fig({ robe: "#3f72e0", hair: "#0c0c14", long: true, arms: "out" }, 2.6, shine), halo = sprite("#a8c4ff", 7);
    const be = fig({ robe: "#5a4a32", cloak: "#39402a", hair: "#3a2a1a", arms: "down" }, 2.6, moonlit);
    const huan = mesh([part(ball(0.2), "#cfcfc6", 0, 0.5, 0, [0, 0, 0], [0.9, 0.9, 2]), limb("#cfcfc6", [0, 0.56, 0.3], [0, 0.74, 0.5], 0.1, 0.08), part(ball(0.1), "#cfcfc6", 0, 0.8, 0.6, [0.2, 0, 0], [0.9, 0.9, 1.6]),
      part(cone(0.035, 0.1, 4), "#b8b8ae", 0.06, 0.9, 0.52), part(cone(0.035, 0.1, 4), "#b8b8ae", -0.06, 0.9, 0.52), limb("#cfcfc6", [0, 0.54, -0.38], [0, 0.72, -0.62], 0.04, 0.015),
      ...[[0.09, 0.3], [-0.09, 0.3], [0.09, -0.3], [-0.09, -0.3]].map(([x, z]) => limb("#cfcfc6", [x, 0.42, z], [x, 0, z + 0.03], 0.045, 0.03))], moonlit);
    const bp = dry(hB, new V3(c.x + 6, 0, c.z - 3), 1);
    be.position.copy(bp); be.rotation.y = Math.atan2(c.x - bp.x, c.z - bp.z);
    huan.position.set(bp.x + 1.6, hB(bp.x + 1.6, bp.z + 0.8), bp.z + 0.8); huan.rotation.y = be.rotation.y; huan.scale.setScalar(2.1);
    for (const [dx, dz, h, s] of [[8.5, -5, 6, 2.4], [-7, -6, 7, 2.6], [3, -9, 8, 3], [-9, 3, 5.5, 2.2], [10, 4, 6.5, 2.4]]) { const x = c.x + dx, z = c.z + dz, tr = mesh(leafy(h, s, "#8d8f8a", "#2c5a4c"), moonlit); tr.position.set(x, hB(x, z) - 0.2, z); g.add(tr); }
    const F: number[] = [], K: number[] = [], Us: number[] = [];
    for (let i = 0; i < 70; i++) { const a = rnd() * 6.2832, r = Math.sqrt(rnd()) * 6, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; F.push(x, hB(x, z) + 0.25, z); K.push(1.6, 1.7, 1.9); Us.push(0); }
    const flowers = flow(g, F, K, Us, 1.7);
    flowers.u.uSpeed.value = 2;
    g.add(lu, halo, be, huan);
    return (t, time) => {
      const k = win(3.375, 3.4, 3.46, 3.488, t), x = c.x + Math.cos(time * 0.8) * 1.8, z = c.z + Math.sin(time * 0.8) * 1.8;
      lu.position.set(x, hB(x, z) + 0.15 + Math.abs(Math.sin(time * 2.4)) * 0.35, z); lu.rotation.y = time * 1.7; lu.rotation.z = Math.sin(time * 2.4) * 0.1; lu.scale.setScalar(0.001 + 2.6 * k);
      halo.position.set(x, lu.position.y + 1.6, z); halo.scale.setScalar(0.001 + 8 * k);
      flowers.u.uAlpha.value = k * 0.9;
    };
  });

  // Unnumbered Tears: Húrin, golden-haired, alone with his axe, crying "Day shall come again!"
  act(bel, 3.47, 3.58, (g) => {
    const c = dry(hB, spot(3.52, 30, 4.5), 1), dim = mat({ rim: "#ff7a30", rimK: 0.22 });
    const hurin = fig({ robe: "#6a5a48", cloak: "#4a4038", helm: "#9a9aa2", hair: "#e0c060", long: true, axe: true, arms: "up", shield: "#5a6a8a" }, 2.7);
    const n = small ? 22 : 40, foes = crowd(g, n, dim, { helm: "#0c0c0e", spear: true }), ring = Array.from({ length: n }, () => [rnd() * 6.2832, 5 + rnd() * 7]), flash = sprite("#ffe0a0", 1);
    for (let i = 0; i < n; i++) foes.tint(i, i % 4 ? "#17171a" : "#231a16");
    hurin.position.copy(c); g.add(hurin, flash);
    return (t, time) => {
      const beat = (time * 0.9) % 1;
      hurin.rotation.y = Math.sin(time * 1.8) * 1.2; hurin.rotation.x = win(0.5, 0.62, 0.66, 0.8, beat) * 0.35;
      flash.position.set(c.x, c.y + 3.2, c.z); flash.scale.setScalar(0.001 + win(0.56, 0.62, 0.64, 0.75, beat) * 3.2);
      for (let i = 0; i < n; i++) { const [a, r0] = ring[i], r = r0 + Math.sin(time * 1.3 + i * 1.7) * 1.2, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r; foes.set(i, x, hB(x, z), z, Math.atan2(c.x - x, c.z - z), 2 + (i % 5 === 0 ? 1.4 : 0)); }
      foes.done();
    };
  });

  // Gondolin inside the Encircling Mountains, the Eagles of Thorondor on guard above it, the images of the Trees in the king's court.
  act(bel, 3.5, 3.72, (g) => {
    const gx = 125, gz = -28, gy = hB(gx, gz), parts: Part[] = [];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * 6.2832, off = Math.abs(((a - 2.17 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (off < 1.2) continue; // the side the camera looks in from
      const r = 32 + rnd() * 6, h = 9 + rnd() * 7, x = gx + Math.cos(a) * r, z = gz + Math.sin(a) * r, y = hB(x, z) - 2;
      parts.push(part(cone(5 + rnd() * 2.5, h, 6), "#666c76", x, y + h / 2, z, [0, rnd() * 3, 0]), part(cone(1.9, h * 0.3, 6), "#aeb4be", x, y + h * 0.86, z));
    }
    g.add(mesh(parts));
    const glingal = sprite("#ffd070", 2.6), belthil = sprite("#cfe0ff", 2.6);
    glingal.position.set(gx + 2.2, gy + 8.2, gz + 2); belthil.position.set(gx - 2.2, gy + 8.2, gz + 2);
    const eagles = [0, 1, 2].map(() => { const b = bird(lit, "#5a4630", "#e8e0d0", "#4a3a28"); b.scale.setScalar(2.6); g.add(b); return b; });
    g.add(glingal, belthil);
    const p = new V3();
    return (_t, time) => eagles.forEach((b, i) => {
      const a = time * (0.22 + i * 0.04) + i * 2.1, r = 22 + i * 7, y = gy + 34 + i * 5 + Math.sin(time * 0.4 + i) * 3;
      b.position.set(gx + Math.cos(a) * r, y, gz + Math.sin(a) * r);
      b.lookAt(p.set(gx + Math.cos(a + 0.2) * r, y, gz + Math.sin(a + 0.2) * r)); b.rotateZ(-0.35);
      flap(b, Math.sin(time * 2.2 + i * 2) * 0.35 + 0.12);
    });
  });

  // Vingilot, white ship with a swan prow, lifted into the sky with the Silmaril at her mast.
  act(st.scene, 3.64, 3.94, (g) => {
    const shipM = mat({ min: 0.75, rim: "#cfe0ff", rimK: 0.5 }), v = mesh(boat("#f0f0ec", "#dfe6f4", true), shipM), d = new V3();
    g.add(v);
    return (t, time) => {
      const rise = ss(3.66, 3.76, t), sink = ss(3.8, 3.93, t);
      d.set(0.2, mix(0, 0.42, rise), -0.9).normalize();
      v.position.copy(camera.position).addScaledVector(d, 150); v.position.y -= 9 + sink * 20; v.position.x += Math.sin(time * 0.3) * 3;
      v.rotation.set(-0.12 * (1 - rise) - 0.05, -Math.PI / 2 + 0.3, Math.sin(time * 0.7) * 0.05);
      v.scale.setScalar(0.001 + 2.4 * ss(3.655, 3.69, t) * (1 - ss(3.9, 3.935, t)));
    };
  });

  // The War of Wrath: Ancalagon the Black, first of the winged dragons, is cast down and breaks the towers of Thangorodrim.
  act(bel, 3.775, 3.94, (g) => {
    const black = mat({ rim: "#ff5a20", rimK: 0.9, fog: 0.25 });
    const body = serpent(g, 20, black, "#0b0a0d", (f) => 1 + 6.5 * Math.sin(Math.min(1, f * 1.3 + 0.1) * Math.PI) ** 0.8);
    const head = wyrmHead(black, "#0d0c10", hot(5, 1.4, 0.2)), wings = new THREE.Group(), wg = solid([{ g: WING, c: C("#0d0b0f"), m: I }]);
    const wr = new THREE.Mesh(wg, black), wl = new THREE.Mesh(wg, black);
    wl.scale.x = -1; wings.add(wr, wl); wings.scale.setScalar(30);
    const wingM = mat({ rim: "#ff5a20", rimK: 0.12, fog: 0.25 }); wr.material = wl.material = wingM;
    const flash = sprite("#ffb060", 1), top = hB(0, -118);
    flash.position.set(0, top, -116);
    const eagles = [0, 1, 2].map(() => { const b = bird(lit, "#6a5236", "#e8e0d0", "#57432c"); b.scale.setScalar(5); g.add(b); return b; });
    g.add(head, wings, flash);
    const path = (s: number, o: THREE.Vector3) => { const u = clamp(s), e = u * u * (3 - 2 * u), w = 1 - e; o.set(mix(70, 2, e) + Math.cos(u * 7) * 46 * w, mix(96, top - 2, e) + Math.sin(u * 5) * 9 * w, mix(-40, -116, e) + Math.sin(u * 7) * 40 * w); if (s < 0) o.y += -s * 300; };
    const a = new V3(), b = new V3();
    return (t, time) => {
      const s = ss(3.782, 3.885, t), k = ss(3.78, 3.795, t);
      body(path, s, 0.014, k + 0.001);
      path(s + 0.016, a); path(s + 0.05, b); if (s > 0.97) b.set(a.x, a.y - 6, a.z + 8);
      head.position.copy(a); head.lookAt(b); head.scale.setScalar(0.001 + 6.5 * k);
      path(s - 0.06, a); path(s - 0.03, b);
      wings.position.copy(a); wings.lookAt(b); wings.scale.setScalar(0.001 + (s < 0.97 ? 30 : 16) * k);
      const fl = s < 0.97 ? Math.sin(time * 2.6) * 0.6 + 0.3 : -0.5;
      wr.rotation.z = fl; wl.rotation.z = -fl;
      flash.scale.setScalar(0.001 + win(3.876, 3.885, 3.892, 3.92, t) * 190);
      eagles.forEach((e, i) => { const an = time * 0.3 + i * 2.1, r = 70 + i * 16, y = top + 38 + i * 12; e.position.set(Math.cos(an) * r, y, -100 + Math.sin(an) * r * 0.6); e.lookAt(b.set(Math.cos(an + 0.2) * r, y, -100 + Math.sin(an + 0.2) * r * 0.6)); e.rotateZ(-0.3); flap(e, Math.sin(time * 2 + i * 2) * 0.4 + 0.1); });
    };
  });

  /* ══════════ IV. the Second Age ══════════ */

  // Armenelos under the Meneltarma, with Nimloth the White Tree in the king's court; later, Sauron's domed temple and its smoke.
  act(numenor, 4.0, 4.87, (g) => {
    const cx = 9, cz = 5, cy = hN(cx, cz), parts: Part[] = [];
    for (let i = 0; i < 11; i++) { const a = i * 2.4, r = i === 0 ? 0 : 1.4 + (i % 4) * 0.9, h = i === 0 ? 6.5 : 2 + rnd() * 2.6, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, y = hN(x, z); parts.push(part(cyl(0.32, 0.42, h, 7), "#f1efe8", x, y + h / 2, z), part(cone(0.5, 1, 7), "#d8b24a", x, y + h + 0.5, z)); }
    parts.push(part(cyl(4.4, 4.6, 0.7, 14), "#d6d2c6", cx, cy + 0.1, cz));
    g.add(mesh(parts));
    const nim = mesh(leafy(1.6, 1.3, "#d8d8d0", "#f4f6fa"));
    nim.position.set(cx - 2.6, hN(cx - 2.6, cz + 2.8), cz + 2.8);
    const tx = cx + 4.6, tz = cz - 3.4, ty = hN(tx, tz);
    const temple = mesh([part(cyl(2.3, 2.5, 2.6, 14), "#8a8890", 0, 1.3, 0), part(ball(2.3, 14, 8), "#3a3a42", 0, 2.6, 0, [0, 0, 0], [1, 0.75, 1]), part(cyl(0.5, 0.5, 0.4, 8), "#1a1a1e", 0, 4.3, 0)]);
    temple.position.set(tx, ty, tz);
    const smoke = plume(g, Array.from({ length: 18 }, () => [tx, ty + 4.4, tz]).flat(), 30, 22, -16, hot(0.03, 0.03, 0.035), 0);
    g.add(nim, temple);
    return (t) => { const late = ss(4.62, 4.66, t); nim.scale.setScalar(1.001 - late); temple.scale.setScalar(0.001 + late); smoke.uAlpha.value = late * 0.85; };
  });

  // Ships of the Sea-kings about the island; then the Great Armament, black hulls and golden sails, going west against the Valar.
  act(st.scene, 4.08, 4.87, (g) => {
    const few = fleet(g, 6, lit, "#7a5a3c", "#f4f0e4"), n = small ? 20 : 44, many = fleet(g, n, lit, "#0d0c0e", "#d8a830");
    const slot = Array.from({ length: n }, (_, i) => [-(Math.floor(i / 6) * 9 + rnd() * 5), ((i % 6) - 2.5) * 10 + rnd() * 5 + 36]);
    const storm = mat({ rim: "#8fa4c8", rimK: 0.06, fog: 0.45 }), eagles = [-1, 1].map(() => { const b = bird(storm, "#1a1d24", "#22262e", "#15181e"); g.add(b); return b; }), bolt = sprite("#dfe8ff", 1), p = new V3();
    g.add(bolt);
    return (t, time) => {
      g.visible = t < 4.28 || t >= 4.615;
      const k = t < 4.3 ? ss(4.09, 4.13, t) : 1 - ss(4.66, 4.7, t);
      for (let i = 0; i < 6; i++) { const a = time * 0.035 * (i % 2 ? 1 : -1) + i * 1.05, r = 46 + (i % 3) * 5, x = Math.cos(a) * r, z = Math.sin(a) * r; few.set(i, x, sea(x, z) + Math.sin(time + i) * 0.12, z, -a + (i % 2 ? Math.PI : 0), 0.001 + k * 1.15, Math.sin(time * 0.9 + i) * 0.05); }
      few.done();
      const go = ss(4.685, 4.8, t), on = ss(4.67, 4.7, t) * (1 - ss(4.8, 4.83, t));
      for (let i = 0; i < n; i++) { const x = 64 + slot[i][0] * 0.7 - go * 150, z = slot[i][1] + 6; many.set(i, x, sea(x, z) + Math.sin(time * 1.1 + i) * 0.2, z, -Math.PI / 2, 0.001 + on * 1.3, Math.sin(time + i) * 0.07, Math.sin(time * 0.8 + i * 2) * 0.05); }
      many.done();
      // the Eagles of the Lords of the West: storm-clouds out of the sunset, with lightning under their wings
      const come = ss(4.67, 4.78, t), big = ss(4.66, 4.7, t) * (1 - ss(4.82, 4.86, t));
      eagles.forEach((b, i) => { const z = -190 + i * 40, x = mix(-260, -60, come) + i * 120; b.position.set(x, 74 + i * 16, z); b.lookAt(p.set(x + 100, 60, 0)); b.scale.setScalar(0.001 + 26 * big); flap(b, Math.sin(time * 0.8 + i * 1.6) * 0.3 + 0.1); });
      const fl = Math.sin(Math.floor(time * 9) * 91.7) > 0.86 ? 1 : 0;
      bolt.position.set(mix(-260, -60, come) + 60 + Math.sin(Math.floor(time * 9)) * 80, 62, -170); bolt.scale.setScalar(0.001 + fl * big * 70);
    };
  });

  // Nine ships outrun the wave: four for Elendil, three for Isildur, two for Anárion.
  act(st.scene, 4.775, 4.87, (g) => {
    const nine = fleet(g, 9, lit, "#5a4630", "#f4f0e4"), slot = [[0, 50], [-9, 56], [3, 62], [-7, 68], [-26, 80], [-18, 86], [-30, 92], [-48, 102], [-40, 108]];
    return (t, time) => {
      const run = ss(4.775, 4.87, t), k = ss(4.778, 4.795, t);
      slot.forEach(([dx, z], i) => { const x = mix(-30, 74, run) + dx * 0.8, y = sea(x, z); nine.set(i, x, y + 0.2, z, Math.PI / 2, 0.001 + k * 1.5, Math.sin(time * 2.1 + i) * 0.16 - (sea(x + 3, z) - y) * 0.12, Math.sin(time * 1.6 + i * 2) * 0.12); });
      nine.done();
    };
  });

  // The Nine: kings of Men who faded, and stand now behind their rings.
  act(rings, 4.49, 4.615, (g) => {
    const wraiths = Array.from({ length: 9 }, (_, i) => {
      const m = mat({ rim: "#9fb4d8", rimK: 0.9, min: 0.35 }), a = Math.PI * (1.12 + (i / 8) * 0.76);
      const w = fig({ robe: "#1c1c24", hood: "#1c1c24", cloak: "#15151b", crown: "#8a90a4", skin: "#030304", sword: "#aab4c8", arms: i % 2 ? "down" : "walk" }, 5.2, m);
      w.position.set(Math.cos(a) * 16, -5.6, Math.sin(a) * 15 - 3); w.rotation.y = Math.atan2(-w.position.x, 14 - w.position.z);
      g.add(w);
      return { w, m };
    });
    return (t, time) => wraiths.forEach(({ w, m }, i) => { m.uniforms.uGain.value = ss(4.5 + i * 0.006, 4.53 + i * 0.006, t) * (0.8 + 0.2 * Math.sin(time * 1.4 + i)); w.position.y = -5.6 + Math.sin(time * 0.7 + i * 1.3) * 0.25; });
  });

  // The Ring in the Anduin: reeds on the river bed, and a great fish going by.
  act(rings, 4.87, 5.03, (g) => {
    const m = mat({ min: 0.16, rim: "#6fd0c0", rimK: 0.35 }), reeds: Part[] = [];
    for (let i = 0; i < 30; i++) { const x = (rnd() - 0.5) * 26, z = -3 - rnd() * 9, h = 3 + rnd() * 4.5, lean = (rnd() - 0.5) * 1.6; reeds.push(limb("#1f4a3e", [x, -9, z], [x + lean, -9 + h, z], 0.09, 0.02)); }
    const fish = mesh([part(ico(1, 1), "#3a5a58", 0, 0, 0, [0, 0, 0], [2.2, 0.62, 0.36]), part(cone(0.6, 1.1, 4), "#2f4a48", -2.5, 0, 0, [0, 0, -Math.PI / 2], [1, 1, 0.2]), part(cone(0.3, 0.6, 4), "#2f4a48", 0.2, 0.7, 0, [0, 0, 0.5], [1, 1, 0.2]), part(ball(0.07), hot(2.4, 2.4, 1.6), 1.7, 0.12, 0.2)], m);
    g.add(mesh(reeds, m), fish);
    return (t, time) => { const f = ss(4.9, 5.02, t); fish.position.set(mix(-20, 20, f) * wide, 1.5 + Math.sin(f * 5) * 1.2, -6); fish.rotation.y = Math.sin(time * 4) * 0.14; };
  });

  /* ══════════ V. the Third Age ══════════ */

  const hole = (x: number, z: number, k: number) => {
    const e = 0.7, yaw = Math.atan2(-(hS(x + e, z) - hS(x - e, z)), -(hS(x, z + e) - hS(x, z - e))), y = hS(x, z) - 0.1, cs = Math.cos(yaw), sn = Math.sin(yaw);
    return { yaw, at: (lx: number, ly: number, lz: number) => new V3(x + (lx * cs + lz * sn) * k, y + ly * k, z + (-lx * sn + lz * cs) * k) };
  };
  const walkPath = (pts: number[][]) => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { len: cum[cum.length - 1], at(d: number, o: THREE.Vector3) { let i = 0; while (i < pts.length - 2 && cum[i + 1] < d) i++; const f = clamp((d - cum[i]) / (cum[i + 1] - cum[i])); o.set(mix(pts[i][0], pts[i + 1][0], f), 0, mix(pts[i][1], pts[i + 1][1], f)); o.y = hS(o.x, o.z) + 0.1; return Math.atan2(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]); } };
  };
  const bz = -10 + Math.sin(-88 * 0.06) * 3;

  // Hobbiton going about its day: hobbits in green and yellow on the lanes.
  act(shire, 5.03, 5.2, (g) => {
    const lanes = [walkPath([[-90, 54], [-88.5, 20], [-88, bz + 5], [-88, bz - 5], [-88, -22], [-87, -31]]), walkPath([[-104, -33.4], [-96, -32.4], [-87, -31.4], [-76, -32.2], [-65, -35]]), walkPath([[-88, -22], [-78, -22.5], [-71, -21]])];
    const n = 11, folk = crowd(g, n, lit, { hair: "#5a3a22" }), p = new V3(), cols = ["#3f8a3a", "#d8b83a", "#a8502a", "#3f8a3a", "#e0c24a", "#6a8a3a", "#c84a3a", "#d8b83a", "#3f8a3a", "#7a5aa0", "#e0c24a"];
    for (let i = 0; i < n; i++) folk.tint(i, cols[i]);
    return (_t, time) => {
      for (let i = 0; i < n; i++) { const L = lanes[i % 3], d = (time * (0.7 + (i % 4) * 0.15) + i * 9.3) % (L.len * 2), back = d > L.len, yaw = L.at(back ? L.len * 2 - d : d, p); folk.set(i, p.x + ((i % 2) - 0.5) * 0.7, p.y + Math.abs(Math.sin(time * 5 + i)) * 0.05, p.z, yaw + (back ? Math.PI : 0), 1.05 + (i % 3) * 0.08); }
      folk.done();
    };
  });

  // An unexpected party: Bilbo on his doorstep blowing smoke-rings, Gandalf at the gate, and thirteen dwarves coming up the path in hoods of the right colours.
  act(shire, 5.03, 5.2, (g) => {
    const H = hole(-84, -44, 1.35), bilbo = fig({ robe: "#3f7a34", cloak: "#c8a83a", hair: "#5a3a22", arms: "hold" }, 1.25);
    bilbo.position.copy(H.at(1.5, 0.12, 0.62)); bilbo.rotation.y = H.yaw; bilbo.scale.set(1.25, 1.05, 1.25);
    bilbo.add(mesh([limb("#4a3020", [0.02, 0.83, 0.09], [0.05, 0.72, 0.34], 0.012), part(ball(0.03), "#4a3020", 0.05, 0.73, 0.35)]));
    const gandalf = mesh([...person({ robe: "#8a8c92", cloak: "#777a82", hat: "#3a5a9a", beard: "#ececec", hair: "#d8d8d8", long: true, staff: "#5a4630", arms: "walk" }), part(cyl(0.11, 0.12, 0.07, 8), "#d8dce4", 0, 0.78, 0.01)]);
    gandalf.position.copy(H.at(3.1, -0.05, 3.4)); gandalf.position.y = hS(gandalf.position.x, gandalf.position.z); gandalf.rotation.y = H.yaw + Math.PI + 0.5; gandalf.scale.setScalar(2.3);
    const puffs = [0, 1, 2].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 5, 16), new THREE.MeshBasicMaterial({ color: C("#d4d4d8"), transparent: true, opacity: 0, depthWrite: false })); g.add(r); return r; });
    const hoods = ["#1f4a2a", "#b0221c", "#2a4ea8", "#2a4ea8", "#6a3a8a", "#6a3a8a", "#8a8a8a", "#6a4a2a", "#f0f0f0", "#e0c030", "#e0c030", "#a8d8a0", "#6ab8f0"]; // Dwalin, Balin, Kili, Fili, Dori, Nori, Ori, Oin, Gloin, Bifur, Bofur, Bombur, Thorin
    const dwarves = crowd(g, 13, lit, { hood: true, beard: "#c8b8a0", wide: 1.3 }), road = walkPath([[-88, -18], [-88, -22], [-87, -31.4], [-88.5, -36], [-86, -40.2], [-84.4, -42.3]]), p = new V3(), bowl = new V3();
    hoods.forEach((c, i) => dwarves.tint(i, c));
    g.add(bilbo, gandalf);
    return (t, time) => {
      bilbo.updateMatrix(); bowl.set(0.05, 0.76, 0.36).applyMatrix4(bilbo.matrix);
      puffs.forEach((r, i) => { const ph = (time * 0.22 + i / 3) % 1; r.position.set(bowl.x + Math.sin(H.yaw) * ph * 1.6 + ph * 0.6, bowl.y + ph * 2.4, bowl.z + Math.cos(H.yaw) * ph * 1.6); r.rotation.set(Math.PI / 2 - 0.9, H.yaw, 0); r.scale.setScalar(0.6 + ph * 3.2); (r.material as THREE.MeshBasicMaterial).opacity = ph * (1 - ph) * 2.8; });
      gandalf.scale.setScalar(0.001 + 2.3 * ss(5.095, 5.11, t));
      const prog = ss(5.105, 5.185, t) * (road.len + 13 * 1.3);
      for (let i = 0; i < 13; i++) { const d = prog - i * 1.3 - (i > 1 ? 1.5 : 0) - (i > 3 ? 1.5 : 0) - (i > 8 ? 1.5 : 0), yaw = road.at(Math.max(0, d), p); dwarves.set(i, p.x, p.y + Math.abs(Math.sin(time * 6 + i * 1.3)) * 0.06, p.z, yaw, d <= 0 || d >= road.len ? 0.001 : i === 11 ? 1.5 : 1.3, 0.06); }
      dwarves.done();
    };
  });

  // The long-expected party: dancing under the Party Tree, Bilbo's speech and his vanishing flash, and the dragon firework.
  act(shire, 5.195, 5.24, (g) => {
    const n = small ? 30 : 56, folk = crowd(g, n, lit, { hair: "#5a3a22" }), cols = ["#3f8a3a", "#d8b83a", "#c84a3a", "#e0c24a", "#7a5aa0", "#3a7ab0", "#e8e0c8"];
    const ring = Array.from({ length: n }, (_, i) => { const a = rnd() * 6.2832, r = 4.5 + rnd() * 8; folk.tint(i, cols[i % cols.length]); return [-70 + Math.cos(a) * r, -21 + Math.sin(a) * r * 0.8, rnd() * 6]; });
    const bx = -68.4, bzz = -18.6, by = hS(bx, bzz), bilbo = fig({ robe: "#b8322a", cloak: "#c8a83a", hair: "#8a7a68", arms: "hail" }, 1.3), flash = sprite("#ffffff", 1);
    const stool = mesh([part(cyl(0.5, 0.6, 0.7, 8), "#6a4a30", bx, by + 0.35, bzz)]);
    bilbo.position.set(bx, by + 0.7, bzz); flash.position.set(bx, by + 1.6, bzz);
    const B = small ? 120 : 220, Wn = small ? 50 : 100, aS: number[] = [], aOff: number[] = [], aDir: number[] = [];
    for (let i = 0; i < B + Wn; i++) {
      const wing = i >= B, s = wing ? 0.22 + rnd() * 0.2 : i < 14 ? rnd() * 0.04 : rnd(), th = 0.5 * Math.sin(Math.min(1, s * 1.3 + 0.15) * Math.PI), a = rnd() * 6.2832;
      aS.push(s); aOff.push(wing ? (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 3.4) : Math.cos(a) * th, wing ? 0 : Math.sin(a) * th, wing ? 1 : 0);
      const u = rnd() * 2 - 1, q = Math.sqrt(1 - u * u), b = rnd() * 6.2832; aDir.push(q * Math.cos(b), u, q * Math.sin(b));
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.Float32BufferAttribute(new Array((B + Wn) * 3).fill(0), 3)); dg.setAttribute("aS", new THREE.Float32BufferAttribute(aS, 1));
    dg.setAttribute("aOff", new THREE.Float32BufferAttribute(aOff, 3)); dg.setAttribute("aDir", new THREE.Float32BufferAttribute(aDir, 3)); dg.setAttribute("aSeed", seeds(B + Wn));
    const du = { uTime, uProg: { value: 0 }, uShow: { value: 0 }, uBurst: { value: 0 }, uSize: { value: 4.6 * dpr }, uA: { value: new V3(-98, 13, -50) }, uB: { value: new V3(-56, 10, -6) } };
    const drake = new THREE.Points(dg, pointsMat(DRAKE_VERT, du));
    drake.frustumCulled = false;
    g.add(bilbo, stool, flash, drake);
    return (t, time) => {
      for (let i = 0; i < n; i++) { const [x, z, ph] = ring[i]; folk.set(i, x, hS(x, z) + Math.abs(Math.sin(time * 4.2 + ph)) * 0.32, z, Math.atan2(bx - x, bzz - z) + Math.sin(time * 2 + ph) * 0.5, 1.05 + (i % 3) * 0.08); }
      folk.done();
      bilbo.visible = t < 5.2128; bilbo.rotation.y = 2.4 + Math.sin(time * 1.1) * 0.4;
      flash.scale.setScalar(0.001 + win(5.2124, 5.213, 5.2136, 5.2165, t) * 16);
      const ph = (time / 7) % 1;
      du.uShow.value = win(5.202, 5.206, 5.221, 5.228, t); du.uProg.value = clamp(ph / 0.8); du.uBurst.value = ss(0.8, 1, ph);
    };
  });

  // The Fellowship sets out: Gandalf and Aragorn in front, the hobbits and Bill the pony, Gimli, Boromir, and Legolas as rearguard.
  act(shire, 5.226, 5.39, (g) => {
    const who: [Who, number][] = [
      [{ robe: "#8a8c92", cloak: "#777a82", hat: "#3a5a9a", beard: "#ececec", staff: "#5a4630", arms: "walk" }, 1.95], [{ robe: "#3a3a30", cloak: "#2c3a2c", hair: "#1c1814", sword: "#c8ccd4" }, 1.98],
      [{ robe: "#6a4a32", cloak: "#56604e", hair: "#3a2618" }, 1.08], [{ robe: "#7a6a3a", cloak: "#56604e", hair: "#b08a4a" }, 1.1], [{ robe: "#c8a83a", cloak: "#56604e", hair: "#8a6a3a" }, 1.14], [{ robe: "#3f7a34", cloak: "#56604e", hair: "#6a4a2a" }, 1.12],
      [{ robe: "#7a3a2a", helm: "#9a9aa2", beard: "#8a4a2a", axe: true, arms: "walk", wide: 1.3 }, 1.4], [{ robe: "#2a2226", cloak: "#4a1c1c", hair: "#2a2018", shield: "#6a6a72" }, 1.93], [{ robe: "#5a6a3a", cloak: "#3f6a3a", hair: "#e0d090", long: true, bow: true }, 1.85],
    ];
    const walkers = who.map(([w, h]) => { const f = fig(w, h * 1.7); g.add(f); return f; });
    const bill = mesh([...horse("#6a4a30"), part(box(0.34, 0.2, 0.5), "#8a7a5a", 0, 0.86, -0.05)]);
    bill.scale.setScalar(1.55); g.add(bill);
    const order = [0, 1, 2, 3, -1, 4, 5, 6, 7, 8], p = new V3(), l = new V3();
    return (t, time) => {
      st.camAt(t, p, l);
      const k = ss(5.228, 5.24, t) * (1 - ss(5.375, 5.39, t));
      order.forEach((id, i) => {
        const o = id < 0 ? bill : walkers[id], x = p.x + 44 - i * 2.3, z = -17 * wide - Math.sin(x * 0.07) * 1.5;
        o.position.set(x, Math.max(hS(x, z), -0.5) + Math.abs(Math.sin(time * 4.6 + i * 1.4)) * 0.1, z); o.rotation.set(0, Math.PI / 2, Math.sin(time * 4.6 + i * 1.4) * 0.04);
        o.scale.setScalar(0.001 + k * (id < 0 ? 1.55 : who[id][1] * 1.7));
      });
    };
  });

  // Lothlórien: silver-barked mallorns roofed with gold. Galadriel, offered the Ring, stands tall beyond measurement, then lets it pass.
  act(shire, 5.5, 5.585, (g) => {
    const n = small ? 22 : 40, trunkGeo = solid([limb("#c9ccd2", [0, 0, 0], [0, 1, 0], 0.045, 0.028, 8)]), crownGeo = solid([part(ico(1, 1), "#e2b43c", 0, 0, 0, [0, 0, 0], [1, 0.55, 1]), part(ico(0.7, 0), "#d49a2c", 0.6, -0.25, 0.3), part(ico(0.7, 0), "#eec858", -0.5, -0.2, -0.4)]);
    const trunks = new THREE.InstancedMesh(trunkGeo, lit, n), crowns = new THREE.InstancedMesh(crownGeo, lit, n), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new V3(), s = new V3();
    const L: number[] = [], K: number[] = [], Us: number[] = [], lamp = [[0.7, 2.2, 0.9], [2.4, 1.9, 0.6], [1.8, 2, 2.4]];
    for (let i = 0; i < n; i++) {
      const x = -140 + rnd() * 120, z = i % 2 ? 66 + rnd() * 24 : 116 + rnd() * 24, y = hS(x, z), h = y < -0.3 ? 0.001 : 20 + rnd() * 9;
      trunks.setMatrixAt(i, mm.compose(p.set(x, y - 0.5, z), q, s.set(h, h, h)));
      crowns.setMatrixAt(i, mm.compose(p.set(x, y + h, z), q.setFromEuler(sE.set(0, rnd() * 6, 0)), s.set(h * 0.42, h * 0.42, h * 0.42)));
      q.identity();
      if (h > 1) for (let j = 0; j < 3; j++) { const c = lamp[(i + j) % 3]; L.push(x + (rnd() - 0.5) * 2.4, y + 6 + rnd() * 9, z + (rnd() - 0.5) * 2.4); K.push(c[0], c[1], c[2]); Us.push(0); }
    }
    const lamps = flow(g, L, K, Us, 2.6);
    lamps.u.uSpeed.value = 1.5;
    const fair = mat({ min: 0.3, rim: "#ffffff", rimK: 0 }), c = dry(hS, spot(5.53, 21, 8), 0.3);
    const lady = fig({ robe: "#f6f6f0", hair: "#f0d070", long: true, crown: "#e8ecf4", arms: "hail" }, 3, fair), nenya = sprite("#ffffff", 1);
    const mirror = mesh([part(cyl(0.3, 0.5, 1.1, 8), "#b8bcc4", 0, 0.55, 0), part(cyl(0.9, 0.5, 0.3, 12), "#d8dce4", 0, 1.25, 0), part(cyl(0.8, 0.8, 0.02, 12), hot(1.6, 2, 2.6), 0, 1.4, 0)]);
    lady.position.copy(c); mirror.position.set(c.x + 2.4, hS(c.x + 2.4, c.z + 1.2), c.z + 1.2);
    st.camAt(5.53, cP, cL); lady.rotation.y = Math.atan2(cP.x - c.x, cP.z - c.z);
    g.add(trunks, crowns, lady, nenya, mirror);
    return (t, time) => {
      const test = win(5.52, 5.529, 5.535, 5.546, t);
      lady.scale.setScalar(3 * (1 + test * 0.6));
      fair.uniforms.uMin.value = 0.3 + test * 1.3; (fair.uniforms.uRim.value as THREE.Color).setRGB(1, 1, 1).multiplyScalar(test * 1.2);
      nenya.position.set(c.x, c.y + 3.25 * (1 + test * 0.6), c.z); nenya.scale.setScalar(0.6 + test * 13 * (1 + 0.1 * Math.sin(time * 9)));
      lamps.u.uAlpha.value = 0.9;
    };
  });

  // The Argonath: Isildur and Anárion in stone, each with the left hand raised in warning and an axe in the right.
  act(shire, 5.552, 5.625, (g) => {
    st.camAt(5.575, cP, cL);
    const eye = cP.clone(), stone = mat();
    for (const side of [-1, 1]) {
      const p = spot(5.575, 112, side * 22), y = Math.max(hS(p.x, p.z), -0.5);
      const king = fig({ robe: "#8d8a84", stone: "#8d8a84", helm: "#8d8a84", crown: "#8d8a84", cloak: "#8d8a84", arms: "warn", axe: true }, 34, stone);
      king.position.set(p.x, y + 3, p.z); king.rotation.y = Math.atan2(eye.x - p.x, eye.z - p.z);
      const plinth = mesh([part(box(13, 8, 13), "#7d7a74", p.x, y - 1, p.z, [0, king.rotation.y, 0])], stone);
      g.add(king, plinth);
    }
    return (t) => { stone.uniforms.uFogK.value = 1 + (1 - ss(5.553, 5.562, t)) * 8 + ss(5.584, 5.6, t) * 8; g.visible = t < 5.602; };
  });

  // The beacons of Gondor answer one another along the mountains, and the Rohirrim ride: Théoden on Snowmane at the head.
  act(shire, 5.57, 5.632, (g) => {
    const fires: THREE.Sprite[] = [];
    for (let i = 0; i < 7; i++) { const z = 104 - i * 33; let x = 112; while (x < 190 && hS(x, z) < 34) x += 3; const f = sprite("#ff8a30", 1); f.position.set(x, hS(x, z) + 2.5, z); fires.push(f); g.add(f); }
    const n = small ? 24 : 48, steeds = new THREE.InstancedMesh(solid(horse("#ffffff", "#ffffff")), lit, n);
    const riderParts = [...at(person({ robe: "#3a5a34", cloak: "#2f6a3a", helm: "#b08a40", hair: "#e0c870", long: true, shield: "#2f7a3a", arms: "hail" }), 0, 0.5, -0.02), limb("#7a6a4a", [-0.27, 1.5, -0.5], [-0.27, 1.62, 0.9], 0.012), limb("#f0f0e8", [0, 1.42, -0.02], [0, 1.52, -0.3], 0.03, 0.005)];
    const riders = new THREE.InstancedMesh(solid(riderParts), lit, n), flag = banners(g, 1, "#2f8a3a");
    steeds.frustumCulled = riders.frustumCulled = false; g.add(steeds, riders);
    const coats = ["#6a4a30", "#4a3424", "#8a8a88", "#3a2a20", "#7a5a3a", "#2a2220"], col = new THREE.Color();
    for (let i = 0; i < n; i++) steeds.setColorAt(i, col.set(i === 0 ? "#f4f4f0" : coats[i % coats.length]));
    const c0 = spot(5.6, 30, -3), f = fwd(5.6), yaw = Math.atan2(f.x, f.z), slot = Array.from({ length: n }, (_, i) => i === 0 ? [0, 5] : [((i % 6) - 2.5) * 3 + rnd() * 1.4, -Math.floor(i / 6) * 4 + rnd() * 2]);
    const mm = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new V3(), s = new V3(), fq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw - Math.PI / 2, 0));
    return (t, time) => {
      fires.forEach((fi, i) => fi.scale.setScalar(0.001 + ss(5.572 + i * 0.006, 5.578 + i * 0.006, t) * 10 * (1 + 0.2 * Math.sin(time * 11 + i * 2))));
      const adv = (t - 5.585) * 1500, k = ss(5.582, 5.59, t);
      for (let i = 0; i < n; i++) {
        const x = c0.x - f.z * slot[i][0] + f.x * (slot[i][1] + adv), z = c0.z + f.x * slot[i][0] + f.z * (slot[i][1] + adv), ph = time * 9 + i * 1.7;
        p.set(x, Math.max(hS(x, z), -0.4) + Math.abs(Math.sin(ph)) * 0.35, z); q.setFromEuler(sE.set(Math.sin(ph * 2) * 0.09, yaw, 0, "YXZ")); s.setScalar(0.001 + 2.1 * k);
        mm.compose(p, q, s); steeds.setMatrixAt(i, mm); riders.setMatrixAt(i, mm);
        if (i === 1) flag.setMatrixAt(0, mm.compose(p.setY(p.y + 2.6), fq, s.setScalar(0.001 + 1.6 * k)));
      }
      steeds.instanceMatrix.needsUpdate = riders.instanceMatrix.needsUpdate = flag.instanceMatrix.needsUpdate = true;
    };
  });

  // The bridge of Khazad-dûm: a shadow with wings from wall to wall, a sword of flame, a whip of many thongs. "You cannot pass."
  act(moria, 5.39, 5.51, (g) => {
    const bridge = moria.children[0] as THREE.Mesh;
    bridge.scale.z = 30 / 120; bridge.position.z = -13;
    const far = new THREE.Mesh(box(1.5, 0.5, 90), bridge.material);
    far.position.set(0, -2.6, -73); g.add(far);
    const shadow = mat({ rim: "#ff5a14", rimK: 1.6, fog: 0.25, min: 0.02 }), grey = mat({ min: 0.22, rim: "#cfe0ff", rimK: 0.5 });
    const fire = hot(6, 1.6, 0.3), bal = new THREE.Group(), dk = "#060405";
    bal.add(mesh([part(ico(0.2, 1), dk, 0, 0.62, 0, [0, 0, 0], [1.3, 1.5, 0.9]), limb(dk, [0.1, 0.4, 0], [0.14, 0, 0.03], 0.09, 0.06), limb(dk, [-0.1, 0.4, 0], [-0.14, 0, 0.03], 0.09, 0.06),
      part(ball(0.085), dk, 0, 0.93, 0.04), limb(dk, [0.06, 0.97, 0.02], [0.2, 1.08, -0.05], 0.035, 0.025), limb(dk, [0.2, 1.08, -0.05], [0.25, 1.22, 0.08], 0.025, 0.004), limb(dk, [-0.06, 0.97, 0.02], [-0.2, 1.08, -0.05], 0.035, 0.025), limb(dk, [-0.2, 1.08, -0.05], [-0.25, 1.22, 0.08], 0.025, 0.004),
      limb(dk, [0.24, 0.8, 0], [0.4, 0.62, 0.15], 0.06, 0.04), limb(dk, [-0.24, 0.8, 0], [-0.38, 0.55, 0.12], 0.06, 0.04),
      part(ball(0.016), fire, 0.032, 0.94, 0.115), part(ball(0.016), fire, -0.032, 0.94, 0.115), part(ball(0.03), fire, 0, 0.895, 0.115, [0, 0, 0], [1.3, 0.5, 1]), part(ball(0.06), fire, 0, 0.68, 0.15, [0, 0, 0], [1, 1.6, 0.6]),
      limb(fire, [-0.38, 0.55, 0.12], [-0.5, 1.15, 0.32], 0.018, 0.004)], shadow));
    const wg = solid([{ g: WING, c: C("#050304"), m: I }]), wr = new THREE.Mesh(wg, shadow), wl = new THREE.Mesh(wg, shadow);
    wr.position.set(0.12, 0.82, -0.1); wl.position.set(-0.12, 0.82, -0.1);
    const mane = sprite("#ff5a14", 1), blade = sprite("#ffb040", 1);
    bal.add(wr, wl); g.add(bal, mane, blade);
    const flames = sparks(g, small ? 80 : 180, 4, 9, -6, hot(3, 0.9, 0.15));
    const whip = new THREE.InstancedMesh(solid([part(ico(0.16, 0), fire)]), shadow, 18);
    whip.frustumCulled = false; g.add(whip);
    const gandalf = mesh([...person({ robe: "#8a8c92", cloak: "#777a82", hat: "#3a5a9a", beard: "#ececec", hair: "#d8d8d8", long: true, arms: "up" }), limb("#5a4630", [0.25, 0.5, 0.04], [0.25, 1.5, 0.04], 0.014), limb(hot(2.6, 3.2, 4.2), [-0.25, 1.05, 0.04], [-0.3, 1.6, 0.16], 0.02, 0.006)], grey);
    const staff = sprite("#dfeaff", 1);
    g.add(gandalf, staff);
    const hand = new V3(), tip = new V3(), mm = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new V3(), s = new V3(1, 1, 1);
    return (t, time) => {
      const wake = ss(5.445, 5.482, t), brk = ss(5.487, 5.503, t), drop = brk * brk * 80, H = 17;
      far.position.y = -2.6 - drop; far.rotation.x = -brk * 0.3;
      bal.position.set(Math.sin(time * 1.1) * 0.5, -2.35 - drop, mix(-116, -34, wake)); bal.scale.setScalar(H * (0.6 + 0.4 * wake)); bal.visible = t > 5.44; bal.rotation.x = brk * 0.5;
      const spread = 0.42 * (0.5 + ss(5.468, 5.485, t) * 1.3), lift = 0.5 + Math.sin(time * 1.6) * 0.14;
      wr.scale.setScalar(spread); wl.scale.set(-spread, spread, spread); wr.rotation.z = lift; wl.rotation.z = -lift;
      const live = bal.visible ? 1 : 0;
      shadow.uniforms.uPt.value.set(0, bal.position.y - 6, bal.position.z + 16); shadow.uniforms.uPtK.value = 0.002; (shadow.uniforms.uPtCol.value as THREE.Color).setRGB(2.6, 0.7, 0.16);
      mane.position.set(bal.position.x, bal.position.y + H * 0.72, bal.position.z + 2); mane.scale.setScalar(0.001 + live * 15 * (1 + 0.15 * Math.sin(time * 8)));
      blade.position.set(bal.position.x + 5.6, bal.position.y + H * 0.9, bal.position.z + 3); blade.scale.setScalar(0.001 + live * 6 * (1 + 0.2 * Math.sin(time * 12)));
      flames.uO.value.set(bal.position.x, bal.position.y + H * 0.8, bal.position.z); flames.uAim.value.set(0, 1, 0); flames.uAlpha.value = live * 0.9;
      const drag = ss(5.497, 5.508, t), gz = -22 - drag * 5, gy = -2.35 - Math.max(0, drag - 0.45) ** 2 * 260;
      gandalf.position.set(0, gy, gz); gandalf.rotation.set(drag * 1.2, Math.PI, 0); gandalf.scale.setScalar(2.5); gandalf.visible = t > 5.435;
      staff.position.set(-0.62, gy + 3.9, gz); staff.scale.setScalar(gandalf.visible ? 2.6 + win(5.482, 5.487, 5.49, 5.498, t) * 46 + 0.3 * Math.sin(time * 6) : 0.001);
      grey.uniforms.uMin.value = 0.22 + win(5.482, 5.487, 5.49, 5.498, t) * 2;
      // the whip: idle in the air, then round the wizard's knees
      hand.set(bal.position.x - 5.2, bal.position.y + H * 0.62, bal.position.z + 2);
      const lash = ss(5.492, 5.497, t);
      tip.set(hand.x + Math.sin(time * 3) * 4, hand.y + 5 + Math.cos(time * 2.3) * 2.5, hand.z + 7).lerp(p.set(0, gy + 0.8, gz), lash);
      for (let i = 0; i < 18; i++) { const f = i / 17, w = Math.sin(f * Math.PI); p.copy(hand).lerp(tip, f); p.x += Math.sin(time * 6 + f * 7) * w * 1.4 * (1 - lash); p.y += w * 2.5 * (1 - lash * 0.7); whip.setMatrixAt(i, mm.compose(p, q, s.setScalar(live * (1.2 - f * 0.7)))); }
      whip.instanceMatrix.needsUpdate = true;
    };
  });

  // Sammath Naur: Frodo claims the Ring and vanishes; Gollum takes it, dances on the brink, and falls.
  act(mordor, 5.72, 5.83, (g) => {
    const L = hM(0, 0) + 1.2, spur = new THREE.Group(), m = mat({ min: 0.02, fog: 0.2 });
    spur.position.set(-4.6, L - 0.45, 5.3); spur.lookAt(0, L - 0.45, 0);
    spur.add(mesh([part(box(3.2, 0.9, 8.5), "#241c1a", 0, -0.05, 0), part(cone(4.5, 10, 6), "#1c1616", 0, -5.4, -1.5)], m));
    const frodo = fig({ robe: "#5a4a3a", cloak: "#56604e", hair: "#3a2618", arms: "hold" }, 2.6, m), sam = fig({ robe: "#7a6a3a", cloak: "#56604e", hair: "#b08a4a", arms: "out" }, 2.7, m);
    const gollum = fig({ robe: "#6f766c", skin: "#8a9086", arms: "up" }, 1.25, m), ring = sprite("#ffd060", 1);
    frodo.position.set(0, 0.4, 2.9); sam.position.set(-0.5, 0.4, -2); sam.rotation.x = 0.5; gollum.scale.set(1.6, 2.2, 1.6);
    spur.add(frodo, sam, gollum, ring); g.add(spur);
    m.uniforms.uPt.value.set(0, L + 1, 0); m.uniforms.uPtK.value = 0.012;
    return (t, time) => {
      (m.uniforms.uPtCol.value as THREE.Color).setRGB(1.2, 0.3, 0.06).multiplyScalar(1 + win(5.76, 5.8, 5.84, 5.9, t));
      const gone = t > 5.764 && t < 5.7825, fall = ss(5.792, 5.8, t), dance = win(5.7825, 5.784, 5.792, 5.794, t), fight = win(5.766, 5.768, 5.781, 5.7825, t);
      frodo.visible = !gone && t < 5.84; frodo.scale.set(2.6, t > 5.7825 ? 1.7 : 2.6, 2.6); frodo.position.set(t > 5.7825 ? -0.6 : 0, 0.4, t > 5.7825 ? 1.6 : 2.9);
      sam.visible = t < 5.84;
      const leap = ss(5.764, 5.768, t), gz = mix(-4, 3.2, leap) + fall * 2.6, gx = 0.5 + Math.sin(time * 14) * 0.25 * fight + Math.sin(time * 5) * 0.4 * dance;
      gollum.position.set(gx, 0.4 + Math.abs(Math.sin(time * (fight ? 11 : 6))) * (0.2 * fight + 0.45 * dance) + Math.sin(leap * Math.PI) * 1.2 + fall * 0.8 - fall * fall * 9, gz);
      gollum.rotation.set(fall * 2.5, time * 3 * dance, 0); gollum.visible = t > 5.76 && t < 5.802;
      ring.position.set(gx - 0.4, gollum.position.y + 2.5, gz); ring.scale.setScalar(t > 5.7825 && t < 5.802 ? 1.1 + 0.35 * Math.sin(time * 10) : 0.001);
    };
  });

  // The Nazgûl on their fell beasts wheel about the Dark Tower, then fly like bolts to the Mountain and burn out.
  act(mordor, 5.63, 5.83, (g) => {
    const m = mat({ rim: "#ff5a14", rimK: 0.3 }), top = hM(70, -40) + 66, p = new V3(), home = new V3();
    const beasts = [0, 1, 2].map((i) => { const b = bird(m, "#0b0a0c", "#0b0a0c", "#0d0b0e", 0.7); b.add(mesh(at(person({ robe: "#050506", hood: "#050506", skin: "#020202" }), 0, 0.1, 0.1, 0, 0.9), m)); g.add(b); return { b, burn: sprite("#ff7a20", 1), r: 24 + i * 9, y: top + i * 9, w: 0.32 - i * 0.05 }; });
    beasts.forEach((x) => g.add(x.burn));
    return (t, time) => beasts.forEach(({ b, burn, r, y, w }, i) => {
      const a = time * w + i * 2.1, bolt = ss(5.79 + i * 0.003, 5.806 + i * 0.003, t);
      home.set(70 + Math.cos(a) * r, y + Math.sin(time * 0.5 + i) * 4, -40 + Math.sin(a) * r);
      b.position.copy(home).lerp(p.set(0, hM(0, 0) + 14, 0), bolt * bolt);
      b.lookAt(bolt > 0 ? p : p.set(70 + Math.cos(a + 0.2) * r, home.y, -40 + Math.sin(a + 0.2) * r)); if (!bolt) b.rotateZ(-0.4);
      b.scale.setScalar(0.001 + 4.2 * (1 - ss(0.8, 1, bolt))); flap(b, Math.sin(time * 3 + i * 2) * 0.5 + 0.1);
      burn.position.copy(b.position); burn.scale.setScalar(0.001 + win(0.1, 0.5, 0.85, 1, bolt) * 16);
    });
  });

  // Gwaihir, Landroval and Meneldor come down the wind to lift two small figures off the Mountain.
  act(mordor, 5.815, 5.9, (g) => {
    const top = new V3(-5, hM(0, 0) + 4, 6), from = new V3(-150, 96, 150), away = new V3(-190, 120, -20), p = new V3(), nx = new V3(), m = mat({ min: 0.12 });
    const eagles = [0, 1, 2].map((i) => { const b = bird(m, "#6a5236", "#efe6d2", "#57432c"); b.scale.setScalar(4.4); if (i < 2) b.add(mesh(at(person({ robe: "#5a4a3a", cloak: "#56604e", hair: "#3a2618" }), 0, -0.75, 0, 0, 0.42), m)); g.add(b); return b; });
    const where = (s: number, i: number, o: THREE.Vector3) => { const u = clamp(s); if (u < 0.55) o.copy(from).lerp(top, ss(0, 0.55, u)); else o.copy(top).lerp(away, ss(0.55, 1, u)); o.x += (i - 1) * 9; o.y += i * 5 + Math.sin(u * 9 + i) * 2; o.z += (i - 1) * 6; };
    return (t, time) => eagles.forEach((b, i) => {
      const s = ss(5.82 + i * 0.004, 5.895, t);
      where(s, i, p); where(s + 0.02, i, nx);
      b.position.copy(p); b.lookAt(nx); flap(b, Math.sin(time * 2.4 + i * 2) * 0.45 + 0.1);
      (b.children[3] as THREE.Object3D | undefined)?.scale.setScalar(s > 0.55 ? 1 : 0.001);
    });
  });

  // The King returns: the banner of Elendil on the White Tower — the white tree in blossom, seven stars, and the crown — and an eagle singing over the City.
  act(shire, 5.9, 6.02, (g) => {
    const cx = 114, cz = -150, y0 = hS(cx, cz) - 1.5, topY = y0 + 34;
    const bu = { uTime, uMap: { value: bannerTexture() } };
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(13, 8.6, 16, 6).translate(6.5, 0, 0), new THREE.ShaderMaterial({
      uniforms: bu, side: THREE.DoubleSide,
      vertexShader: /* glsl */ `uniform float uTime; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float k = p.x / 13.; p.z += sin(p.x*.8 - uTime*4.)*1.1*k + sin(p.y*1.3 + p.x*.5 - uTime*5.)*.3*k; p.y -= k*k*.9; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: /* glsl */ `uniform sampler2D uMap; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(uMap, vUv).rgb * 1.2 + .012, 1.); }`,
    }));
    banner.position.set(cx - 1, topY + 6, cz); banner.rotation.y = -0.96;
    const pole = mesh([limb("#d8d8d0", [cx - 1, topY - 2, cz], [cx - 1, topY + 11, cz], 0.14)]);
    const crown = sprite("#ffe9a8", 1), eagle = bird(lit, "#6a5236", "#efe6d2", "#57432c"), p = new V3();
    crown.position.set(cx - 4, y0 + 20, cz + 6); eagle.scale.setScalar(3);
    g.add(banner, pole, crown, eagle);
    return (t, time) => {
      crown.scale.setScalar(0.001 + win(5.93, 5.94, 5.948, 5.965, t) * 26);
      const a = time * 0.3, r = 26; eagle.position.set(cx + Math.cos(a) * r, topY + 16 + Math.sin(time * 0.5) * 3, cz + Math.sin(a) * r);
      eagle.lookAt(p.set(cx + Math.cos(a + 0.2) * r, eagle.position.y, cz + Math.sin(a + 0.2) * r)); eagle.rotateZ(-0.35); flap(eagle, Math.sin(time * 2.2) * 0.35 + 0.12);
    };
  });

  /* ══════════ VI. the Grey Havens ══════════ */

  // The quay at Mithlond: Sam, Merry and Pippin with their ponies, the lamps, the grey towers, the gulls.
  act(st.scene, 6.02, 6.9, (g) => {
    const shore = new THREE.Group();
    shore.add(mesh([part(box(8, 2.4, 20), "#8f9096", 10.5, -0.2, 39), part(box(8.6, 0.3, 20.6), "#a4a5aa", 10.5, 1.05, 39), part(box(2.4, 1.6, 3), "#7d7e84", 5.6, -0.4, 31),
      ...[30, 37, 44].map((z) => limb("#55565c", [7, 1.2, z], [7, 3.3, z], 0.07)), ...[[-62, 5, -4, 15], [66, 6, -32, 18], [-98, 8, -84, 20]].flatMap(([x, y, z, h]) => [part(cyl(1.2, 1.7, h, 8), "#c4c8d0", x, y + h / 2, z), part(cone(1.8, 4, 8), "#8a94a8", x, y + h + 2, z), part(ball(0.5), hot(2.6, 2.2, 1.4), x, y + h - 1.5, z + 1.3)])]));
    const lamps = [30, 37, 44].map((z) => { const s = sprite("#ffc880", 1.7); s.position.set(7, 3.5, z); shore.add(s); return s; });
    const folk: [Who, number, number, number][] = [[{ robe: "#7a6a3a", cloak: "#56604e", hair: "#b08a4a" }, 1.5, 8.2, 31.4], [{ robe: "#c8a83a", cloak: "#56604e", hair: "#8a6a3a", arms: "hail" }, 1.58, 9.6, 31.9], [{ robe: "#3f7a34", cloak: "#56604e", hair: "#6a4a2a" }, 1.56, 10.8, 31.6]];
    folk.forEach(([w, h, x, z]) => { const f = fig(w, h); f.position.set(x, 1.2, z); f.rotation.y = Math.PI + (x - 9.5) * 0.08; shore.add(f); });
    for (const [x, z, c] of [[11.6, 37.5, "#7a5a3a"], [12.6, 40, "#b8b0a0"], [10.4, 40.6, "#4a3424"]] as const) { const pony = mesh(horse(c)); pony.position.set(x, 1.2, z); pony.rotation.y = Math.PI - 0.4; pony.scale.setScalar(1.5); shore.add(pony); }
    g.add(shore);
    const gulls = Array.from({ length: small ? 4 : 7 }, () => { const b = bird(lit, "#f2f2f0", "#f2f2f0", "#d0d4da"); b.scale.setScalar(0.55); g.add(b); return b; });
    const p = new V3();
    return (t, time) => {
      const road = ss(6.42, 6.74, t);
      shore.position.y = -road * 60; shore.visible = road < 1;
      lamps.forEach((s, i) => s.scale.setScalar(1.7 * (1 + 0.1 * Math.sin(time * 5 + i * 2))));
      gulls.forEach((b, i) => {
        const a = time * (0.5 + i * 0.07) + i * 1.9, r = 7 + i * 2.2, cxx = 2 - i, czz = 22 - i * 5, y = 5.5 + i * 0.9 + Math.sin(time * 0.8 + i) * 1.2 + road * 30;
        b.position.set(cxx + Math.cos(a) * r, y, czz + Math.sin(a) * r * 0.7); b.lookAt(p.set(cxx + Math.cos(a + 0.25) * r, y, czz + Math.sin(a + 0.25) * r * 0.7)); b.rotateZ(-0.4);
        flap(b, Math.sin(time * 7 + i * 2) * 0.5 * (0.4 + 0.6 * Math.max(0, Math.sin(time * 0.6 + i)))); b.scale.setScalar(0.001 + 0.55 * (1 - ss(6.5, 6.66, t)));
      });
    };
  });

  // On the deck: Frodo and Bilbo, Gandalf in white, Elrond and Galadriel; and the star-glass in Frodo's hand, the last thing Sam sees.
  {
    const deck: Part[] = [];
    const board = (w: Who, h: number, x: number, z: number) => deck.push(...at(person(w), x, 1.0, z, -Math.PI / 2, h));
    board({ robe: "#5a4a3a", cloak: "#56604e", hair: "#3a2618", arms: "hail" }, 0.62, -2.5, 0.22);
    board({ robe: "#8a3a32", cloak: "#8a8a80", hair: "#e4e4e4" }, 0.56, -2.3, -0.25);
    board({ robe: "#f6f6f2", cloak: "#f0f0ec", hair: "#f4f4f4", long: true, beard: "#f8f8f8", staff: "#e8e8e0", arms: "walk" }, 1.08, -1.7, 0.3);
    board({ robe: "#6a7080", cloak: "#8a90a0", hair: "#1c1c22", long: true, crown: "#d8dce8" }, 1.06, -1.2, -0.28);
    board({ robe: "#f6f6f0", hair: "#f0d070", long: true, crown: "#e8ecf4" }, 1.04, -0.7, 0.26);
    const aboard = mesh(deck, mat({ min: 0.12 })), phial = sprite("#ffffff", 1);
    phial.position.set(-2.62, 1.68, 0.4);
    st.ship.add(aboard, phial);
    acts.push({ g: new THREE.Group(), a: 6.02, b: 6.9, run: (t, time) => phial.scale.setScalar((0.5 + 0.12 * Math.sin(time * 5)) * (1 + ss(6.3, 6.6, t) * 1.5)) });
  }

  return (t: number, time: number, amb: THREE.Color, key: THREE.Color, dir: THREE.Vector3, fog: THREE.Color, fogD: number) => {
    env.uAmb.value.copy(amb); env.uKey.value.copy(key); env.uKeyDir.value.copy(dir); env.uFog.value.copy(fog); env.uFogD.value = fogD;
    for (const a of acts) { const on = t >= a.a && t < a.b; a.g.visible = on; if (on) a.run(t, time); }
  };
}

function darkTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.55, "rgba(0,0,0,.85)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/** Sable, a white tree in blossom beneath a shining crown and seven glittering stars. */
function bannerTexture() {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 170;
  const x = c.getContext("2d")!;
  x.fillStyle = "#040406"; x.fillRect(0, 0, 256, 170);
  x.strokeStyle = x.fillStyle = "#f6f6f2"; x.lineCap = "round";
  x.lineWidth = 7; x.beginPath(); x.moveTo(128, 160); x.lineTo(128, 96); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.moveTo(128, 160); x.lineTo(112, 166); x.moveTo(128, 160); x.lineTo(144, 166); x.stroke();
  for (const a of [-1.25, -0.8, -0.4, 0, 0.4, 0.8, 1.25]) {
    const ex = 128 + Math.sin(a) * 50, ey = 100 - Math.cos(a) * 34;
    x.lineWidth = 3.2; x.beginPath(); x.moveTo(128, 118); x.quadraticCurveTo(128 + Math.sin(a) * 14, 92, ex, ey); x.stroke();
    for (const [dx, dy] of [[0, 0], [-7, 5], [7, 4], [0, -7]]) { x.beginPath(); x.arc(ex + dx, ey + dy, 3.4, 0, 6.3); x.fill(); }
  }
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.12 + (i / 6) * 0.76), sx = 128 + Math.cos(a) * 92, sy = 108 + Math.sin(a) * 78;
    x.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 2 : 6.5, b = (k / 8) * 6.2832; x.lineTo(sx + Math.sin(b) * r, sy - Math.cos(b) * r); } x.closePath(); x.fill();
  }
  x.beginPath(); x.moveTo(110, 26); x.lineTo(108, 10); x.lineTo(118, 18); x.lineTo(128, 4); x.lineTo(138, 18); x.lineTo(148, 10); x.lineTo(146, 26); x.closePath(); x.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
