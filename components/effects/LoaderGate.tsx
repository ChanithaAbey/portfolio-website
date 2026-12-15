/**
 * The pre-loader, "ink on paper" (components/effects/Loader.tsx draws the
 * markup). Two strings for <head> in app/layout.tsx: its CSS and its
 * controller. Both are inline so the paper and the first of the drawing are
 * on screen in the first frame, before any script file has arrived, and
 * React 19 will not execute a <script> rendered from a component, hence
 * strings. The page itself is in the HTML underneath, whole, for readers and
 * search engines alike; everything below the hero is only held out of style
 * and layout (data-hold) while the paper is up, so the hero's fonts and
 * images have the device to themselves.
 *
 * The pen follows real loading, by weight:
 *   fonts  20  every face the first screen lays out (and the counter's)
 *   art    60  each image the hero, the grain and the contours paint
 *              (CSS backgrounds and masks at the candidate the browser picks,
 *              and <img>), fetched and decoded
 *   js     20  the page's script files (React and the hero's own code)
 * smoothed on every frame: it never jumps (a stalled frame counts as 50 ms
 * at most) and never runs backwards. The drawing takes at least MIN_DRAW
 * (from the paper's first frame). If the page is not ready by CAP (from
 * navigation) the pen finishes within RUSH and the paper leaves anyway; an
 * image that lands after that fades in where it is painted.
 *
 * At 100 the hero's four-point star settles in the wreath's centre (STAR),
 * then the exit (compositor only: opacity and transform):
 *   FADE      the counter, the wreath and the star fade;
 *   DISSOLVE  the paper fades, and the hero's own entrance (the letters
 *             rising, hero.css) starts underneath: data-loading turns
 *             "out". Then the paper is gone.
 * The scroll layer, the 3D scenes and the rest wait for loader:done
 * (MotionLoader, LabyrinthStage), so none of their set-up lands in the exit.
 * With reduced motion the finished wreath and star show for CALM_HOLD, then fade.
 */
/** The shortest drawing, so it reads. */
const MIN_DRAW = 1400;
/**
 * Counted from navigation, as the visitor waits: if the page is still loading
 * here the pen hurries, so the star is in by CAP + RUSH + STAR (2.05 s) and
 * the paper has faded by 2.85 s, with room under 3 s for a held-up frame.
 */
const CAP = 1600;
const RUSH = 200;
/** The star scaling in, 0.6 to 1, at 100. */
const STAR = 250;
/** The exit, both in cubic-bezier(0.65, 0, 0.35, 1). */
const FADE = 350;
const DISSOLVE = 450;
/** Reduced motion: the finished wreath, then a fade. */
const CALM_HOLD = 300;
const CALM_FADE = 300;
/**
 * The most sections the hold covers. data-hold="n" shows the first n
 * sections below the hero; "n+" also shows the next one, but for its list
 * items from the fifth on.
 */
const HOLD_STEPS = 16;
/** List items in a half-released section that wait for the next step. */
const HOLD_SPLIT = 5;
/** The grain overlay's texture (app/globals.css). Its element comes last in the page, so it may not be parsed yet when the pen measures. */
const GRAIN = "/images/textures/grain.webp";

/** A 1 x 1 AVIF: decoding it tells whether image-set() picks the AVIF candidates. */
const AVIF =
  "data:image/avif;base64,AAAAHGZ0eXBhdmlmAAAAAG1pZjFhdmlmbWlhZgAAANZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAAA+gABAAAAAAAAAB0AAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABhdjAxAAAAAA5waXRtAAAAAAABAAAAVmlwcnAAAAA4aXBjbwAAAAxhdjFDgSACAAAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAABZpcG1hAAAAAAAAAAEAAQOBAgMAAAAlbWRhdBIACgc4AAaQENBpMhAZQmMEwAA0AACQQMkcYIpq";

/**
 * Finding the images a part of the page paints: CSS backgrounds and masks
 * (with their ::before and ::after), at the image-set() candidate the browser
 * picks. Shared by the pre-loader, the settle on a repeat visit and the theme
 * switch (imagesScript).
 */
const scanFns = `
  /* Comma-separated parts of a CSS value, ignoring commas inside brackets. */
  function parts(v) {
    const out = [];
    let depth = 0, from = 0;
    for (let i = 0; i < v.length; i++) {
      const c = v[i];
      if (c === "(") depth++;
      else if (c === ")") depth--;
      else if (c === "," && !depth) { out.push(v.slice(from, i).trim()); from = i + 1; }
    }
    out.push(v.slice(from).trim());
    return out;
  }
  const URL_RE = /url\\(\\s*["']?([^"')]+)["']?\\s*\\)/;
  /* The image-set() candidate the browser uses: a supported type, the smallest density at or above the screen's, else the largest. */
  function collect(v, avif, urls) {
    if (!v || v.indexOf("url(") < 0) return;
    const dpr = window.devicePixelRatio || 1;
    for (const layer of parts(v)) {
      if (/^(-webkit-)?image-set\\(/.test(layer)) {
        let best = null;
        for (const c of parts(layer.slice(layer.indexOf("(") + 1, -1))) {
          const u = URL_RE.exec(c);
          if (!u) continue;
          const t = /type\\(\\s*["']([^"']+)["']\\s*\\)/.exec(c);
          if (t && !(t[1] === "image/webp" || t[1] === "image/png" || t[1] === "image/jpeg" || (t[1] === "image/avif" && avif))) continue;
          const r = /([\\d.]+)(x|dppx)\\b/.exec(c.replace(URL_RE, "").replace(/type\\([^)]*\\)/, ""));
          const x = r ? +r[1] : 1;
          if (!best || (best.x < dpr ? x > best.x : x >= dpr && x < best.x)) best = { u: u[1], x };
        }
        if (best) urls.add(best.u);
      } else {
        const u = URL_RE.exec(layer);
        if (u && u[1].indexOf("data:") !== 0) urls.add(u[1]);
      }
    }
  }
`;

export const inkScript = `(() => {
  const root = document.documentElement;
  if (root.dataset.loading !== "in") return;
  const t0 = performance.now();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const WEIGHT = { fonts: 20, art: 60, js: 20 };
  const got = { fonts: 0, art: 0, js: 0 };
  function share() {
    let s = 0, w = 0;
    for (const k in WEIGHT) { s += WEIGHT[k] * got[k]; w += WEIGHT[k]; }
    return s / w;
  }
  function report(name, f) {
    if (!(name in got)) return;
    f = Math.max(0, Math.min(1, +f || 0));
    if (f > got[name]) got[name] = f;
  }
  window.__ink = { report, ready: share, progress: () => shown, rushed: () => rushFrom >= 0, parts: () => ({ ...got }), t0 };

  let paper = null, paths = [], groups = [], parsed = false, measured = false, crowned = false, leaving = false;
  let shown = 0, count = -1, last = 0, rushFrom = -1, rushAt = 0, frame = 0;

  /* Each group of strokes (data-g: the two stems, then each pair of leaves,
     from the foot up) has its own stretch of the progress, overlapping the
     next a little, and slightly different lengths, so the pen feels drawn by
     hand. Both sides of the wreath are drawn at once. */
  const VARY = [1.05, 0.94, 1.1, 0.9, 1, 1.08, 0.92, 1.03, 0.96, 1.01, 0.98];
  const OV = 0.35;
  let SPAN = [];
  function spans(count) {
    const W = [2.2];
    for (let i = 1; i < count; i++) W.push(VARY[(i - 1) % VARY.length]);
    let total = W[W.length - 1] * OV, at = 0;
    for (const w of W) total += w * (1 - OV);
    SPAN = W.map((w) => { const s = [at / total, (at + w) / total]; at += w * (1 - OV); return s; });
  }
  /* The pen speeds up and slows down along each stroke. */
  const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) * (1 - x));
  function draw(p) {
    for (let i = 0; i < paths.length; i++) {
      const el = paths[i], s = SPAN[groups[i]];
      const l = Math.max(0, Math.min(1, (p - s[0]) / (s[1] - s[0])));
      if (l > 0 && !el.__on) { el.__on = true; el.style.visibility = "visible"; }
      const v = 1 - ease(l);
      if (el.__v !== v) { el.__v = v; el.style.strokeDashoffset = v; }
    }
    const n = Math.round(p * 100);
    if (n !== count) { count = n; paper.style.setProperty("--ink-n", n); }
  }
  /* The page was released without us (lib/theme.ts, its 6 s safety net): stop, and never bring the paper back. */
  const released = () => !root.hasAttribute("data-loading");
  function tick(now) {
    frame = 0;
    if (crowned || released()) return;
    const dt = Math.min(50, last ? now - last : 16);
    last = now;
    const t = now - t0;
    if (rushFrom < 0 && now >= ${CAP} && share() < 1) { rushFrom = shown; rushAt = now; }
    if (rushFrom >= 0) {
      shown = Math.max(shown, Math.min(1, rushFrom + (1 - rushFrom) * (now - rushAt) / ${RUSH}));
    } else {
      const goal = Math.min(share(), t / ${MIN_DRAW});
      const gap = goal - shown;
      // Ease toward the goal, never faster than the whole drawing in 0.7 s,
      // never slower than 0.4 a second, so the last stretch does not crawl.
      if (gap > 0) shown += Math.min(gap, Math.max(gap * dt / 140, 0.0004 * dt), dt / 700);
    }
    draw(shown);
    if (shown >= 1 && parsed) return crown();
    frame = requestAnimationFrame(tick);
  }
  /* The drawing is whole: the star settles in its centre, then the exit. */
  function crown() {
    if (crowned || released()) return;
    crowned = true;
    paper.dataset.star = "";
    // Leave once the star's animation has ended, not on a timer that can beat it
    // by a frame. The timer stands in if animationend has not come (a hidden
    // tab, or a long task held the star back): the star is set at its end, so
    // it is always whole when the exit starts, and the 3 s cap still holds.
    const star = paper.querySelector(".ink-star");
    if (star) star.addEventListener("animationend", leave, { once: true });
    setTimeout(function late() {
      if (leaving) return;
      const a = star && star.getAnimations ? star.getAnimations()[0] : null;
      if (a && a.playState !== "finished") a.finish();
      leave();
    }, ${STAR} + 150);
  }

  // The held sections, a half at a time: each step's style and layout is
  // forced in its own task, a frame after the last.
  let step = 0;
  let gone = false, told = false;
  function release() {
    if (!root.hasAttribute("data-hold")) return tell();
    const total = Math.min(document.querySelectorAll(".home > .section").length, ${HOLD_STEPS});
    const n = ++step >> 1;
    if (n >= total) {
      root.removeAttribute("data-hold");
      return tell();
    }
    root.setAttribute("data-hold", step & 1 ? n + "+" : String(n));
    void document.body.offsetHeight;
    requestAnimationFrame(() => setTimeout(release, 0));
  }
  /* Once the paper has gone and the whole page is back. */
  function tell() {
    if (!gone || told || root.hasAttribute("data-hold")) return;
    told = true;
    window.dispatchEvent(new Event("loader:done"));
  }
  // The paper has gone. A slow device may still be bringing the last held
  // sections back, a step a frame: the page stays locked (overflow) until
  // they are all there, rather than restyling the rest in one long task as
  // the hero's entrance plays; loader:done waits for them too.
  function finish() {
    if (watch) watch.disconnect();
    cancelAnimationFrame(frame);
    window.removeEventListener("pagehide", bail);
    if (!step) root.removeAttribute("data-hold");
    root.removeAttribute("data-hero-parsed");
    root.removeAttribute("data-loading");
    gone = true;
    tell();
  }
  /* Leaving the page: nothing is held for a return from the back-forward cache. */
  function bail() {
    root.removeAttribute("data-hold");
    finish();
  }
  function leave() {
    if (leaving || released()) return;
    leaving = true;
    cancelAnimationFrame(frame);
    if (window.scrollY) window.scrollTo(0, 0);
    // About comes into view on the first scroll: load its artwork now.
    // Flags on <html> only (app/sections.css): React hydrates the rest, and must find it as served.
    root.setAttribute("data-about-art", "");
    if (calm) {
      root.dataset.loading = "out";
      paper.dataset.leaving = "";
      return setTimeout(finish, ${CALM_FADE});
    }
    paper.dataset.leaving = "";
    requestAnimationFrame(() => setTimeout(release, 0));
    setTimeout(() => {
      if (released()) return finish();
      root.dataset.loading = "out";
      setTimeout(finish, ${DISSOLVE});
    }, ${FADE});
  }

${scanFns}
  function art(avif) {
    // The grain is over the hero from the first frame after the paper.
    root.setAttribute("data-grain", "");
    const urls = new Set(["${GRAIN}"]);
    const imgs = [];
    // Which elements paint each file, so one that lands after the paper has gone fades in there.
    const owners = new Map();
    const own = (u, el) => (owners.get(u) || owners.set(u, []).get(u)).push(el);
    // Only what is on screen as the paper goes. The rest of the page is held
    // (display: none), so this walk styles and lays out the hero alone.
    document.querySelectorAll(".hero, .grain, .contours").forEach((scope) => {
      [scope, ...scope.querySelectorAll("*")].forEach((el) => {
        if (!el.getClientRects().length && el !== scope) return;
        if (el.tagName === "IMG") {
          // A twin with the same candidates fetches and decodes the file the
          // <img> will use, without touching the <img> React hydrates.
          const twin = new Image();
          twin.decoding = "async";
          if (el.srcset) { twin.sizes = el.sizes; twin.srcset = el.srcset; }
          twin.src = el.getAttribute("src") || "";
          twin.owners = [el];
          imgs.push(twin);
          return;
        }
        const mine = new Set();
        for (const p of [null, "::before", "::after"]) {
          const cs = getComputedStyle(el, p);
          collect(cs.backgroundImage, avif, mine);
          collect(cs.maskImage || cs.webkitMaskImage, avif, mine);
        }
        mine.forEach((u) => { urls.add(u); own(u, el); });
      });
    });
    const list = imgs.concat([...urls].map((u) => {
      const img = new Image();
      img.decoding = "async";
      img.src = u;
      img.owners = owners.get(u) || [];
      return img;
    }));
    let n = 0;
    const done = (img) => () => {
      report("art", ++n / list.length);
      // Web Animations, not a class: React hydrates these elements and must find them as served.
      if (leaving) img.owners.forEach((el) => {
        if (el.animate) el.animate([{ opacity: 0 }, { opacity: getComputedStyle(el).opacity }], { duration: 700, easing: "cubic-bezier(.25,.75,.3,1)" });
      });
    };
    if (!list.length) report("art", 1);
    list.forEach((img) => img.decode().then(done(img), done(img)));
  }
  function fonts() {
    if (!document.fonts) return report("fonts", 1);
    // Lay the first screen out (the rest is held), so every face it uses starts loading.
    // Not document.fonts.ready: that would also wait for faces only the held sections use.
    void document.body.offsetWidth;
    const faces = [];
    document.fonts.forEach((f) => { if (f.status !== "unloaded") faces.push(f); });
    let n = 0;
    const done = () => report("fonts", ++n / faces.length);
    if (!faces.length) report("fonts", 1);
    faces.forEach((f) => f.loaded.then(done, done));
  }
  /* The page's script files, once each has loaded (and so run: they are async). Not the nomodule polyfills, which a browser that runs this never loads. */
  function scripts() {
    const list = [...document.querySelectorAll("script[src]:not([nomodule])")];
    let n = 0;
    const done = () => report("js", ++n / list.length);
    if (!list.length) return report("js", 1);
    list.forEach((s) => {
      if (performance.getEntriesByName(s.src).some((e) => e.responseEnd > 0)) return done();
      s.addEventListener("load", done, { once: true });
      s.addEventListener("error", done, { once: true });
    });
  }
  /* The page's stylesheets, once loaded (they are all in <head>, so all known by now). */
  function sheets() {
    return Promise.all([...document.querySelectorAll('link[rel="stylesheet"]')]
      .filter((l) => !l.sheet)
      .map((l) => new Promise((done) => { l.addEventListener("load", done, { once: true }); l.addEventListener("error", done, { once: true }); })));
  }
  function measure() {
    const probe = new Image();
    probe.src = "${AVIF}";
    const avif = probe.decode().then(() => true, () => false);
    sheets().then(() => requestAnimationFrame(() => {
      fonts();
      avif.then(art);
    }));
  }

  function start() {
    // Once the parser has inserted the whole paper (the counter is its last child).
    if (!document.querySelector(".ink .ink-count")) return;
    paper = document.querySelector(".ink");
    paths = [...paper.querySelectorAll(".ink-wreath path")];
    groups = paths.map((p) => +p.getAttribute("data-g") || 0);
    spans(Math.max(0, ...groups) + 1);
    window.addEventListener("pagehide", bail);
    if (!calm) return (frame = requestAnimationFrame(tick));
    draw(1);
    setTimeout(function go() { if (parsed) leave(); else setTimeout(go, 50); }, ${CALM_HOLD});
  }
  // Wire the paper up as soon as the parser has inserted it, and start
  // measuring once the hero is in the document, without waiting for the rest
  // of the page to parse.
  let scanned = false;
  function check() {
    if (!paper) start();
    if (!measured && (document.querySelector(".hero ~ *") || document.readyState !== "loading")) {
      measured = parsed = true;
      // The hero is whole: it may be painted now (under the paper). Before,
      // a frame could catch it half parsed.
      root.setAttribute("data-hero-parsed", "");
      if (!calm) requestAnimationFrame(() => setTimeout(measure, 0));
    }
    // Every script tag is in the document once it has been parsed.
    if (!scanned && paper && document.readyState !== "loading") {
      scanned = true;
      if (watch) watch.disconnect();
      if (!calm) scripts();
    }
  }
  const watch = document.readyState === "loading" ? new MutationObserver(check) : null;
  if (watch) {
    watch.observe(root, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", check, { once: true });
  }
  check();
})();`;

/**
 * Images ready before they are shown, outside the pre-loader:
 *   window.__images.ready(scopes, { inView, timeout }) fetches and decodes
 *   what those parts of the page paint (only what is on screen, with inView),
 *   resolving when all are decoded or at the timeout. The theme switch waits
 *   on it under the pixel wipe (lib/theme.ts).
 *
 *   The entrance on a repeat visit: on the home page without the pre-loader
 *   (data-settle, set in lib/theme.ts), the first frame is the open sky alone.
 *   The name writes itself from the start, as always. Once the hero's images
 *   and the grain are decoded, and the page's load work has passed (frames are
 *   smooth again), the scene assembles around it as one (data-settle="out"):
 *   the columns close in from the edges, the clouds and the engraving rise
 *   from back to front and the grain settles over them, so nothing arrives
 *   on its own and the motion never starts in a stalled frame. Only opacity
 *   and the individual translate and scale properties animate, on the
 *   .hero-depth wrappers, so the scroll dive and pointer (transform) compose.
 */
const SETTLE_WAIT = 1200;
const CALM_WAIT = 800;
const ENTRANCE = 1800; /* the longest entrance, with its delay */
export const imagesScript = `(() => {
  const root = document.documentElement;
  ${scanFns}
  const probe = new Image();
  probe.src = "${AVIF}";
  const avifOk = probe.decode().then(() => true, () => false);
  function decode(list, timeout) {
    const all = Promise.all(list.map((img) => img.decode().catch(() => {})));
    return Promise.race([all, new Promise((done) => setTimeout(done, timeout))]);
  }
  // The other theme's file for a themed asset (art and grounds are named -day / -night).
  const other = (u) => u.replace(/-(day|night)(?=[-.])/g, (m, t) => (t === "day" ? "-night" : "-day"));
  let held = [];
  function ready(scopes, opts) {
    const o = opts || {};
    const map = o.other ? other : (u) => u;
    return avifOk.then((avif) => {
      const urls = new Set(o.urls || []);
      const imgs = [];
      // Phones: the stable screen height (lib/viewport.ts; window.__vh is set there only).
      const h = window.__vh ? window.__vh.l * 100 : window.innerHeight;
      scopes.forEach((scope) => {
        [scope, ...scope.querySelectorAll("*")].forEach((el) => {
          if (!el.getClientRects().length && el !== scope) return;
          if (o.inView) {
            const r = el.getBoundingClientRect();
            if (r.bottom < 0 || r.top > h) return;
          }
          if (el.tagName === "IMG") {
            if (el.complete && !o.other) return;
            const twin = new Image();
            twin.decoding = "async";
            if (el.srcset) { twin.sizes = el.sizes; twin.srcset = map(el.srcset); }
            twin.src = map(el.getAttribute("src") || "");
            imgs.push(twin);
            return;
          }
          for (const p of [null, "::before", "::after"]) {
            const cs = getComputedStyle(el, p);
            collect(cs.backgroundImage, avif, urls);
            collect(cs.maskImage || cs.webkitMaskImage, avif, urls);
          }
        });
      });
      const list = imgs.concat([...urls].map((u) => {
        const img = new Image();
        img.decoding = "async";
        img.src = map(u);
        return img;
      }));
      // Warmed images are kept, so their decoded frames are still there at the switch.
      if (o.other) held = list;
      return decode(list, o.timeout || 1000);
    });
  }
  // Ready the other theme's images for what is on screen, ahead of a switch.
  function warm() {
    return ready([document.body], { inView: true, other: true, timeout: 3000 });
  }
  window.__images = { ready, warm };

  if (!root.hasAttribute("data-settle")) return;
  let done = false;
  function out() {
    if (done || !root.hasAttribute("data-settle")) return;
    done = true;
    clearTimeout(cap);
    root.setAttribute("data-settle", "out");
    setTimeout(() => root.removeAttribute("data-settle"), ${ENTRANCE + 100});
  }
  // Never held for long, whatever the network does.
  const cap = setTimeout(out, ${SETTLE_WAIT + CALM_WAIT});
  // Two smooth frames in a row (or at most CALM_WAIT): start on a quiet frame.
  function calm() {
    return new Promise((done) => {
      const from = performance.now();
      let last = from, smooth = 0;
      const tick = (t) => {
        smooth = t - last < 24 ? smooth + 1 : 0;
        last = t;
        if (smooth >= 2 || t - from > ${CALM_WAIT}) done();
        else requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  function go() {
    root.setAttribute("data-grain", "");
    const pending = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .filter((l) => !l.sheet)
      .map((l) => new Promise((ok) => { l.addEventListener("load", ok, { once: true }); l.addEventListener("error", ok, { once: true }); }));
    Promise.all(pending)
      .then(() => new Promise((ok) => requestAnimationFrame(ok)))
      .then(() => ready([...document.querySelectorAll(".hero")], { urls: ["${GRAIN}"], timeout: ${SETTLE_WAIT} }))
      .then(calm)
      .then(out);
  }
  // Once the hero has been parsed (what follows it exists), not at DOMContentLoaded.
  let started = false;
  function check() {
    if (started || !(document.querySelector(".hero ~ *") || document.readyState !== "loading")) return;
    started = true;
    if (watch) watch.disconnect();
    go();
  }
  const watch = document.readyState === "loading" ? new MutationObserver(check) : null;
  if (watch) {
    watch.observe(root, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", check, { once: true });
  }
  check();
})();`;

/**
 * The CSS inline in <head>: the repeat visit's settle (imagesScript), then the
 * paper. The hold names .section (every part of the home page below the hero
 * is one) and li: a selector ending in a bare :nth-child() has nothing for
 * the browser to key on, so each step of the release restyled the whole page
 * rather than the part coming back.
 *
 * The paper is fixed, 100lvh tall, so a phone's sliding bars never resize or
 * move it, and the wreath sits a little above the middle of the small
 * viewport (--vh-s, lib/viewport.ts: a fixed length on phones), so it never
 * moves either. The wreath is 168 px on phones and 216 px on large screens
 * (--ink-z scales it alone: the counter, its gap below the stem ends, the
 * star's size and the stroke stay as they were), the stroke 1.25 px on both;
 * the star is the wordmark's (Sparkle.tsx).
 * Colours are fixed (no system colour scheme reaches them): the hero's
 * palest sky tone and the site's cobalt, by Day; the Night sky's top and its
 * pale blue, by Night.
 */
export const loaderCss = `
html[data-settle="in"] :is(.hero .hero-depth,.grain){opacity:.001}
html[data-settle="in"] .hero-col::before{opacity:.001}
html[data-settle] .grain{transition:opacity 1s ease .25s}
html[data-settle="out"] .hero .hero-depth{animation:hero-enter var(--en-t,1500ms) cubic-bezier(.25,.75,.3,1) var(--en-d,0ms) both}
html[data-settle="out"] .hero :is(.hero-far,.hero-mid) .hero-depth{--en-y:3svh}
html[data-settle="out"] .hero-birds .hero-depth{--en-y:2svh;--en-d:250ms}
html[data-settle="out"] .hero-bank-1 .hero-depth{--en-y:9svh;--en-d:60ms}
html[data-settle="out"] .hero-ground .hero-depth{--en-y:11svh;--en-d:120ms}
html[data-settle="out"] .hero-bank-2 .hero-depth{--en-y:14svh;--en-d:180ms}
html[data-settle="out"] .hero-bank-3 .hero-depth{--en-y:18svh;--en-d:240ms}
html[data-settle="out"] .hero-col .hero-depth{animation-name:hero-enter-col;--en-t:1600ms}
html[data-settle="out"] .hero-col::before{animation:hero-enter 1600ms cubic-bezier(.25,.75,.3,1) both;--en-y:0px}
html[data-settle="out"] .hero-col-r .hero-depth{--en-x:5vw}
@keyframes hero-enter{from{opacity:.001;translate:0 var(--en-y,4svh)}}
@keyframes hero-enter-col{from{opacity:.001;translate:var(--en-x,-5vw) 0;scale:1.04}}
html:is([data-loading],[data-hold]){overflow:hidden;scrollbar-gutter:stable}
html[data-loading]{background:#f6f5f1}
html[data-loading][data-theme="night"]{background:#0d1330}
html[data-loading="in"]:not([data-hero-parsed]) .hero{display:none}
html[data-loading="in"] :is(.grain,.contours){visibility:hidden}
html[data-loading] :is(.hero-cloud,.bank-art,.bird,.bird-wing,.grain,.contours-field){animation-play-state:paused}
html[data-hold] .colophon,${Array.from({ length: HOLD_STEPS }, (_, n) => [
  `html[data-hold="${n}"] .home>.section:nth-child(n+${n + 2})`,
  `html[data-hold="${n}+"] .home>.section:nth-child(n+${n + 3})`,
  `html[data-hold="${n}+"] .home>.section:nth-child(${n + 2}) li:nth-child(n+${HOLD_SPLIT})`,
].join(",")).join(",")}{display:none}
.ink{display:none}
html[data-loading] .ink{
  --ink-paper:#f6f5f1;--ink:#3752be;--ink-grain:.055;--ink-s:.7778;--ink-z:1.2;
  --ink-c:calc(46 * var(--vh-s,1svh));
  position:fixed;top:0;left:0;z-index:300;display:block;width:100%;height:100vh;height:100lvh;
  background:var(--ink-paper);color-scheme:only light;
  overflow:hidden;contain:strict;touch-action:none;overscroll-behavior:none
}
html[data-loading][data-theme="night"] .ink{--ink-paper:#0d1330;--ink:#c9d8ff;--ink-grain:.05}
.ink::before{
  content:"";position:absolute;inset:0;pointer-events:none;opacity:var(--ink-grain);image-rendering:pixelated;
  background:url("${GRAIN}") 0 0/768px 512px repeat
}
.ink-mark{position:absolute;left:50%;top:var(--ink-c);width:calc(180px * var(--ink-s) * var(--ink-z));height:calc(180px * var(--ink-s) * var(--ink-z));translate:-50% -50%}
.ink-wreath{display:block;width:100%;height:100%;overflow:visible}
.ink-wreath path{
  stroke:var(--ink);stroke-width:calc(1.25px / (var(--ink-s) * var(--ink-z)));stroke-linecap:round;stroke-linejoin:round;
  stroke-dasharray:1 2;stroke-dashoffset:1;visibility:hidden
}
.ink-star{position:absolute;left:calc(50% - 6.1% / var(--ink-z));top:calc(47.8% - 6.1% / var(--ink-z));width:calc(12.2% / var(--ink-z));height:calc(12.2% / var(--ink-z));fill:var(--ink);opacity:0;transform:scale(.6)}
.ink[data-star] .ink-star{animation:ink-star ${STAR}ms cubic-bezier(.22,.8,.3,1) both}
@keyframes ink-star{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
.ink-count{
  position:absolute;left:0;right:0;top:calc(var(--ink-c) + 77px * var(--ink-s) * var(--ink-z) + 13px * var(--ink-s) + 18px);text-align:center;
  color:var(--ink);font:400 calc(12px * var(--ink-s) + 2px)/1 var(--font-newsreader),Georgia,serif;
  letter-spacing:.14em;text-indent:.14em;font-variant-numeric:lining-nums tabular-nums;
  counter-reset:ink var(--ink-n,0)
}
.ink-count::after{content:counter(ink,decimal-leading-zero)}
.ink[data-leaving]{animation:ink-away ${DISSOLVE}ms cubic-bezier(.65,0,.35,1) ${FADE}ms both}
.ink[data-leaving] .ink-mark{animation:ink-away ${FADE}ms cubic-bezier(.65,0,.35,1) both}
.ink[data-leaving] .ink-count{animation:ink-away 200ms cubic-bezier(.65,0,.35,1) both}
@keyframes ink-away{to{opacity:0}}
@media (prefers-reduced-motion:reduce){
  .ink-wreath path{stroke-dashoffset:0;visibility:visible}
  .ink-star{opacity:1;transform:none}
  .ink[data-star] .ink-star{animation:none}
  .ink[data-leaving]{animation:ink-away ${CALM_FADE}ms ease both}
  .ink[data-leaving] :is(.ink-mark,.ink-count){animation:none}
}
@media (min-width:700px) and (min-height:620px){html[data-loading] .ink{--ink-s:1}}
@media (pointer:coarse) and (max-width:900px){
  html[data-settle="out"] .hero .hero-depth{--en-y:calc(4 * var(--vh-s))}
  html[data-settle="out"] .hero :is(.hero-far,.hero-mid) .hero-depth{--en-y:calc(3 * var(--vh-s))}
  html[data-settle="out"] .hero-birds .hero-depth{--en-y:calc(2 * var(--vh-s))}
  html[data-settle="out"] .hero-bank-1 .hero-depth{--en-y:calc(9 * var(--vh-s))}
  html[data-settle="out"] .hero-ground .hero-depth{--en-y:calc(11 * var(--vh-s))}
  html[data-settle="out"] .hero-bank-2 .hero-depth{--en-y:calc(14 * var(--vh-s))}
  html[data-settle="out"] .hero-bank-3 .hero-depth{--en-y:calc(18 * var(--vh-s))}
}
`.replace(/\n\s*/g, "");
