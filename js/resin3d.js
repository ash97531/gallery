/* 3D view of the customise preview.
 *
 * The piece is built as a real model and turns slowly, like a product video; drag to turn
 * it by hand. The outline is traced from the same shape the photo view uses and cast as
 * a thick, polished slab of clear resin that bends the light. The flowers, petals and flakes
 * (the same photo cut-outs) sit on a sheet in the middle of it. The metal is modelled:
 * split ring, jump rings, ear hooks, chain, hoop, and the cup and post of a stud.
 *
 * Resin3D.show(canvas, spec)  build and show a piece (spec as for Resin.draw)
 * Resin3D.pause()             stop drawing while the photo view is on screen
 * Positions come in the photo view's 200 × 200 box; here 100 of those is 1 unit,
 * x to the right, y up, centred on the middle of the box.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

const at = (x, y) => new THREE.Vector3((x - 100) / 100, (100 - y) / 100, 0);
const METALS = { silver: 0xb4b7bd, gold: 0xd4a347, "rose gold": 0xd99a84 };
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

let renderer, scene, camera, root, backdropTex, backdropImg, backdropDark = null;
let canvasEl, active = false, onScreen = true, raf = 0, last = 0;
let angle = -0.35, vel = 0, tilt = 0, dragging = false, px = 0, py = 0, resumeAt = 0;
const SPIN = reduceMotion ? 0 : 0.5; /* radians a second */
let buildId = 0, lastSig = "";
/* The camera moves in or out so each piece fills most of the disc (see frame()). */
const FAR = 3.9, NEAR = 1.9, FILL_W = 0.8, FILL_H = 0.92, HALF_FOV = Math.tan((30 / 2) * Math.PI / 180);
let camZ = FAR, rootY = 0;

function init(canvas) {
  canvasEl = canvas;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();

  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.04, 3.7);

  const key = new THREE.DirectionalLight(0xfff4e6, 1.8);
  key.position.set(-2.5, 3, 4);
  scene.add(key, new THREE.AmbientLight(0xffffff, 0.2));

  /* Out-of-focus stone behind the piece, so the resin has something to bend */
  backdropTex = new THREE.CanvasTexture(document.createElement("canvas"));
  backdropTex.colorSpace = THREE.SRGBColorSpace;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), new THREE.MeshBasicMaterial({ map: backdropTex, toneMapped: false }));
  wall.position.z = -3;
  scene.add(wall);
  backdropImg = new Image();
  backdropImg.onload = () => paintBackdrop(true);
  backdropImg.src = "images/resin/backdrop-stone.jpg";

  root = new THREE.Group();
  scene.add(root);

  /* drag to turn */
  canvas.style.touchAction = "pan-y";
  canvas.addEventListener("pointerdown", (e) => {
    dragging = true; px = e.clientX; py = e.clientY; vel = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - px, dy = e.clientY - py;
    px = e.clientX; py = e.clientY;
    angle += dx * 0.012;
    vel = dx * 0.012 * 60;
    tilt = Math.max(-0.45, Math.min(0.45, tilt + dy * 0.006));
    wake();
  });
  const end = () => { dragging = false; resumeAt = performance.now() + 1800; };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);

  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; wake(); }).observe(canvas);
  document.addEventListener("visibilitychange", wake);
  fit();
}

function paintBackdrop(force) {
  const dark = document.body.classList.contains("lights-off");
  if (!force && dark === backdropDark) return;
  if (!backdropImg.complete || !backdropImg.naturalWidth) return;
  backdropDark = dark;
  const c = backdropTex.image, n = 1024;
  c.width = c.height = n;
  const x = c.getContext("2d");
  if ("filter" in x) x.filter = "blur(10px)";
  x.drawImage(backdropImg, -40, -40, n + 80, n + 80);
  x.filter = "none";
  const v = x.createRadialGradient(n * 0.42, n * 0.38, n * 0.1, n / 2, n / 2, n * 0.72);
  v.addColorStop(0, "rgba(255,250,240,.18)"); v.addColorStop(1, "rgba(60,45,30,.35)");
  x.fillStyle = v; x.fillRect(0, 0, n, n);
  /* Lights off: the piece stays lit as on a spotlit plinth in a dark room. The stone behind it,
     which the clear resin shows through, keeps its colour; only the far edges dim a little. */
  if (dark) {
    const g = x.createRadialGradient(n / 2, n / 2, n * 0.14, n / 2, n / 2, n * 0.42);
    g.addColorStop(0, "#fff"); g.addColorStop(1, "#cbc2b7");
    x.globalCompositeOperation = "multiply"; x.fillStyle = g; x.fillRect(0, 0, n, n); x.globalCompositeOperation = "source-over";
  }
  backdropTex.needsUpdate = true;
  renderer.toneMappingExposure = dark ? 0.97 : 1.0;
  wake();
}

function fit() {
  const w = canvasEl.clientWidth || 400;
  renderer.setSize(w, w, false);
  camera.aspect = 1;
  camera.updateProjectionMatrix();
  wake();
}

function wake() {
  if (active && onScreen && !document.hidden && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
}

function tick(now) {
  raf = 0;
  if (!active || !onScreen || document.hidden) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!dragging) {
    const target = now > resumeAt ? SPIN : 0;
    vel += (target - vel) * Math.min(1, dt * 2.5);
    angle += vel * dt;
    tilt *= 1 - Math.min(1, dt * 1.5);
  }
  root.rotation.set(tilt, angle, 0);
  const ease = reduceMotion ? 1 : Math.min(1, dt * 4);
  camera.position.z += (camZ - camera.position.z) * ease;
  root.position.y += (rootY - root.position.y) * ease;
  renderer.render(scene, camera);
  const settling = Math.abs(camZ - camera.position.z) > 0.001 || Math.abs(rootY - root.position.y) > 0.001;
  /* keep going while it moves; stop once it is still, to save the battery */
  if (dragging || settling || Math.abs(vel) > 0.002 || Math.abs(tilt) > 0.002 || SPIN) raf = requestAnimationFrame(tick);
}

/* ── Tracing an outline into the shapes three.js extrudes ── */
const shapeCache = new Map();
function trace(geom, holes) {
  const key = `${geom.d || ""}|${geom.text || ""}|${geom.size || ""}|${JSON.stringify(holes)}`;
  if (shapeCache.has(key)) return shapeCache.get(key);
  const N = 360;
  const { canvas, ext, k } = Resin.mask(geom, holes, N);
  const a = canvas.getContext("2d").getImageData(0, 0, N, N).data;
  const v = (i, j) => (i <= 0 || j <= 0 || i >= N - 1 || j >= N - 1 ? 0 : a[(j * N + i) * 4 + 3] / 255);
  const T = 0.5, segs = [], pts = new Map();
  const put = (id, x, y) => { if (!pts.has(id)) pts.set(id, [x, y]); return id; };
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) {
    const tl = v(i, j), tr = v(i + 1, j), br = v(i + 1, j + 1), bl = v(i, j + 1);
    const c = (tl > T ? 8 : 0) | (tr > T ? 4 : 0) | (br > T ? 2 : 0) | (bl > T ? 1 : 0);
    if (c === 0 || c === 15) continue;
    const top = () => put(`h${i},${j}`, i + (T - tl) / (tr - tl), j);
    const bot = () => put(`h${i},${j + 1}`, i + (T - bl) / (br - bl), j + 1);
    const lef = () => put(`v${i},${j}`, i, j + (T - tl) / (bl - tl));
    const rig = () => put(`v${i + 1},${j}`, i + 1, j + (T - tr) / (br - tr));
    const S = {
      1: [[lef, bot]], 2: [[bot, rig]], 3: [[lef, rig]], 4: [[top, rig]], 5: [[lef, bot], [top, rig]],
      6: [[top, bot]], 7: [[lef, top]], 8: [[lef, top]], 9: [[top, bot]], 10: [[lef, top], [bot, rig]],
      11: [[top, rig]], 12: [[lef, rig]], 13: [[bot, rig]], 14: [[lef, bot]],
    }[c];
    for (const [p, q] of S) segs.push([p(), q()]);
  }
  /* join the pieces of line into closed loops */
  const byPoint = new Map();
  segs.forEach((s, n) => s.forEach((id) => { if (!byPoint.has(id)) byPoint.set(id, []); byPoint.get(id).push(n); }));
  const used = new Uint8Array(segs.length), loops = [];
  for (let n = 0; n < segs.length; n++) {
    if (used[n]) continue;
    const loop = [];
    let cur = n, from = segs[n][0];
    while (!used[cur]) {
      used[cur] = 1;
      const to = segs[cur][0] === from ? segs[cur][1] : segs[cur][0];
      loop.push(to);
      const next = byPoint.get(to).find((m) => !used[m]);
      if (next === undefined) break;
      cur = next; from = to;
    }
    if (loop.length > 8) loops.push(loop.map((id) => { const [x, y] = pts.get(id); return [(x + 0.5 - N / 2) / k, -(y + 0.5 - N / 2) / k]; }));
  }
  const simple = loops.map((l) => simplify(l, 0.35 / k));
  /* a loop inside an odd number of others is a hole */
  const inside = (p, poly) => {
    let r = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  };
  const area = (l) => Math.abs(l.reduce((s, [x, y], i) => { const [x2, y2] = l[(i + 1) % l.length]; return s + x * y2 - x2 * y; }, 0) / 2);
  const parents = simple.map((l, i) => simple.map((o, j) => (j !== i && inside(l[0], o) ? j : -1)).filter((j) => j >= 0));
  const shapes = [];
  simple.forEach((l, i) => {
    if (parents[i].length % 2) return;
    const sh = new THREE.Shape(l.map(([x, y]) => new THREE.Vector2(x, y)));
    simple.forEach((h, j) => {
      if (parents[j].length % 2 === 0 || !parents[j].includes(i)) return;
      const direct = parents[j].reduce((best, p) => (area(simple[p]) < area(simple[best]) ? p : best), parents[j][0]);
      if (direct === i) sh.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
    });
    shapes.push(sh);
  });
  const out = { shapes, ext };
  shapeCache.set(key, out);
  return out;
}

/* Ramer–Douglas–Peucker on a closed loop */
function simplify(loop, eps) {
  if (loop.length < 12) return loop;
  const rdp = (pts) => {
    if (pts.length < 3) return pts;
    const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1e-9;
    let far = 0, fi = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / len;
      if (d > far) { far = d; fi = i; }
    }
    if (far <= eps) return [pts[0], pts[pts.length - 1]];
    return rdp(pts.slice(0, fi + 1)).slice(0, -1).concat(rdp(pts.slice(fi)));
  };
  const h = loop.length >> 1;
  return rdp(loop.slice(0, h + 1)).slice(0, -1).concat(rdp(loop.slice(h).concat([loop[0]])).slice(0, -1));
}

/* ── Materials ── */
function rgbaOf(str) {
  const m = str.match(/[\d.]+/g).map(Number);
  return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 };
}
function resinMaterial(spec, thick) {
  const t = rgbaOf(spec.tint), clear = t.r > 200 && t.g > 200 && t.b > 200;
  const tint = new THREE.Color(`rgb(${t.r},${t.g},${t.b})`);
  return new THREE.MeshPhysicalMaterial({
    color: clear ? 0xffffff : new THREE.Color(0xffffff).lerp(tint, Math.min(0.6, t.a * 0.9)),
    transmission: 1, thickness: thick, ior: 1.52,
    roughness: 0.04, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.03,
    specularIntensity: 1, envMapIntensity: 1.25,
    attenuationColor: clear ? new THREE.Color(0xfffaf0) : tint,
    attenuationDistance: clear ? 3 : thick * (1.6 / Math.max(0.2, t.a)),
  });
}
const metalMaterial = (label) => new THREE.MeshStandardMaterial({
  color: METALS[(label || "").toLowerCase()] ?? METALS.silver, metalness: 1, roughness: 0.16, envMapIntensity: 1,
});

/* ── The resin piece ── */
function resinPiece(u, spec, holes, metal) {
  const k = u.s / 100;
  const mine = holes.map((h) => ({ x: (h.x - u.x) / u.s, y: (h.y - u.y) / u.s, r: (h.r * 1.2) / u.s }));
  const { shapes, ext } = trace(u.geom, mine);
  const depth = u.geom.depth ?? 0.1, bt = 0.06, bs = Math.min(0.05, (u.geom.text ? 0.035 : 0.05));
  let geo = new THREE.ExtrudeGeometry(shapes, {
    depth, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelOffset: -bs, bevelSegments: 6, curveSegments: 8,
  });
  geo.translate(0, 0, -depth / 2);
  geo.deleteAttribute("uv"); geo.deleteAttribute("normal");
  geo = mergeVertices(geo, 1e-4);
  geo.computeVertexNormals();
  geo.scale(k, k, k);
  const thick = (depth + bt * 2) * k;

  const g = new THREE.Group();
  const body = new THREE.Mesh(geo, resinMaterial(spec, thick));
  g.add(body);

  /* what is set inside, on a sheet through the middle */
  const tex = new THREE.CanvasTexture(Resin.layer(u, spec, 1024));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const sheet = new THREE.Mesh(
    new THREE.PlaneGeometry(2 * ext * k, 2 * ext * k),
    new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.7, envMapIntensity: 0.6 }),
  );
  g.add(sheet);

  if (u.bezel) { /* a metal cup with a post, for studs */
    const grow = (sh, f) => new THREE.Shape(sh.getPoints().map((p) => p.clone().multiplyScalar(f)));
    const cup = shapes.map((sh) => { const o = grow(sh, 1.12); o.holes.push(new THREE.Path(sh.getPoints())); return o; });
    const wall = new THREE.ExtrudeGeometry(cup, { depth: depth + bt, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3 });
    wall.translate(0, 0, -(depth + bt) / 2 - bt * 0.6); wall.scale(k, k, k);
    const back = new THREE.ExtrudeGeometry(shapes.map((sh) => grow(sh, 1.12)), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2 });
    back.translate(0, 0, -depth / 2 - bt - 0.06); back.scale(k, k, k);
    const post = new THREE.CylinderGeometry(0.018, 0.018, 0.55, 16);
    post.rotateX(Math.PI / 2); post.translate(0, 0, -thick / 2 - 0.3);
    g.add(new THREE.Mesh(wall, metal), new THREE.Mesh(back, metal), new THREE.Mesh(post, metal));
  }

  g.position.copy(at(u.x, u.y));
  g.rotation.z = (-(u.rot || 0) * Math.PI) / 180;
  return g;
}

/* ── Metal findings ── */
const torus = (R, r, arc = Math.PI * 2) => new THREE.TorusGeometry(R, r, 14, 72, arc);

/* a jump ring from a drilled hole up to the point it hangs from */
function jumpRing(hole, top, metal, tube = 0.008) {
  const R = Math.max(0.03, (top.y - hole.y) / 2 + 0.012);
  const m = new THREE.Mesh(torus(R, tube), metal);
  m.rotation.y = Math.PI / 2;
  m.position.set(hole.x, (hole.y + top.y) / 2 + 0.006, 0);
  return { mesh: m, top: hole.y + 2 * R };
}

function finding(it, holes, metal) {
  const g = new THREE.Group();
  const near = () => holes.reduce((b, h) => (!b || Math.hypot(h.x - it.x, h.y - it.y) < Math.hypot(b.x - it.x, b.y - it.y) ? h : b), null);
  if (it.name === "keyring") {
    const h = at(near().x, near().y);
    const jr = jumpRing(h, new THREE.Vector3(h.x, h.y + 0.09, 0), metal, 0.009);
    g.add(jr.mesh);
    const R = 0.22, cy = jr.top - 0.022 + R;
    [[-0.012, 0.05], [0.012, 0.35]].forEach(([dz, gap]) => { /* the two turns of a split ring */
      const m = new THREE.Mesh(torus(R, 0.012, Math.PI * 2 - gap), metal);
      m.position.set(h.x, cy, dz);
      m.rotation.z = -Math.PI / 2 + gap / 2 + 0.6;
      g.add(m);
    });
  } else if (it.name === "hook") {
    const h = at(near().x, near().y);
    const jr = jumpRing(h, new THREE.Vector3(h.x, h.y + 0.06, 0), metal, 0.007);
    g.add(jr.mesh);
    const b = jr.top - 0.012;
    const eye = new THREE.Mesh(torus(0.02, 0.006), metal);
    eye.position.set(h.x, b + 0.014, 0);
    g.add(eye);
    const pts = [[0.03, 0], [0.08, 0], [0.18, 0], [0.25, -0.015], [0.3, -0.06], [0.305, -0.11], [0.27, -0.155], [0.2, -0.18], [0.1, -0.19], [0.02, -0.19]]
      .map(([y, z]) => new THREE.Vector3(h.x, b + y, z));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.0075, 10), metal));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.02, 20, 14), metal);
    ball.position.set(h.x, b + 0.06, 0);
    g.add(ball);
    for (let i = 0; i < 4; i++) { /* the little coil above the ball */
      const c = new THREE.Mesh(torus(0.013, 0.0055), metal);
      c.rotation.x = Math.PI / 2; c.position.set(h.x, b + 0.085 + i * 0.011, 0);
      g.add(c);
    }
  } else if (it.name === "jump") {
    const top = at(it.x, it.y - it.w * 0.37);
    const h = near();
    g.add(jumpRing(h ? at(h.x, h.y) : at(it.x, it.y + it.w / 2), top, metal).mesh);
  } else if (it.name === "hoop") {
    const R = it.w / 200, m = new THREE.Mesh(torus(R, 0.02, Math.PI * 2 - 0.24), metal);
    m.rotation.z = Math.PI / 2 + 0.12;
    m.position.copy(at(it.x, it.y));
    g.add(m);
  } else if (it.name === "chain") {
    const c = at(it.x, it.y), rx = (it.w / 200) * 0.93, ry = 0.33, n = 76;
    const link = torus(0.026, 0.0065);
    link.scale(1.45, 1, 1);
    const links = new THREE.InstancedMesh(link, metal, n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), spin = new THREE.Quaternion();
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const tan = new THREE.Vector3(-rx * Math.sin(t), ry * Math.cos(t), 0).normalize();
      q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), tan);
      spin.setFromAxisAngle(new THREE.Vector3(1, 0, 0), i % 2 ? Math.PI / 2 : 0);
      m.compose(new THREE.Vector3(c.x + rx * Math.cos(t), c.y + ry * Math.sin(t), 0), q.multiply(spin), new THREE.Vector3(1, 1, 1));
      links.setMatrixAt(i, m);
    }
    links.userData.noFrame = true; /* framed on the charm; the chain may run past the edge */
    g.add(links);
    const clasp = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.07, 6, 14), metal);
    clasp.rotation.z = Math.PI / 2; clasp.position.set(c.x, c.y + ry, 0);
    clasp.userData.noFrame = true;
    g.add(clasp);
  }
  return g;
}

function cord(it) {
  const c = at(it.cx, it.cy), curve = new THREE.EllipseCurve(c.x, c.y, it.rx / 100, it.ry / 100);
  const pts = curve.getPoints(160).map((p) => new THREE.Vector3(p.x, p.y, 0));
  return new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.009, 10, true),
    new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.35, envMapIntensity: 0.8 }),
  );
}

function clear() {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
  });
  root.clear();
}

async function show(canvas, spec) {
  if (!renderer) init(canvas);
  const id = ++buildId;
  await Promise.all([Resin.ready, document.fonts?.load?.('700 100px "Inter Tight"')]);
  if (id !== buildId) return;
  paintBackdrop(false);
  /* a new piece or shape starts from the front; a new colour keeps turning where it is */
  const sig = spec.items.map((i) => `${i.type}${i.name || ""}${i.geom?.d || i.geom?.text || ""}`).join();
  if (sig !== lastSig) { lastSig = sig; angle = -0.35; vel = 0; tilt = 0; }
  clear();
  const metal = metalMaterial(spec.metal);
  const holes = spec.items.filter((i) => i.type === "hole");
  const units = spec.items.filter((i) => i.type === "unit");
  for (const u of units) {
    const own = holes.filter((h) => units.reduce((b, o) => (Math.hypot(h.x - o.x, h.y - o.y) < Math.hypot(h.x - b.x, h.y - b.y) ? o : b)) === u);
    root.add(resinPiece(u, spec, own, metal));
  }
  for (const it of spec.items) {
    if (it.type === "sprite") root.add(finding(it, holes, metal));
    else if (it.type === "cord") {
      const c = cord(it);
      c.traverse((o) => { o.userData.noFrame = true; });
      root.add(c);
    }
  }
  frame();
  active = true;
  wake();
}

/* Fit the camera to the piece: centre it vertically and come close enough that it fills about 90% of the height
   (the disc is round, so tall pieces have room) and 80% of the width, taken as the widest it gets while turning. */
function frame() {
  const rot = root.rotation.clone(), pos = root.position.clone();
  root.rotation.set(0, 0, 0);
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);
  /* the piece itself and the hardware on it; chains and cords may run past the edge */
  const box = new THREE.Box3(), part = new THREE.Box3();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || o.userData.noFrame) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    box.union(part.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
  });
  root.rotation.copy(rot);
  root.position.copy(pos);
  if (box.isEmpty()) return;
  const halfW = Math.max(Math.abs(box.min.x), Math.abs(box.max.x), Math.abs(box.min.z), Math.abs(box.max.z));
  const halfH = (box.max.y - box.min.y) / 2;
  rootY = -(box.max.y + box.min.y) / 2 + 0.04;
  camZ = Math.min(FAR, Math.max(NEAR, Math.max(halfW / FILL_W, halfH / FILL_H) / HALF_FOV));
}

function pause() { active = false; }
function face(a = 0) { angle = a; vel = 0; resumeAt = performance.now() + 1500; wake(); }

window.Resin3D = {
  supported: (() => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } })(),
  show, pause, face,
};
window.dispatchEvent(new Event("resin3d:ready"));
