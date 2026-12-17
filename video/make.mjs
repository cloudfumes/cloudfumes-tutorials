// Renders a CloudFumes tutorial video from an episode spec.
//   node make.mjs ../ep01-night-shift-lead-agent/video/episode.json
//
// Narration: Sarvam (Indian English), spoken phrase by phrase so the pauses are real.
// In a line's text:  [p] = short pause (0.45 s), [pp] = long pause (0.9 s), "..." = a beat (0.35 s).
// A line can set "pace" (default 0.95; 0.85 = slower, for key points).
// Each shot has "lines": [{ "say": "...", ...cue }]. A cue (zoom, highlight, dot, reveal, lines, mark,
// callout) takes effect at the moment its line starts, so the picture follows the words.
//
// Writes out/<slug>.mp4 and out/<slug>.srt (captions for YouTube).
// MOCK=1: silent placeholder voice (layout check without a key). STILLS=120,900: single frames only.
// FRAME_RANGE=0-300: part of the video. Voice clips are cached in .tts-cache/ by text, so a re-render
// only pays for lines that changed.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(HERE, "public");
const OUT = path.join(HERE, "out");
// MOCK voices are silent: keep them in their own folder so they can never stand in for real ones.
const CACHE = path.join(HERE, process.env.MOCK === "1" ? ".tts-mock" : ".tts-cache");
const FPS = 30;
const RATE = 48000;
const MOCK = process.env.MOCK === "1";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ff = (args) => execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args]);
const seconds = (file) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).toString());
const PAUSE = { p: 0.45, pp: 0.9, beat: 0.35, line: 0.3 };

/* ---------- voice ---------- */

async function sarvam(text, speaker, pace, wav) {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("SARVAM_API_KEY is not set");
  let res, rate = 48000;
  for (let i = 1; ; i++) {
    res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: { "api-subscription-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({ text, language_code: "en-IN", model: process.env.SARVAM_TTS_MODEL || "bulbul:v3", speaker,
        pace, temperature: Number(process.env.SARVAM_TEMPERATURE || 0.75), speech_sample_rate: rate, output_audio_codec: "wav" }),
    });
    if (res.ok) break;
    const body = (await res.text()).replace(/\s+/g, " ").slice(0, 300);
    if (res.status === 400 && rate !== 24000) { rate = 24000; continue; }
    if (i < 5 && [429, 500, 502, 503, 504].includes(res.status)) { await sleep(4000 * i); continue; }
    throw new Error(`Sarvam ${res.status} for "${text.slice(0, 60)}": ${body}`);
  }
  const data = await res.json();
  if (!data.audios?.length) throw new Error("Sarvam returned no audio");
  const parts = data.audios.map((a, i) => { const f = `${wav}.${i}.raw.wav`; fs.writeFileSync(f, Buffer.from(a, "base64")); return f; });
  const list = `${wav}.txt`;
  fs.writeFileSync(list, parts.map((f) => `file '${f}'`).join("\n"));
  // trim silence at both ends; we add our own pauses
  ff(["-f", "concat", "-safe", "0", "-i", list, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
    "-ar", String(RATE), "-ac", "1", "-c:a", "pcm_s16le", wav]);
  for (const f of [...parts, list]) fs.rmSync(f);
}


/** Azure AI Speech (default narrator since 8 Dec 2026: en-US-AndrewNeural). */
async function azure(text, voice, pace, wav) {
  const key = process.env.AZURE_SPEECH_KEY, region = process.env.AZURE_SPEECH_REGION;
  if (!key || !region) throw new Error("AZURE_SPEECH_KEY / AZURE_SPEECH_REGION are not set");
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const rate = `${Math.round((pace - 1) * 100)}%`;
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.slice(0, 5)}">`
    + `<voice name="${voice}"><prosody rate="${rate}">${esc(text)}</prosody></voice></speak>`;
  let res;
  for (let i = 1; ; i++) {
    res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST",
      headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml",
        "X-Microsoft-OutputFormat": "riff-48khz-16bit-mono-pcm", "User-Agent": "cloudfumes-tutorials" },
      body: ssml,
    });
    if (res.ok) break;
    const body = (await res.text()).slice(0, 300);
    if (i < 5 && [429, 500, 502, 503, 504].includes(res.status)) { await sleep(4000 * i); continue; }
    throw new Error(`Azure Speech ${res.status} for "${text.slice(0, 60)}": ${body}`);
  }
  const raw = `${wav}.raw.wav`;
  fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));
  ff(["-i", raw, "-af",
    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
    "-ar", String(RATE), "-ac", "1", "-c:a", "pcm_s16le", wav]);
  fs.rmSync(raw);
}

/* Word timings, for "xmotion" shots whose animations start on spoken words.
   Returns [{ w, at }] in seconds from the start of the (trimmed) clip. */
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9%]/g, "");
function guessWords(text, dur) { // no timings from the voice: share the clip out by word length
  const ws = text.split(/\s+/).filter((w) => norm(w)), len = ws.map((w) => norm(w).length + 2 + (/[.,!?:]$/.test(w) ? 5 : 0)), sum = len.reduce((x, y) => x + y, 0);
  let t = 0;
  return ws.map((w, i) => { const o = { w: norm(w), at: (t / sum) * dur }; t += len[i]; return o; });
}
async function azureTimed(text, voice, pace, wav) {
  const sdk = (await import("microsoft-cognitiveservices-speech-sdk")).default;
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const cfg = sdk.SpeechConfig.fromSubscription(process.env.AZURE_SPEECH_KEY, process.env.AZURE_SPEECH_REGION);
  cfg.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Riff48Khz16BitMonoPcm;
  const syn = new sdk.SpeechSynthesizer(cfg, null), words = [];
  syn.wordBoundary = (_, e) => { if (norm(e.text)) words.push({ w: norm(e.text), at: e.audioOffset / 1e7 }); };
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${voice.slice(0, 5)}"><voice name="${voice}"><prosody rate="${Math.round((pace - 1) * 100)}%">${esc(text)}</prosody></voice></speak>`;
  const res = await new Promise((ok, bad) => syn.speakSsmlAsync(ssml, (r) => { syn.close(); ok(r); }, (e) => { syn.close(); bad(new Error(String(e))); }));
  if (!res.audioData || !res.audioData.byteLength) throw new Error(`Azure Speech gave no audio: ${res.errorDetails}`);
  const raw = `${wav}.raw.wav`;
  fs.writeFileSync(raw, Buffer.from(res.audioData));
  ff(["-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ar", String(RATE), "-ac", "1", "-c:a", "pcm_s16le", wav]);
  fs.rmSync(raw);
  const t0 = words.length ? words[0].at : 0; // the trim removes the silence before the first word
  fs.writeFileSync(`${wav}.words.json`, JSON.stringify(words.map((x) => ({ w: x.w, at: +(x.at - t0).toFixed(3) }))));
}
async function timedPhrase(text, speaker, pace) {
  if (MOCK || !/^[a-z]{2}-[A-Z]{2}-/.test(speaker)) { const file = await phraseAudio(text, speaker, pace); return { file, words: guessWords(text, seconds(file)) }; }
  const id = crypto.createHash("sha1").update(JSON.stringify([text, speaker, pace, "azure-timed"])).digest("hex").slice(0, 16), file = path.join(CACHE, `${id}.wav`);
  for (let i = 1; !fs.existsSync(`${file}.words.json`); i++) {
    try { await azureTimed(text, speaker, pace, file); } catch (e) { if (i >= 5) throw e; await sleep(4000 * i); }
  }
  const words = JSON.parse(fs.readFileSync(`${file}.words.json`, "utf8"));
  return { file, words: words.length ? words : guessWords(text, seconds(file)) };
}

async function phraseAudio(text, speaker, pace) {
  const isAzure = /^[a-z]{2}-[A-Z]{2}-/.test(speaker);
  const id = crypto.createHash("sha1").update(JSON.stringify([text, speaker, pace, isAzure ? "azure" : (process.env.SARVAM_TTS_MODEL || "bulbul:v3")])).digest("hex").slice(0, 16);
  const file = path.join(CACHE, `${id}.wav`);
  if (fs.existsSync(file) && !MOCK && fs.statSync(file).size > 0) {
    const peak = Math.max(...fs.readFileSync(file).subarray(44).filter((_, i) => i % 64 === 1));
    if (peak > 2) return file;          // real speech
    fs.rmSync(file);                     // silent leftover: voice it again
  } else if (fs.existsSync(file)) return file;
  if (MOCK) {
    const words = text.split(/\s+/).length;
    ff(["-f", "lavfi", "-i", `anullsrc=r=${RATE}:cl=mono`, "-t", (words / 2.4).toFixed(2), "-c:a", "pcm_s16le", file]);
  } else if (isAzure) {
    await azure(text, speaker, pace, file);
  } else {
    await sarvam(text, speaker, pace, file);
  }
  return file;
}

function silence(sec) {
  const file = path.join(CACHE, `silence-${Math.round(sec * 1000)}.wav`);
  if (!fs.existsSync(file)) ff(["-f", "lavfi", "-i", `anullsrc=r=${RATE}:cl=mono`, "-t", sec.toFixed(3), "-c:a", "pcm_s16le", file]);
  return file;
}

// "It's two a.m. [p] Someone..." -> [{text, pause}, ...]
function phrases(say) {
  const out = [];
  const re = /\[(pp|p)\]|\.\.\.|…/g;
  let last = 0, m;
  while ((m = re.exec(say))) {
    const text = say.slice(last, m.index).trim();
    const pause = m[1] ? PAUSE[m[1]] : PAUSE.beat;
    if (text) out.push({ text: m[1] ? text : text + "...", pause });
    else if (out.length) out[out.length - 1].pause += pause;
    last = m.index + m[0].length;
  }
  const rest = say.slice(last).trim();
  if (rest) out.push({ text: rest, pause: PAUSE.line });
  return out;
}
const plain = (say) => say.replace(/\[(pp|p)\]/g, "").replace(/\s+/g, " ").trim();

/* ---------- screenshots ---------- */

function union(rects) {
  const x = Math.min(...rects.map((r) => r.x)), y = Math.min(...rects.map((r) => r.y));
  const x2 = Math.max(...rects.map((r) => r.x + r.w)), y2 = Math.max(...rects.map((r) => r.y + r.h));
  return { x, y, w: x2 - x, h: y2 - y };
}
// Grow a rect to 16:9 around its centre (with padding), inside the image.
function frameRect(r, pad = 0.03, minW = 0.2) {
  let w = r.w + pad * 2, h = r.h + pad * 2;
  if (w / h > 16 / 9) h = (w * 9) / 16; else w = (h * 16) / 9;
  if (w < minW) { w = minW; h = (minW * 9) / 16; }
  w = Math.min(1, w); h = Math.min(1, h);
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  return { x: Math.min(1 - w, Math.max(0, cx - w / 2)), y: Math.min(1 - h, Math.max(0, cy - h / 2)), w, h };
}

const srtTime = (s) => {
  const ms = Math.round(s * 1000);
  const p = (n, l = 2) => String(n).padStart(l, "0");
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`;
};

/* ---------- build ---------- */

async function main(specPath) {
  const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));
  const specDir = path.dirname(path.resolve(specPath));
  const slug = spec.slug;
  const speaker = spec.voice || spec.sarvam_speaker || "en-US-AndrewNeural";
  const basePace = spec.pace || 0.95;
  if (spec.gap) PAUSE.line = spec.gap; // seconds of silence between lines (calmer narration)
  fs.rmSync(PUBLIC, { recursive: true, force: true });
  fs.mkdirSync(path.join(PUBLIC, "voice"), { recursive: true });
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(CACHE, { recursive: true });
  fs.cpSync(path.join(HERE, "assets"), PUBLIC, { recursive: true });
  const capDir = path.join(specDir, spec.captures || "captures");
  let boxes = {};
  if (fs.existsSync(capDir)) {
    fs.cpSync(capDir, path.join(PUBLIC, "captures"), { recursive: true });
    if (fs.existsSync(path.join(capDir, "boxes.json"))) boxes = JSON.parse(fs.readFileSync(path.join(capDir, "boxes.json"), "utf8"));
  }
  const rectOf = (names) => {
    const rs = names.map((n) => boxes[n]).filter(Boolean);
    const missing = names.filter((n) => !boxes[n]);
    if (missing.length) console.log(`  warning: no box for ${missing.join(", ")}`);
    return rs.length ? union(rs) : null;
  };

  // 1. Voice every phrase (a few at a time), in order.
  const jobs = [];
  for (const ch of spec.chapters) for (const s of ch.shots) for (const l of s.lines || []) {
    l._phrases = phrases(l.say);
    for (const ph of l._phrases) jobs.push({ ph, pace: l.pace || basePace, timed: s.type === "xmotion" });
  }
  let done = 0;
  for (let i = 0; i < jobs.length; i += 4) {
    await Promise.all(jobs.slice(i, i + 4).map(async (j) => { if (j.timed) Object.assign(j.ph, await timedPhrase(j.ph.text, speaker, j.pace)); else j.ph.file = await phraseAudio(j.ph.text, speaker, j.pace); }));
    done = Math.min(jobs.length, i + 4);
    if (done % 40 === 0 || done === jobs.length) console.log(`voice: ${done}/${jobs.length} phrases`);
  }

  // 2. Lay out each chapter: audio, line start times, shots and cues.
  const chapters = [], shots = [], srt = [], callouts = [], caps = [];
  let at = 0; // seconds
  for (const [ci, ch] of spec.chapters.entries()) {
    const lead = 0.5;
    const files = [silence(lead)];
    let t = lead;
    const chStart = at;
    const shotTimes = [];
    for (const s of ch.shots) {
      const start = t;
      const lineTimes = [];
      for (const l of s.lines || []) {
        const ls = t;
        const said = [];
        for (const ph of l._phrases) {
          for (const w of ph.words || []) said.push({ w: w.w, at: t + w.at });
          files.push(ph.file);
          const d = seconds(ph.file);
          caps.push({ from: Math.round((chStart + t) * FPS), to: Math.round((chStart + t + d) * FPS), text: ph.text.replace(/\.\.\.$/, "") });
          t += d;
          files.push(silence(ph.pause));
          t += ph.pause;
        }
        lineTimes.push({ start: ls, end: t, line: l, said });
        srt.push({ start: chStart + ls, end: chStart + t - 0.1, text: plain(l.say) });
      }
      if (!(s.lines || []).length) { t += s.seconds || 3; files.push(silence(s.seconds || 3)); }
      shotTimes.push({ s, start, end: t, lineTimes });
    }
    t += ch.tail ?? 0.4;
    files.push(silence(ch.tail ?? 0.4));
    const audio = `voice/ch${String(ci + 1).padStart(2, "0")}.wav`;
    const list = path.join(OUT, `ch${ci + 1}.txt`);
    fs.writeFileSync(list, files.map((f) => `file '${f}'`).join("\n"));
    ff(["-f", "concat", "-safe", "0", "-i", list, "-c:a", "pcm_s16le", path.join(PUBLIC, audio)]);
    const total = seconds(path.join(PUBLIC, audio));
    console.log(`chapter ${ci + 1} "${ch.label || ""}": ${total.toFixed(1)} s`);

    for (const [si, st] of shotTimes.entries()) {
      const from = Math.round((chStart + (si === 0 ? 0 : st.start - 0.15)) * FPS);
      const endSec = si + 1 < shotTimes.length ? chStart + shotTimes[si + 1].start - 0.15 : chStart + total;
      const shot = { calm: !!spec.calm, tag: ch.tag ?? null, track: ch.track ?? null, ...st.s, from, frames: Math.max(20, Math.round(endSec * FPS) - from) };
      delete shot.lines;
      shot.cues = st.lineTimes.map((lt) => {
        const { say, _phrases, pace, ...cue } = lt.line;
        return { at: Math.max(0, Math.round((chStart + lt.start) * FPS) - from), ...cue };
      });
      if (shot.type === "xmotion") {
        // beats: [["spoken words", { cue }], ...]: each cue starts when those words are said, in order
        shot.cues = [];
        for (const lt of st.lineTimes) {
          let k = 0;
          for (const [words, cue] of lt.line.beats || []) {
            const want = words.split(/\s+/).map(norm).filter(Boolean);
            let hit = -1;
            for (let j = k; j <= lt.said.length - want.length; j++) if (want.every((w, q) => lt.said[j + q].w === w)) { hit = j; break; }
            if (hit < 0) throw new Error(`beat "${words}" is not spoken (in order) in "${plain(lt.line.say)}"; heard: ${lt.said.map((x) => x.w).join(" ")}`);
            shot.cues.push({ at: Math.max(0, Math.round((chStart + lt.said[hit].at) * FPS) - from - 2), ...cue });
            k = hit + 1;
          }
        }
        // never open a scene on an empty screen: the first group of elements is there from frame 0
        const first = shot.cues.find((c) => c.show && c.show.length);
        if (first) first.at = 0;
      }
      if (shot.type === "xmotion" || /"i:[a-z0-9-]+"/.test(JSON.stringify(shot.els || ""))) {
        const nodes = JSON.parse(fs.readFileSync(path.join(HERE, "node_modules/lucide-static/icon-nodes.json"), "utf8"));
        const names = new Set(JSON.stringify(shot).match(/"i:[a-z0-9-]+"/g)?.map((x) => x.slice(3, -1)) || []);
        if (shot.type === "xmotion") for (const n of ["x", "check", "shopping-bag", "shirt", "watch", "headphones", "bell-ring", "message-circle", "phone-call", "clipboard-list", "shopping-cart", "flag"]) names.add(n);
        shot.icons = {};
        for (const n of names) { if (!nodes[n]) throw new Error(`no Lucide icon "${n}"`); shot.icons[n] = nodes[n]; }
      }
      if (shot.type === "image") {
        if (!fs.existsSync(path.join(PUBLIC, "captures", shot.src || "-"))) throw new Error(`screenshot ${shot.src} is missing`);
        shot.src = `captures/${shot.src}`;
        const base = shot.rect ? frameRect(shot.rect, 0) : shot.zoom ? frameRect(rectOf(shot.zoom)) : { x: 0, y: 0, w: 1, h: 1 };
        shot.cues = shot.cues.map((c) => ({
          ...c,
          rect: c.rect ? frameRect(c.rect, 0) : c.zoom ? frameRect(rectOf(c.zoom)) : null,
          highlights: c.highlight ? c.highlight.map((n) => boxes[n]).filter(Boolean) : null,
        }));
        let cur = base, hl = (shot.highlight || []).map((n) => boxes[n]).filter(Boolean);
        for (const c of shot.cues) { if (c.rect) cur = c.rect; else c.rect = cur; if (c.highlights) hl = c.highlights; else c.highlights = hl; }
        shot.base = base;
      }
      for (const c of shot.cues) if (c.callout) callouts.push({ from: shot.from + c.at, frames: Math.min(150, shot.frames - c.at), text: c.callout });
      shots.push(shot);
    }
    chapters.push({ from: Math.round(chStart * FPS), frames: Math.round((chStart + total) * FPS) - Math.round(chStart * FPS), label: ch.label || null, audio });
    at += total;
  }

  // 3. Sound design: every visible action gets a small sound (synthesised in tools/make_sfx.py).
  const sfx = [];
  for (const [i, s] of shots.entries()) {
    if (i > 0) sfx.push({ at: s.from, name: "whoosh", vol: 0.1 });
    let lastHl = "";
    for (const c of s.cues || []) {
      const at = s.from + c.at;
      if (s.type === "image" && c.highlights && c.highlights.length && JSON.stringify(c.highlights) !== lastHl) {
        sfx.push({ at: at + 26, name: "click", vol: 0.35 });
        lastHl = JSON.stringify(c.highlights);
      }
      if (s.type === "diagram" && c.dot) sfx.push({ at, name: "whoosh", vol: 0.14 });
      if (["bullets", "table", "whiteboard", "iso", "keynote", "blueprint", "vbars", "vdraw", "vsplit", "vnews", "xmistakes"].includes(s.type) && c.reveal) sfx.push({ at, name: "pop", vol: 0.22 });
      if (s.type === "xstage" && c.show && c.show.length) sfx.push({ at: at + 2, name: "pop", vol: 0.14 });
      if ((s.type === "xstory" || s.type === "xdiagram" || s.type === "xflow") && c.show && c.show.length) sfx.push({ at: at + 2, name: "pop", vol: 0.16 });
      if ((s.type === "xstory" || s.type === "xdiagram" || s.type === "xflow") && c.cam) sfx.push({ at, name: "whoosh", vol: 0.08 });
      if ((s.type === "xtable" && c.row) || (s.type === "xcheck" && c.item)) sfx.push({ at, name: "pop", vol: 0.2 });
      if (s.type === "xmotion") { if (c.sfx) sfx.push({ at, name: c.sfx, vol: 0.22 }); else if (c.show && c.show.length) sfx.push({ at, name: "pop", vol: 0.13 }); else if (c.cam) sfx.push({ at, name: "whoosh", vol: 0.07 }); }
      if (s.type === "xcall") {
        if (c.opts || c.rule) sfx.push({ at, name: c.rule === s.answer + 1 ? "chime" : "pop", vol: 0.2 });
        if (c.timer) for (let k = 0; k < c.timer; k++) sfx.push({ at: at + Math.round(((c.delay || 0) + k) * FPS), name: "click", vol: 0.3 });
      }
      if (c.mark) sfx.push({ at, name: "marker", vol: 0.12 });
      if (c.stamp) sfx.push({ at, name: "pop", vol: 0.35 });
      if (c.callout) sfx.push({ at, name: "chime", vol: 0.14 });
    }
    if (s.type === "diagram") s.nodes.forEach((n, k) => sfx.push({ at: s.from + 6 + k * 10, name: "marker", vol: 0.1 }));
  }
  if (spec.calm) sfx.length = 0; // calm: no sound effects, gentle fades, steady camera
  const props = { total: Math.round(at * FPS), chapters, shots, callouts, sfx, caps, capStyle: spec.captions || "mark", tracker: spec.tracker || [], music: spec.music ? `${spec.music}.mp3` : null };
  const COMP = spec.format === "vertical" ? "Short" : spec.format === "explainer" ? "Explainer" : "Tutorial";
  fs.writeFileSync(path.join(OUT, `${slug}.props.json`), JSON.stringify(props, null, 1));
  fs.writeFileSync(path.join(OUT, `${slug}.srt`), srt.map((c, i) => `${i + 1}\n${srtTime(c.start)} --> ${srtTime(c.end)}\n${c.text}\n`).join("\n"));
  const chapterList = chapters.map((c) => `${Math.floor(c.from / FPS / 60)}:${String(Math.floor(c.from / FPS) % 60).padStart(2, "0")} ${c.label || ""}`).join("\n");
  fs.writeFileSync(path.join(OUT, `${slug}.chapters.txt`), chapterList + "\n");
  console.log(`total ${(at / 60).toFixed(2)} min, ${shots.length} shots\n${chapterList}`);
  if (process.env.PROPS_ONLY === "1") return;

  const serveUrl = await bundle({ entryPoint: path.join(HERE, "src", "index.jsx"), publicDir: PUBLIC });
  const browserExecutable = process.env.CHROME_PATH || null;
  const composition = await selectComposition({ serveUrl, id: COMP, inputProps: props, browserExecutable });
  if (process.env.STILLS) {
    for (const fr of process.env.STILLS.split(",").map(Number)) {
      await renderStill({ composition, serveUrl, inputProps: props, frame: fr, output: path.join(OUT, `still-${fr}.jpg`), imageFormat: "jpeg", jpegQuality: 88, browserExecutable });
      console.log("still", fr);
    }
    return;
  }
  const tmp = path.join(OUT, `${slug}.part.mp4`);
  let last = -1;
  await renderMedia({
    composition, serveUrl, codec: "h264", crf: 18, outputLocation: tmp, inputProps: props, browserExecutable,
    concurrency: process.env.RENDER_CONCURRENCY ? Number(process.env.RENDER_CONCURRENCY) : null,
    frameRange: process.env.FRAME_RANGE ? process.env.FRAME_RANGE.split("-").map(Number) : null,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10) * 10; if (p !== last) { last = p; process.stdout.write(` ${p}%`); } },
  });
  // Even out the voice and bring the whole mix to YouTube's loudness (-14 LUFS).
  ff(["-i", tmp, "-c:v", "copy", "-af", "acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=9", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", path.join(OUT, `${slug}.mp4`)]);
  fs.rmSync(tmp);
  console.log(`\n${slug}: done`);
}

await main(process.argv[2]);
