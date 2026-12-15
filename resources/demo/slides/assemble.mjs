// Reassemble existing slide clips without launching Chromium:
//   nix shell nixpkgs#ffmpeg -c node assemble.mjs
// Cuts and captions in presenters.json are seconds into the original recording.
// Each cut starts a slide; the final cut is the recording's out point.
// Optional pauses are silent intervals to remove, also in source seconds.
import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import presenters from "./presenters.json" with { type: "json" }

const here = import.meta.dirname
const fps = 30
const frame = (seconds) => Math.round(seconds * fps)
const clips = readdirSync(join(here, "video"))
  .filter((file) => file.endsWith(".mp4"))
  .sort()
  .map((file) => {
    const path = join(here, "video", file)
    const frames = Number(execFileSync("ffprobe", [
      "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames", "-of", "csv=p=0", path,
    ]))
    return { number: parseInt(file, 10), path, frames }
  })

function ffmpeg(args, cwd) {
  execFileSync("ffmpeg", ["-v", "error", "-nostdin", ...args], { cwd, stdio: "inherit" })
}

function srt(cues) {
  const time = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace(".", ",")
  return cues.map(([from, to, text], i) => `${i + 1}\n${time(from)} --> ${time(to)}\n${text}\n`).join("\n")
}

function timeline({ cuts, pauses = [] }) {
  // Select the same 30 fps blocks of video and PCM audio. Times within a
  // removed pause map to the join, including slide changes in that pause.
  const start = cuts[0]
  const seconds = (t) => t - start - pauses.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(t, b) - a), 0)
  const skip = pauses.map(([a, b]) => `between(n,${frame(a - start)},${frame(b - start) - 1})`).join("+")
  const keep = `'not(${skip})'`
  return {
    seconds,
    boundaries: cuts.map((t) => frame(seconds(t))),
    videoFilter: skip ? `select=${keep},setpts=N/(${fps}*TB),` : "",
    audioFilter: skip ? `asetnsamples=n=${48000 / fps}:p=0,aselect=${keep},asetpts=N/SR/TB,` : "",
  }
}

function composite(slides, { cuts, cropY, cropWidth }, { boundaries, videoFilter }, recording, output, dir) {
  // Retime the slides, never the speaker. Keep the camera continuous across cuts.
  const filters = slides.map(({ frames }, i) => {
    const target = boundaries[i + 1] - boundaries[i]
    return `[${i}:v]setpts=PTS*${target}/${frames},fps=${fps},tpad=stop_mode=clone:stop=1,trim=end_frame=${target}[s${i}]`
  })
  const inputs = slides.map((_, i) => `[s${i}]`).join("")
  filters.push(`${inputs}concat=n=${slides.length}:v=1:a=0[deck]`)

  // Inside the 2px border of body.facecam::after. Generate one rounded alpha
  // mask and reuse it for the whole recording. cropY selects the headroom.
  // OBS can centre a portrait feed on a wider canvas with black side bars.
  const portrait = cropWidth ? `crop=${cropWidth}:ih,` : ""
  filters.push(
    `[${slides.length}:v]fps=${fps},${videoFilter}${portrait}scale=380:-2,crop=380:508:0:(ih-oh)*${cropY},setsar=1[cam]`,
    `nullsrc=s=380x508:r=${fps},trim=end_frame=1,format=gray,geq=lum='255*clip(22.5-hypot(max(abs(X-189.5)-168,0),max(abs(Y-253.5)-232,0)),0,1)'[mask]`,
    "[cam][mask]alphamerge[portrait]",
    // libass truncates fractional milliseconds. Round at the subtitle filter
    // only, so a cue on a frame boundary isn't displayed one frame late.
    "[deck][portrait]overlay=x=1506:y=286,settb=AVTB,setpts=PTS+500," +
    "subtitles=section.srt:fontsdir=fonts:force_style='FontName=Inter,Fontsize=14,Bold=1," +
    "MarginV=4,Outline=0.4,OutlineColour=&H00151F0A,Shadow=0',setpts=PTS-500[out]",
  )
  ffmpeg([
    ...slides.flatMap(({ path }) => ["-i", path]),
    "-ss", String(cuts[0]), "-i", recording,
    "-filter_complex", filters.join(";"), "-map", "[out]", "-r", String(fps),
    "-frames:v", String(boundaries.at(-1)),
    "-c:v", "libx264", "-crf", "14", "-pix_fmt", "yuv420p", output,
  ], dir)
}

function cleanSpeech({ gainDb, noiseFloorDb, deEssThreshold, highpassHz = 80, gateThreshold = 0.03 }) {
  // At 48 kHz afftdn delays the signal by 25 ms. Flush the tail and remove
  // the same number of leading samples before applying fades and offsets.
  const delay = 1200
  return [
    `highpass=f=${highpassHz}`,
    `volume=${gainDb}dB`,
    `apad=pad_len=${delay}`,
    `afftdn=nr=10:nf=${noiseFloorDb}:tn=1:gs=6`,
    `atrim=start_sample=${delay}`,
    "asetpts=N/SR/TB",
    // Attenuate room tone by at most 12 dB rather than muting quiet words.
    `agate=threshold=${gateThreshold}:ratio=1.9:range=0.25:attack=2:release=105`,
    "acompressor=threshold=0.28:ratio=1.7:attack=8:release=130:makeup=1.15",
    "alimiter=limit=0.72:level=false:latency=1",
    // De-ess only when the 6.5 kHz detector hears a strong consonant.
    "adynamicequalizer=mode=cutabove:dfrequency=6500:dqfactor=1.8:tfrequency=5900:tqfactor=0.75" +
      `:threshold=${deEssThreshold}:ratio=1.2:range=8:attack=1:release=22`,
  ].join(",")
}

function assemble(dir) {
  mkdirSync(join(dir, "fonts"))
  copyFileSync(join(here, "assets", "inter.woff2"), join(dir, "fonts", "inter.woff2"))
  const video = []
  const audio = []
  const filters = []
  const subtitles = []
  let elapsed = 0
  for (let i = 0; i < clips.length;) {
    const clip = clips[i]
    const speaker = presenters.find((p) => p.firstSlide === clip.number)
    const count = speaker ? speaker.cuts.length - 1 : 0
    if (process.env.FACECAM === "0" || !speaker || clips[i + count - 1]?.number !== clip.number + count - 1) {
      video.push(clip.path)
      elapsed += clip.frames
      i++
      continue
    }

    const { cuts, name, captions } = speaker
    const recording = join(here, "../content/videos", speaker.file)
    if (!existsSync(recording)) throw new Error(`Missing recording for ${name}: ${recording}`)
    const start = cuts[0]
    const edit = timeline(speaker)
    const length = edit.boundaries.at(-1)
    const output = join(dir, `${clip.number}-${name}.mp4`)
    console.log(`${name}: slides ${clip.number}–${clip.number + count - 1}, ${length / fps}s`)
    const cues = captions.map(([from, to, text]) => [edit.seconds(from), edit.seconds(to), text])
    writeFileSync(join(dir, "section.srt"), srt(cues))
    composite(clips.slice(i, i + count), speaker, edit, recording, output, dir)
    video.push(output)

    // Use the same in point and frame clock for picture, sound and subtitles.
    const n = filters.length + 1
    audio.push("-ss", String(start), "-t", String(cuts.at(-1) - start), "-i", recording)
    filters.push(
      `[${n}:a]aresample=48000,aformat=channel_layouts=mono,${edit.audioFilter}${cleanSpeech(speaker)},` +
      `afade=t=in:d=0.01,afade=t=out:st=${length / fps - 0.05}:d=0.05,` +
      `adelay=${elapsed * (48000 / fps)}S[a${n}]`,
    )
    for (const [from, to, text] of cues) {
      subtitles.push([elapsed / fps + from, elapsed / fps + to, text])
    }
    elapsed += length
    i += count
  }

  const list = join(dir, "clips.txt")
  writeFileSync(list, video.map((path) => `file '${path.replaceAll("'", "'\\''")}'`).join("\n"))
  const inputs = ["-f", "concat", "-safe", "0", "-i", list, ...audio]
  const args = ["-map", "0:v", "-c:v", "copy"]
  const speakers = filters.length
  if (speakers) {
    const tracks = filters.map((_, i) => `[a${i + 1}]`).join("")
    // Once the first track ends, amix can emit frames without timestamps.
    // Clock the continuous mix (including silence) by its output sample count.
    filters.push(`${tracks}amix=inputs=${speakers}:normalize=0,apad=whole_len=${elapsed * (48000 / fps)},asetpts=N/SR/TB[mix]`)
    args.push(
      "-filter_complex", filters.join(";"), "-map", "[mix]", "-c:a", "aac", "-b:a", "192k",
    )
  }
  const movie = join(dir, "render.mp4")
  ffmpeg([...inputs, ...args, "-movflags", "+faststart", movie])
  renameSync(movie, join(here, "render.mp4"))
  // A matching render.srt would make some players show a second copy.
  const standalone = join(here, "captions.srt")
  if (subtitles.length) writeFileSync(standalone, srt(subtitles))
  else rmSync(standalone, { force: true })
  console.log(`render.mp4  ${clips.length} slides, ${elapsed / fps}s, ${subtitles.length} captions`)
}

if (clips.length) {
  const dir = mkdtempSync(join(here, ".assembly-"))
  try {
    assemble(dir)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
