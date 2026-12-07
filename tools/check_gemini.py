"""Checks what the GEMINI_API_KEY secret can do: lists models and makes three tiny calls.
Never prints the key."""
import base64, json, os, urllib.request, urllib.error

KEY = os.environ.get("GEMINI_API_KEY", "")
API = "https://generativelanguage.googleapis.com/v1beta"


def call(path, body=None):
    req = urllib.request.Request(f"{API}/{path}", data=json.dumps(body).encode() if body else None,
                                 headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        msg = e.read().decode(errors="replace")
        try:
            msg = json.loads(msg)["error"]["message"]
        except Exception:
            pass
        return e.code, msg[:300]


if not KEY:
    raise SystemExit("GEMINI_API_KEY is not set")
code, data = call("models?pageSize=1000")
if code != 200:
    raise SystemExit(f"List models failed: {code} {data}")
models = [m for m in data.get("models", [])]
names = [m["name"].split("/")[-1] for m in models]
gen = [m["name"].split("/")[-1] for m in models if "generateContent" in m.get("supportedGenerationMethods", [])]
print(f"Models visible: {len(names)}")


def pick(test):
    c = [n for n in gen if test(n)]
    c.sort(key=lambda n: (("lite" not in n), n), reverse=True)
    return c[0] if c else None


import re
plain = sorted([n for n in gen if re.fullmatch(r"gemini-\d+(\.\d+)?-flash(-latest)?", n)], key=lambda n: [float(x) for x in re.findall(r"\d+(?:\.\d+)?", n)[:1]], reverse=True)
text = plain[0] if plain else pick(lambda n: "flash" in n and not any(x in n for x in ("tts", "image", "audio", "live", "lite", "embedding", "omni")))
print("Plain flash text models:", plain[:5])
tts = pick(lambda n: "tts" in n and "flash" in n)
image = pick(lambda n: "flash-image" in n)
print("Veo models:", [n for n in names if "veo" in n] or "none")

# Text: try each regular Flash model until one answers (a 503 just means that one is busy).
for m in plain[:4]:
    code, d = call(f"models/{m}:generateContent", {"contents": [{"parts": [{"text": "Reply with the single word OK."}]}]})
    print(f"Text with {m}: " + ("WORKS -> " + d["candidates"][0]["content"]["parts"][0].get("text", "").strip()[:20] if code == 200 else f"HTTP {code}: {str(d)[:120]}"))

for label, model, body, check in [
    ("Text (agent brain)", text, {"contents": [{"parts": [{"text": "Reply with the single word OK."}]}]},
     lambda d: d["candidates"][0]["content"]["parts"][0].get("text", "").strip()[:20]),
    ("Voice (TTS)", tts, {"contents": [{"parts": [{"text": "Say: testing."}]}],
                          "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": "Sulafat"}}}}},
     lambda d: f"{len(base64.b64decode(next(p['inlineData']['data'] for p in d['candidates'][0]['content']['parts'] if 'inlineData' in p)))} bytes of audio"),
    ("Image (Nano Banana 2)", image, {"contents": [{"parts": [{"text": "A small green leaf on white, simple photo."}]}],
                                      "generationConfig": {"responseModalities": ["IMAGE"]}},
     lambda d: "image returned" if any("inlineData" in p for p in d["candidates"][0]["content"]["parts"]) else "no image"),
]:
    if not model:
        print(f"{label}: no model available")
        continue
    code, d = call(f"models/{model}:generateContent", body)
    if code == 200:
        try:
            print(f"{label}: WORKS with {model} -> {check(d)}")
        except Exception as e:
            print(f"{label}: {model} answered but unexpected shape ({e})")
    else:
        print(f"{label}: FAILS with {model} -> HTTP {code}: {d}")
