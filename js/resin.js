/* Resin preview renderer for the customise page.
 *
 * Everything inside the resin, and the metal, is a real photo cut-out. The sheets in
 * images/resin were made in Gemini on a flat chroma-key background (green, or magenta for
 * the green leaves); they are keyed and split into single pieces here, once, on load.
 * A piece is then built on a canvas in layers, as Gemini suggested: stone backdrop,
 * soft see-through shadow, the side wall of the cast, the magnified backdrop seen through
 * the resin, tint, flowers and flakes, bubbles, a dark rim and a glossy highlight, then
 * the metal findings on top.
 *
 * Resin.ready   promise, resolves when the sheets are cut
 * Resin.draw(canvas, spec)
 *   spec.items: drawn in order, positions in a 200 × 200 box
 *     { type: "unit", geom, x, y, s, rot, flip, bezel, dense, letter }   one resin piece
 *     { type: "sprite", name, x, y, w, ax, ay, rot, flip }               a metal finding
 *     { type: "cord", cx, cy, rx, ry }                                   elastic for beads
 *   spec.tint, spec.design, spec.colors, spec.flakes (label), spec.metal (label), spec.rnd
 *   geom: { d, rule } for a path in a unit box about 2 wide, or { text, size } for letters,
 *         plus box: [x0, y0, x1, y1], the area to fill with flowers.
 */
const Resin = (() => {
  "use strict";
  const SHEETS = {
    flowers:  { src: "images/resin/sheet-flowers.jpg",  key: "green" },
    petals:   { src: "images/resin/sheet-petals.jpg",   key: "green" },
    ferns:    { src: "images/resin/sheet-ferns.jpg",    key: "magenta" },
    flakes:   { src: "images/resin/sheet-flakes.jpg",   key: "green" },
    hardware: { src: "images/resin/sheet-hardware.jpg", key: "green" },
  };
  const BACKDROP = "images/resin/backdrop-stone.jpg";

  const makeCanvas = (w, h) => {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  };
  const loadImg = (src) => new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error(`Could not load ${src}`));
    i.src = src;
  });
  const nextTask = () => new Promise((r) => setTimeout(r, 0));

  /* ── Cutting a sheet into pieces ── */
  let uid = 0;
  function cutSheet(img, keyType) {
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = makeCanvas(W, H), x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(img, 0, 0);
    const im = x.getImageData(0, 0, W, H), d = im.data;
    const at = (px, py) => { const i = (py * W + px) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    const corners = [at(6, 6), at(W - 7, 6), at(6, H - 7), at(W >> 1, 4)];
    const bg = [0, 1, 2].map((k) => corners.reduce((s, p) => s + p[k], 0) / corners.length);
    const dom = keyType === "green"
      ? (r, g, b) => g - Math.max(r, b)
      : (r, g, b) => Math.min(r, b) - g;
    const bgD = Math.max(60, dom(bg[0], bg[1], bg[2]));
    const t0 = bgD * 0.14, t1 = bgD * 0.78;

    const G = 4, gw = Math.ceil(W / G), gh = Math.ceil(H / G);
    const grid = new Uint8Array(gw * gh);
    for (let py = 0; py < H; py++) {
      const corner = py > H * 0.9;
      for (let px = 0; px < W; px++) {
        const i = (py * W + px) * 4;
        let r = d[i], g = d[i + 1], b = d[i + 2];
        const k = dom(r, g, b);
        let a = k <= t0 ? 1 : k >= t1 ? 0 : (t1 - k) / (t1 - t0);
        if (corner && px > W * 0.9) a = 0; /* the generator's small mark */
        if (a > 0.06 && a < 1) { /* take the background back out of edge pixels */
          r = (r - (1 - a) * bg[0]) / a; g = (g - (1 - a) * bg[1]) / a; b = (b - (1 - a) * bg[2]) / a;
        }
        if (keyType === "green") { const m = Math.max(r, b); if (g > m) g = m; }
        else { const s = Math.min(r, b) - g; if (s > 0) { r -= s; b -= s; } }
        d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a * 255;
        if (a > 0.5) grid[((py / G) | 0) * gw + ((px / G) | 0)] = 1;
      }
    }
    x.putImageData(im, 0, 0);

    /* Grow the mask a little so thin stems and chain links hold together, then label it. */
    const R = 3, grown = new Uint8Array(gw * gh);
    for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
      if (!grid[gy * gw + gx]) continue;
      for (let yy = Math.max(0, gy - R); yy <= Math.min(gh - 1, gy + R); yy++)
        for (let xx = Math.max(0, gx - R); xx <= Math.min(gw - 1, gx + R); xx++) grown[yy * gw + xx] = 1;
    }
    const label = new Int32Array(gw * gh).fill(-1), parts = [], stack = [];
    for (let start = 0; start < gw * gh; start++) {
      if (!grown[start] || label[start] >= 0) continue;
      const p = { x0: 1e9, y0: 1e9, x1: -1, y1: -1, n: 0 };
      label[start] = parts.length; stack.push(start);
      while (stack.length) {
        const q = stack.pop(), qx = q % gw, qy = (q / gw) | 0;
        if (grid[q]) {
          p.n++;
          if (qx < p.x0) p.x0 = qx; if (qx > p.x1) p.x1 = qx;
          if (qy < p.y0) p.y0 = qy; if (qy > p.y1) p.y1 = qy;
        }
        for (const nb of [q - 1, q + 1, q - gw, q + gw]) {
          if (nb < 0 || nb >= gw * gh || label[nb] >= 0 || !grown[nb]) continue;
          if ((nb === q - 1 && qx === 0) || (nb === q + 1 && qx === gw - 1)) continue;
          label[nb] = parts.length; stack.push(nb);
        }
      }
      parts.push(p);
    }
    const pieces = parts.filter((p) => p.n >= 25).map((p) => {
      const pad = 3, sx = Math.max(0, p.x0 * G - pad), sy = Math.max(0, p.y0 * G - pad);
      const sw = Math.min(W, (p.x1 + 1) * G + pad) - sx, sh = Math.min(H, (p.y1 + 1) * G + pad) - sy;
      const pc = makeCanvas(sw, sh);
      pc.getContext("2d").drawImage(c, sx, sy, sw, sh, 0, 0, sw, sh);
      return { id: `s${uid++}`, img: pc, w: sw, h: sh, cx: sx + sw / 2, cy: sy + sh / 2 };
    });
    /* Group into rows (top to bottom), each row left to right. */
    pieces.sort((a, b) => a.cy - b.cy);
    const rows = [];
    for (const pc of pieces) {
      const row = rows[rows.length - 1];
      if (row && pc.cy - row[0].cy < H * 0.12) row.push(pc); else rows.push([pc]);
    }
    rows.forEach((r) => r.sort((a, b) => a.cx - b.cx));
    return rows;
  }

  const lib = {};
  let backdrop = null;
  const ready = (async () => {
    const [bd, ...imgs] = await Promise.all([loadImg(BACKDROP), ...Object.values(SHEETS).map((s) => loadImg(s.src))]);
    backdrop = bd;
    const names = Object.keys(SHEETS), rows = {};
    for (let i = 0; i < names.length; i++) {
      await nextTask();
      rows[names[i]] = cutSheet(imgs[i], SHEETS[names[i]].key);
    }
    const flat = (rs) => rs.flat();
    lib.flowers = flat(rows.flowers);
    lib.petals = flat(rows.petals.slice(0, Math.max(1, rows.petals.length - 1)));
    lib.breath = rows.petals[rows.petals.length - 1];
    lib.fronds = rows.ferns[0] || [];
    lib.sprigs = rows.ferns[1] || lib.fronds;
    lib.leaves = rows.ferns[2] || lib.sprigs;
    lib.flakes = flat(rows.flakes);
    const top = rows.hardware[0] || [];
    lib.hw = { keyring: top[0], hook: top[1], jump: top[2], hoop: top[3], chain: (rows.hardware[1] || [])[0] };
    return lib;
  })();

  /* ── Recolouring, cached ── */
  const cache = new Map();
  function recolour(sp, steps, tag) {
    if (!steps || !steps.length) return sp.img;
    const k = `${sp.id}|${tag}`;
    let c = cache.get(k);
    if (c) return c;
    c = makeCanvas(sp.w, sp.h);
    const x = c.getContext("2d");
    x.drawImage(sp.img, 0, 0);
    for (const [mode, fill, alpha = 1] of steps) {
      x.globalCompositeOperation = mode;
      x.globalAlpha = alpha;
      x.fillStyle = typeof fill === "function" ? fill(x, sp.w, sp.h) : fill;
      x.fillRect(0, 0, sp.w, sp.h);
    }
    x.globalAlpha = 1;
    x.globalCompositeOperation = "destination-in";
    x.drawImage(sp.img, 0, 0);
    if (cache.size > 600) cache.clear();
    cache.set(k, c);
    return c;
  }
  const holo = (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    ["#ff9fd8", "#9fd6ff", "#b6ffb0", "#fff2a0", "#d9a8ff"].forEach((c, i, a) => g.addColorStop(i / (a.length - 1), c));
    return g;
  };
  const GREY = "#808080";
  const FLAKE_STEPS = {
    "gold": [],
    "silver": [["saturation", GREY], ["screen", "#2a2a2a"]],
    "rose gold": [["color", "#e2a293"]],
    "copper": [["color", "#c06a3c"], ["multiply", "#f2d2c0"]],
    "holographic": [["saturation", GREY], ["screen", "#333"], ["overlay", holo, 0.9]],
  };
  const METAL_STEPS = {
    "silver": [],
    "gold": [["color", "#cfa64c"], ["multiply", "#fff1cf"]],
    "rose gold": [["color", "#d89c89"], ["multiply", "#fff0ea"]],
  };
  const mix = (hex, t) => { /* mix a colour toward white by t */
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    return `rgb(${c.map((v) => Math.round(v + (255 - v) * t)).join(",")})`;
  };
  const shade = (hex, t) => { /* mix a colour toward black by t */
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * (1 - t))).join(",")})`;
  };
  const rgba = (str) => {
    const m = str.match(/[\d.]+/g).map(Number);
    return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 };
  };

  /* ── Geometry ── */
  const pathCache = new Map();
  const path = (d) => { let p = pathCache.get(d); if (!p) pathCache.set(d, (p = new Path2D(d))); return p; };
  /* Letters are drawn 100× larger and scaled down, so tiny font sizes still render crisply. */
  const TS = 100;
  function withText(x, g, fn) {
    x.save(); x.scale(1 / TS, 1 / TS);
    x.font = `700 ${g.size * TS}px "Inter Tight", system-ui, sans-serif`;
    x.textAlign = "center"; x.textBaseline = "middle";
    x.lineWidth *= TS;
    fn(g.text, 0, g.size * TS * (g.dy ?? 0.02));
    x.restore();
  }
  function fillGeom(x, g) {
    if (g.text) withText(x, g, (...a) => x.fillText(...a));
    else x.fill(path(g.d), g.rule || "nonzero");
  }
  function strokeGeom(x, g) {
    if (g.text) withText(x, g, (...a) => x.strokeText(...a));
    else x.stroke(path(g.d));
  }

  /* ── What goes inside: photo cut-outs placed in the unit box ── */
  let incScale = 1;
  function place(x, sp, img, cx, cy, size, rot, alpha = 1) {
    const k = (size * incScale) / Math.max(sp.w, sp.h);
    x.save();
    x.translate(cx, cy); x.rotate(rot);
    x.globalAlpha = alpha;
    x.drawImage(img, (-sp.w * k) / 2, (-sp.h * k) / 2, sp.w * k, sp.h * k);
    x.restore();
  }
  const pick = (list, rnd) => list[Math.floor(rnd() * list.length) % list.length];

  /* Alcohol ink: colour clouds that spread into each other. Each cloud gets a darker,
     denser rim where the pigment gathers, and a thin pale lace around its edge. */
  function inkClouds(colors, rnd, pw, ph) {
    pw = Math.ceil(pw); ph = Math.ceil(ph);
    const out = makeCanvas(pw, ph), o = out.getContext("2d"), u = Math.min(pw, ph);
    const blob = () => {
      const c = makeCanvas(pw, ph), b = c.getContext("2d");
      let px = pw * (0.1 + rnd() * 0.8), py = ph * (0.1 + rnd() * 0.8), ang = rnd() * Math.PI * 2;
      let r = u * (0.12 + rnd() * 0.1);
      const steps = 70 + Math.floor(rnd() * 50);
      for (let i = 0; i < steps; i++) {
        b.beginPath(); b.arc(px, py, r, 0, Math.PI * 2); b.fill();
        ang += (rnd() - 0.5) * 0.5;
        px += Math.cos(ang) * r * 0.16; py += Math.sin(ang) * r * 0.16;
        r = Math.max(u * 0.06, Math.min(u * 0.24, r * (0.95 + rnd() * 0.1)));
      }
      return c;
    };
    const shifted = (src, d, mode) => {
      const c = makeCanvas(pw, ph), b = c.getContext("2d");
      b.drawImage(src, 0, 0);
      b.globalCompositeOperation = mode;
      for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d], [d * 0.7, d * 0.7], [-d * 0.7, -d * 0.7]]) b.drawImage(src, dx, dy);
      return c;
    };
    const paint = (src, fill, alpha) => {
      const c = makeCanvas(pw, ph), b = c.getContext("2d");
      b.drawImage(src, 0, 0); b.globalCompositeOperation = "source-in";
      b.fillStyle = fill; b.fillRect(0, 0, pw, ph);
      o.globalAlpha = alpha; o.drawImage(c, 0, 0); o.globalAlpha = 1;
    };
    const n = Math.max(4, colors.length + 2);
    for (let i = 0; i < n; i++) {
      const col = colors[i % colors.length], cloud = blob();
      const ring = (d) => { /* the band of the cloud within d of its edge */
        const inner = shifted(cloud, d, "destination-in");
        const c = makeCanvas(pw, ph), b = c.getContext("2d");
        b.drawImage(cloud, 0, 0); b.globalCompositeOperation = "destination-out"; b.drawImage(inner, 0, 0);
        return c;
      };
      const lace = shifted(cloud, u * 0.007, "source-over");
      const lx = lace.getContext("2d"); lx.globalCompositeOperation = "destination-out"; lx.drawImage(cloud, 0, 0);
      /* pale in the middle, deepening toward the edge, with a crisp line of pigment at the rim */
      paint(cloud, mix(col, 0.35), 0.62);
      paint(ring(u * 0.07), col, 0.38);
      paint(ring(u * 0.03), col, 0.45);
      paint(ring(u * 0.008), shade(col, 0.2), 0.75);
      paint(lace, "#fffdf6", 0.55);
    }
    if ("filter" in o) { /* ink under resin is never razor sharp */
      const soft = makeCanvas(pw, ph), sx = soft.getContext("2d");
      sx.filter = `blur(${Math.max(0.5, u * 0.0025)}px)`; sx.drawImage(out, 0, 0);
      return soft;
    }
    return out;
  }

  function inclusions(x, spec, box, rnd, dense = 1, s, inc = 1) {
    const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, area = ((w * h) / 4) * dense;
    const px = (m = 0.15) => x0 + w * (m + rnd() * (1 - 2 * m));
    const py = (m = 0.15) => y0 + h * (m + rnd() * (1 - 2 * m));
    const colors = spec.colors, col = (i) => colors[i % colors.length];
    const T = Math.PI * 2;
    const tintSteps = (c) => [["multiply", c]];
    const design = spec.design;
    incScale = inc;

    if (design === "blooms") {
      /* like a real pour: leaves and loose petals underneath, flowers over them, edge to edge */
      for (let i = 0; i < Math.max(3, Math.round(area * 5)); i++) {
        const sp = pick(lib.leaves.concat(lib.sprigs), rnd);
        place(x, sp, sp.img, px(0.05), py(0.05), 0.5 + rnd() * 0.3, rnd() * T, 0.9);
      }
      for (let i = 0; i < Math.round(area * 20); i++) {
        const sp = pick(lib.petals, rnd), c = mix(col(i + 1), 0.25);
        place(x, sp, recolour(sp, tintSteps(c), c), px(0), py(0), 0.28 + rnd() * 0.2, rnd() * T, 0.82);
      }
      for (let i = 0; i < Math.max(4, Math.round(area * 7)); i++) {
        const sp = pick(lib.flowers, rnd), c = col(i);
        place(x, sp, recolour(sp, tintSteps(c), c), px(0.02), py(0.02), 0.55 + rnd() * 0.35, rnd() * T, 0.9);
      }
    } else if (design === "petals") {
      for (let i = 0; i < Math.round(area * 3); i++) {
        const sp = pick(lib.leaves, rnd);
        place(x, sp, sp.img, px(0.08), py(0.08), 0.22 + rnd() * 0.12, rnd() * T, 0.95);
      }
      for (let i = 0; i < Math.round(area * 60); i++) {
        const sp = pick(lib.petals, rnd), c = col(i);
        place(x, sp, recolour(sp, tintSteps(c), c), px(-0.02), py(-0.02), 0.17 + rnd() * 0.15, rnd() * T, 0.86);
      }
    } else if (design === "fern") {
      for (let i = 0; i < Math.max(4, Math.round(area * 3.5)); i++) {
        const sp = pick(lib.fronds.concat(lib.sprigs), rnd);
        place(x, sp, sp.img, px(0.12), py(0.12), 1.05 + rnd() * 0.5, -0.5 + rnd() * 1.0, 0.92);
      }
      for (let i = 0; i < Math.round(area * 6); i++) {
        const sp = pick(lib.petals, rnd), c = col(i);
        place(x, sp, recolour(sp, tintSteps(c), c), px(), py(), 0.13 + rnd() * 0.08, rnd() * T, 0.95);
      }
    } else if (design === "breath") {
      for (let i = 0; i < Math.max(5, Math.round(area * 5)); i++) {
        const sp = pick(lib.breath, rnd), c = mix(col(i), i % 3 === 0 ? 0.15 : 0.55);
        place(x, sp, recolour(sp, tintSteps(c), c), px(0.1), py(0.12), 0.85 + rnd() * 0.45, -0.6 + rnd() * 1.2, 0.95);
      }
    } else if (design === "swirl") {
      x.drawImage(inkClouds(colors, rnd, w * s, h * s), x0, y0, w, h);
    }

    /* metal flakes, tucked between and over the flowers */
    const fk = (spec.flakes || "").toLowerCase();
    if (fk && fk !== "none" && lib.flakes.length) {
      const steps = FLAKE_STEPS[fk] || [];
      for (let i = 0; i < Math.round(area * 12); i++) {
        const sp = pick(lib.flakes, rnd);
        place(x, sp, recolour(sp, steps, `flake-${fk}`), px(0.02), py(0.02), 0.07 + rnd() * 0.16, rnd() * T, 0.97);
      }
    }
  }

  /* A gold letter set in a bead */
  function drawLetter(f, u) {
    const lg = { text: u.letter, size: 1.45, dy: 0.04 };
    f.lineJoin = "round"; f.lineWidth = 0.1; f.strokeStyle = "rgba(40,30,20,.7)";
    strokeGeom(f, lg);
    const grad = f.createLinearGradient(-60, -60, 60, 60);
    grad.addColorStop(0, "#fff"); grad.addColorStop(0.4, u.letterColor || "#c9a24a"); grad.addColorStop(1, "#6b5a3a");
    f.fillStyle = grad; fillGeom(f, lg);
  }

  /* ── For the 3D view ──
     extentOf: half the width of the square, in the piece's own units, that layer and mask cover.
     layer: what is set inside one piece, flat on a transparent canvas, cut to its outline.
     mask: the outline filled in black, with the drilled holes taken out; the 3D model is traced from it. */
  const extentOf = (g) => Math.max(...(g.box || [-0.95, -0.95, 0.95, 0.95]).map(Math.abs), 1.15) * 1.12;
  function layer(u, spec, res) {
    const g = u.geom, b = g.box || [-0.95, -0.95, 0.95, 0.95], ext = extentOf(g);
    const k = res / (2 * ext), fl = u.flip && !g.text ? -1 : 1;
    const F = makeCanvas(res, res), f = F.getContext("2d");
    const toU = (x) => { x.translate(res / 2, res / 2); x.scale(fl * k, k); };
    f.save(); toU(f);
    if (u.content !== "none") inclusions(f, spec, b, spec.rnd, u.dense || 1, k, g.inc || 1);
    if (u.letter) drawLetter(f, u);
    f.restore();
    f.globalCompositeOperation = "destination-in";
    f.save(); toU(f); fillGeom(f, g); f.restore();
    return F;
  }
  function mask(g, holes, res) {
    const ext = extentOf(g), k = res / (2 * ext);
    const c = makeCanvas(res, res), x = c.getContext("2d", { willReadFrequently: true });
    x.translate(res / 2, res / 2); x.scale(k, k);
    fillGeom(x, g);
    x.globalCompositeOperation = "destination-out";
    for (const h of holes) { x.beginPath(); x.arc(h.x, h.y, h.r, 0, Math.PI * 2); x.fill(); }
    return { canvas: c, ext, k };
  }

  /* ── One cast resin piece ── */
  function unit(ctx, u, spec, K, bg, dark) {
    const g = u.geom, s = u.s * K, rot = ((u.rot || 0) * Math.PI) / 180;
    const b = g.box || [-0.95, -0.95, 0.95, 0.95];
    const ext = Math.max(...b.map(Math.abs), 1.15) * 1.45 * s + 24;
    const L = Math.ceil(ext * 2), half = L / 2;
    const cx = u.x * K, cy = u.y * K, ox = cx - half, oy = cy - half;
    const fl = u.flip && !g.text ? -1 : 1; /* a mirrored pair, but letters always read the right way */
    const toUnit = (x) => { x.translate(half, half); x.rotate(rot); x.scale(fl * s, s); };

    const M = makeCanvas(L, L), m = M.getContext("2d");
    m.save(); toUnit(m); m.fillStyle = "#000"; fillGeom(m, g); m.restore();

    const tint = rgba(spec.tint);
    const clear = tint.r > 200 && tint.g > 200 && tint.b > 200;

    /* soft shadow, lighter in the middle where light passes through the resin */
    ctx.save();
    ctx.shadowColor = dark ? "rgba(60,42,24,.27)" : "rgba(72,52,30,.24)";
    ctx.shadowBlur = s * 0.28; ctx.shadowOffsetX = 10000 + s * 0.1; ctx.shadowOffsetY = s * 0.18;
    ctx.drawImage(M, ox - 10000, oy);
    ctx.shadowColor = dark ? "rgba(50,35,20,.46)" : "rgba(60,42,24,.42)";
    ctx.shadowBlur = s * 0.045; ctx.shadowOffsetX = 10000 + s * 0.035; ctx.shadowOffsetY = s * 0.065;
    ctx.drawImage(M, ox - 10000, oy);
    ctx.globalCompositeOperation = "screen";
    ctx.shadowColor = clear ? "rgba(255,246,222,.55)" : `rgba(${tint.r},${tint.g},${tint.b},.45)`;
    ctx.shadowBlur = s * 0.18; ctx.shadowOffsetX = 10000 + s * 0.08; ctx.shadowOffsetY = s * 0.16;
    ctx.drawImage(M, ox - 10000, oy);
    ctx.restore();

    /* bezel cup for studs */
    if (u.bezel) {
      ctx.save(); ctx.translate(ox, oy); toUnit(ctx);
      /* polished metal: bright where it faces the window, dark where it turns away */
      const mg = ctx.createLinearGradient(-1.1, -1.1, 1.1, 1.1), dk = shade(u.bezel, 0.45);
      [[0, "#ffffff"], [0.16, u.bezel], [0.34, dk], [0.5, mix(u.bezel, 0.6)], [0.68, u.bezel], [0.86, dk], [1, mix(u.bezel, 0.4)]]
        .forEach(([o, c]) => mg.addColorStop(o, c));
      ctx.strokeStyle = mg; ctx.lineWidth = 0.15; ctx.lineJoin = "round";
      ctx.shadowColor = "rgba(40,30,20,.4)"; ctx.shadowBlur = s * 0.05; ctx.shadowOffsetX = s * 0.02; ctx.shadowOffsetY = s * 0.04;
      strokeGeom(ctx, g);
      ctx.shadowColor = "transparent";
      ctx.lineWidth = 0.012; ctx.strokeStyle = "rgba(255,255,255,.7)";
      ctx.save(); ctx.scale(1.075, 1.075); strokeGeom(ctx, g); ctx.restore();
      ctx.restore();
    }

    /* side wall: the thickness of the cast, seen along the lower right edge */
    const S = makeCanvas(L, L), sx = S.getContext("2d"), depth = Math.max(3, s * 0.085);
    for (let i = 1; i <= 7; i++) sx.drawImage(M, (depth * i * 0.55) / 7, (depth * i) / 7);
    sx.globalCompositeOperation = "source-in";
    sx.fillStyle = clear ? "rgba(128,114,96,.5)" : `rgba(${tint.r * 0.7 | 0},${tint.g * 0.7 | 0},${tint.b * 0.7 | 0},${Math.min(0.9, tint.a + 0.25)})`;
    sx.fillRect(0, 0, L, L);
    sx.globalCompositeOperation = "destination-out"; sx.drawImage(M, 0, 0);
    ctx.drawImage(S, ox, oy);

    /* top face */
    const T = makeCanvas(L, L), t = T.getContext("2d");
    const z = 1.12; /* the dome magnifies what is underneath */
    const sw = L / z;
    t.drawImage(bg, ox + (L - sw) / 2 - s * 0.03, oy + (L - sw) / 2 - s * 0.045, sw, sw, 0, 0, L, L);
    if (clear) {
      t.globalCompositeOperation = "multiply"; t.fillStyle = "rgb(224,219,210)"; t.fillRect(0, 0, L, L);
      t.globalCompositeOperation = "source-over";
    }
    else {
      t.globalCompositeOperation = "multiply"; t.fillStyle = `rgb(${tint.r},${tint.g},${tint.b})`;
      t.globalAlpha = Math.min(1, tint.a + 0.2); t.fillRect(0, 0, L, L);
      t.globalCompositeOperation = "source-over"; t.globalAlpha = 1;
    }
    const F = makeCanvas(L, L), f = F.getContext("2d");
    f.save(); toUnit(f);
    if (u.content !== "none") inclusions(f, spec, b, spec.rnd, u.dense || 1, s, g.inc || 1);
    if (u.letter) drawLetter(f, u);
    f.restore();
    /* what is set in the resin floats above the stone, so each piece throws a small shadow
       that you see through the clear resin, down and to the right of it */
    t.save();
    t.shadowColor = "rgba(62,44,26,.42)";
    t.shadowBlur = Math.max(2, s * 0.03); t.shadowOffsetX = s * 0.035; t.shadowOffsetY = s * 0.06;
    t.drawImage(F, 0, 0);
    t.restore();

    /* tiny trapped bubbles */
    const rnd = spec.rnd, nb = 6 + Math.round(s / 18);
    for (let i = 0; i < nb; i++) {
      const bx = half + (rnd() - 0.5) * L * 0.6, by = half + (rnd() - 0.5) * L * 0.6, r = s * (0.008 + rnd() * 0.02);
      t.beginPath(); t.arc(bx, by, r, 0, Math.PI * 2);
      t.fillStyle = "rgba(255,255,255,.18)"; t.fill();
      t.lineWidth = Math.max(0.6, r * 0.35); t.strokeStyle = "rgba(70,55,40,.32)"; t.stroke();
      t.beginPath(); t.arc(bx - r * 0.35, by - r * 0.35, r * 0.3, 0, Math.PI * 2);
      t.fillStyle = "rgba(255,255,255,.95)"; t.fill();
    }

    /* the rim: dark refraction along the lower right, bright meniscus along the upper left */
    const I = makeCanvas(L, L), ix = I.getContext("2d");
    ix.fillRect(0, 0, L, L); ix.globalCompositeOperation = "destination-out"; ix.drawImage(M, 0, 0);
    t.save();
    t.shadowColor = "rgba(45,36,26,.62)"; t.shadowBlur = s * 0.08;
    t.shadowOffsetX = 10000 - s * 0.04; t.shadowOffsetY = -s * 0.06;
    t.drawImage(I, -10000, 0);
    t.shadowColor = "rgba(40,32,24,.45)"; t.shadowBlur = s * 0.03; t.shadowOffsetX = 10000; t.shadowOffsetY = 0;
    t.drawImage(I, -10000, 0);
    t.shadowColor = "rgba(35,28,20,.5)"; t.shadowBlur = Math.max(1.5, s * 0.008);
    t.drawImage(I, -10000, 0);
    t.globalCompositeOperation = "screen";
    t.shadowColor = "rgba(255,255,255,.9)"; t.shadowBlur = s * 0.035;
    t.shadowOffsetX = 10000 + s * 0.03; t.shadowOffsetY = s * 0.04;
    t.drawImage(I, -10000, 0);
    t.restore();

    /* glossy top: a broad soft highlight and a sharper streak from the window */
    t.globalCompositeOperation = "screen";
    const hl = t.createRadialGradient(half - s * 0.45, half - s * 0.55, 0, half - s * 0.45, half - s * 0.55, s * 1.2);
    hl.addColorStop(0, "rgba(255,255,255,.3)"); hl.addColorStop(0.45, "rgba(255,255,255,.06)"); hl.addColorStop(1, "rgba(255,255,255,0)");
    t.fillStyle = hl; t.fillRect(0, 0, L, L);
    t.save(); t.translate(half - s * 0.35, half - s * 0.45); t.rotate(-0.7);
    const st = t.createLinearGradient(0, -s * 0.06, 0, s * 0.06);
    st.addColorStop(0, "rgba(255,255,255,0)"); st.addColorStop(0.5, "rgba(255,255,255,.5)"); st.addColorStop(1, "rgba(255,255,255,0)");
    t.fillStyle = st; t.beginPath(); t.ellipse(0, 0, s * 0.42, s * 0.05, 0, 0, Math.PI * 2); t.fill();
    t.restore();
    t.globalCompositeOperation = "destination-in";
    t.drawImage(M, 0, 0);
    ctx.drawImage(T, ox, oy);

    /* crisp edge */
    ctx.save(); ctx.translate(ox, oy); toUnit(ctx);
    ctx.lineJoin = "round";
    ctx.lineWidth = 1.4 / s; ctx.strokeStyle = "rgba(255,255,255,.55)"; strokeGeom(ctx, g);
    ctx.restore();
  }

  function sprite(ctx, it, spec, K) {
    const sp = lib.hw[it.name];
    if (!sp) return;
    const img = recolour(sp, METAL_STEPS[(spec.metal || "").toLowerCase()] || [], `metal-${spec.metal}`);
    const w = it.w * K, h = (w * sp.h) / sp.w;
    ctx.save();
    ctx.translate(it.x * K, it.y * K);
    if (it.rot) ctx.rotate((it.rot * Math.PI) / 180);
    if (it.flip) ctx.scale(-1, 1);
    ctx.shadowColor = "rgba(50,38,24,.38)"; ctx.shadowBlur = K * 2.2; ctx.shadowOffsetX = K * 1.2; ctx.shadowOffsetY = K * 2;
    ctx.drawImage(img, -w * (it.ax ?? 0.5), -h * (it.ay ?? 0.5), w, h);
    ctx.restore();
  }

  function cord(ctx, it, K) {
    ctx.save();
    ctx.lineWidth = K * 1.6; ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.shadowColor = "rgba(60,45,30,.3)"; ctx.shadowBlur = K * 1.5; ctx.shadowOffsetY = K * 1.2;
    ctx.beginPath(); ctx.ellipse(it.cx * K, it.cy * K, it.rx * K, it.ry * K, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  function hole(ctx, it, K) {
    ctx.save();
    ctx.beginPath(); ctx.arc(it.x * K, it.y * K, it.r * K, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(60,48,36,.35)"; ctx.fill();
    ctx.lineWidth = K * 0.5; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.stroke();
    ctx.restore();
  }

  let bgCanvas = null, bgKey = "";
  function draw(cv, spec) {
    if (!backdrop) return false;
    const W = cv.width, K = W / 200, ctx = cv.getContext("2d");
    const dark = document.body.classList.contains("lights-off");
    if (bgKey !== `${W}|${dark}`) {
      bgCanvas = makeCanvas(W, W);
      const b = bgCanvas.getContext("2d");
      b.drawImage(backdrop, 0, 0, W, W);
      /* lights off: same stone under a spotlight, only the edges dim a little, so the piece
         itself looks the same in both modes */
      if (dark) {
        const g = b.createRadialGradient(W / 2, W / 2, W * 0.22, W / 2, W / 2, W * 0.72);
        g.addColorStop(0, "#fff"); g.addColorStop(1, "#c4bbb0");
        b.globalCompositeOperation = "multiply"; b.fillStyle = g; b.fillRect(0, 0, W, W);
      }
      bgKey = `${W}|${dark}`;
    }
    ctx.clearRect(0, 0, W, W);
    ctx.drawImage(bgCanvas, 0, 0);
    for (const it of spec.items) {
      if (it.type === "unit") unit(ctx, it, spec, K, bgCanvas, dark);
      else if (it.type === "sprite") sprite(ctx, it, spec, K);
      else if (it.type === "cord") cord(ctx, it, K);
      else if (it.type === "hole") hole(ctx, it, K);
    }
    return true;
  }

  return { ready, draw, lib, layer, mask, extentOf };
})();
