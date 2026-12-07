// Screenshots for episode 1, taken from the running stack (n8n on :5678, Mailpit on :8025).
//   node capture-ep01.mjs <output folder>
// Writes JPEGs (3840x2160) plus boxes.json (where each workflow node sits on canvas.jpg, as fractions of the frame).
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const OUT = path.resolve(process.argv[2] || "captures");
const N8N = "http://localhost:5678";
const MAIL = "http://localhost:8025";
const WF = "Ep01LeadAgent001";
fs.mkdirSync(OUT, { recursive: true });
const shots = [];
const log = (...a) => console.log("capture:", ...a);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, colorScheme: "light" });
const page = await ctx.newPage();

async function shot(name, opts = {}) {
  await page.waitForTimeout(opts.wait ?? 800);
  await page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: "jpeg", quality: 90, ...opts.shot });
  shots.push(name);
  log("saved", name);
}

async function quiet() {
  // Close welcome modals, banners and tours so the screenshots show only the work.
  for (let i = 0; i < 4; i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); }
  await page.addStyleTag({ content: `
    .el-overlay, .el-overlay-dialog, [data-test-id="banners"], .banner, [class*="Banner"], [data-test-id="ask-assistant-floating-button"],
    [data-test-id="chat-panel"], [class*="AskAssistant"], [data-test-id="welcome-modal"] { display: none !important; }
  ` });
}

// 1. The owner account (a fresh n8n asks for one).
const setup = await page.request.post(`${N8N}/rest/owner/setup`, {
  data: { email: "priya@priyasbakery.example", firstName: "Priya", lastName: "Baker", password: "NightShift2026!" },
});
log("owner setup", setup.status());
if (!setup.ok()) {
  const login = await page.request.post(`${N8N}/rest/login`, { data: { emailOrLdapLoginId: "priya@priyasbakery.example", password: "NightShift2026!" } });
  log("login", login.status());
}

// 2. The workflow canvas, fitted to the screen.
await page.goto(`${N8N}/workflow/${WF}`, { waitUntil: "networkidle" });
await page.waitForSelector('[data-test-id="canvas-node"]', { timeout: 60000 });
await quiet();
const fit = page.locator('[data-test-id="zoom-to-fit"]').first();
if (await fit.count()) await fit.click().catch(() => {});
await page.waitForTimeout(1200);
await shot("canvas");

const boxes = {};
for (const el of await page.locator('[data-test-id="canvas-node"]').all()) {
  const name = await el.getAttribute("data-node-name");
  const b = await el.boundingBox();
  if (name && b) boxes[name] = { x: b.x / 1920, y: b.y / 1080, w: b.width / 1920, h: b.height / 1080 };
}
fs.writeFileSync(path.join(OUT, "boxes.json"), JSON.stringify(boxes, null, 1));
log("node boxes", Object.keys(boxes).length);

// 3. A few node panels, opened the way a viewer would (double-click).
const panels = [
  ["Your business settings", "node-settings"],
  ["Ask Gemini to write the reply", "node-gemini"],
  ["Email the reply to the lead", "node-email"],
  ["Is it a real enquiry?", "node-if"],
  ["Save the lead to the Leads table", "node-save"],
  ["Every morning at 8", "node-schedule"],
];
for (const [name, file] of panels) {
  try {
    await page.locator(`[data-test-id="canvas-node"][data-node-name="${name}"]`).first().dblclick();
    await page.waitForSelector('[data-test-id="ndv"], .ndv-wrapper, [class*="NodeDetailsView"]', { timeout: 15000 });
    await shot(file, { wait: 1500 });
  } catch (e) {
    log("could not open", name, e.message.split("\n")[0]);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
}

// 4. Executions list and the data table, if this version shows them at these addresses.
for (const [url, file] of [[`${N8N}/workflow/${WF}/executions`, "executions"], [`${N8N}/home/datatables`, "datatables"]]) {
  try {
    await page.goto(url, { waitUntil: "networkidle" });
    await quiet();
    await shot(file, { wait: 1500 });
  } catch (e) { log("skip", file, e.message.split("\n")[0]); }
}
try {
  const link = page.getByText("Night-shift leads", { exact: true }).first();
  if (await link.count()) { await link.click(); await page.waitForLoadState("networkidle"); await quiet(); await shot("leads-table", { wait: 2000 }); }
} catch (e) { log("skip leads-table", e.message.split("\n")[0]); }

// 5. The practice inbox: the list, then every email.
await page.goto(MAIL, { waitUntil: "networkidle" });
await shot("inbox", { wait: 1200 });
const list = await (await page.request.get(`${MAIL}/api/v1/messages?limit=20`)).json();
for (const m of list.messages.reverse()) {
  // named after the recipient: email-ananya.rao, email-mark, email-priya
  const who = (m.To?.[0]?.Address || "unknown").split("@")[0].replace(/[^a-z0-9.]/gi, "");
  await page.goto(`${MAIL}/view/${m.ID}`, { waitUntil: "networkidle" });
  await shot(`email-${who}`, { wait: 1200 });
}
fs.writeFileSync(path.join(OUT, "emails.json"), JSON.stringify(list.messages.map((m) => ({ id: m.ID, from: m.From, to: m.To, subject: m.Subject })), null, 1));

fs.writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ shots, taken_at: new Date().toISOString() }, null, 1));
await browser.close();
log("done", shots.length, "screenshots");
