/* Customise page: pick a piece and its options, see a live drawing of it, send a request. */
(() => {
  "use strict";
  const { $, $$, reduceMotion } = Site;
  document.title = `Customise | ${ARTIST.name}`;

  const find = (list, label) => list.find((x) => x.label === label) || list[0];
  const pieceOf = (id) => CUSTOM.pieces.find((p) => p.id === id) || CUSTOM.pieces[0];

  /* ── State, seeded from the URL (?piece=earrings or ?example=1) ── */
  const state = {
    piece: "keyring", shape: "letter", text: "S",
    design: "blooms", colour: CUSTOM.colours[0].label, tint: CUSTOM.tints[0].label,
    flakes: CUSTOM.flakes[0].label, metal: CUSTOM.metals[0].label,
  };
  const params = new URLSearchParams(location.search);
  const example = params.has("example") ? CUSTOM.examples[+params.get("example")] : null;
  if (example) Object.assign(state, example.preset);
  else if (params.get("piece")) {
    state.piece = pieceOf(params.get("piece")).id;
    state.shape = pieceOf(state.piece).shapes[0].id;
  }

  const shapeOf = () => pieceOf(state.piece).shapes.find((s) => s.id === state.shape) || pieceOf(state.piece).shapes[0];
  const cleanText = (t, max) => (t || "").toUpperCase().replace(/[^A-Z0-9&]/g, "").slice(0, max);
  const textFor = (shape) => {
    const t = cleanText(state.text, shape.letters);
    return t || (shape.letters > 3 ? "LOVE" : "S");
  };

  /* ── Option controls ── */
  const ICONS = {
    keyring: '<circle cx="16" cy="7.5" r="4.5"/><path d="M16 12v2"/><rect x="8.5" y="14" width="15" height="14" rx="4"/>',
    earrings: '<path d="M9.5 3.5c0-2 3.5-2 3.5.5v4M22.5 3.5c0-2-3.5-2-3.5.5v4"/><path d="M13 8c-3.2 3.4-3.6 8.6 0 11 3.6-2.4 3.2-7.6 0-11zM19 8c-3.2 3.4-3.6 8.6 0 11 3.6-2.4 3.2-7.6 0-11z"/>',
    bracelet: '<ellipse cx="16" cy="12" rx="12" ry="7.5"/><path d="M16 19.5v2"/><path d="M16 21.5c-2.6 0-4 1.6-4 3.4 0 2.4 4 4.6 4 4.6s4-2.2 4-4.6c0-1.8-1.4-3.4-4-3.4z"/>',
    nosering: '<path d="M21.5 6.2A9 9 0 1 1 10.5 6.2"/><circle cx="16" cy="24.5" r="3"/>',
  };
  const radio = (name, value, checked) => `<input type="radio" name="${name}" value="${value}" ${checked ? "checked" : ""} />`;

  $("#pieces").innerHTML = CUSTOM.pieces.map((p) => `
    <label class="piece" data-cursor>
      ${radio("piece", p.id, p.id === state.piece)}
      <svg viewBox="0 0 32 32" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[p.id] || ""}</svg>
      <span class="piece__name">${p.label}</span>
      <span class="piece__note">${p.note}</span>
    </label>`).join("");

  function renderShapes() {
    $("#shapes").innerHTML = pieceOf(state.piece).shapes.map((s) => `
      <label class="chip chip--plain">${radio("shape", s.id, s.id === state.shape)}${s.label}</label>`).join("");
  }
  const chipList = (el, name, list, dot, current) => {
    $(el).innerHTML = list.map((x) => `
      <label class="chip${dot ? "" : " chip--plain"}">${radio(name, x.id || x.label, (x.id || x.label) === current)}${dot ? `<span class="chip__dot" style="background:${dot(x)}"></span>` : ""}${x.label}</label>`).join("");
  };
  const split = (cs) => cs.length === 1 ? cs[0]
    : `conic-gradient(${cs.map((c, i) => `${c} ${(i / cs.length) * 360}deg ${((i + 1) / cs.length) * 360}deg`).join(",")})`;
  const checker = "repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 0 0 / 8px 8px";
  chipList("#designs", "design", CUSTOM.designs, null, state.design);
  chipList("#colours", "colour", CUSTOM.colours, (x) => split(x.colors), state.colour);
  chipList("#tints", "tint", CUSTOM.tints, (x) => `linear-gradient(${x.color}, ${x.color}), ${checker}`, state.tint);
  chipList("#flakes", "flakes", CUSTOM.flakes, (x) => x.color === "none" ? `${checker}` :
    x.color === "holo" ? "linear-gradient(135deg,#f7a8d8,#a8d8f7,#c8f7a8,#f7e7a8)" : x.color, state.flakes);
  chipList("#metals", "metal", CUSTOM.metals, (x) => `radial-gradient(circle at 35% 30%, #fff8, ${x.color} 60%)`, state.metal);
  renderShapes();

  /* ── Drawing ── */
  /* A small seeded random, so the flowers only move when the piece, shape or design changes. */
  const seeded = (str) => {
    let h = 1779033703 ^ str.length;
    for (const ch of str) { h = Math.imul(h ^ ch.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); }
    return () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  };
  const f = (n) => +n.toFixed(3);
  const polyD = (pts) => `M${pts.map(([x, y]) => `${f(x)},${f(y)}`).join("L")}Z`;
  const around = (n, r, start = -90, rIn) => Array.from({ length: n }, (_, i) => {
    const a = ((start + (360 / n) * i) * Math.PI) / 180, rr = rIn && i % 2 ? rIn : r;
    return [Math.cos(a) * rr, Math.sin(a) * rr];
  });
  const ellD = (rx, ry) => `M${-rx},0A${rx},${ry} 0 1,0 ${rx},0A${rx},${ry} 0 1,0 ${-rx},0Z`;
  const rrectD = (x, y, w, h, r) =>
    `M${x + r},${y}H${x + w - r}A${r},${r} 0 0 1 ${x + w},${y + r}V${y + h - r}A${r},${r} 0 0 1 ${x + w - r},${y + h}` +
    `H${x + r}A${r},${r} 0 0 1 ${x},${y + h - r}V${y + r}A${r},${r} 0 0 1 ${x + r},${y}Z`;

  /* Each shape in a unit box about 2 wide, centred on 0,0: its outline, the area to fill
     with flowers, and where the hardware attaches (top). */
  function shapeGeom(id, text) {
    switch (id) {
      case "circle": return { d: ellD(1, 1), top: -1 };
      case "oval": return { d: ellD(0.72, 1.05), top: -1.05 };
      case "teardrop": return { d: "M0,-1.15 C0.35,-0.7 0.8,-0.25 0.8,0.3 A0.8,0.8 0 1 1 -0.8,0.3 C-0.8,-0.25 -0.35,-0.7 0,-1.15Z", top: -1.15 };
      case "heart": return { d: "M0,0.92 C-1.15,0.1 -1.05,-0.95 -0.5,-0.95 C-0.2,-0.95 0,-0.72 0,-0.5 C0,-0.72 0.2,-0.95 0.5,-0.95 C1.05,-0.95 1.15,0.1 0,0.92Z", top: -0.55 };
      case "hexagon": return { d: polyD(around(6, 1)), top: -1 };
      case "star": return { d: polyD(around(10, 1.08, -90, 0.5)), top: -1.08 };
      case "square": case "beads": return { d: rrectD(-0.85, -0.85, 1.7, 1.7, 0.24), top: -0.85 };
      case "flower": {
        const pts = Array.from({ length: 90 }, (_, i) => {
          const t = (i / 90) * Math.PI * 2, r = 0.72 + 0.3 * Math.cos(5 * t);
          return [Math.cos(t - Math.PI / 2) * r, Math.sin(t - Math.PI / 2) * r];
        });
        return { d: polyD(pts), top: -1 };
      }
      case "bangle":
        return { d: `${ellD(1.5, 1)} ${ellD(1.18, 0.7)}`, rule: "evenodd", top: -1, box: [-1.55, -1.05, 1.55, 1.05], inc: 0.42, dense: 3.2 };
      case "letter": {
        const size = [2.3, 2.3, 1.55, 1.1][text.length] || 1.1;
        const w = size * 0.66 * text.length + 0.1, h = size * 0.74;
        return { text, size, box: [-w / 2, -h / 2, w / 2, h / 2], dense: 2.6, inc: size * 0.2, top: -size * 0.37 };
      }
      default: return { d: ellD(1, 1), top: -1 };
    }
  }

  /* The canvas is drawn at twice its shown size for sharp edges on high-density screens. */
  const canvas = $("#preview"), canvas3d = $("#preview3d");

  /* 3D spin (the default, once three.js has loaded) or the still photo */
  let view = "3d";
  const setView = (v) => {
    view = v;
    $$("#views [data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    $("#viewsHint").hidden = v !== "3d";
    draw();
  };
  $$("#views [data-view]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.view)));
  const on3d = () => { if (window.Resin3D?.supported) { $("#views").hidden = false; draw(); } };
  if (window.Resin3D) setTimeout(on3d); else addEventListener("resin3d:ready", on3d, { once: true });
  const fitCanvas = () => {
    const px = Math.round(Math.min(1400, Math.max(600, canvas.clientWidth * Math.min(2, devicePixelRatio || 1))));
    if (canvas.width !== px) { canvas.width = px; canvas.height = px; return true; }
    return false;
  };

  function draw() {
    const piece = pieceOf(state.piece), shapeDef = shapeOf();
    const text = shapeDef.letters ? textFor(shapeDef) : "";
    const colors = find(CUSTOM.colours, state.colour).colors;
    const metal = find(CUSTOM.metals, state.metal).color;
    const shapeId = state.piece === "nosering" && state.shape === "hoop" ? "teardrop" : state.shape;
    const geom = shapeGeom(shapeId, text);
    const items = [];
    const unitAt = (o) => items.push({ type: "unit", geom, dense: geom.dense, ...o });
    const hw = (name, o) => items.push({ type: "sprite", name, ...o });

    if (state.piece === "keyring") {
      const s = state.shape === "letter" ? 46 : 50, cx = 100, cy = 126, top = cy + geom.top * s;
      unitAt({ x: cx, y: cy, s });
      items.push({ type: "hole", x: cx, y: top + 5, r: 2.1 });
      hw("keyring", { x: cx, y: top + 7.5, w: 50, ax: 0.5, ay: 0.98 });
    } else if (state.piece === "earrings") {
      const s = state.shape === "letter" ? 30 : 31;
      [[60, false], [140, true]].forEach(([cx, flip]) => {
        const cy = 132, top = cy + geom.top * s;
        unitAt({ x: cx, y: cy, s, flip });
        items.push({ type: "hole", x: cx, y: top + 3.6, r: 1.5 });
        hw("hook", { x: cx, y: top + 5, w: 30, ax: 0.62, ay: 0.97, flip });
      });
    } else if (state.piece === "bracelet") {
      if (state.shape === "bangle") {
        unitAt({ x: 100, y: 104, s: 58 });
      } else if (state.shape === "beads") {
        const cx = 100, cy = 92, rx = 80, ry = 50, n = text.length;
        items.push({ type: "cord", cx, cy, rx, ry });
        const span = Math.min(168, (n - 1) * 22), step = n > 1 ? span / (n - 1) : 0;
        [...text].forEach((ch, i) => {
          const deg = 90 + span / 2 - i * step, a = (deg * Math.PI) / 180;
          const bx = cx + Math.cos(a) * rx, by = cy + Math.sin(a) * ry;
          const tilt = (Math.atan2(ry * Math.cos(a), -rx * Math.sin(a)) * 180) / Math.PI;
          unitAt({ x: bx, y: by, s: n === 1 ? 19 : 13, rot: tilt + 180, dense: 0.45, letter: ch, letterColor: metal });
        });
      } else {
        const cx = 100, cy = 74, s = 24, chainW = 156;
        hw("chain", { x: cx, y: cy, w: chainW });
        const chainBottom = cy + 33, top = chainBottom + 8, ccy = top - geom.top * s;
        unitAt({ x: cx, y: ccy, s });
        items.push({ type: "hole", x: cx, y: top + 3.4, r: 1.5 });
        hw("jump", { x: cx, y: chainBottom + 3.5, w: 9 });
      }
    } else if (state.piece === "nosering") {
      if (state.shape === "hoop") {
        const cx = 100, cy = 80, r = 46, s = 18;
        hw("hoop", { x: cx, y: cy, w: r * 2 });
        const top = cy + r + 6, ccy = top - geom.top * s;
        unitAt({ x: cx, y: ccy, s });
        items.push({ type: "hole", x: cx, y: top + 2.6, r: 1.2 });
        hw("jump", { x: cx, y: cy + r + 2.5, w: 7 });
      } else {
        unitAt({ x: 100, y: 102, s: 48, bezel: metal });
      }
    }

    const paint = () => {
      const spec = {
        items, tint: find(CUSTOM.tints, state.tint).color, design: state.design, colors,
        flakes: state.flakes, metal: state.metal, rnd: seeded(`${state.piece}|${state.shape}|${state.design}|${text}`),
      };
      const in3d = view === "3d" && window.Resin3D?.supported;
      canvas.hidden = in3d; canvas3d.hidden = !in3d;
      if (in3d) {
        Resin3D.show(canvas3d, spec).then(() => $("#stage").classList.remove("is-loading"));
      } else {
        window.Resin3D?.pause();
        fitCanvas();
        Resin.draw(canvas, spec);
        $("#stage").classList.remove("is-loading");
      }
    };
    if (Resin.lib.hw) paint();
    else { $("#stage").classList.add("is-loading"); Resin.ready.then(() => draw()); }

    /* Summary, request link and the letters field */
    const tint = state.tint, design = (CUSTOM.designs.find((d) => d.id === state.design) || CUSTOM.designs[0]).label;
    const hardware = { keyring: "ring", earrings: "hooks", bracelet: state.shape === "bangle" ? "" : "chain", nosering: state.shape === "hoop" ? "hoop" : "post" }[state.piece];
    const lines = [
      `Piece: ${piece.label}`,
      `Shape: ${shapeDef.label}${text ? ` "${text}"` : ""}`,
      `Inside: ${design}, ${state.colour}`,
      `Resin: ${tint}`,
      `Flakes: ${state.flakes}`,
      ...(hardware ? [`Metal: ${state.metal} ${hardware}`] : []),
    ];
    $("#summary").innerHTML = `<strong>${piece.label}</strong> · ${shapeDef.label}${text ? ` <em>“${text}”</em>` : ""} · ${design} in ${state.colour} · ` +
      `${tint.toLowerCase()} resin · ${state.flakes === "None" ? "no flakes" : `${state.flakes.toLowerCase()} flakes`}${hardware ? ` · ${state.metal.toLowerCase()} ${hardware}` : ""}`;
    $("#request").href = `mailto:${ARTIST.email}?subject=${encodeURIComponent(`Custom ${piece.label.toLowerCase()} request`)}` +
      `&body=${encodeURIComponent(`Hi ${ARTIST.name},\n\nI'd like a custom piece:\n${lines.join("\n")}\n\nThank you!`)}`;
    draw.lines = lines;

    const tg = $("#textGroup");
    tg.hidden = !shapeDef.letters;
    if (shapeDef.letters) {
      const input = $("#text");
      input.maxLength = shapeDef.letters;
      input.placeholder = shapeDef.letters > 3 ? "e.g. MAYA" : "e.g. S";
      if (document.activeElement !== input) input.value = cleanText(state.text, shapeDef.letters);
      $("#textHint").textContent = shapeDef.letters === 1 ? "One letter or number."
        : `Up to ${shapeDef.letters} letters or numbers${shapeDef.letters > 3 ? ", one per bead" : ""}.`;
    }
    $$(".cz__group:not([hidden]) .cz__label").forEach((el, i) => el.setAttribute("data-n", String(i + 1).padStart(2, "0")));
  }

  function pop() {
    if (reduceMotion) return;
    const st = $("#stage");
    st.classList.remove("is-pop");
    void st.offsetWidth;
    st.classList.add("is-pop");
  }

  /* ── Wiring ── */
  const sync = () => {
    $$("#panel input[type=radio]").forEach((r) => (r.checked = state[r.name] === r.value));
  };
  $("#panel").addEventListener("change", (e) => {
    const t = e.target;
    if (t.type !== "radio") return;
    state[t.name] = t.value;
    if (t.name === "piece") {
      state.shape = pieceOf(state.piece).shapes[0].id;
      renderShapes();
    }
    draw(); pop();
  });
  $("#text").addEventListener("input", (e) => { state.text = e.target.value; draw(); });
  $("#text").addEventListener("blur", draw);

  $("#copy").addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    try { await navigator.clipboard.writeText(draw.lines.join("\n")); btn.textContent = "Copied ✓"; }
    catch { btn.textContent = "Couldn't copy"; }
    setTimeout(() => (btn.textContent = "Copy details"), 1800);
  });
  const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
  $("#shuffle").addEventListener("click", () => {
    const shapes = pieceOf(state.piece).shapes;
    Object.assign(state, {
      shape: pickOne(shapes).id, design: pickOne(CUSTOM.designs).id, colour: pickOne(CUSTOM.colours).label,
      tint: pickOne(CUSTOM.tints).label, flakes: pickOne(CUSTOM.flakes).label, metal: pickOne(CUSTOM.metals).label,
    });
    renderShapes(); sync(); draw(); pop();
  });

  /* Real pieces: pick one to load its settings */
  $("#examples").innerHTML = CUSTOM.examples.map((ex, i) => `
    <button type="button" class="custom__ex reveal" data-ex="${i}" style="--i:${i}" data-cursor>
      <img src="${ex.image}" alt="" loading="lazy" />
      <span>${ex.label}</span>
    </button>`).join("");
  $("#examples").addEventListener("click", (e) => {
    const b = e.target.closest("[data-ex]");
    if (!b) return;
    Object.assign(state, { tint: CUSTOM.tints[0].label }, CUSTOM.examples[+b.dataset.ex].preset);
    renderShapes(); sync(); draw(); pop();
    $(".cz__builder").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  draw();
  Site.reveal();
  /* redraw when the preview changes size or the lights are switched */
  let rz;
  addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => fitCanvas() && draw(), 150); });
  new MutationObserver(draw).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  /* Letters render in Inter Tight; redraw once the font has loaded. */
  if (document.fonts) document.fonts.ready.then(draw);
})();
