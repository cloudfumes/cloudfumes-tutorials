const http = require("http");
const os = require("os");
const warmup = Number(process.env.WARMUP_SECONDS || 15) * 1000;
const started = Date.now();
let hung = false;
const hog = [];
process.on("SIGTERM", () => process.exit(0));
http.createServer((req, res) => {
  const ready = Date.now() - started > warmup;
  if (req.url === "/healthz") { if (hung) return; res.end("ok"); return; }
  if (req.url === "/ready") { res.statusCode = ready ? 200 : 503; res.end(ready ? "ready" : "warming up"); return; }
  if (req.url === "/hang") { hung = true; res.end("main loop stuck (simulated)"); return; }
  if (req.url === "/leak") {
    const t = setInterval(() => { const b = Buffer.alloc(20 * 1024 * 1024, 1); hog.push(b); console.log(`holding ${hog.length * 20} MiB`); }, 300);
    res.end("leaking 20 MiB every 0.3s"); return;
  }
  if (req.url === "/burn") { const end = Date.now() + 60000; const spin = () => { const s = Date.now(); while (Date.now() - s < 50) {} if (Date.now() < end) setImmediate(spin); }; spin(); res.end("burning CPU for 60s"); return; }
  if (hung) return;
  if (!ready) { res.statusCode = 503; res.end(JSON.stringify({ error: "warming up", host: os.hostname() })); return; }
  res.end(JSON.stringify({ shop: "Kartly", status: "open", host: os.hostname() }));
}).listen(3000, () => console.log(`Kartly up, warming up for ${warmup / 1000}s`));
