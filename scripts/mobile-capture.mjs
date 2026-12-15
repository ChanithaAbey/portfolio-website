// Mobile capture: the hero's first scroll, the way into the labyrinth and the
// way out, recorded on emulated phones (Playwright WebKit and Chromium), with
// metrics: frame gaps and long tasks (Chromium, at 4x CPU throttle), the sky's
// luminance through the entry, and the hand-over's state step by step.
// Run against a production build (pnpm build && pnpm start), e.g.
//
//   node scripts/mobile-capture.mjs http://localhost:3000 review/mobile/run webkit "iPhone 15" portrait
//   node scripts/mobile-capture.mjs <baseURL> <outDir> <engine> <device> <orientation> [scenarios]
//
// Limits: WebKit headless on Windows draws about one frame a second, so its
// timings mean nothing (use it for what is drawn); Chrome on iOS is WebKit;
// the URL bar is simulated by resizing, which also changes svh (a real phone
// keeps svh fixed). Contact sheets: scripts/contact-sheet.mjs.
//
// engine: webkit | chromium. device: a Playwright device name. orientation: portrait | landscape.
// Scenarios (comma separated, default all): hero, entry, exit.
// Writes <outDir>/<scenario>.webm, <outDir>/<scenario>-NN.png and <outDir>/metrics.json.
import { chromium, webkit, devices } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const [base, outDir, engine, deviceName, orientation = "portrait", only] = process.argv.slice(2);
const scenarios = (only ?? "hero,entry,exit").split(",");
fs.mkdirSync(outDir, { recursive: true });
const type = engine === "webkit" ? webkit : chromium;
let dev = { ...devices[deviceName] };
if (orientation === "landscape") {
  dev = { ...dev, viewport: { width: dev.viewport.height, height: dev.viewport.width } };
  if (dev.screen) dev.screen = { width: dev.screen.height, height: dev.screen.width };
}
const { width: W, height: H } = dev.viewport;
const metrics = { engine, deviceName, orientation, viewport: [W, H] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function open(name, { throttle = 4 } = {}) {
  const browser = await type.launch();
  const ctx = await browser.newContext({ ...dev, recordVideo: { dir: path.join(outDir, `.video-${name}`), size: { width: W, height: H } } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let cdp = null;
  if (engine === "chromium") {
    cdp = await ctx.newCDPSession(page);
    // A mid-range phone: four times slower than this desktop CPU.
    if (throttle > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: throttle });
  }
  return { browser, ctx, page, cdp, errors };
}

async function close(name, { browser, ctx, page, errors }) {
  const video = page.video();
  await ctx.close();
  if (video) {
    const p = await video.path();
    fs.renameSync(p, path.join(outDir, `${name}.webm`));
    fs.rmSync(path.join(outDir, `.video-${name}`), { recursive: true, force: true });
  }
  await browser.close();
  if (errors.length) metrics[`${name}Errors`] = errors;
}

/** Frame gaps, long tasks and layout shifts from now until collect(). */
async function monitor(page) {
  await page.evaluate(() => {
    const m = (window.__m = { frames: [], shifts: [], long: [], scrolls: [], t0: performance.now() });
    const step = (t) => {
      m.frames.push(t);
      m.raf = requestAnimationFrame(step);
    };
    m.raf = requestAnimationFrame(step);
    addEventListener("scroll", () => m.scrolls.push([performance.now(), scrollY]), { passive: true });
    try {
      new PerformanceObserver((l) => l.getEntries().forEach((e) => !e.hadRecentInput && m.shifts.push([e.startTime, e.value]))).observe({ type: "layout-shift", buffered: false });
    } catch {}
    try {
      new PerformanceObserver((l) => l.getEntries().forEach((e) => m.long.push([e.startTime, e.duration]))).observe({ type: "longtask", buffered: false });
    } catch {}
  });
}

async function collect(page) {
  return page.evaluate(() => {
    const m = window.__m;
    cancelAnimationFrame(m.raf);
    const firstScroll = m.scrolls.length ? m.scrolls[0][0] : null;
    const gaps = m.frames.slice(1).map((t, i) => [m.frames[i], t - m.frames[i]]);
    const after = (t0, t1) => gaps.filter(([t]) => t >= t0 && t < t1).map(([, g]) => g);
    const win = firstScroll == null ? [] : after(firstScroll - 50, firstScroll + 1500);
    const all = after(m.t0, Infinity);
    const r = (v) => Math.round(v * 10) / 10;
    return {
      scrollEvents: m.scrolls.length,
      firstSecond: {
        frames: win.length,
        maxGapMs: r(Math.max(0, ...win)),
        over34ms: win.filter((g) => g > 34).length,
        over50ms: win.filter((g) => g > 50).length,
      },
      whole: { frames: all.length, maxGapMs: r(Math.max(0, ...all)), over50ms: all.filter((g) => g > 50).length },
      longTasks: m.long.map(([s, d]) => [r(s - (firstScroll ?? m.t0)), r(d)]),
      cls: r(m.shifts.reduce((a, [, v]) => a + v, 0) * 1000) / 1000,
    };
  });
}

/** A touch drag (Chromium: a real synthesized gesture with fling; WebKit: native scroll steps). */
async function drag(page, cdp, dy, speed, fling = true) {
  if (cdp) {
    // Raw touch points every 16 ms, as a finger sends them (Chromium's
    // synthesized scroll gestures do nothing headless). Long drags are made of
    // several strokes, each lifted and put down again, like a thumb.
    const x = Math.round(W / 2);
    const stroke = Math.min(Math.abs(dy), H * 0.6);
    let left = Math.abs(dy);
    const dir = Math.sign(dy);
    while (left > 0) {
      const len = Math.min(stroke, left);
      const y0 = dir > 0 ? Math.round(H * 0.8) : Math.round(H * 0.2);
      const per = Math.max(2, (speed / 1000) * 16);
      const n = Math.max(2, Math.round(len / per));
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: y0 }] });
      for (let i = 1; i <= n; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: Math.round(y0 - dir * (len * i) / n) }] });
        await sleep(16);
      }
      // A flick lifts while still moving (the browser flings); a drag stops first.
      if (!fling) await sleep(120);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      left -= len;
      if (left > 0) await sleep(fling ? 60 : 200);
    }
  } else {
    await page.evaluate(
      ({ dy, speed, fling }) =>
        new Promise((resolve) => {
          let v = speed / 60; // px per frame at 60 fps
          let left = dy;
          const step = () => {
            const s = Math.sign(left) * Math.min(Math.abs(left), v);
            if (left !== 0) {
              scrollBy(0, s);
              left -= s;
              return requestAnimationFrame(step);
            }
            if (fling && v > 2) {
              scrollBy(0, Math.sign(dy) * v);
              v *= 0.95;
              return requestAnimationFrame(step);
            }
            resolve();
          };
          requestAnimationFrame(step);
        }),
      { dy, speed, fling },
    );
  }
  await sleep(fling ? 900 : 300);
}

async function shot(page, name) {
  const file = path.join(outDir, `${name}.png`);
  await page.screenshot({ path: file });
  return file;
}

/** Mean luminance (0 to 255) of a band of a screenshot, as fractions of its height. */
async function band(file, y0, y1, x0 = 0.1, x1 = 0.9) {
  const img = sharp(file);
  const { width, height } = await img.metadata();
  const { data, info } = await img
    .extract({ left: Math.round(width * x0), top: Math.round(height * y0), width: Math.round(width * (x1 - x0)), height: Math.max(1, Math.round(height * (y1 - y0))) })
    .raw()
    .toBuffer({ resolveWithObject: true });
  let sum = 0;
  for (let i = 0; i < data.length; i += info.channels) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  return Math.round(sum / (data.length / info.channels));
}

async function loadHome(page) {
  await page.goto(base + "/", { waitUntil: "load" });
  await page.waitForFunction(() => !document.documentElement.hasAttribute("data-loading"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForFunction(() => document.documentElement.dataset.motion === "full", null, { timeout: 15000 }).catch(() => {});
}

/** Where the labyrinth's script is (0 to 1), and scroll positions for a progress. */
const LAB = () => {
  const pin = document.querySelector(".lab-pin");
  const stage = document.querySelector(".lab-stage");
  const r = pin.getBoundingClientRect();
  const span = r.height - stage.offsetHeight;
  const top = scrollY + r.top;
  return { top, span, p: span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0 };
};

async function toLab(page, p) {
  const { top, span } = await page.evaluate(LAB);
  const y = Math.round(top + span * p);
  await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
  return y;
}

async function waitScene(page) {
  // Mounted ahead (five and a half screens) and warmed: data-3d once ready.
  await page.waitForFunction(() => document.querySelector(".lab")?.hasAttribute("data-3d"), null, { timeout: 30000 }).catch(() => (metrics.sceneTimeout = true));
}

/* ---------------------------------------------------------------- */

if (scenarios.includes("hero")) {
  // The first scroll on a fresh visit: slow drag down, fast flick, back up, and a pull past the top.
  const s = await open("hero");
  const { page, cdp } = s;
  await loadHome(page);
  await sleep(1200); // a visitor's pause before the first scroll
  await shot(page, "hero-00");
  await monitor(page);
  await drag(page, cdp, Math.round(H * 0.5), 400); // slow drag
  const slow = await collect(page);
  await shot(page, "hero-01");
  await monitor(page);
  await drag(page, cdp, Math.round(H * 1.2), 2600); // fast flick with momentum
  const fast = await collect(page);
  await shot(page, "hero-02");
  await monitor(page);
  await drag(page, cdp, -Math.round(H * 3), 2600); // back up, past the top (rubber band)
  const up = await collect(page);
  await shot(page, "hero-03");
  // The browser bars hiding: the window grows by the toolbar's height mid-scroll.
  await monitor(page);
  const bar = engine === "webkit" ? 83 : 56;
  const before = await page.evaluate(() => [...document.querySelectorAll(".hero-name, .hero-ctas, .about-title")].map((e) => Math.round(e.getBoundingClientRect().top)));
  await page.setViewportSize({ width: W, height: H + bar });
  await sleep(500);
  const afterResize = await page.evaluate(() => [...document.querySelectorAll(".hero-name, .hero-ctas, .about-title")].map((e) => Math.round(e.getBoundingClientRect().top)));
  await drag(page, cdp, Math.round(H * 0.6), 600);
  const bars = await collect(page);
  await page.setViewportSize({ width: W, height: H });
  await shot(page, "hero-04");
  metrics.hero = { slow, fast, up, bars: { ...bars, topsBefore: before, topsAfterResize: afterResize } };
  await close("hero", s);
}

if (scenarios.includes("entry")) {
  // Into the maze: from the doors through the first corridor, in small steps.
  const s = await open("entry", { throttle: 1 });
  const { page } = s;
  await loadHome(page);
  await toLab(page, 0);
  await sleep(300);
  await waitScene(page);
  // Before the scene mounts on a fresh arrival: what the first frames show.
  const steps = [];
  // The doors (0 to 0.063), the walk up to the facade, and through the threshold (0.111 to 0.124).
  const ps = [0, 0.015, 0.03, 0.045, 0.06, 0.07, 0.08, 0.09, 0.1, 0.105, 0.11, 0.113, 0.116, 0.119, 0.122, 0.125, 0.13, 0.14, 0.16, 0.19];
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i];
    await toLab(page, p);
    await sleep(450);
    const f = await shot(page, `entry-${String(i).padStart(2, "0")}`);
    // The sky above the corridor walls: the top tenth of the frame, middle half.
    steps.push({ p: Math.round(p * 1e4) / 1e4, skyLum: await band(f, 0.0, 0.1, 0.25, 0.75), doorsGone: await page.evaluate(() => getComputedStyle(document.querySelector(".lab-door-l")).transform) });
  }
  metrics.entry = steps;
  // A continuous walk in at reading speed, for the video.
  await toLab(page, 0);
  await sleep(600);
  await page.evaluate(
    (H) =>
      new Promise((resolve) => {
        let n = 0;
        const step = () => {
          scrollBy(0, H / 90);
          if (++n < 300) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    H,
  );
  await close("entry", s);
}

if (scenarios.includes("exit")) {
  // The other projects and the way out, in steps; then a continuous scroll for the video.
  const s = await open("exit", { throttle: engine === "chromium" ? 4 : 1 });
  const { page } = s;
  await loadHome(page);
  await toLab(page, 0.8);
  await sleep(300);
  await waitScene(page);
  const { span } = await page.evaluate(LAB);
  const vh = H / 100;
  // Just before the light stage, on whichever script the page runs (phones: longer).
  const extra = await page.evaluate(() => Number(getComputedStyle(document.querySelector(".lab")).getPropertyValue("--lab-extra") || 0));
  const startP = (1190 + extra - 200) / (1190 + extra); // 1190: SCRIPT_VH (lib/labyrinth.ts)
  const stepPx = Math.round(H * 0.1);
  const out = [];
  let y = await toLab(page, startP);
  for (let i = 0; i < 70; i++) {
    await sleep(380);
    const f = await shot(page, `exit-${String(i).padStart(2, "0")}`);
    const st = await page.evaluate(() => {
      const lab = document.querySelector(".lab");
      const stage = document.querySelector(".lab-stage");
      const others = document.querySelector(".lab-others");
      const voy = document.querySelector(".voyage");
      const vr = voy.getBoundingClientRect();
      const title = voy.querySelector(".voy-title")?.getBoundingClientRect();
      const flash = document.querySelector(".lab-flash");
      const pin = document.querySelector(".lab-pin").getBoundingClientRect();
      return {
        scrollY: Math.round(scrollY),
        othersO: Number(getComputedStyle(others).opacity.slice(0, 5)),
        stageO: Number(getComputedStyle(stage).opacity.slice(0, 5)),
        flashO: flash ? Number(getComputedStyle(flash).opacity.slice(0, 5)) : null,
        glowO: flash ? Number(getComputedStyle(flash.querySelector(".lab-flash-glow") ?? flash).opacity.slice(0, 5)) : null,
        tintO: flash?.querySelector(".lab-flash-tint") ? Number(getComputedStyle(flash.querySelector(".lab-flash-tint")).opacity.slice(0, 5)) : null,
        flashPos: flash ? getComputedStyle(flash).position : null,
        voyTop: Math.round(vr.top),
        voyTitleTop: title ? Math.round(title.top) : null,
        out: lab.hasAttribute("data-out"),
        pinBottom: Math.round(pin.bottom),
      };
    });
    st.lum = await band(f, 0.05, 0.95, 0.05, 0.95);
    out.push(st);
    if (st.voyTitleTop != null && st.voyTitleTop < -H) break;
    y += stepPx;
    await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
  }
  metrics.exit = { stepPx, span, vh, extra, steps: out };
  // A fast flick out of the light: two screens in a quarter of a second,
  // screenshots as fast as they come while the stage lifts.
  await toLab(page, 1 - 30 / (1190 + extra));
  await sleep(900);
  const flick = page.evaluate(
    (H) =>
      new Promise((resolve) => {
        let n = 0;
        const step = () => {
          scrollBy(0, H * 0.14);
          if (++n < 15) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    H,
  );
  const flickShots = [];
  const t0 = Date.now();
  for (let i = 0; i < 14; i++) {
    const f = await shot(page, `exit-flick-${String(i).padStart(2, "0")}`);
    const st = await page.evaluate(() => ({
      y: Math.round(scrollY),
      out: document.querySelector(".lab").hasAttribute("data-out"),
      stageO: Number(getComputedStyle(document.querySelector(".lab-stage")).opacity.slice(0, 5)),
      voyTop: Math.round(document.querySelector(".voyage").getBoundingClientRect().top),
    }));
    flickShots.push({ i, ms: Date.now() - t0, lum: await band(f, 0.05, 0.95, 0.05, 0.95), ...st });
  }
  await flick;
  metrics.exitFlick = flickShots;
  await toLab(page, 0.86);
  await sleep(800);
  // Reading speed through the others and out: about a screen every 1.5 s.
  await page.evaluate(
    (H) =>
      new Promise((resolve) => {
        let n = 0;
        const step = () => {
          scrollBy(0, H / 90);
          if (++n < 900) requestAnimationFrame(step);
          else resolve();
        };
        requestAnimationFrame(step);
      }),
    H,
  );
  await close("exit", s);
}

fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(metrics, null, 2));
console.log(JSON.stringify({ hero: metrics.hero && { slow: metrics.hero.slow.firstSecond, fast: metrics.hero.fast.firstSecond, up: metrics.hero.up.firstSecond, cls: [metrics.hero.slow.cls, metrics.hero.fast.cls, metrics.hero.bars.cls], tops: [metrics.hero.bars.topsBefore, metrics.hero.bars.topsAfterResize], long: metrics.hero.slow.longTasks.slice(0, 8) } }, null, 1));
