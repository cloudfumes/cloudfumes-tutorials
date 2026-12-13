const http = require("http");
const os = require("os");
const port = process.env.PORT || 3000;
const shop = process.env.SHOP_NAME || "unknown";
const banner = process.env.SALE_BANNER || "";
const version = process.env.APP_VERSION || "dev";
if (!process.env.DATABASE_URL) { console.error("ERROR: DATABASE_URL is not set"); process.exit(1); }
process.on("SIGTERM", () => { console.log("shutting down"); process.exit(0); });
const db = new URL(process.env.DATABASE_URL);
console.log(`Kartly web ${version} listening on ${port}, database host ${db.hostname}`);
http.createServer((req, res) => {
  if (req.url === "/healthz") { res.end("ok"); return; }
  http.get("http://payments", (p) => {
    let body = ""; p.on("data", (c) => body += c);
    p.on("end", () => {
      let pay; try { pay = JSON.parse(body); } catch { pay = { status: "unknown" }; }
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify({ shop, banner, version, web: os.hostname(), payments: pay.status, paymentsPod: pay.host }));
    });
  }).on("error", () => { res.statusCode = 503; res.end(JSON.stringify({ shop, banner, payments: "unreachable" })); });
}).listen(port);
