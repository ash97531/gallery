(() => {
  "use strict";

  const { $, $$, reduceMotion } = Site;

  document.title = `${ARTIST.name} | Gallery`;
  $("#aboutBody").innerHTML = ARTIST.about.map((p) => `<p class="body reveal">${p}</p>`).join("");

  /* ── Split hero title into animated letters ── */
  $$("[data-split]").forEach((el) => {
    let i = 0;
    el.innerHTML = el.textContent.trim().split(/\s+/).map((word) =>
      `<span class="word">${[...word].map((c) =>
        `<span class="char" style="transition-delay:${0.35 + i++ * 0.045}s">${c}</span>`).join("")}</span>`
    ).join(" ");
  });

  /* Medium and year, skipping whichever is missing. */
  const caption = (a) => [a.medium, a.year].filter(Boolean).join(", ");

  const featured = ARTWORKS.filter((a) => a.featured);
  const byId = (id) => ARTWORKS.find((a) => a.id === id);
  /* Intrinsic sizes of the catalogue photos, so lazy images reserve their space and
     links like #walls land in the right place on phones. Most photos are 1200 × 1600. */
  const SIZES = { "buddha-1": [900, 1600], "kalam-1": [960, 1370], "portrait-laugh-1": [1205, 1600],
    "warli-1": [1, 1], "earrings-red-1": [1, 1], "earrings-violet-1": [1, 1], "keychain-1": [1, 1], "pendant-1": [1, 1],
    "clay-miles-1": [1, 1], "clay-deadpool-1": [1, 1], "clay-venom-1": [1, 1],
    "keyring-a-1": [1, 1] };
  const dims = (src) => {
    const [w, h] = SIZES[(src.match(/([\w-]+)\.jpg$/) || [])[1]] || [1200, 1600];
    return `width="${w}" height="${h}"`;
  };
  const deckWorks = (typeof HERO_DECK !== "undefined" ? HERO_DECK.map(byId).filter(Boolean) : featured).slice(0, 8);
  /* The styled photo (on the wall, on the stand) when there is one, else the artwork itself. */
  const wallOf = (a) => (a.views && a.views[1] ? a.views[1].src : a.image);

  /* ── Hero deck: up to 8 works as a loose stack of cards ── */
  const deck = $("#deck");
  deck.innerHTML = deckWorks.map((a, i) => `
    <figure class="card" data-id="${a.id}" data-cursor tabindex="0" role="button"
      aria-label="${a.title}. Press to reveal the artwork" style="--d:${0.45 + i * 0.08}s;z-index:${deckWorks.length - i}">
      <div class="card__inner">
        <div class="card__face card__face--front"><img src="${wallOf(a)}" alt="" /></div>
        <div class="card__face card__face--back">
          <img src="${a.image}" alt="${a.title}, ${caption(a)}" />
          <figcaption><span>${a.title}</span><span class="card__open">Open ↗</span></figcaption>
        </div>
      </div>
    </figure>`).join("") +
    /* Pointer targets at each card's resting spot. A lifted card grows and rises, which used to
       slide it out from under the cursor and back, so hover flickered between neighbours. */
    deckWorks.map((a, i) => `<span class="card__hit" data-id="${a.id}" data-cursor aria-hidden="true" style="z-index:${100 + deckWorks.length - i}"></span>`).join("");
  const cards = $$(".card", deck);
  const hits = $$(".card__hit", deck);
  const cardOf = (el) => el && cards.find((c) => c.dataset.id === el.dataset.id);

  /* Resting pose: stacked, each card a little off the deck. */
  const loose = [[0, 0, -3], [16, -10, 6], [-20, 8, -8], [12, -16, 4], [-14, 12, -5], [22, -4, 9], [-8, 10, -2], [6, 16, 7]];
  function layoutDeck() {
    const open = deck.classList.contains("is-open");
    const cardW = cards[0] ? cards[0].offsetWidth : 300;
    const maxSlot = Math.ceil((cards.length - 1) / 2) || 1;
    const spread = Math.min(cardW * 0.5, Math.max(40, (deck.offsetWidth * 1.2 - cardW) / (2 * maxSlot)));
    cards.forEach((c, i) => {
      let x, y, r;
      if (open) {
        /* Fanned like a hand of cards: the top card in the middle, the rest alternating out. */
        const slot = i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2);
        x = slot * spread; y = slot * slot * 7 - 14; r = slot * 6;
      } else {
        [x, y, r] = loose[i % loose.length];
      }
      [c, hits[i]].forEach((el) => {
        el.style.setProperty("--x", `${x}px`);
        el.style.setProperty("--y", `${y}px`);
        el.style.setProperty("--r", `${r}deg`);
      });
    });
  }

  /* A pair of stacked photos that cross-fade to the wall photo of whatever is hovered. */
  function bgLayer(root) {
    const imgs = root ? $$("img", root) : [];
    let front = 0;
    return (src) => {
      if (!imgs.length) return;
      const cur = imgs[front];
      if (src && cur.getAttribute("src") === src && cur.classList.contains("is-on")) return;
      imgs.forEach((im) => im.classList.remove("is-on"));
      if (!src) return;
      front = 1 - front;
      const next = imgs[front];
      next.src = src;
      requestAnimationFrame(() => next.classList.add("is-on"));
    };
  }
  /* Hovering a card lights the hero background with its wall photo. */
  /* With no card picked it rests on HERO_BACKDROP's wall photo. */
  const heroLayer = bgLayer($(".hero__bg"));
  const restWork = ARTWORKS.find((a) => a.id === HERO_BACKDROP);
  const setHeroBg = (src) => heroLayer(src || (restWork ? wallOf(restWork) : null));
  setHeroBg(null);

  const setDeckOpen = (open) => {
    if (deck.classList.contains("is-open") === open) return;
    deck.classList.toggle("is-open", open);
    if (!open) {
      cards.forEach((c) => c.classList.remove("is-flipped", "is-lift"));
      setHeroBg(null);
    }
    layoutDeck();
  };
  const liftCard = (card) => {
    cards.forEach((c, i) => {
      c.classList.toggle("is-lift", c === card);
      hits[i].classList.toggle("is-lift", c === card);
    });
    const a = card && deckWorks.find((w) => w.id === +card.dataset.id);
    setHeroBg(a ? wallOf(a) : null);
  };

  deck.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") setDeckOpen(true); });
  deck.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") setDeckOpen(false); });
  deck.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const card = cardOf(e.target.closest(".card__hit"));
    if (card && !card.classList.contains("is-lift")) liftCard(card);
  });
  deck.addEventListener("focusin", (e) => { setDeckOpen(true); liftCard(e.target.closest(".card")); });
  deck.addEventListener("focusout", (e) => { if (!deck.contains(e.relatedTarget)) setDeckOpen(false); });

  /* First press flips a card to the finished photo; a second press opens it in the viewer. */
  function pressCard(card, byKey = false) {
    if (!deck.classList.contains("is-open")) { setDeckOpen(true); liftCard(card); return; }
    if (card.classList.contains("is-flipped")) { open(+card.dataset.id, deckWorks, byKey); return; }
    cards.forEach((c) => c.classList.toggle("is-flipped", c === card));
    liftCard(card);
  }
  deck.addEventListener("click", (e) => {
    const t = e.target.closest(".card__hit");
    const card = t ? cardOf(t) : e.target.closest(".card");
    if (card) pressCard(card);
  });
  deck.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const card = e.target.closest(".card");
    if (!card) return;
    e.preventDefault();
    pressCard(card, true);
  });
  document.addEventListener("click", (e) => { if (!deck.contains(e.target) && !e.target.closest(".lightbox")) setDeckOpen(false); });
  addEventListener("resize", layoutDeck);
  layoutDeck();

  /* ── Exhibition hall ── */
  const track = $("#exhibitTrack");
  track.innerHTML = featured.map((a, i) => `
    <figure class="work" data-id="${a.id}" data-cursor tabindex="0" role="button" aria-label="View ${a.title}">
      <div class="work__frame"><img src="${a.image}" ${dims(a.image)} alt="${a.title}, ${caption(a)}" loading="lazy" /></div>
      <figcaption class="work__label">
        <span class="work__num">${String(i + 1).padStart(2, "0")}</span>
        <span class="work__title">${a.title}</span>
        <span>${caption(a)}</span>
      </figcaption>
    </figure>`).join("");

  /* ── Collection: filters + masonry ── */
  const masonry = $("#masonry");
  const customUrl = (piece) => `customize.html?piece=${encodeURIComponent(piece)}`;
  const customBadge = (a) => `
          <a class="tile__custom" href="${customUrl(a.customize)}" aria-label="Customise your own ${a.title.toLowerCase()}" title="Customise your own">
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4zM18.5 14.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z" fill="currentColor"/></svg>
            <span>Customise</span>
          </a>`;
  /* Each tile is a little stack: the artwork on top, its wall and styled photos peeking out behind. */
  const peeksOf = (a) => (a.views || []).map((v) => v.src).filter((src) => src !== a.image).slice(0, 3);
  masonry.innerHTML = ARTWORKS.map((a) => `
    <figure class="tile reveal" data-id="${a.id}" data-series="${a.series}" data-cursor tabindex="0" role="button" aria-label="View ${a.title}">
      <div class="tile__stack">
        ${peeksOf(a).reverse().map((src, i, all) => `
        <span class="tile__card tile__card--peek" data-peek="${all.length - i}"><img src="${src}" alt="" loading="lazy" /></span>`).join("")}
        <div class="tile__card tile__card--main">
          <img src="${a.image}" ${dims(a.image)} alt="${a.title}, ${caption(a)}" loading="lazy" />
          ${a.customize ? customBadge(a) : ""}
          <figcaption class="tile__cap"><strong>${a.title}</strong><span>${a.year || a.series}</span></figcaption>
        </div>
      </div>
    </figure>`).join("");

  const series = [...new Set(ARTWORKS.map((a) => a.series))];
  const filters = $("#filters");
  filters.innerHTML = ["All", ...series].map((s, i) => {
    const n = s === "All" ? ARTWORKS.length : ARTWORKS.filter((a) => a.series === s).length;
    return `<button role="tab" aria-selected="${i === 0}" data-filter="${s}">${s}<sup>${n}</sup></button>`;
  }).join("");
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    $$("button", filters).forEach((b) => b.setAttribute("aria-selected", b === btn));
    const f = btn.dataset.filter;
    $$(".tile", masonry).forEach((t) => {
      const show = f === "All" || t.dataset.series === f;
      t.classList.toggle("is-hidden", !show);
      if (show) t.classList.add("is-in");
    });
  });

  /* ── Stats ── */
  const years = ARTWORKS.map((a) => a.year).filter(Boolean);
  const stats = { statWorks: ARTWORKS.length, statSeries: series.length, statYears: years.length ? Math.max(...years) - Math.min(...years) + 1 : 0 };

  /* ── Preloader: count up once images are ready ── */
  const counter = $("#count");
  const imgs = [...new Set(ARTWORKS.map((a) => a.image))].slice(0, 8);
  let loaded = 0;
  let shown = 0;
  imgs.forEach((src) => { const im = new Image(); im.onload = im.onerror = () => loaded++; im.src = src; });
  const start = performance.now();
  (function tick(now) {
    const target = Math.min(100, Math.round((loaded / imgs.length) * 100), Math.round((now - start) / 12));
    shown += (target - shown) * 0.12 + (target > shown ? 0.5 : 0);
    shown = Math.min(shown, target);
    counter.textContent = Math.round(shown);
    if (Math.round(shown) >= 100 || reduceMotion) {
      document.body.classList.replace("is-loading", "is-loaded");
      return;
    }
    requestAnimationFrame(tick);
  })(start);
  setTimeout(() => document.body.classList.replace("is-loading", "is-loaded"), 2800); // safety net

  /* ── Stat count-up when the stats scroll into view ── */
  $(".stats").addEventListener("reveal", countUp);

  function countUp() {
    Object.entries(stats).forEach(([id, end]) => {
      const el = document.getElementById(id);
      const t0 = performance.now();
      (function step(t) {
        const p = Math.min(1, (t - t0) / 1400);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    });
  }

  /* ── Pinned horizontal scroll for the exhibition ── */
  const exhibit = $(".exhibit");
  const bar = $("#exhibitBar");
  const pinned = () => innerWidth > 760;
  function sizeExhibit() {
    if (!pinned()) { exhibit.style.height = ""; return; }
    const distance = track.scrollWidth - innerWidth;
    exhibit.style.height = `${distance + innerHeight}px`;
  }
  const floatBtn = $(".float-custom");
  function onScroll() {
    /* Phones show it from the start: it stands in for the hero's gift button there. */
    floatBtn.classList.toggle("is-shown", scrollY > innerHeight * 0.7 || !pinned());
    if (!pinned()) return;
    const rect = exhibit.getBoundingClientRect();
    const distance = track.scrollWidth - innerWidth;
    const p = Math.min(1, Math.max(0, -rect.top / distance));
    track.style.transform = `translate3d(${-p * distance}px,0,0)`;
    bar.style.transform = `scaleX(${p})`;
  }
  /* Phones: the swipeable hall gets side room so its first and last paintings can sit in the middle. */
  function padHall() {
    const works = $$(".work", track);
    if (pinned() || !works.length) { track.style.paddingLeft = track.style.paddingRight = ""; return; }
    const side = (w) => `${Math.max(16, (track.clientWidth - w.offsetWidth) / 2)}px`;
    track.style.paddingLeft = side(works[0]);
    track.style.paddingRight = side(works[works.length - 1]);
  }
  $$(".work img", track).forEach((im) => im.addEventListener("load", padHall));
  addEventListener("load", padHall);
  addEventListener("resize", padHall);
  padHall();

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { sizeExhibit(); onScroll(); });
  addEventListener("load", () => { sizeExhibit(); onScroll(); });
  sizeExhibit(); onScroll();

  /* ── Pointer: tilt the hero deck toward the cursor ── */
  Site.onFrame((mx, my) => {
    if (scrollY >= innerHeight) return;
    const dx = mx / innerWidth - 0.5, dy = my / innerHeight - 0.5;
    deck.style.transform = `rotateX(${-dy * 8}deg) rotateY(${dx * 10}deg)`;
  });

  /* ── Customizables teaser: real pieces, each opening the customise page ── */
  $("#customStrip").innerHTML = CUSTOM.examples.map((ex, i) => `
    <a class="custom__ex reveal" href="customize.html?example=${i}" style="--i:${i}" data-cursor>
      <img src="${ex.image}" alt="${ex.label}" loading="lazy" />
      <span>${ex.label}</span>
    </a>`).join("");
  $("#customPieces").textContent = [...CUSTOM.pieces.map((p) => p.label), "Clay art"].join(" · ");

  /* ── Hovering any artwork further down fades its wall photo in behind the page, as the deck does ── */
  const setPageBg = bgLayer($(".page-bg"));
  [track, masonry].forEach((box) => {
    box.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest("[data-id]");
      const a = el && byId(+el.dataset.id);
      if (a) setPageBg(wallOf(a));
    });
    box.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") setPageBg(null); });
  });

  /* ── Lightbox ──
     The arrows walk through every photo of a piece (the artwork, its room photo, the gallery
     walls it hangs on) before moving on to the next piece. */
  const lb = $("#lightbox");
  const lbImg = $("#lbImg");
  const lbViews = $("#lbViews");
  let list = ARTWORKS;
  let idx = 0;
  let vi = 0;
  let shots = [];
  let lastFocus = null;
  let openedByKey = false;
  let swap = 0;

  const shotsOf = (a) => {
    const out = (a.views && a.views.length ? a.views : [{ src: a.image, label: "Artwork" }]).slice();
    if (typeof WALLS !== "undefined") {
      WALLS.forEach((w) => {
        if (w.pieces.some((p) => p.id === a.id) && !out.some((v) => v.src === w.photo)) out.push({ src: w.photo, label: w.name });
      });
    }
    return out;
  };
  const whenLoaded = (src) => {
    const im = new Image();
    im.src = src;
    return (im.decode ? im.decode() : new Promise((r) => { im.onload = im.onerror = r; })).catch(() => {});
  };
  /* Slide the old photo out and the new one in, in the direction of travel (dir -1, 0 or 1). */
  function show(src, alt, dir) {
    const token = ++swap;
    const first = !lbImg.getAttribute("src");
    const dx = dir * 70;
    const out = first || reduceMotion ? null : lbImg.animate(
      [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${-dx}px) scale(0.97)` }],
      { duration: 240, easing: "cubic-bezier(.5,0,.75,0)", fill: "forwards" });
    Promise.all([whenLoaded(src), out && out.finished.catch(() => {})]).then(() => {
      if (token !== swap) return;
      lbImg.getAnimations().forEach((an) => an.cancel());
      lbImg.src = src;
      lbImg.alt = alt;
      lbImg.classList.remove("is-empty");
      if (!reduceMotion) lbImg.animate(
        [{ opacity: 0, transform: `translateX(${dx}px) scale(0.97)` }, { opacity: 1, transform: "none" }],
        { duration: 560, easing: "cubic-bezier(.22,1,.36,1)" });
    });
  }
  function showShot(dir) {
    const a = list[idx];
    const s = shots[vi];
    $$("button", lbViews).forEach((b, i) => b.setAttribute("aria-pressed", i === vi));
    const tag = vi ? ` · ${s.label}` : "";
    $("#lbIndex").textContent = `${String(idx + 1).padStart(2, "0")} / ${String(list.length).padStart(2, "0")} · ${a.series}${tag}`;
    show(s.src, `${a.title}, ${caption(a)}${vi ? ` (${s.label})` : ""}`, dir);
    /* fetch the neighbours so the next press is instant */
    [shots[vi + 1], shots[vi - 1]].forEach((n) => n && whenLoaded(n.src));
  }
  function render(dir = 0, fromEnd = false) {
    const a = list[idx];
    shots = shotsOf(a);
    vi = fromEnd ? shots.length - 1 : 0;
    lbViews.innerHTML = shots.length < 2 ? "" : shots.map((v, i) => `
      <button type="button" aria-pressed="${i === vi}" aria-label="${v.label} view">
        <img src="${v.src}" alt="" loading="lazy" /><span>${v.label}</span>
      </button>`).join("");
    showShot(dir);
    $("#lbTitle").textContent = a.title;
    $("#lbMeta").textContent = [a.year, a.medium, a.size].filter(Boolean).join("\n");
    $("#lbNote").textContent = a.note ? `“${a.note}”` : "";
    $("#lbEnquire").href = `mailto:${ARTIST.email}?subject=${encodeURIComponent(`Enquiry: ${a.title}`)}`;
    const lbCustom = $("#lbCustom");
    lbCustom.hidden = !a.customize;
    if (a.customize) lbCustom.href = customUrl(a.customize);
  }
  function open(id, fromList, byKey = false) {
    openedByKey = byKey;
    list = fromList;
    idx = Math.max(0, list.findIndex((a) => a.id === id));
    lastFocus = document.activeElement;
    lb.hidden = false;
    lbImg.removeAttribute("src");
    lbImg.classList.add("is-empty");
    floatBtn.classList.add("is-muted");
    requestAnimationFrame(() => lb.classList.add("is-open"));
    document.body.style.overflow = "hidden";
    render();
    /* Keyboard users land on Close. After a tap or click the dialog itself takes focus, so
       phones don't draw their (blue) focus ring around the Close button. */
    (byKey ? $(".lightbox__close") : lb).focus({ preventScroll: true });
  }
  function close() {
    lb.classList.remove("is-open");
    floatBtn.classList.remove("is-muted");
    document.body.style.overflow = "";
    setTimeout(() => (lb.hidden = true), 400);
    if (openedByKey && lastFocus) lastFocus.focus({ preventScroll: true });
    else if (lb.contains(document.activeElement)) document.activeElement.blur();
  }
  const go = (d) => {
    if (vi + d >= 0 && vi + d < shots.length) { vi += d; showShot(d); return; }
    idx = (idx + d + list.length) % list.length;
    render(d, d < 0);
  };
  lbViews.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    const i = b ? $$("button", lbViews).indexOf(b) : -1;
    if (i < 0 || i === vi) return;
    const d = i > vi ? 1 : -1;
    vi = i;
    showShot(d);
  });

  function bindOpen(container, getList) {
    const handler = (e) => {
      if (e.target.closest("a")) return; /* the Customise badge is its own link */
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      const el = e.target.closest("[data-id]");
      if (!el) return;
      e.preventDefault();
      open(+el.dataset.id, getList(), e.type === "keydown");
    };
    container.addEventListener("click", handler);
    container.addEventListener("keydown", handler);
  }
  bindOpen(track, () => featured);
  bindOpen(masonry, () => {
    const visible = $$(".tile:not(.is-hidden)", masonry).map((t) => +t.dataset.id);
    return ARTWORKS.filter((a) => visible.includes(a.id));
  });

  /* ── Gallery walls ──
     Each wall is one photo of the real works hung in a room. Invisible buttons sit over
     the frames (positions in WALLS, as % of the photo) so a tap opens that piece. */
  const wallInner = $("#wallInner");
  if (wallInner && typeof WALLS !== "undefined" && WALLS.length) {
    const tabs = $("#wallTabs");
    const info = $("#wallInfo");
    const wallEl = $("#wall");
    let current = 0;
    const worksOn = (w) => w.pieces.map((p) => byId(p.id)).filter(Boolean);
    const pad2 = (n) => String(n).padStart(2, "0");

    tabs.innerHTML = WALLS.map((w, i) => `
      <button type="button" role="tab" class="walls__tab" data-wall="${i}" aria-selected="${i === 0}">
        <i class="walls__swatch wall--${w.wall}" aria-hidden="true"></i><span>${w.name}</span>
      </button>`).join("");

    let layer = wallInner;
    let first = true;
    function drawWall(i) {
      const dir = Math.sign(i - current) || 1;
      current = (i + WALLS.length) % WALLS.length;
      const w = WALLS[current];
      $$(".walls__tab", tabs).forEach((t, j) => t.setAttribute("aria-selected", j === current));
      const tab = $(`.walls__tab[data-wall="${current}"]`, tabs);
      if (tab && tabs.scrollWidth > tabs.clientWidth) {
        /* scroll only the tab row sideways, never the page */
        tabs.scrollTo({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2, behavior: reduceMotion ? "auto" : "smooth" });
      }
      wallEl.className = `wall wall--${w.wall}`;
      const spots = w.pieces.map((p) => {
        const a = byId(p.id);
        if (!a) return "";
        const [l, t, bw, bh] = p.box;
        return `<button type="button" class="wf" data-id="${a.id}" style="left:${l}%;top:${t}%;width:${bw}%;height:${bh}%"
          aria-label="${a.title}"><span class="wf__tag">${a.title}</span></button>`;
      }).join("");
      /* The new photo slides in over the old one, which drifts the other way and fades. */
      const html = `<img class="wall__photo" src="${w.photo}" width="2000" height="1333" alt="${w.alt}" decoding="async" /><div class="wall__shade" aria-hidden="true"></div>${spots}`;
      wallEl.style.setProperty("--dir", dir);
      if (first || reduceMotion) {
        first = false;
        layer.innerHTML = html;
        layer.classList.add("is-in");
      } else {
        const old = layer;
        layer = document.createElement("div");
        layer.className = "wall__inner is-enter";
        layer.innerHTML = html;
        wallEl.appendChild(layer);
        const mine = layer;
        const photo = $("img", mine);
        (photo.decode ? photo.decode() : Promise.resolve()).catch(() => {}).then(() => requestAnimationFrame(() => {
          if (mine !== layer) return;
          mine.classList.remove("is-enter");
          mine.classList.add("is-in");
          $$(".wall__inner", wallEl).forEach((el) => {
            if (el === mine) return;
            el.classList.add("is-leave");
            el.classList.remove("is-in");
            setTimeout(() => el.remove(), 900);
          });
        }));
        old.setAttribute("aria-hidden", "true");
      }
      const works = worksOn(w);
      const subject = encodeURIComponent(`Wall set: ${w.name}`);
      const body = encodeURIComponent(`Hi, I'd love to know more about the "${w.name}" set:\n${works.map((a) => `• ${a.title}`).join("\n")}\n`);
      info.innerHTML = `
        <div class="walls__text">
          <p class="eyebrow">Wall ${pad2(current + 1)} / ${pad2(WALLS.length)} · ${w.pattern}</p>
          <h3 class="walls__name">${w.name}</h3>
          <p>${w.text}</p>
          <p class="walls__tip"><b>Hanging tip</b> ${w.tip}</p>
        </div>
        <div class="walls__list">
          <p class="eyebrow">On this wall · ${works.length} works</p>
          <ul>${works.map((a) => `<li><button type="button" data-id="${a.id}"><img src="${a.image}" alt="" loading="lazy" /><span>${a.title}<small>${a.series}</small></span></button></li>`).join("")}</ul>
          <a class="walls__ask" href="mailto:${ARTIST.email}?subject=${subject}&body=${body}">Ask about this set →</a>
        </div>`;
    }

    tabs.addEventListener("click", (e) => {
      const t = e.target.closest("[data-wall]");
      if (t) drawWall(+t.dataset.wall);
    });
    tabs.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      drawWall(current + (e.key === "ArrowRight" ? 1 : -1));
      $(`.walls__tab[data-wall="${current}"]`, tabs).focus();
    });
    $(".walls__nav--prev").addEventListener("click", () => drawWall(current - 1));
    $(".walls__nav--next").addEventListener("click", () => drawWall(current + 1));
    let wallX = null;
    wallEl.addEventListener("touchstart", (e) => (wallX = e.touches[0].clientX), { passive: true });
    wallEl.addEventListener("touchend", (e) => {
      if (wallX === null) return;
      const dx = e.changedTouches[0].clientX - wallX;
      if (Math.abs(dx) > 50) drawWall(current + (dx < 0 ? 1 : -1));
      wallX = null;
    });
    bindOpen(wallEl, () => worksOn(WALLS[current]));
    bindOpen(info, () => worksOn(WALLS[current]));
    drawWall(0);
    /* fetch the other wall photos once the page is idle, so switching walls is instant */
    const warm = () => WALLS.slice(1).forEach((w) => { new Image().src = w.photo; });
    "requestIdleCallback" in window ? requestIdleCallback(warm, { timeout: 4000 }) : setTimeout(warm, 2500);
  }

  Site.reveal();

  $(".lightbox__close").addEventListener("click", close);
  $(".lightbox__nav--prev").addEventListener("click", () => go(-1));
  $(".lightbox__nav--next").addEventListener("click", () => go(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) close(); });
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  });
  let touchX = null;
  lb.addEventListener("touchstart", (e) => (touchX = e.touches[0].clientX), { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
    touchX = null;
  });
})();
