// Renders a CloudFumes tutorial video from an episode spec.
//   node make.mjs ../ep01-night-shift-lead-agent/video/episode.json
// Voices each chapter (Sarvam with SARVAM_API_KEY, or Gemini with GEMINI_API_KEY; the spec's
// "voice_provider" picks), times each shot to its share
// of the narration, and writes out/<slug>.mp4 and out/<slug>.srt (captions for YouTube).
// MOCK=1 uses a silent placeholder voice, to check the layout without a key.
// FRAME_RANGE=0-300 renders only part; STILLS=120,900 renders single frames to out/.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(HERE, "public");
const OUT = path.join(HERE, "out");
const FPS = 30;
const KEY = process.env.GEMINI_API_KEY || "";
const MOCK = process.env.MOCK === "1";
const API = "https://generativelanguage.googleapis.com/v1beta";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ff = (args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
const seconds = (file) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());

async function api(url, body, tries = 5) {
  for (let i = 1; ; i++) {
    const res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: { "x-goog-api-key": KEY, "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.ok) return res.json();
    const text = (await res.text()).replace(/\s+/g, " ").slice(0, 300);
    if (i >= tries || ![429, 500, 502, 503, 504].includes(res.status)) throw new Error(`Gemini ${res.status}: ${text}`);
    await sleep(6000 * i);
  }
}

let ttsModel = process.env.GEMINI_TTS_MODEL || "";
async function pickTts() {
  if (ttsModel) return ttsModel;
  const names = ((await api(`${API}/models?pageSize=1000`)).models || []).map((m) => m.name.replace(/^models\//, "")).filter((n) => /tts/.test(n));
  names.sort((a, b) => (/flash/.test(b) ? 1 : 0) - (/flash/.test(a) ? 1 : 0) || (/lite/.test(a) ? 1 : 0) - (/lite/.test(b) ? 1 : 0) || b.localeCompare(a, "en", { numeric: true }));
  if (!names.length) throw new Error("No Gemini text-to-speech model for this key");
  ttsModel = names[0];
  console.log(`Voice model: ${ttsModel}`);
  return ttsModel;
}

// Sarvam (Indian English): one request per chapter (a chapter stays under Sarvam's 2,500 characters).
async function sarvamSpeak(text, speaker, wav) {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("SARVAM_API_KEY is not set");
  let res, rate = 48000;
  for (let i = 1; ; i++) {
    res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text, language_code: "en-IN", model: process.env.SARVAM_TTS_MODEL || "bulbul:v3", speaker,
        pace: Number(process.env.SARVAM_PACE || 1.0), temperature: 0.6, speech_sample_rate: rate, output_audio_codec: "wav" }),
    });
    if (res.ok) break;
    const body = (await res.text()).replace(/\s+/g, " ").slice(0, 300);
    if (res.status === 400 && rate !== 24000) { rate = 24000; continue; }
    if (i < 4 && [429, 500, 502, 503, 504].includes(res.status)) { await sleep(5000 * i); continue; }
    throw new Error(`Sarvam ${res.status}: ${body}`);
  }
  const data = await res.json();
  if (!data.audios?.length) throw new Error("Sarvam returned no audio");
  const parts = data.audios.map((a, i) => { const f = `${wav}.${i}.wav`; fs.writeFileSync(f, Buffer.from(a, "base64")); return f; });
  const list = `${wav}.txt`;
  fs.writeFileSync(list, parts.map((f) => `file '${f}'`).join("\n"));
  ff(["-f", "concat", "-safe", "0", "-i", list, "-af",
    "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
    "-ar", "48000", "-ac", "1", wav]);
  for (const f of [...parts, list]) fs.rmSync(f);
}

async function speak(text, voice, direction, wav, provider = "gemini") {
  if (!MOCK && provider === "sarvam") return sarvamSpeak(text, voice, wav);
  if (MOCK) {
    const words = text.split(/\s+/).length;
    ff(["-f", "lavfi", "-i", `anullsrc=r=48000:cl=mono`, "-t", (words / 2.5).toFixed(2), wav]);
    return;
  }
  const model = await pickTts();
  const words = text.split(/\s+/).length;
  for (let take = 1; take <= 3; take++) {
    const res = await api(`${API}/models/${model}:generateContent`, {
      contents: [{ parts: [{ text: `${direction}${text}` }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
    });
    const part = res.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
    if (!part) throw new Error("No audio came back");
    const rate = Number((part.inlineData.mimeType || "").match(/rate=(\d+)/)?.[1] || 24000);
    const pcm = wav + ".pcm";
    fs.writeFileSync(pcm, Buffer.from(part.inlineData.data, "base64"));
    ff(["-f", "s16le", "-ar", String(rate), "-ac", "1", "-i", pcm, "-af",
      "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
      "-ar", "48000", wav]);
    fs.rmSync(pcm);
    const d = seconds(wav);
    // Far longer than the words need usually means the direction was read aloud too.
    if (d <= words / 2.1 + 3 || take === 3) return;
    console.log(`  take ${take} is ${d.toFixed(1)} s for ${words} words; taking it again`);
  }
}

// Rect helpers for screenshots: fractions of the image.
function union(rects) {
  const x = Math.min(...rects.map((r) => r.x)), y = Math.min(...rects.map((r) => r.y));
  const x2 = Math.max(...rects.map((r) => r.x + r.w)), y2 = Math.max(...rects.map((r) => r.y + r.h));
  return { x, y, w: x2 - x, h: y2 - y };
}
function frameRect(r, pad = 0.04) {
  // grow to 16:9 around the centre, with padding, inside the image
  let w = r.w + pad * 2, h = r.h + pad * 2;
  if (w / h > 16 / 9) h = w * 9 / 16; else w = h * 16 / 9;
  w = Math.min(1, Math.max(w, 0.22)); h = Math.min(1, Math.max(h, 0.22));
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  return { x: Math.min(1 - w, Math.max(0, cx - w / 2)), y: Math.min(1 - h, Math.max(0, cy - h / 2)), w, h };
}

const srtTime = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

async function main(specPath) {
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const specDir = path.dirname(path.resolve(specPath));
  const slug = spec.slug;
  const provider = spec.voice_provider || "gemini";
  if (!MOCK && provider === "gemini" && !KEY) throw new Error("GEMINI_API_KEY is not set");
  fs.rmSync(PUBLIC, { recursive: true, force: true });
  fs.mkdirSync(path.join(PUBLIC, "voice"), { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  for (const f of fs.readdirSync(path.join(HERE, "assets"))) fs.copyFileSync(path.join(HERE, "assets", f), path.join(PUBLIC, f));
  const capDir = path.join(specDir, spec.captures || "captures");
  let boxes = {};
  if (fs.existsSync(capDir)) {
    fs.cpSync(capDir, path.join(PUBLIC, "captures"), { recursive: true });
    if (fs.existsSync(path.join(capDir, "boxes.json"))) boxes = JSON.parse(fs.readFileSync(path.join(capDir, "boxes.json"), "utf8"));
  }
  const rectOf = (names) => {
    const rs = names.map((n) => boxes[n]).filter(Boolean);
    if (rs.length !== names.length) console.log(`  warning: no box for ${names.filter((n) => !boxes[n]).join(", ")}`);
    return rs.length ? union(rs) : null;
  };

  const voice = provider === "sarvam" ? spec.sarvam_speaker || "advait" : spec.voice || "Sulafat";
  const direction = spec.direction || "Say in a warm, clear, friendly teaching voice, like explaining to a smart friend, at a natural pace with small pauses between sentences: ";
  const chapters = [], shots = [], srt = [];
  let at = 0;
  for (const [ci, ch] of spec.chapters.entries()) {
    const text = ch.shots.map((s) => (s.say || "").trim()).filter(Boolean).join(" ");
    let dur = 0, audio = null;
    if (text) {
      audio = `voice/ch${String(ci + 1).padStart(2, "0")}.wav`;
      await speak(text, voice, direction, path.join(PUBLIC, audio), provider);
      dur = seconds(path.join(PUBLIC, audio));
      console.log(`chapter ${ci + 1} "${ch.label || ""}": ${dur.toFixed(1)} s`);
    }
    const lead = 0.3, tail = ch.tail ?? 0.7;
    const total = Math.max(dur + lead + tail, ch.shots.reduce((n, s) => n + (s.say ? 0 : s.seconds || 3), 0));
    const sayChars = ch.shots.reduce((n, s) => n + (s.say ? s.say.length : 0), 0);
    const fixed = ch.shots.reduce((n, s) => n + (s.say ? 0 : s.seconds || 3), 0);
    const flexible = Math.max(0, total - fixed);
    const from = Math.round(at * FPS);
    // Share the narration time by words, but give every shot at least 2 seconds on screen.
    const lens = ch.shots.map((s) => (s.say ? flexible * (s.say.length / sayChars) : s.seconds || 3));
    const MIN = 2.0;
    const short = lens.map((l, i) => (ch.shots[i].say && l < MIN ? MIN - l : 0));
    const extra = short.reduce((a, b) => a + b, 0);
    const donors = lens.map((l, i) => (ch.shots[i].say && l > MIN + 1 ? l - MIN : 0));
    const pool = donors.reduce((a, b) => a + b, 0);
    if (extra > 0 && pool > extra) lens.forEach((l, i) => { lens[i] = short[i] ? MIN : l - (donors[i] / pool) * extra; });
    let t = at;
    for (const [si, s] of ch.shots.entries()) {
      const len = lens[si];
      const shot = { ...s, from: Math.round(t * FPS), frames: Math.max(15, Math.round((t + len) * FPS) - Math.round(t * FPS)) };
      if (s.type === "image" && !fs.existsSync(path.join(PUBLIC, "captures", s.src || "-"))) {
        console.log(`  warning: screenshot ${s.src} is missing; showing a title card instead`);
        Object.assign(shot, { type: "title", title: s.caption || s.fallback || "", sub: s.fallback_sub || null });
      } else if (s.type === "image") {
        shot.src = `captures/${s.src}`;
        const z = s.rect ? s.rect : s.zoom ? rectOf(s.zoom) : null;
        const zs = s.zoom_from ? rectOf(s.zoom_from) : null;
        shot.start = zs ? frameRect(zs, s.pad ?? 0.04) : { x: 0, y: 0, w: 1, h: 1 };
        shot.end = z ? frameRect(z, s.pad ?? (s.rect ? 0 : 0.04)) : shot.start;
        shot.highlights = (s.highlight || []).map((n) => boxes[n]).filter(Boolean);
      }
      if (s.say) srt.push({ start: t + lead, end: t + len, text: s.say });
      shots.push(shot);
      t += len;
    }
    chapters.push({ from, frames: Math.round((at + total) * FPS) - from, label: ch.label || null, audio: audio ? audio : null, voiceStart: lead });
    at += total;
  }
  // voice starts a moment into each chapter
  for (const c of chapters) c.audioFrom = Math.round(c.voiceStart * FPS);
  const props = { total: Math.round(at * FPS), chapters, shots, music: spec.music ? `${spec.music}.mp3` : null };
  fs.writeFileSync(path.join(OUT, `${slug}.props.json`), JSON.stringify(props, null, 1));
  fs.writeFileSync(path.join(OUT, `${slug}.srt`), srt.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n"));
  console.log(`total ${(at / 60).toFixed(1)} min, ${shots.length} shots`);
  if (process.env.PROPS_ONLY === "1") return;

  const serveUrl = await bundle({ entryPoint: path.join(HERE, "src", "index.jsx"), publicDir: PUBLIC });
  const browserExecutable = process.env.CHROME_PATH || null;
  const composition = await selectComposition({ serveUrl, id: "Tutorial", inputProps: props, browserExecutable });
  if (process.env.STILLS) {
    for (const fr of process.env.STILLS.split(",").map(Number)) {
      await renderStill({ composition, serveUrl, inputProps: props, frame: fr, output: path.join(OUT, `still-${fr}.jpg`), imageFormat: "jpeg", jpegQuality: 85, browserExecutable });
      console.log("still", fr);
    }
    return;
  }
  const tmp = path.join(OUT, `${slug}.part.mp4`);
  let last = -1;
  await renderMedia({
    composition, serveUrl, codec: "h264", crf: 23, outputLocation: tmp, inputProps: props, browserExecutable,
    concurrency: process.env.RENDER_CONCURRENCY ? Number(process.env.RENDER_CONCURRENCY) : null,
    frameRange: process.env.FRAME_RANGE ? process.env.FRAME_RANGE.split("-").map(Number) : null,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10) * 10; if (p !== last) { last = p; process.stdout.write(` ${p}%`); } },
  });
  fs.renameSync(tmp, path.join(OUT, `${slug}.mp4`));
  console.log(`\n${slug}: done`);
}

await main(process.argv[2]);
