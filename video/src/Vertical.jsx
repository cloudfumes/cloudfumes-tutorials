// Vertical (9:16) Shorts. Same props as Tutorial (shots with cues, chapters with audio, sfx), plus
// caps: [{from, to, text}] phrases, shown as word-by-word captions with the current word marked.
// Patterns from the top tech Shorts: a hook number in the first 2 seconds, one idea per screen,
// big captions in the lower third, simple illustrations.
import React from "react";
import { AbsoluteFill, Sequence, Audio, Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ease = Easing.inOut(Easing.cubic);
const FONT = '"Schibsted Grotesk", system-ui, sans-serif';
const HAND = '"Caveat", cursive';
const MONO = '"DejaVu Sans Mono", monospace';
const INK = "#15232d", PAPER = "#fbfaf6", BLUE = "#2f6fdc", MARK = "#ffe27a", LIME = "#B7F34A", AMBER = "#ffb347";
const p = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: ease });
const latest = (cues, f, key, fb) => { let v = fb; (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) v = c[key]; }); return v; };
const since = (cues, f, key) => { let at = 0; (cues || []).forEach((c) => { if (f >= c.at && c[key] !== undefined && c[key] !== null) at = c.at; }); return f - at; };
const Marked = ({ text, f }) => String(text).split(/(==[^=]+==)/g).map((pt, i) => pt.startsWith("==")
  ? <span key={i} style={{ background: `linear-gradient(transparent 14%, ${MARK} 14%, ${MARK} 86%, transparent 86%) no-repeat`, backgroundSize: `${p(f, 8, 22) * 100}% 100%`, padding: "0 8px" }}>{pt.slice(2, -2)}</span>
  : <span key={i}>{pt}</span>);
const Art = ({ src, f, style }) => src ? <Img src={staticFile(`art/${src}`)} style={{ mixBlendMode: "multiply", borderRadius: 28, opacity: p(f, 4, 16), transform: `translateY(${(1 - p(f, 4, 20)) * 40}px)`, ...style }} /> : null;
const Grid = () => <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(#ece9e0 1px, transparent 1px), linear-gradient(90deg, #ece9e0 1px, transparent 1px)", backgroundSize: "54px 54px", opacity: 0.6 }} />;

// One giant number or phrase on black, lime accent (#67 Dark Tech Keynote, vertical).
const VBig = ({ s }) => {
  const f = useCurrentFrame();
  const big = latest(s.cues, f, "big", s.big), sub = latest(s.cues, f, "sub", s.sub);
  const k = p(since(s.cues, f, "big"), 0, 12);
  return (
    <AbsoluteFill style={{ background: "#050607", fontFamily: FONT, alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 70px" }}>
      {s.kicker ? <div style={{ fontSize: 56, color: "#8a9399", marginBottom: 30, opacity: p(f, 0, 10) }}>{s.kicker}</div> : null}
      <div style={{ fontSize: s.size || 260, fontWeight: 800, lineHeight: 0.95, letterSpacing: -6, color: LIME, textShadow: "0 0 70px rgba(183,243,74,.35)", opacity: k, transform: `scale(${0.9 + 0.1 * k})` }}>{big}</div>
      {sub ? <div style={{ fontSize: 66, color: "#eef1f2", marginTop: 40, lineHeight: 1.2, opacity: p(since(s.cues, f, "sub"), 4, 14) }}>{sub}</div> : null}
    </AbsoluteFill>
  );
};

// A statement on paper with marked words and an illustration (NotebookLM-style card).
const VCard = ({ s }) => {
  const f = useCurrentFrame();
  const text = latest(s.cues, f, "text", s.text);
  return (
    <AbsoluteFill style={{ background: PAPER, fontFamily: FONT, padding: "260px 80px 0" }}>
      <Grid />
      {s.kicker ? <div style={{ position: "relative", fontSize: 54, fontWeight: 700, color: BLUE, marginBottom: 26 }}>{s.kicker}</div> : null}
      <div style={{ position: "relative", fontSize: 96, fontWeight: 800, color: INK, lineHeight: 1.12, letterSpacing: -2 }}><Marked text={text} f={since(s.cues, f, "text")} /></div>
      <div style={{ position: "relative", display: "flex", justifyContent: "center", marginTop: 60 }}><Art src={s.art} f={f} style={{ width: s.artW || 640 }} /></div>
      {s.source ? <div style={{ position: "absolute", left: 80, right: 80, top: 1305, fontSize: 32, color: "#6b747c" }}>Source: {s.source}</div> : null}
    </AbsoluteFill>
  );
};

// A vertical timeline on blueprint paper; cue.reveal lights stops in order (#44 Blueprint).
const VTimeline = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.stops.length);
  const LINE = "#E7F0F9";
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 40% 35%, #2A58A6, #18336B 75%)", fontFamily: MONO, color: LINE, padding: "220px 90px 0" }}>
      <div style={{ position: "absolute", inset: 0, backgroundImage: `linear-gradient(rgba(231,240,249,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(231,240,249,.12) 1px, transparent 1px)`, backgroundSize: "54px 54px" }} />
      <div style={{ position: "relative", fontSize: 50, marginBottom: 60 }}>{s.title}</div>
      <div style={{ position: "relative", borderLeft: `5px solid ${LINE}`, marginLeft: 40, paddingLeft: 60 }}>
        {s.stops.map((st, i) => {
          const at = (s.cues || []).find((c) => c.reveal > i);
          const k = i < shown ? p(f - (at ? at.at : 0), 0, 12) : 0.15;
          return (
            <div key={i} style={{ position: "relative", marginBottom: 90, opacity: k }}>
              <div style={{ position: "absolute", left: -94, top: 14, width: 54, height: 54, borderRadius: 27, background: i < shown ? (st.alert ? "#D2373C" : LINE) : "transparent", border: `5px solid ${LINE}` }} />
              <div style={{ fontSize: 110, fontWeight: 700, color: st.alert ? "#ff8a8f" : LINE }}>{st.t}</div>
              <div style={{ fontSize: 54, lineHeight: 1.2, fontFamily: FONT }}>{st.label}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Amber CRT screen with typed lines (#62 CRT ASCII Terminal, vertical).
const VTerm = ({ s }) => {
  const f = useCurrentFrame();
  let t = 8;
  const rows = s.termLines.map((l) => { const start = l.atCue !== undefined && s.cues?.[l.atCue] ? s.cues[l.atCue].at : t; const len = (l.cmd || l.out).length; t = start + (l.cmd ? len * 0.7 + 10 : 8); return { ...l, start, len }; });
  return (
    <AbsoluteFill style={{ background: "#0a0603", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: 960, height: 1300, borderRadius: 60, background: "radial-gradient(circle, #1d1006, #090502 80%)", boxShadow: "inset 0 0 140px rgba(0,0,0,.9)", padding: "80px 64px", fontFamily: MONO, fontSize: 46, lineHeight: 1.5, color: AMBER, textShadow: "0 0 9px rgba(255,170,60,.75)", position: "relative", overflow: "hidden" }}>
        {rows.map((r, i) => {
          if (f < r.start) return null;
          if (r.cmd) { const n = Math.min(r.len, Math.floor((f - r.start) / 0.7)); return <div key={i} style={{ whiteSpace: "pre-wrap" }}>{"$ " + r.cmd.slice(0, n)}</div>; }
          return <div key={i} style={{ whiteSpace: "pre-wrap", color: r.alert ? "#ff6b5a" : r.ok ? "#ffd27a" : "#e0a040", fontSize: r.big ? 88 : 46, fontWeight: r.big ? 700 : 400 }}>{r.out}</div>;
        })}
        <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 2px, transparent 2px 5px)" }} />
      </div>
    </AbsoluteFill>
  );
};

// Numbered list in marker on a whiteboard (#15 Whiteboard Explainer, vertical).
const VList = ({ s }) => {
  const f = useCurrentFrame();
  const shown = latest(s.cues, f, "reveal", s.items.length);
  const hot = latest(s.cues, f, "item", null);
  return (
    <AbsoluteFill style={{ background: "#fbfbf8", fontFamily: HAND, fontWeight: 700, padding: "230px 80px 0" }}>
      <div style={{ fontSize: 120, color: INK }}>{s.title}</div>
      <svg width="700" height="30" style={{ marginBottom: 40 }}><path d="M0 18 C200 6, 400 26, 680 12" stroke="#d97757" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray="700" strokeDashoffset={700 * (1 - p(f, 4, 18))} /></svg>
      {s.items.map((it, i) => {
        const at = (s.cues || []).find((c) => c.reveal > i);
        const k = i < shown ? p(f - (at ? at.at : 0), 0, 12) : 0;
        return (
          <div key={i} style={{ display: "flex", gap: 30, marginBottom: 50, opacity: k, color: hot === i ? "#d97757" : INK }}>
            <div style={{ fontSize: 96, color: "#2a5cb3", minWidth: 70 }}>{i + 1}</div>
            <div style={{ fontSize: 66, lineHeight: 1.12, maxWidth: 820, clipPath: `inset(0 ${100 - k * 100}% 0 0)` }}>{it}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const VEnd = ({ s }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: INK, fontFamily: FONT, alignItems: "center", justifyContent: "center", textAlign: "center", padding: "0 80px" }}>
      <Img src={staticFile("logo.png")} style={{ width: 230, height: 230, borderRadius: 46, background: "#fff", padding: 16, opacity: p(f, 0, 10) }} />
      <div style={{ fontSize: 96, fontWeight: 800, color: "#fff", marginTop: 50, opacity: p(f, 6, 16) }}>{s.title}</div>
      <div style={{ fontSize: 60, color: "#e39b2d", marginTop: 26, opacity: p(f, 10, 20) }}>cloudfumes.com</div>
      <div style={{ fontSize: 54, color: "rgba(255,255,255,.8)", marginTop: 70, opacity: p(f, 16, 26) }}>{s.sub}</div>
    </AbsoluteFill>
  );
};

const VSHOTS = { vbig: VBig, vcard: VCard, vtimeline: VTimeline, vterm: VTerm, vlist: VList, vend: VEnd };

// Word-by-word captions: the phrase is shown, the word being spoken is marked.
const Captions = ({ caps }) => {
  const f = useCurrentFrame();
  const c = caps.find((x) => f >= x.from && f < x.to + 6);
  if (!c) return null;
  const words = c.text.split(/\s+/).filter(Boolean);
  const per = Math.max(1, (c.to - c.from) / words.length);
  const cur = Math.min(words.length - 1, Math.floor((f - c.from) / per));
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1380, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "10px 18px", fontFamily: FONT, fontWeight: 800, fontSize: 70, lineHeight: 1.15 }}>
      {words.map((w, i) => (
        <span key={i} style={{ color: i === cur ? INK : "#fff", background: i === cur ? MARK : "rgba(15,22,28,.72)", padding: "4px 16px", borderRadius: 14, transform: i === cur ? "scale(1.06)" : "none" }}>{w}</span>
      ))}
    </div>
  );
};

export const Short = ({ total, chapters, shots, sfx = [], caps = [], music }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((s, i) => {
        const Shot = VSHOTS[s.type] || VBig;
        return <Sequence key={i} from={s.from} durationInFrames={s.frames + (i === shots.length - 1 ? 0 : 6)}><Shot s={s} /></Sequence>;
      })}
      <Captions caps={caps} />
      <div style={{ position: "absolute", top: 70, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 14, background: "rgba(15,22,28,.78)", padding: "10px 26px 10px 12px", borderRadius: 40 }}>
        <Img src={staticFile("logo.png")} style={{ width: 56, height: 56, borderRadius: 12, background: "#fff", padding: 4 }} />
        <span style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.6)" }}>cloudfumes</span>
      </div>
      {chapters.map((c, i) => <Sequence key={`c${i}`} from={c.from} durationInFrames={c.frames}>{c.audio ? <Audio src={staticFile(c.audio)} /> : null}</Sequence>)}
      {sfx.map((e, i) => <Sequence key={`s${i}`} from={e.at} durationInFrames={45}><Audio src={staticFile(`sfx/${e.name}.wav`)} volume={e.vol} /></Sequence>)}
      {music ? <Audio src={staticFile(music)} loop volume={(f) => interpolate(f, [0, 20, total - fps, total], [0, 0.05, 0.05, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
