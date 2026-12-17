"""LangChain from Zero thumbnail. Usage: python3 thumb_lc.py <ep> "<line 1>" "<line 2 with ==accent==>" "<tag>" out.png
Cards on the right: comma-separated icon:label pairs in env CARDS (default: the course map)."""
import os, re, subprocess, sys, tempfile, base64, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
ICONS = ROOT / "video/node_modules/lucide-static/icons"

def icon(name, color, size):
    svg = (ICONS / f"{name}.svg").read_text()
    svg = re.sub(r"<!--.*?-->", "", svg, flags=re.S)
    svg = svg.replace('stroke="currentColor"', f'stroke="{color}"').replace('width="24"', f'width="{size}"').replace('height="24"', f'height="{size}"')
    return svg.replace('stroke-width="2"', 'stroke-width="2.2"')

def accent(t):
    return re.sub(r"==(.+?)==", r'<span class="a">\1</span>', t)

ep, l1, l2, tag, out = sys.argv[1:6]
cards = os.environ.get("CARDS", "cpu:Models,wrench:Tools,bot:Agents,database:RAG").split(",")
cols = ["#a78bfa", "#fb923c", "#2dd4bf", "#60a5fa"]
logo = base64.b64encode(pathlib.Path(os.environ.get("LOGO", "/tmp/thumbs/logo.png")).read_bytes()).decode()

pos = [(-150, -175, -8), (150, -160, 7), (-155, 165, 6), (150, 178, -7)]
card_html = ""
for (c, (x, y, r)), col in zip(zip(cards, pos), cols):
    ic, label = c.split(":")
    card_html += f'''<div class="card" style="transform:translate(calc(-50% + {x}px), calc(-50% + {y}px)) rotate({r}deg);border-color:{col}88;box-shadow:0 0 34px {col}44, 0 18px 40px #0009">
      <div class="badge" style="background:{col}26;border-color:{col}">{icon(ic, col, 46)}</div><div class="lbl">{label}</div></div>'''

html = f'''<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@700;800;900&family=JetBrains+Mono:wght@700&display=block" rel="stylesheet">
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
body{{width:1280px;height:720px;overflow:hidden;position:relative;font-family:Inter,sans-serif;
 background:radial-gradient(700px 520px at 12% 18%, #0f4f4a 0%, transparent 70%), radial-gradient(720px 620px at 82% 55%, #3a1f12 0%, transparent 70%), #0a1020}}
.grid{{position:absolute;inset:0;opacity:.13;background-image:linear-gradient(#6aa8ff22 1px,transparent 1px),linear-gradient(90deg,#6aa8ff22 1px,transparent 1px);background-size:48px 48px}}
.pill{{position:absolute;left:64px;top:58px;font:700 26px 'JetBrains Mono';color:#5eead4;border:3px solid #2dd4bf;border-radius:40px;padding:10px 26px;background:#0b2a2a;box-shadow:0 0 24px #2dd4bf55}}
.t1{{position:absolute;left:58px;top:150px;font:400 112px/1 'Archivo Black';color:#fff;letter-spacing:-3px;text-shadow:0 8px 30px #000a}}
.t2{{position:absolute;left:58px;top:276px;font:400 112px/1 'Archivo Black';color:#fff;letter-spacing:-3px;text-shadow:0 8px 30px #000a}}
.a{{color:#ff7a1a;text-shadow:0 0 40px #ff7a1a66, 0 8px 30px #000a}}
.tag{{position:absolute;left:64px;top:420px;font:900 44px Inter;color:#0a1020;background:#fff;border-radius:16px;padding:10px 26px;transform:rotate(-2deg);box-shadow:0 14px 30px #0008}}
.ep{{position:absolute;left:64px;bottom:52px;display:flex;align-items:center;gap:18px}}
.ep .n{{width:118px;height:118px;border-radius:30px;background:linear-gradient(145deg,#ff8a2a,#e8580c);display:flex;align-items:center;justify-content:center;font:400 62px 'Archivo Black';color:#fff;box-shadow:0 0 36px #ff7a1a77, 0 14px 30px #0009}}
.ep .k{{font:800 30px Inter;color:#cbd5e1;line-height:1.15}}
.ep .k b{{color:#fff;font-weight:900}}
.hub{{position:absolute;left:1010px;top:372px;width:520px;height:520px;transform:translate(-50%,-50%)}}
.wire{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}}
.core{{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:170px;height:170px;border-radius:44px;background:linear-gradient(150deg,#14b8a6,#0f766e);border:4px solid #5eead4;display:flex;align-items:center;justify-content:center;box-shadow:0 0 70px #2dd4bfaa, 0 0 140px #2dd4bf55}}
.card{{position:absolute;left:50%;top:50%;width:180px;padding:16px 18px 16px;border-radius:26px;border:3px solid;background:linear-gradient(160deg,#1b2540,#111a2e);display:flex;flex-direction:column;align-items:center;gap:10px}}
.badge{{width:78px;height:78px;border-radius:22px;border:3px solid;display:flex;align-items:center;justify-content:center}}
.lbl{{font:900 30px Inter;color:#fff}}
.logo{{position:absolute;right:34px;top:30px;overflow:hidden;width:92px;height:92px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 22px #0008}}
.logo img{{width:96px;height:96px;object-fit:cover;border-radius:50%}}
</style></head><body><div class="grid"></div>
<div class="pill">{os.environ.get("PILL", "LANGCHAIN FROM ZERO")}</div>
<div class="t1">{accent(l1)}</div><div class="t2">{accent(l2)}</div>
<div class="tag">{tag}</div>
<div class="ep"><div class="n">{ep}</div><div class="k">{os.environ.get("EPK", f"Episode<br><b>{ep} of 20</b>")}</div></div>
<div class="hub">
 <svg class="wire" width="520" height="520" viewBox="0 0 520 520" fill="none" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round">
  <path d="M260 260 L110 85" stroke="#a78bfa"/><path d="M260 260 L410 100" stroke="#fb923c"/><path d="M260 260 L105 425" stroke="#2dd4bf"/><path d="M260 260 L410 438" stroke="#60a5fa"/></svg>
 {card_html}
 <div class="core">{icon("link", "#ffffff", 104)}</div>
</div>
<div class="logo"><img src="data:image/png;base64,{logo}"></div>
</body></html>'''

with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False) as f:
    f.write(html)
subprocess.run([os.environ.get("CHROME_PATH", "/usr/bin/google-chrome"), "--headless", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                "--window-size=1280,720", "--virtual-time-budget=6000", f"--screenshot={os.path.abspath(out)}", f.name],
               check=True, capture_output=True)
print(out)
