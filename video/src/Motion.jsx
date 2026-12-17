// xmotion: every spoken phrase moves something. Cues come from "beats" (see make.mjs) and start on the spoken word.
// Cue keys: show [ids], hide [ids], set { id: { prop: value } } (numbers glide, the rest switch), cam [cx, cy, scale],
// hit [ids] (a short bounce with a ring), d (frames a glide takes), sfx.
// Icons: "i:name" = Lucide (ISC licence, drawn line by line), otherwise an official Kubernetes icon (assets/k8s).
import React from "react";
import { PersonArt } from "./World.jsx";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, spring, Easing } from "remotion";

const FONT = '"Schibsted Grotesk", system-ui, sans-serif', MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const C = { orange: "#f46b2a", teal: "#2dd4bf", blue: "#60a5fa", red: "#f05252", green: "#34d399", yellow: "#fbbf24", purple: "#a78bfa", grey: "#64748b", white: "#ffffff" };
const col = (c) => C[c] || c || C.blue;
const BG = "#0a1020", CARD = "#121a2e", LINE = "#2b3859", DIM = "#93a0bd";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ez = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
const out = (f, a, b) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
const sp = (f, at, damping = 13, stiffness = 150) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness, mass: 0.8 } }));
const Ctx = React.createContext({});

/* ---------- state from the cues ---------- */
const stateOf = (s, e, f) => {
  const o = { ...e, _at: {} };
  for (const c of s.cues) {
    if (f < c.at) break;
    const set = c.set && c.set[e.id];
    if (set) for (const [k, v] of Object.entries(set)) {
      o[k] = typeof v === "number" && typeof o[k] === "number" ? o[k] + (v - o[k]) * ez(f, c.at, c.at + (c.d || 18)) : v;
      o._at[k] = c.at;
    }
    if (c.show && c.show.includes(e.id)) { o._in = c.at; o._out = null; }
    if (c.hide && c.hide.includes(e.id)) o._out = c.at;
    if (c.hit && c.hit.includes(e.id)) o._hit = c.at;
  }
  if (e.on) o._in = o._in ?? -60;
  return o;
};

/* ---------- pieces ---------- */
const Glyph = ({ i, size, color, f, at, w = 2 }) => {
  const { icons } = React.useContext(Ctx);
  if (!i.startsWith("i:")) return <Img src={staticFile(`k8s/${i}.svg`)} style={{ width: size, height: size }} />;
  const nodes = icons[i.slice(2)] || [];
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {nodes.map(([T, a], n) => { const k = out(f, at + n * 3, at + n * 3 + 16); const { key, ...rest } = a; return <T key={n} {...rest} pathLength={1} strokeDasharray="1 1.001" strokeDashoffset={1 - k} opacity={k > 0.01 ? 1 : 0} />; })}
  </svg>;
};
const Tile = ({ e, f }) => { // icon on a lit tile
  const c = col(e.c), z = e.size || 150, at = Math.max(e._at.i ?? e._in, e._in), flip = e._at.i ? ez(f, e._at.i, e._at.i + 12) : 1;
  return <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
    <div style={{ width: z, height: z, borderRadius: z * 0.27, background: `linear-gradient(150deg, ${c}55, ${c}14 60%), ${CARD}`, border: `3px solid ${c}`, boxShadow: `0 ${z * 0.12}px ${z * 0.3}px rgba(0,0,0,.45), 0 0 ${30 + 14 * Math.sin(f / 9)}px ${c}55`, display: "flex", alignItems: "center", justifyContent: "center", transform: `perspective(700px) rotateY(${(1 - flip) * 90}deg)` }}>
      <Glyph i={e.i} size={z * 0.58} color={e.ic ? col(e.ic) : "#fff"} f={f} at={at + (e._at.i ? 4 : 2)} />
    </div>
    {e.t ? <div style={{ marginTop: 16, fontFamily: FONT, fontWeight: 800, fontSize: e.ts || 38, color: "#fff", whiteSpace: "nowrap" }}>{e.t}</div> : null}
    {e.sub ? <div style={{ marginTop: 2, fontFamily: MONO, fontSize: 25, color: DIM, whiteSpace: "nowrap" }}>{e.sub}</div> : null}
  </div>;
};
const Word = ({ e, f }) => { // words land one after the other; ==accent==
  const at = Math.max(e._at.t ?? e._in, e._in); let n = 0;
  return <div style={{ fontFamily: e.mono ? MONO : FONT, fontWeight: 800, fontSize: e.size || 90, letterSpacing: -2, color: "#fff", whiteSpace: "nowrap", textShadow: "0 8px 30px rgba(0,0,0,.6)" }}>
    {String(e.t).split(/(==[^=]+==)/).filter(Boolean).map((seg, q) => { const acc = seg.startsWith("=="); return (acc ? seg.slice(2, -2) : seg).split(/(\s+)/).map((w, j) => { if (!w.trim()) return w ? <span key={`${q}${j}`}>&nbsp;</span> : null; const k = sp(f, at + 3 * n++, 11, 190); return <span key={`${q}${j}`} style={{ display: "inline-block", color: acc ? col(e.c || "orange") : "#fff", transform: `translateY(${(1 - k) * 50}px) scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.6) }}>{w}</span>; }); })}
  </div>;
};
const Dial = ({ e, f }) => { // clock; h glides; arc = [from, to] hours shaded, grows with e.arc
  const r = e.r || 220, pt = (h, q) => [Math.sin((h / 12) * 2 * Math.PI) * q, -Math.cos((h / 12) * 2 * Math.PI) * q];
  const h = e.h, m = (h % 1) * 12, a = e.arc || 0, [x0, y0] = pt(e.a0 || 0, r * 0.8), [x1, y1] = pt((e.a0 || 0) + a, r * 0.8);
  const [hx, hy] = pt(h, r * 0.5), [mx, my] = pt(m, r * 0.72), [sx, sy] = pt((f / 30 / 60) * 12 * 4, r * 0.78);
  return <svg width={r * 2.3} height={r * 2.3} viewBox={`${-r * 1.15} ${-r * 1.15} ${r * 2.3} ${r * 2.3}`}>
    <circle r={r} fill={CARD} stroke={col(e.c)} strokeWidth="8" />
    {a > 0.02 ? <path d={`M0 0 L${x0} ${y0} A${r * 0.8} ${r * 0.8} 0 ${a > 6 ? 1 : 0} 1 ${x1} ${y1} Z`} fill={C.red} opacity="0.4" /> : null}
    {Array.from({ length: 12 }, (_, i) => { const [a1, b1] = pt(i, r * 0.88), [a2, b2] = pt(i, r * 0.96); return <line key={i} x1={a1} y1={b1} x2={a2} y2={b2} stroke={i % 3 ? LINE : "#fff"} strokeWidth="6" strokeLinecap="round" />; })}
    <line x2={hx} y2={hy} stroke="#fff" strokeWidth="13" strokeLinecap="round" /><line x2={mx} y2={my} stroke="#fff" strokeWidth="8" strokeLinecap="round" />
    <line x2={sx} y2={sy} stroke={C.orange} strokeWidth="4" strokeLinecap="round" /><circle r="11" fill={C.orange} />
  </svg>;
};
const Phone = ({ e, f }) => {
  const a = e._at.screen ?? e._in, k = sp(f, a + 3, 12), ring = e.screen === "ring", W = 380, H = 740, g = f - a;
  const shake = ring ? Math.sin(f * 1.7) * 4 * (g % 45 < 24 ? 1 : 0) : 0;
  const card = (c, icon, t1, t2, extra) => <div style={{ margin: "0 16px", borderRadius: 24, background: "#fffffff2", padding: "20px 20px", transform: `translateY(${(1 - k) * -90}px) scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 1.5), ...extra }}>
    <div style={{ display: "flex", gap: 14, alignItems: "center" }}><div style={{ width: 54, height: 54, borderRadius: 15, background: c, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Glyph i={icon} size={32} color="#fff" f={f} at={a + 6} w={2.4} /></div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 25, color: "#101828" }}>{t1}</div></div>
    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: 27, lineHeight: 1.25, color: "#344054", marginTop: 12 }}>{t2.split(" ").map((w, i) => <span key={i} style={{ opacity: out(f, a + 8 + i * 4, a + 13 + i * 4) }}>{w} </span>)}</div></div>;
  return <div style={{ width: W, height: H, borderRadius: 58, background: "#05070d", border: "5px solid #3b4767", padding: 13, boxShadow: `0 40px 80px rgba(0,0,0,.55), 0 0 60px ${ring || e.screen === "fail" ? C.red : C.blue}44`, transform: `rotate(${shake * 0.5}deg) translateX(${shake}px)` }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 43, overflow: "hidden", position: "relative", background: ring ? "linear-gradient(170deg,#7a1f2b,#1a0c1c)" : e.screen === "pay" || e.screen === "fail" ? "#f6f8fc" : "linear-gradient(170deg,#233a78,#101a38)" }}>
      <div style={{ position: "absolute", top: 12, left: "50%", marginLeft: -50, width: 100, height: 27, borderRadius: 14, background: "#05070d" }} />
      {e.screen === "msg" || ring ? <div style={{ position: "absolute", top: 68, width: "100%", textAlign: "center", color: "#fff", fontFamily: FONT }}><div style={{ fontSize: 88, fontWeight: 800, letterSpacing: -3 }}>{e.time}</div></div> : null}
      {e.screen === "msg" ? <div style={{ position: "absolute", top: 230, width: "100%" }}>{card(C.blue, "i:message-circle", e.who || "A customer", e.msg)}</div> : null}
      {ring ? <><div style={{ position: "absolute", top: 220, width: "100%" }}>{card(C.red, "i:bell-ring", "ShopErrorsHigh", e.msg)}</div>
        {[0, 1, 2].map((i) => { const q = ((g + i * 15) % 45) / 45; return <div key={i} style={{ position: "absolute", left: 177 - 40 - q * 90, top: 580 - 40 - q * 90, width: 80 + q * 180, height: 80 + q * 180, borderRadius: 999, border: `4px solid ${C.green}`, opacity: (1 - q) * 0.8 }} />; })}
        <div style={{ position: "absolute", left: 177 - 46, top: 580 - 46, width: 92, height: 92, borderRadius: 46, background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}><Glyph i="i:phone-call" size={48} color="#fff" f={f} at={a} /></div></> : null}
      {e.screen === "pay" || e.screen === "fail" ? <div style={{ padding: "64px 24px 0", fontFamily: FONT, color: "#101828" }}><div style={{ fontWeight: 800, fontSize: 36 }}>Checkout</div>
        {["i:shirt", "i:headphones", "i:watch"].map((n, i) => <div key={n} style={{ display: "flex", gap: 16, alignItems: "center", marginTop: 18, background: "#fff", borderRadius: 18, padding: 13, boxShadow: "0 4px 14px rgba(16,24,40,.08)" }}><div style={{ width: 62, height: 62, borderRadius: 14, background: [`${C.blue}33`, `${C.orange}33`, `${C.purple}33`][i], display: "flex", alignItems: "center", justifyContent: "center" }}><Glyph i={n} size={38} color="#344054" f={f} at={a + i * 4} /></div><div><div style={{ width: 130, height: 14, borderRadius: 7, background: "#d0d5dd" }} /><div style={{ width: 80, height: 12, borderRadius: 6, background: "#eaecf0", marginTop: 10 }} /></div></div>)}
        <div style={{ marginTop: 34, height: 78, borderRadius: 22, background: e.screen === "fail" ? C.red : C.blue, color: "#fff", fontWeight: 800, fontSize: 30, display: "flex", alignItems: "center", justifyContent: "center", gap: 14, transform: `translateX(${e.screen === "fail" ? Math.sin(g * 1.5) * 14 * Math.max(0, 1 - g / 16) : 0}px)` }}>{e.screen === "fail" ? <><Glyph i="i:x" size={40} color="#fff" f={f} at={a} w={3} />Payment failed</> : <><div style={{ width: 32, height: 32, borderRadius: 20, border: "5px solid #ffffff55", borderTopColor: "#fff", transform: `rotate(${f * 14}deg)` }} />Paying</>}</div>
      </div> : null}
    </div>
  </div>;
};
const Sheet = ({ e, f }) => { // numbers being written down, row by row (rows = how many)
  const a = e._at.rows ?? e._in;
  return <div style={{ width: e.w || 520, borderRadius: 26, background: CARD, border: `3px solid ${col(e.c)}`, boxShadow: "0 30px 60px rgba(0,0,0,.5)", overflow: "hidden" }}>
    <div style={{ padding: "16px 26px", background: `${col(e.c)}2b`, fontFamily: FONT, fontWeight: 800, fontSize: 32, color: "#fff", display: "flex", gap: 14, alignItems: "center" }}><Glyph i={e.icon || "i:clipboard-list"} size={40} color="#fff" f={f} at={e._in + 4} />{e.t}</div>
    <div style={{ padding: "14px 26px 20px", height: e.data.length * 58 + 38 }}>{e.data.map((r, i) => { const n = e.rows - i; if (n <= 0.02) return null; const k = Math.min(1, n), txt = r[1].slice(0, Math.ceil(r[1].length * k)); const last = i === Math.ceil(e.rows) - 1;
      return <div key={i} style={{ display: "flex", justifyContent: "space-between", height: 58, alignItems: "center", fontFamily: MONO, fontSize: 32, color: "#fff", borderBottom: `2px solid ${LINE}` }}><span style={{ color: e.hot ? C.yellow : DIM, fontWeight: 700, transform: `scale(${e.hot ? 1 + 0.12 * Math.sin(Math.min(1, (f - e._at.hot) / 14) * Math.PI) : 1})` }}>{r[0]}</span><span style={{ color: col(r[2] || "white") }}>{txt}{last && k < 1 ? "▌" : ""}</span></div>; })}</div>
  </div>;
};
const Chart = ({ e, f }) => { // recorded data; upto (seconds) glides, the tip pulses
  const W = e.w || 900, H = e.h || 420, d = e.data, t0 = d[0][0], t1 = d[d.length - 1][0], X = (t) => ((t - t0) / (t1 - t0)) * W, Y = (v) => H - (v / e.yMax) * H;
  const up = Math.min(t1, Math.max(t0, e.upto)), val = (t) => { for (let i = 1; i < d.length; i++) if (t <= d[i][0]) return d[i - 1][1] + ((d[i][1] - d[i - 1][1]) * (t - d[i - 1][0])) / (d[i][0] - d[i - 1][0]); return d[d.length - 1][1]; };
  const pts = [...d.filter((q) => q[0] < up), [up, val(up)]].map((q) => `${X(q[0])},${Y(q[1])}`).join(" "), c = col(e.c || "red"), v = val(up), draw = out(f, e._in, e._in + 18);
  return <div style={{ padding: `30px 44px ${e.foot ? 104 : 64}px 100px`, background: CARD, border: `3px solid ${LINE}`, borderRadius: 28, boxShadow: "0 30px 70px rgba(0,0,0,.5)" }}>
    {e.t ? <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, color: "#fff", margin: "0 0 26px -64px", display: "flex", justifyContent: "space-between" }}><span>{e.t}</span><span style={{ fontFamily: MONO, color: v > (e.limit || 1e9) ? C.red : C.green }}>{v.toFixed(1)}{e.unit}</span></div> : null}
    <svg width={W} height={H} style={{ overflow: "visible", display: "block" }}>
      {[0, 0.5, 1].map((k) => <g key={k}><line x2={W * draw} y1={Y(k * e.yMax)} y2={Y(k * e.yMax)} stroke={LINE} strokeWidth="2" /><text x="-16" y={Y(k * e.yMax) + 9} textAnchor="end" fontFamily={MONO} fontSize="26" fill={DIM}>{k * e.yMax}{e.unit}</text></g>)}
      {(e.xt || []).map((t) => <text key={t} x={X(t)} y={H + 42} textAnchor="middle" fontFamily={MONO} fontSize="26" fill={DIM} opacity={draw}>{t}s</text>)}
      {e.limit ? <g><line x2={W * draw} y1={Y(e.limit)} y2={Y(e.limit)} stroke={C.yellow} strokeWidth="4" strokeDasharray="16 10" strokeDashoffset={-f * 0.8} /><text x={W} y={Y(e.limit) - 14} textAnchor="end" fontFamily={MONO} fontSize="26" fontWeight="700" fill={C.yellow} opacity={draw}>{e.limitT}</text></g> : null}
      <polygon points={`0,${H} ${pts} ${X(up)},${H}`} fill={c} opacity="0.2" /><polyline points={pts} fill="none" stroke={c} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round" />
      {[0, 1].map((i) => { const q = ((f + i * 14) % 28) / 28; return <circle key={i} cx={X(up)} cy={Y(v)} r={12 + q * 34} fill="none" stroke={c} strokeWidth="4" opacity={1 - q} />; })}<circle cx={X(up)} cy={Y(v)} r="13" fill="#fff" stroke={c} strokeWidth="6" />
    </svg>{e.foot ? <div style={{ position: "absolute", left: 36, bottom: 18, fontFamily: MONO, fontSize: 21, color: DIM }}>{e.foot}</div> : null}</div>;
};
const Wire = ({ e, f }) => { // x,y -> x2,y2 with moving dots; placed in world space
  const k = out(f, e._in, e._in + 14), mx = (e.x + e.x2) / 2, d = `M${e.x} ${e.y} C${mx} ${e.y} ${mx} ${e.y2} ${e.x2} ${e.y2}`, c = col(e.c);
  const at = (t) => { const u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [b[0] * e.x + b[1] * mx + b[2] * mx + b[3] * e.x2, b[0] * e.y + b[1] * e.y + b[2] * e.y2 + b[3] * e.y2]; };
  return <svg width="1920" height="1080" style={{ position: "absolute", overflow: "visible" }}><path d={d} fill="none" stroke={c} strokeWidth="5" pathLength={1} strokeDasharray="1 1.001" strokeDashoffset={1 - k} opacity=".55" />
    {k >= 1 ? [0, 1, 2].map((i) => { let t = ((f - e._in) / (e.speed || 40) + i / 3) % 1; if (e.back) t = 1 - t; const [x, y] = at(t); return <circle key={i} cx={x} cy={y} r="10" fill={c} stroke="#fff" strokeWidth="3" />; }) : null}</svg>;
};
const Ring = ({ e, f }) => { // countdown ring: v of max
  const r = e.r || 90, L = 2 * Math.PI * r, k = Math.min(1, e.v / e.max);
  return <svg width={r * 2 + 40} height={r * 2 + 40} viewBox={`${-r - 20} ${-r - 20} ${r * 2 + 40} ${r * 2 + 40}`}><circle r={r} fill={BG} stroke={LINE} strokeWidth="16" /><circle r={r} fill="none" stroke={col(e.c)} strokeWidth="16" strokeLinecap="round" strokeDasharray={`${L * k} ${L}`} transform="rotate(-90)" />
    <text y={r * 0.16} textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize={r * ((e.unit || "").length > 2 ? 0.48 : 0.62)} fill="#fff">{Math.round(e.v)}{e.unit}</text></svg>;
};
const Pill = ({ e, f }) => { const a = e._at.t ?? e._in, k = sp(f, a, 9, 220), c = col(e.c), hot = e.c === "red" ? 0.5 + 0.5 * Math.sin(f / 3.5) : 0; return <div style={{ padding: "14px 34px", borderRadius: 60, background: `${c}${e.c === "red" ? "ee" : "2e"}`, border: `4px solid ${c}`, boxShadow: `0 0 ${20 + hot * 50}px ${c}`, fontFamily: MONO, fontWeight: 700, fontSize: e.size || 44, color: "#fff", whiteSpace: "nowrap", transform: `scale(${0.75 + 0.25 * k})` }}>{e.t}</div>; };
const Count = ({ e }) => <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: e.size || 200, letterSpacing: -6, color: col(e.c || "white"), whiteSpace: "nowrap", textShadow: "0 10px 40px rgba(0,0,0,.6)" }}>{e.pre || ""}{Math.round(e.v)}<span style={{ fontSize: (e.size || 200) * 0.42, letterSpacing: -1 }}> {e.unit}</span></div>;
// the four signals, each with its own moving picture
const Lane = ({ e, f }) => { const g = f - e._in, slow = e.slow || 0, u = (g % 200) / 200, k = u < 0.2 ? u * 2.2 : 0.44 + (u - 0.2) * 0.45, x = 60 + Math.min(1, k) * 720; return <svg width="900" height="260"><rect x="20" y="150" width="860" height="22" rx="11" fill={LINE} /><rect x="20" y="150" width={x - 10} height="22" rx="11" fill={slow ? C.red : C.yellow} />{[0, 1, 2].map((i) => <circle key={i} cx={x - 50 - i * 26} cy={110 + Math.sin(f / 3 + i) * 6} r={9 - i * 2} fill={DIM} opacity={0.7 - i * 0.2} />)}<g transform={`translate(${x - 30},${60 + Math.sin(f / 4) * 3})`}><Glyph i="i:shopping-cart" size={86} color="#fff" f={f} at={e._in} /></g><g transform="translate(806,44)"><Glyph i="i:flag" size={100} color={C.green} f={f} at={e._in + 6} /></g></svg>; };
const Stream = ({ e, f }) => { const g = f - e._in, n = 2 + (e.busy || 0) * 4; return <svg width="900" height="260" style={{ maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)" }}>{[60, 130, 200].map((y) => <line key={y} x1="0" x2="900" y1={y + 30} y2={y + 30} stroke={LINE} strokeWidth="4" strokeDasharray="30 22" strokeDashoffset={-f * 4} />)}{Array.from({ length: 18 }, (_, i) => { const lane = i % 3, slot = Math.floor(i / 3), rank = [0, 2, 4, 1, 3, 5][slot], x = ((g * [9, 12, 10][lane] + slot * 170 + lane * 60) % 1020) - 70; return <g key={i} transform={`translate(${x},${[32, 102, 172][lane]})`} opacity={Math.max(0, Math.min(1, n - rank))}><Glyph i="i:shopping-cart" size={54} color={[C.teal, C.blue, "#fff"][lane]} f={f} at={-99} w={2.3} /></g>; })}</svg>; };
const Fails = ({ e, f }) => { const g = f - e._in, b = e._at.bad !== undefined ? f - e._at.bad : -1; return <svg width="900" height="260">{Array.from({ length: 30 }, (_, i) => { const x = 50 + (i % 10) * 89, y = 45 + Math.floor(i / 10) * 85, k = sp(g, i * 0.8, 12, 220), ord = [13, 4, 27, 8, 21, 16].indexOf(i), bad = ord >= 0 && b > ord * 4, q = bad ? Math.min(1, (b - ord * 4) / 10) : 0; return <g key={i} transform={`translate(${x},${y}) scale(${k * (1 + 0.35 * Math.sin(q * Math.PI) + (bad ? 0.06 * Math.sin(f / 4 + i) : 0))})`}><rect x="-32" y="-32" width="64" height="64" rx="18" fill={bad ? C.red : `${C.green}44`} stroke={bad ? "#fff" : C.green} strokeWidth="3" /><path d={bad ? "M-12 -12 L12 12 M12 -12 L-12 12" : "M-13 1 L-3 11 L14 -9"} stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>; })}</svg>; };
const Tank = ({ e, f }) => { const y = 235 - e.v * 200, wv = (o) => Array.from({ length: 31 }, (_, i) => `${200 + i * 16.67},${y + Math.sin(i / 2.4 + f / 6 + o) * 7}`).join(" "), c = e.v > 0.8 ? C.red : C.purple; return <svg width="900" height="260"><clipPath id="tk"><rect x="204" y="20" width="492" height="222" rx="26" /></clipPath><g clipPath="url(#tk)"><polygon points={`200,260 ${wv(0)} 700,260`} fill={c} opacity=".55" /><polygon points={`200,260 ${wv(2)} 700,260`} fill={c} opacity=".6" />{[0, 1, 2, 3, 4].map((i) => { const q = ((f + i * 17) % 60) / 60; return <circle key={i} cx={260 + i * 92} cy={240 - q * Math.max(0, 225 - y)} r={5 + (i % 3) * 3} fill="#fff" opacity={0.5 * (1 - q)} />; })}</g><rect x="202" y="18" width="496" height="226" rx="28" fill="none" stroke="#fff" strokeWidth="6" /></svg>; };
const Page = ({ e, f }) => { const a = e._in, n = Math.max(0, Math.floor((f - a) / 2)), txt = e.code; return <div style={{ padding: "14px 20px", borderRadius: 16, background: "#0d1426", border: `3px solid ${col(e.c)}`, fontFamily: MONO, fontSize: 25, color: "#dbe4f5", whiteSpace: "pre", boxShadow: "0 16px 36px rgba(0,0,0,.5)" }}><div style={{ color: DIM, fontSize: 22 }}>{e.t}</div>{txt.slice(0, n)}<span style={{ opacity: f % 20 < 11 ? 1 : 0, color: C.teal }}>▌</span></div>; };
// terminal or file: n = lines on screen (glides; commands type out), hl = [first, last] line lit, the rest dims
const Term = ({ e, f }) => {
  const z = e.size || 30, lh = z * 1.5, TC = { cmd: "#fff", out: "#c5d0e6", ok: C.green, err: "#ff8080", warn: C.yellow, dim: "#7f8db0", key: C.teal }, n = e.n ?? e.lines.length;
  const hk = e.hl && e.hl.length ? ez(f, e._at.hl ?? e._in, (e._at.hl ?? e._in) + 10) : 0;
  return <div style={{ width: e.w || 1200, borderRadius: 24, overflow: "hidden", background: "#0b1222f5", border: `3px solid ${e.c ? col(e.c) : LINE}`, boxShadow: `0 40px 90px rgba(0,0,0,.6), 0 0 ${40 + 12 * Math.sin(f / 12)}px ${col(e.c || "blue")}33` }}>
    <div style={{ height: 56, background: "#18223b", display: "flex", alignItems: "center", gap: 11, padding: "0 22px" }}>{["#f05252", "#fbbf24", "#34d399"].map((c) => <div key={c} style={{ width: 15, height: 15, borderRadius: 8, background: c }} />)}<span style={{ marginLeft: 12, fontFamily: MONO, fontSize: 24, color: DIM }}>{e.t}</span></div>
    <div style={{ padding: "20px 28px 24px", height: (e.rows || e.lines.length) * lh + 44, position: "relative", fontFamily: MONO, fontSize: z, lineHeight: `${lh}px`, whiteSpace: "pre" }}>
      {e.lines.map(([kind, t], i) => { const k = Math.max(0, Math.min(1, n - i)); if (k <= 0.02) return <div key={i} style={{ height: lh }} />; const lit = e.hl && e.hl.length && i >= e.hl[0] && i <= e.hl[1], txt = kind === "cmd" ? t.slice(0, Math.ceil(t.length * k)) : t;
        return <div key={i} style={{ height: lh, margin: "0 -14px", padding: "0 14px", borderRadius: 10, background: lit ? `rgba(244,107,42,${0.26 * hk})` : "transparent", boxShadow: lit ? `inset 6px 0 0 rgba(244,107,42,${hk})` : "none", color: TC[kind] || TC.out, fontWeight: kind === "cmd" || lit ? 700 : 400, opacity: (kind === "cmd" ? 1 : k) * (e.hl && e.hl.length && !lit ? 1 - 0.55 * hk : 1), transform: kind === "cmd" ? "none" : `translateX(${(1 - k) * -24}px)` }}>{kind === "cmd" ? <span style={{ color: C.orange }}>$ </span> : null}{txt}{i === Math.ceil(n) - 1 && (f % 20 < 12 || k < 1) ? <span style={{ color: C.orange }}>▌</span> : null}</div>; })}
    </div></div>;
};
const Cast = ({ e, f }) => <svg width="420" height="520" viewBox="-160 -180 320 400" style={{ overflow: "visible" }}><ellipse cx="0" cy="146" rx={92 + 4 * Math.sin(f / 18)} ry="14" fill="#000" opacity=".35" /><PersonArt e={{ ...e, color: e.c, label: undefined }} f={f} />{e.t ? <text y="200" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="34" fill="#fff">{e.t}</text> : null}</svg>;
const Say = ({ e, f }) => { const a = e._at.t ?? e._in; return <div style={{ maxWidth: e.w || 520, padding: "22px 32px", borderRadius: 30, background: "#fff", boxShadow: "0 20px 50px rgba(0,0,0,.5)", fontFamily: FONT, fontWeight: 800, fontSize: e.size || 40, lineHeight: 1.2, color: "#101828", position: "relative" }}>{e.t.split(" ").map((w, i) => <span key={i} style={{ opacity: out(f, a + i * 3, a + 6 + i * 3) }}>{w} </span>)}<div style={{ position: "absolute", left: e.tail === "right" ? "auto" : 46, right: e.tail === "right" ? 46 : "auto", bottom: -20, width: 0, height: 0, borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderTop: "24px solid #fff" }} /></div>; };
// pods landing on machines: have = pods wanted, placed = pods running; machines = [{ x, t, cap, on }]
const Fleet = ({ e, f }) => { const M = e.machines, vis = e.up; let left = e.placed; return <svg width="1700" height="620" style={{ overflow: "visible" }}>
  {M.map((m, i) => { const k = Math.max(0, Math.min(1, vis - i)), got = Math.max(0, Math.min(m.cap, left)); left -= m.cap; const cols = m.cols, w = cols * 104 + 40, h = Math.ceil(m.cap / cols) * 104 + 40; return k <= 0 ? null : <g key={i} transform={`translate(${m.x},${(1 - k) * 160})`} opacity={k}><rect width={w} height={h} rx="30" fill={CARD} stroke={C[m.c] || C.blue} strokeWidth="4" /><text x={w / 2} y={h + 46} textAnchor="middle" fontFamily={MONO} fontWeight="700" fontSize="30" fill="#fff">{m.t}</text><text x={w / 2} y={h + 82} textAnchor="middle" fontFamily={FONT} fontWeight="600" fontSize="28" fill={DIM}>{m.sub}</text>
    {Array.from({ length: m.cap }, (_, j) => { const q = Math.max(0, Math.min(1, got - j)), x = 20 + (j % cols) * 104 + 52, y = 20 + Math.floor(j / cols) * 104 + 52; return <g key={j} transform={`translate(${x},${y})`}><rect x="-42" y="-42" width="84" height="84" rx="20" fill="none" stroke={LINE} strokeWidth="3" strokeDasharray="8 8" strokeDashoffset={-f * 0.5} />{q > 0 ? <image href={staticFile("k8s/pod.svg")} x="-40" y="-40" width="80" height="80" transform={`translate(0,${(1 - q) * -260 + Math.sin(f / 10 + j) * 2}) scale(${0.6 + 0.4 * q})`} opacity={q} /> : null}</g>; })}</g>; })}
  {Array.from({ length: Math.max(0, Math.round(e.want - e.placed)) }, (_, i) => <g key={`p${i}`} transform={`translate(${60 + i * 104},${-90 + Math.sin(f / 7 + i) * 8})`}><rect x="-44" y="-44" width="88" height="88" rx="22" fill={`${C.yellow}22`} stroke={C.yellow} strokeWidth="4" /><image href={staticFile("k8s/pod.svg")} x="-32" y="-32" width="64" height="64" opacity=".75" /></g>)}</svg>; };
// course card: number badge, title, topics revealed one by one (n = how many shown); flips in
const Card = ({ e, f }) => { const c = col(e.c), a = e._in, flip = ez(f, a, a + 16), n = e.n ?? (e.items || []).length, dim = e.dim ? 0.45 : 1;
  return <div style={{ width: e.w || 400, borderRadius: 28, overflow: "hidden", background: CARD, border: `3px solid ${c}`, boxShadow: `0 30px 60px rgba(0,0,0,.5), 0 0 40px ${c}33`, transform: `perspective(900px) rotateY(${(1 - flip) * -80}deg)`, opacity: dim }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 24px", background: `linear-gradient(120deg, ${c}55, ${c}18)` }}>
      {e.i ? <div style={{ width: 64, height: 64, borderRadius: 18, background: c, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Glyph i={e.i} size={38} color="#fff" f={f} at={a + 6} w={2.2} /></div> : null}
      <div><div style={{ fontFamily: MONO, fontSize: 22, fontWeight: 700, color: c, letterSpacing: 2 }}>{e.kicker}</div><div style={{ fontFamily: FONT, fontWeight: 800, fontSize: e.ts || 38, color: "#fff", lineHeight: 1.1 }}>{e.t}</div></div></div>
    <div style={{ padding: "14px 26px 22px" }}>{(e.items || []).map((t, i) => { const k = Math.max(0, Math.min(1, n - i)); return <div key={i} style={{ display: "flex", gap: 12, alignItems: "center", fontFamily: FONT, fontWeight: 600, fontSize: e.size || 28, color: "#dbe4f5", lineHeight: 1.6, opacity: k, transform: `translateX(${(1 - k) * -20}px)` }}><span style={{ width: 10, height: 10, borderRadius: 5, background: c, flex: "none" }} />{t}</div>; })}</div>
  </div>; };
const KIND = { card: Card, term: Term, cast: Cast, say: Say, fleet: Fleet, tile: Tile, word: Word, dial: Dial, phone: Phone, sheet: Sheet, chart: Chart, ring: Ring, pill: Pill, count: Count, lane: Lane, stream: Stream, fails: Fails, tank: Tank, page: Page };

const El = ({ s, e, f, n }) => {
  const o = stateOf(s, e, f);
  if (o._in == null || f < o._in) return null;
  const gone = o._out != null ? ez(f, o._out, o._out + 9) : 0;
  if (gone >= 1) return null;
  if (e.k === "wire") return <div style={{ position: "absolute", inset: 0, opacity: 1 - gone }}><Wire e={o} f={f} /></div>;
  const k = sp(f, o._in), from = { left: [-260, 0], right: [260, 0], up: [0, 160], down: [0, -160] }[e.in] || [0, 30];
  const h = o._hit !== undefined ? Math.sin(Math.min(1, (f - o._hit) / 12) * Math.PI) * 0.14 : 0, rp = o._hit !== undefined ? (f - o._hit) / 22 : 2;
  const V = KIND[e.k], fl = e.still ? 0 : Math.sin(f / 22 + n * 1.7) * 5;
  return <div style={{ position: "absolute", left: o.x, top: o.y, zIndex: e.z || 1, transform: `translate(-50%,-50%) translate(${(1 - k) * from[0]}px,${(1 - k) * from[1] + fl}px) scale(${(o.s ?? 1) * (0.7 + 0.3 * k) * (1 + h) * (1 - gone * 0.25)}) rotate(${o.rot || 0}deg)`, opacity: Math.min(1, k * 1.7) * (1 - gone) * (o.op ?? 1) }}>
    {rp < 1 ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 120 + rp * 300, height: 120 + rp * 300, marginLeft: -(60 + rp * 150), marginTop: -(60 + rp * 150), borderRadius: 999, border: `6px solid ${col(o.c)}`, opacity: 1 - rp }} /> : null}
    <V e={o} f={f} />
  </div>;
};

export const XMotion = ({ s }) => {
  const f = useCurrentFrame();
  let cam = s.cam || [960, 540, 1], warm = 0;
  for (const c of s.cues) { if (f < c.at) break; if (c.cam) { const k = ez(f, c.at, c.at + (c.cd || 26)); cam = cam.map((v, i) => v + (c.cam[i] - v) * k); } if (c.mood !== undefined) warm += (c.mood - warm) * ez(f, c.at, c.at + 20); }
  const [cx, cy, z] = [cam[0] + Math.sin(f / 70) * 8, cam[1] + Math.cos(f / 90) * 6, cam[2]];
  const gx = 72 + Math.sin(f / 60) * 12, gy = 22 + Math.cos(f / 75) * 10;
  return <Ctx.Provider value={{ icons: s.icons || {} }}>
    <AbsoluteFill style={{ background: BG, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${gx}% ${gy}%, rgba(45,212,191,${0.2 * (1 - warm)}), transparent 48%), radial-gradient(circle at ${100 - gx}% ${100 - gy}%, rgba(96,165,250,${0.18 * (1 - warm)}), transparent 45%), radial-gradient(circle at 50% 50%, rgba(240,82,82,${0.26 * warm}), transparent 62%)` }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.1) 1.6px, transparent 1.6px)", backgroundSize: "44px 44px", backgroundPosition: `${-cx * 0.3 - f * 0.35}px ${-cy * 0.3 - f * 0.15}px` }} />
      <div style={{ position: "absolute", width: 1920, height: 1080, transformOrigin: "0 0", transform: `translate(${960 - cx * z}px,${540 - cy * z}px) scale(${z})` }}>
        {s.els.map((e, n) => <El key={e.id} s={s} e={e} f={f} n={n} />)}
      </div>
      {s.foot ? <div style={{ position: "absolute", right: 60, bottom: 46, fontFamily: MONO, fontSize: 22, color: DIM }}>{s.foot}</div> : null}
    </AbsoluteFill>
  </Ctx.Provider>;
};
