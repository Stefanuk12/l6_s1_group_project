#!/usr/bin/env node
// Renders slides to video/<name>.mp4 (the animation, then a short hold) and
// png/<name>.png (the finished frame).
//
//   nix shell nixpkgs#chromium nixpkgs#ffmpeg -c node render.mjs [slide.html ...]
//
// Frames render in parallel across browsers (JOBS=n, default up to 24):
// each slide is split into chunks of frames so even one slide uses every core.
// Each slide is framed with a face cam space; FACECAM=0 renders it full size.
//
// Each frame is captured by pausing the page's CSS animations at an exact
// time, so the output is identical on every run.
import { spawn, execFileSync } from "node:child_process"
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { availableParallelism, tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const FPS = 30
const HOLD_MS = 1500 // still time after the last animation finishes
const WIDTH = 1920
const HEIGHT = 1080

const here = dirname(fileURLToPath(import.meta.url))
const slides = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(here)
      .filter((f) => f.endsWith(".html"))
      .sort()

// Work out where each slide sits in its section. The progress bar is one
// bar for the whole video, split into a segment per section (sized by the
// section's length); the current section's segment fills as the slide plays.
const sectionSpan = new Map()
const previousHeader = new Map()
let sections = []
{
  const all = readdirSync(here)
    .filter((f) => f.endsWith(".html"))
    .sort()
  const info = all.map((file) => {
    const html = readFileSync(join(here, file), "utf8")
    return {
      file,
      section: html.match(/class="section">([^<]*)</)?.[1].trim() ?? file,
      seconds: Number(html.match(/data-duration="([\d.]+)"/)?.[1] ?? 0),
      header: Object.fromEntries(
        ["number", "name", "role", "section"].map((k) => [k, html.match(new RegExp(`class="${k}">([^<]*)<`))?.[1].trim() ?? ""]),
      ),
    }
  })
  info.forEach((slide, i) => i && previousHeader.set(slide.file, info[i - 1].header))
  const totals = new Map()
  for (const { section, seconds } of info) totals.set(section, (totals.get(section) ?? 0) + seconds)
  const elapsed = new Map()
  for (const { file, section, seconds } of info) {
    const total = totals.get(section) || 1
    const start = elapsed.get(section) ?? 0
    sectionSpan.set(file, { section, from: start / total, to: (start + seconds) / total })
    elapsed.set(section, start + seconds)
  }
  sections = [...totals].map(([name, seconds]) => ({ name, seconds }))
}

mkdirSync(join(here, "png"), { recursive: true })
mkdirSync(join(here, "video"), { recursive: true })

// Work is shared between JOBS headless Chromiums (separate browsers, so no
// tab is throttled as a background tab). Each slide is cut into chunks of
// CHUNK frames, and any browser can take any chunk.
const JOBS = Math.max(1, Number(process.env.JOBS) || Math.min(24, availableParallelism()))
const CHUNK = 45
const profile = mkdtempSync(join(tmpdir(), "slides-render-"))

async function launch() {
  const dir = mkdtempSync(join(profile, "chromium-"))
  const chromium = spawn("chromium", [
    "--headless=new",
    "--no-sandbox",
    "--hide-scrollbars",
    "--remote-debugging-port=0",
    `--user-data-dir=${dir}`,
    "about:blank",
  ])

  const wsUrl = await new Promise((resolve, reject) => {
    let log = ""
    chromium.stderr.on("data", (chunk) => {
      log += chunk
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/)
      if (match) resolve(match[1])
    })
    chromium.on("exit", () => reject(new Error("chromium exited early:\n" + log)))
  })

  const ws = new WebSocket(wsUrl)
  await new Promise((resolve) => ws.addEventListener("open", resolve))

  let nextId = 0
  const pending = new Map()
  const listeners = new Set()
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(event.data)
    if (message.id !== undefined) {
      const { resolve, reject } = pending.get(message.id)
      pending.delete(message.id)
      message.error ? reject(new Error(message.error.message)) : resolve(message.result)
    } else {
      for (const listener of listeners) listener(message)
    }
  })

  function send(method, params = {}, sessionId) {
    const id = ++nextId
    ws.send(JSON.stringify({ id, method, params, sessionId }))
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }))
  }

  function waitForEvent(method, sessionId) {
    return new Promise((resolve) => {
      const listener = (message) => {
        if (message.method === method && message.sessionId === sessionId) {
          listeners.delete(listener)
          resolve(message.params)
        }
      }
      listeners.add(listener)
    })
  }

  const { targetId } = await send("Target.createTarget", { url: "about:blank" })
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true })
  await send("Page.enable", {}, sessionId)
  await send(
    "Emulation.setDeviceMetricsOverride",
    { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false },
    sessionId,
  )

  async function close() {
    ws.close()
    chromium.kill()
    await new Promise((resolve) => chromium.on("exit", resolve))
  }

  return { send, waitForEvent, sessionId, close }
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "inherit"] })
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`${command} exited ${code}`))))
  })
}

// Load a slide in a browser (reusing it if that browser already has it open)
// and pause its animations; returns helpers to seek and capture frames.
async function open(browser, slide) {
  if (browser.slide === slide) return browser.page
  const { send, waitForEvent, sessionId } = browser

  async function evaluate(expression) {
    const { result, exceptionDetails } = await send(
      "Runtime.evaluate",
      { expression, awaitPromise: true, returnByValue: true },
      sessionId,
    )
    if (exceptionDetails) throw new Error(exceptionDetails.text)
    return result.value
  }

  async function screenshot(path) {
    const { data } = await send("Page.captureScreenshot", { format: "png", optimizeForSpeed: true }, sessionId)
    writeFileSync(path, Buffer.from(data, "base64"))
  }

  const loaded = waitForEvent("Page.loadEventFired", sessionId)
  await send("Page.navigate", { url: pathToFileURL(join(here, slide)).href }, sessionId)
  await loaded

  const span = sectionSpan.get(slide) ?? { section: null, from: 0, to: 1 }
  const current = sections.findIndex((s) => s.name === span.section)
  const segments = sections.map((s, i) => {
    const [from, to] = i < current ? [1, 1] : i > current ? [0, 0] : [span.from, span.to]
    // On a section's first slide the active pill hands over from the last one.
    const opening = span.from === 0
    const cls = i === current ? (opening ? " current enter" : " current") : opening && i === current - 1 ? " leave" : ""
    return `<div class="seg${cls}" style="flex-grow: ${s.seconds}; --from: ${from}; --to: ${to}"></div>`
  })
  await evaluate(`document.querySelector(".progress").innerHTML = ${JSON.stringify(segments.join(""))};
    document.body.classList.toggle("facecam", ${process.env.FACECAM !== "0"});`)

  // The header carries on from the previous slide. Within a section only the
  // number changes; on a new section the pill's whole contents and the
  // section name change. Each changed part holds its old and new contents
  // (.was, .now); the pill also gets its old and new widths (--w0, --w1).
  const before = previousHeader.get(slide)
  if (before)
    await evaluate(`(() => {
      const before = ${JSON.stringify(before)};
      const p = document.querySelector(".presenter");
      if (!p) return;
      const text = (k) => p.querySelector("." + k)?.textContent.trim() ?? "";
      const scale = document.body.classList.contains("facecam") ? 0.75 : 1;
      const swap = (el, oldHTML) => {
        const newHTML = el.innerHTML;
        el.classList.add("swap");
        el.innerHTML = '<span class="was">' + oldHTML + '</span><span class="now">' + newHTML + "</span>";
      };
      const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      if (text("section") !== before.section || text("name") !== before.name) {
        document.body.classList.add("header-swap", "new-section");
        const pill = p.querySelector(".pill");
        const w1 = pill.getBoundingClientRect().width / scale;
        const newHTML = pill.innerHTML;
        const oldHTML = ["number", "name", "role"].map((k) => '<span class="' + k + '">' + esc(before[k]) + "</span>").join("");
        pill.innerHTML = oldHTML;
        const w0 = pill.getBoundingClientRect().width / scale;
        pill.innerHTML = newHTML;
        swap(pill, oldHTML);
        pill.style.setProperty("--w0", w0 + "px");
        pill.style.setProperty("--w1", w1 + "px");
        swap(p.querySelector(".section"), esc(before.section));
      } else if (text("number") !== before.number) {
        document.body.classList.add("header-swap");
        swap(p.querySelector(".number"), esc(before.number));
      }
    })()`)

  // Pause every animation and find out when the last one ends.
  const endMs = await evaluate(`(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
    await Promise.all([...document.querySelectorAll("video")].map((v) =>
      v.readyState >= 2 ? null : new Promise((r) => v.addEventListener("loadeddata", r, { once: true }))));
    const animations = document.getAnimations();
    animations.forEach((a) => a.pause());
    return Math.max(0, ...animations.map((a) => a.effect.getComputedTiming().endTime));
  })()`)
  // A slide can fix its own length with <body data-duration="seconds">.
  const fixedMs = Number(await evaluate("document.body.dataset.duration || 0")) * 1000

  const seek = (ms) =>
    evaluate(`(async () => {
      document.getAnimations().forEach((a) => (a.currentTime = ${ms}));
      // Videos start at their data-start (seconds into the slide) and play
      // at data-rate times normal speed (default 1).
      await Promise.all([...document.querySelectorAll("video")].map((v) => {
        const t = Math.min(Math.max(0, (${ms} / 1000 - Number(v.dataset.start || 0)) * Number(v.dataset.rate || 1)), v.duration - 0.001);
        if (Math.abs(v.currentTime - t) < 0.0005) return null;
        return new Promise((r) => { v.addEventListener("seeked", r, { once: true }); v.currentTime = t; });
      }));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    })()`)

  browser.slide = slide
  browser.page = { seek, screenshot, endMs, fixedMs }
  return browser.page
}

function encode(name, frames, total) {
  return run("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-framerate",
    String(FPS),
    "-i",
    join(frames, "%05d.png"),
    "-c:v",
    "libx264",
    "-crf",
    "14",
    "-preset",
    "slow",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    join(here, "video", name + ".mp4"),
  ]).then(() => {
    rmSync(frames, { recursive: true })
    console.log(`video/${name}.mp4  ${(total / FPS).toFixed(1)}s (${total} frames)`)
  })
}

// Run tasks on the browsers, each browser taking the next task when free.
async function pool(browsers, tasks) {
  const queue = [...tasks]
  await Promise.all(
    browsers.map(async (browser) => {
      for (let task; (task = queue.shift()); ) await task(browser)
    }),
  )
}

const browsers = await Promise.all(Array.from({ length: JOBS }, launch))
const encodes = []
try {
  // 1. Load each slide once: take its still and work out its frame count.
  const jobs = []
  await pool(
    browsers,
    slides.map((slide) => async (browser) => {
      const name = slide.replace(/\.html$/, "")
      const { seek, screenshot, endMs, fixedMs } = await open(browser, slide)
      // The still shows the slide just before its fade-out.
      await seek(fixedMs ? fixedMs - 700 : endMs)
      await screenshot(join(here, "png", name + ".png"))
      console.log(`png/${name}.png`)
      if (!(endMs > 0)) return
      const total = Math.round(((fixedMs || endMs + HOLD_MS) / 1000) * FPS)
      jobs.push({ slide, name, total, frames: mkdtempSync(join(tmpdir(), "slides-frames-")), left: Math.ceil(total / CHUNK) })
    }),
  )

  // 2. Capture every slide's frames in chunks; encode a slide once its last
  //    chunk is in.
  const chunks = jobs.flatMap((job) =>
    Array.from({ length: job.left }, (_, c) => async (browser) => {
      const { seek, screenshot } = await open(browser, job.slide)
      for (let frame = c * CHUNK; frame < Math.min(job.total, (c + 1) * CHUNK); frame++) {
        await seek((frame / FPS) * 1000)
        await screenshot(join(job.frames, String(frame).padStart(5, "0") + ".png"))
      }
      if (--job.left === 0) encodes.push(encode(job.name, job.frames, job.total))
    }),
  )
  await pool(browsers, chunks)
} finally {
  await Promise.all(browsers.map((browser) => browser.close()))
}
await Promise.all(encodes)

// Stitch every slide clip, in filename order, into one render.mp4.
const clips = readdirSync(join(here, "video"))
  .filter((f) => f.endsWith(".mp4"))
  .sort()
if (clips.length) {
  const list = join(profile, "clips.txt")
  writeFileSync(list, clips.map((f) => `file '${join(here, "video", f)}'`).join("\n"))
  execFileSync("ffmpeg", [
    "-v",
    "error",
    "-y",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    list,
    "-c",
    "copy",
    "-movflags",
    "+faststart",
    join(here, "render.mp4"),
  ])
  console.log(`render.mp4  ${clips.length} slides`)
}

rmSync(profile, { recursive: true, force: true })
