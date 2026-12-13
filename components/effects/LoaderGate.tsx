/**
 * The portico (pre-loader). Two strings for <head> in app/layout.tsx: its CSS
 * and its controller. The browser must open the dialog before React hydrates,
 * including when JS chunks never load (see tests/loader.spec.ts), and React 19
 * refuses to execute <script> tags rendered from components, hence strings.
 *
 * The plate has nothing of its own to load: its CSS is inline, its drawing and
 * its title are inline SVG (the title is Ruigslay cut to outlines), and the
 * skip control uses the system monospace. Its first frame waits only for the
 * page's stylesheets and the hero: everything below the hero is held out of
 * style and layout (data-portico-hold, set with data-loading in lib/theme.ts)
 * until that frame is on screen.
 *
 * It opens only once what the hero and the first scroll need is ready, and the
 * progress line follows that work, by weight:
 *   fonts   15  every face the page lays out, each FontFace as it loads
 *   art     35  each image the hero, About and the overlays paint (CSS
 *                backgrounds and masks, at the candidate the browser picks,
 *                and <img>), fetched and decoded
 *   athena  30  the 3D Athena: the model streamed (bytes), then the canvas
 *                mounted, shaders compiled and the contact shadow baked
 *                (reported by AthenaStage; at once where she stays flat)
 *   motion  20  the scroll layer loaded and set up (reported by MotionLoader)
 * React parts report through window.__portico.report(name, fraction).
 * If that has not finished within DEADLINE the plate opens anyway, and the
 * visitor can skip it at any time.
 */
const DEADLINE = 7000;
/** The grain overlay's texture (app/globals.css). Its element comes last in the page, so it may not be parsed yet when the plate measures. */
const GRAIN = "/images/textures/grain.webp";
/** The doors and the camera (portico.css): the plate is closed after this. */
const EXIT = 1560;

/** A 1 x 1 AVIF: decoding it tells whether image-set() picks the AVIF candidates. */
const AVIF =
  "data:image/avif;base64,AAAAHGZ0eXBhdmlmAAAAAG1pZjFhdmlmbWlhZgAAANZtZXRhAAAAAAAAACFoZGxyAAAAAAAAAABwaWN0AAAAAAAAAAAAAAAAAAAAACJpbG9jAAAAAERAAAEAAQAAAAAA+gABAAAAAAAAAB0AAAAjaWluZgAAAAAAAQAAABVpbmZlAgAAAAABAABhdjAxAAAAAA5waXRtAAAAAAABAAAAVmlwcnAAAAA4aXBjbwAAAAxhdjFDgSACAAAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAABZpcG1hAAAAAAAAAAEAAQOBAgMAAAAlbWRhdBIACgc4AAaQENBpMhAZQmMEwAA0AACQQMkcYIpq";

/**
 * Finding the images a part of the page paints: CSS backgrounds and masks
 * (with their ::before and ::after), at the image-set() candidate the browser
 * picks. Shared by the portico, the settle on a repeat visit and the theme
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

export const porticoScript = `(() => {
  const root = document.documentElement;
  if (root.dataset.loading !== "in") return;
  const WEIGHT = { fonts: 15, art: 35, athena: 30, motion: 20 };
  const got = { fonts: 0, art: 0, athena: 0, motion: 0 };
  let plate = null, opened = false, queued = 0, measured = false;
  function share() {
    let s = 0, w = 0;
    for (const k in WEIGHT) { s += WEIGHT[k] * got[k]; w += WEIGHT[k]; }
    return s / w;
  }
  function paint() { if (plate) plate.style.setProperty("--portico-p", share().toFixed(3)); }
  function report(name, f) {
    if (!(name in got)) return;
    f = Math.max(0, Math.min(1, +f || 0));
    if (f <= got[name]) return;
    got[name] = f;
    paint();
    // Let the line reach its end (a 300 ms transition) before the doors part.
    if (share() > 0.999 && !queued) queued = setTimeout(reveal, 340);
  }
  window.__portico = { report };
  // Bring the rest of the page back as soon as the plate's first frame is out,
  // before any script can measure it (data-portico-hold, below).
  requestAnimationFrame(() => setTimeout(() => root.removeAttribute("data-portico-hold"), 0));

  let exit, calm;
  // Counted from the start of the page, not from when the plate is wired up:
  // on a slow phone the document can take seconds to finish parsing.
  const deadline = setTimeout(reveal, ${DEADLINE});
  function finish() {
    clearTimeout(deadline);
    clearTimeout(exit);
    clearTimeout(queued);
    if (watch) watch.disconnect();
    if (calm) calm.removeEventListener("change", finish);
    window.removeEventListener("pagehide", finish);
    if (plate) {
      plate.removeEventListener("cancel", finish);
      window.removeEventListener("click", onSkip, true);
      if (plate.open) plate.close();
    }
    root.removeAttribute("data-portico-hold");
    root.removeAttribute("data-loading");
    window.dispatchEvent(new Event("loader:done"));
  }
  function reveal() {
    if (opened || root.dataset.loading !== "in") return;
    opened = true;
    clearTimeout(deadline);
    // Leave the top layer now, while nothing moves and the page is still held:
    // closing a modal changes the inertness of the whole document, a full
    // style pass that would otherwise land as the visitor starts to scroll.
    // The CSS keeps the plate on screen through the exit.
    if (plate && plate.open) plate.close();
    root.dataset.loading = "out";
    exit = setTimeout(finish, ${EXIT});
  }

${scanFns}
  function art(avif) {
    // About comes into view on the first scroll: load its artwork now, and the grain.
    // Flags on <html> only (app/sections.css): React hydrates the rest, and must find it as served.
    root.setAttribute("data-about-art", "");
    root.setAttribute("data-grain", "");
    const urls = new Set(["${GRAIN}"]);
    const imgs = [];
    document.querySelectorAll(".hero, #about, .grain, .contours").forEach((scope) => {
      [scope, ...scope.querySelectorAll("*")].forEach((el) => {
        if (!el.getClientRects().length && el !== scope) return;
        if (el.tagName === "IMG") {
          // A twin with the same candidates fetches and decodes the file the
          // <img> will use, without touching the <img> React hydrates.
          const twin = new Image();
          twin.decoding = "async";
          if (el.srcset) { twin.sizes = el.sizes; twin.srcset = el.srcset; }
          twin.src = el.getAttribute("src") || "";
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
      img.src = u;
      return img;
    }));
    let n = 0;
    const tick = () => window.__portico.report("art", ++n / list.length);
    if (!list.length) window.__portico.report("art", 1);
    list.forEach((img) => img.decode().then(tick, tick));
  }
  function fonts() {
    if (!document.fonts) return report("fonts", 1);
    void document.body.offsetWidth; // lay the page out, so every face in use starts loading
    const faces = [];
    document.fonts.forEach((f) => { if (f.status !== "unloaded") faces.push(f); });
    let n = 0;
    const tick = () => window.__portico.report("fonts", ++n / (faces.length + 1));
    faces.forEach((f) => f.loaded.then(tick, tick));
    document.fonts.ready.then(() => window.__portico.report("fonts", 1));
  }
  function measure() {
    if (opened) return;
    root.removeAttribute("data-portico-hold");
    const pending = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .filter((l) => !l.sheet)
      .map((l) => new Promise((done) => { l.addEventListener("load", done, { once: true }); l.addEventListener("error", done, { once: true }); }));
    const probe = new Image();
    probe.src = "${AVIF}";
    const avif = probe.decode().then(() => true, () => false);
    Promise.all(pending).then(() => requestAnimationFrame(() => {
      fonts();
      avif.then(art);
    }));
  }

  function onSkip(e) {
    if (e.target.closest && e.target.closest(".portico-skip")) finish();
  }
  function start() {
    // Only once the parser has inserted the whole plate (the skip control is its last child),
    // so showModal can focus it.
    if (!document.querySelector(".loader .portico-skip")) return;
    plate = document.querySelector(".loader");
    if (plate.dataset.portico === "1") return;
    plate.dataset.portico = "1";
    calm = matchMedia("(prefers-reduced-motion: reduce)");
    paint();
    try {
      if (root.dataset.loading === "in" && !plate.open) plate.showModal();
      // On window, in the capture phase: before React hydrates, its listener on
      // the document stops early clicks to replay them to React alone, so a
      // listener on the plate would never hear a skip.
      window.addEventListener("click", onSkip, true);
      plate.addEventListener("cancel", finish);
      calm.addEventListener("change", finish);
      window.addEventListener("pagehide", finish);
      if (calm.matches) finish();
    } catch { finish(); }
  }
  // Wire the plate up as soon as the parser has inserted it, and start
  // measuring once About (what the first scroll reaches) is in the document,
  // without waiting for the rest of the page to parse.
  function check() {
    if (!plate) start();
    if (plate && !measured && (document.querySelector("#about ~ *") || document.readyState !== "loading")) {
      measured = true;
      if (watch) watch.disconnect();
      // The plate's first frame lays out only the hero; the rest of the page
      // follows straight after (data-portico-hold, below).
      requestAnimationFrame(() => setTimeout(measure, 0));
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
 * Images ready before they are shown, outside the portico:
 *   window.__images.ready(scopes, { inView, timeout }) fetches and decodes
 *   what those parts of the page paint (only what is on screen, with inView),
 *   resolving when all are decoded or at the timeout. The theme switch waits
 *   on it under the pixel wipe (lib/theme.ts).
 *
 *   The entrance on a repeat visit: on the home page without the portico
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
      const h = window.innerHeight;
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
 * The plate's own CSS, inline in <head>. The page-side half of the entrance
 * (the hero held until the doors part) stays in app/portico.css.
 */
export const porticoCss = `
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
html[data-loading]{overflow:hidden}
html[data-portico-hold] :is(.home > :not(.hero),.colophon){content-visibility:hidden}
.loader{display:none}
html[data-loading] .loader{
  --plate-paper:#f4f1e9;--plate-ink:#253e80;
  --plate-rule:color-mix(in srgb,var(--plate-ink) 35%,transparent);
  --bay-w:min(58vw,38svh,338px);
  position:fixed;inset:0;display:block;width:100%;height:100%;max-width:none;max-height:none;
  padding:0;margin:0;border:0;overflow:hidden;background:transparent;color:var(--plate-ink);
  z-index:300;cursor:auto;contain:strict
}
html[data-theme="night"] .loader{--plate-paper:#121c37;--plate-ink:#d3ddff}
.loader::backdrop{background:transparent}
.portico-camera{
  position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;transform-origin:50% 49%;
  --bay-half-w:calc(var(--bay-w) / 2);--bay-half-h:calc(var(--bay-w) * 97 / 292);
  --paper-fill:linear-gradient(var(--plate-paper),var(--plate-paper));
  background:
    var(--paper-fill) top/100% calc(50% - var(--bay-half-h) + .5px) no-repeat,
    var(--paper-fill) bottom/100% calc(50% - var(--bay-half-h) + .5px) no-repeat,
    var(--paper-fill) left/calc(50% - var(--bay-half-w) + .5px) 100% no-repeat,
    var(--paper-fill) right/calc(50% - var(--bay-half-w) + .5px) 100% no-repeat;
  will-change:transform,opacity
}
.portico-bay{position:relative;width:var(--bay-w);aspect-ratio:292/194}
.portico-elevation{position:absolute;display:block;width:143.83562%;max-width:none;height:auto;left:-21.91781%;top:-55.6701%;overflow:visible}
.portico-doors{position:absolute;inset:-1px;overflow:hidden}
.portico-leaf{position:absolute;top:0;bottom:0;width:calc(50% + .5px);background:var(--plate-paper)}
.portico-leaf svg{display:block;width:100%;height:100%;max-width:none;fill:none;stroke:currentColor;stroke-width:1;overflow:visible}
.portico-leaf svg *{vector-effect:non-scaling-stroke}
.portico-leaf .portico-bevel{fill:url(#portico-door-hatch);fill-rule:evenodd;stroke:none;opacity:.55}
.portico-leaf .portico-fine{stroke-width:.75;opacity:.7}
.portico-leaf-left{left:0}
.portico-leaf-right{right:0}
.portico-leaf-right svg{transform:scaleX(-1)}
.portico-title{position:absolute;top:calc(100% + clamp(26px,4.4svh,48px));left:50%;translate:-50% 0;display:grid;justify-items:center}
.portico-word{display:block;width:auto;max-width:none;height:clamp(46px,7.6svh,82px);fill:currentColor}
.portico-progress{width:min(106px,34vw);height:2px;margin-top:14px;background:var(--plate-rule);overflow:hidden}
.portico-progress i{
  display:block;height:100%;background:var(--plate-ink);transform-origin:left;
  transform:scaleX(var(--portico-p,0));transition:transform .3s cubic-bezier(.33,1,.68,1)
}
.portico-skip{
  position:absolute;right:clamp(20px,4vw,68px);bottom:max(env(safe-area-inset-bottom),clamp(14px,3svh,36px));
  display:inline-flex;align-items:center;gap:10px;min-height:44px;padding:0;border:0;background:none;color:inherit;cursor:pointer;
  font:500 11px/1.4 ui-monospace,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace;letter-spacing:.12em;text-transform:uppercase
}
.portico-skip span{font:19px/1 Georgia,serif}
.portico-skip::after{content:"";position:absolute;left:0;right:0;bottom:11px;height:1px;background:currentColor;transform:scaleX(0);transform-origin:left;transition:transform .25s ease}
.portico-skip:is(:hover,:focus-visible)::after{transform:scaleX(1)}
.portico-skip:focus-visible{outline:none}
@media (prefers-reduced-motion:no-preference){
  html[data-loading="out"] .portico-leaf{transition:transform 1120ms cubic-bezier(.5,0,.2,1)}
  html[data-loading="out"] .portico-leaf-left{transform:translateX(-101%)}
  html[data-loading="out"] .portico-leaf-right{transform:translateX(101%)}
  html[data-loading="out"] .portico-camera{animation:portico-through 1500ms cubic-bezier(.48,.02,.52,1) both}
  html[data-loading="out"] :is(.portico-title,.portico-skip){animation:portico-ink-away 450ms ease both}
}
@keyframes portico-through{0%{transform:scale(1);opacity:1}38%{opacity:1}100%{transform:scale(2.4);opacity:0}}
@keyframes portico-ink-away{to{opacity:0}}
@media (max-height:480px){
  html[data-loading] .loader{--bay-w:min(45vw,31svh)}
  .portico-title{top:calc(100% + 12px)}
  .portico-word{height:32px}
}
`.replace(/\n\s*/g, "");
