"""Make short Azure Speech voice samples so Ajay can pick the narrator by ear.

Reads AZURE_SPEECH_KEY and AZURE_SPEECH_REGION from the environment (GitHub secrets).
Writes samples/<NN>-<voice>.mp3 plus samples/voices.txt (the full Indian English list).
"""
import json, os, sys, urllib.request
from xml.sax.saxutils import escape

KEY = os.environ.get("AZURE_SPEECH_KEY", "").strip()
REGION = os.environ.get("AZURE_SPEECH_REGION", "").strip()
if not KEY or not REGION:
    sys.exit("AZURE_SPEECH_KEY / AZURE_SPEECH_REGION are not set")

BASE = f"https://{REGION}.tts.speech.microsoft.com/cognitiveservices"
OUT = "samples"
os.makedirs(OUT, exist_ok=True)

# The same lines as scenes 2-3 of video 1, with natural pauses.
LINES = [
    ("Here's the good news.", 300),
    ("When a key lands on a public GitHub repository, AWS often spots it within seconds, and locks it down.", 450),
    ("But keys don't only leak on GitHub.", 300),
    ("They leak in build logs, on laptops, in a screenshot... or with a contractor who left last month.", 700),
    ("So here's the real question for every engineering leader.", 500),
    ("If a key leaks somewhere AWS can't see... who tells you?", 0),
]

def get(url):
    req = urllib.request.Request(url, headers={"Ocp-Apim-Subscription-Key": KEY})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()

voices = json.loads(get(f"{BASE}/voices/list"))
indian = [v for v in voices if v.get("Locale") == "en-IN"]
with open(os.path.join(OUT, "voices.txt"), "w") as f:
    for v in sorted(indian, key=lambda v: (v["Gender"], v["ShortName"])):
        f.write(f'{v["ShortName"]:42} {v["Gender"]:7} {v.get("VoiceType","")}  styles={",".join(v.get("StyleList", []))}\n')
print(f"{len(indian)} Indian English voices available")

def pick(locale, gender, limit, skip_words=("Multilingual",)):
    out = [v for v in voices if v.get("Locale") == locale and v["Gender"] == gender
           and v.get("VoiceType") == "Neural" and not any(w in v["ShortName"] for w in skip_words)]
    return [v["ShortName"] for v in out][:limit]

chosen = pick("en-IN", "Male", 6) + pick("en-IN", "Female", 3)
if os.environ.get("VOICES"):
    chosen = [v.strip() for v in os.environ["VOICES"].split(",") if v.strip()]
# Two international voices for comparison
if not os.environ.get("VOICES"):
    for name in ("en-US-AndrewNeural", "en-GB-RyanNeural"):
        if any(v["ShortName"] == name for v in voices):
            chosen.append(name)

def ssml(voice):
    lang = voice[:5]
    body = "".join(
        escape(text) + (f'<break time="{pause}ms"/>' if pause else "") + " "
        for text, pause in LINES
    )
    return (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="{lang}">'
            f'<voice name="{voice}"><prosody rate="-4%">{body}</prosody></voice></speak>')

done = 0
for i, voice in enumerate(chosen, 1):
    req = urllib.request.Request(
        f"{BASE}/v1", data=ssml(voice).encode("utf-8"), method="POST",
        headers={"Ocp-Apim-Subscription-Key": KEY, "Content-Type": "application/ssml+xml",
                 "X-Microsoft-OutputFormat": "audio-48khz-192kbitrate-mono-mp3",
                 "User-Agent": "cloudfumes-tutorials"})
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            audio = r.read()
    except urllib.error.HTTPError as e:
        print(f"{voice}: HTTP {e.code} {e.read()[:200]!r}")
        continue
    name = f"{i:02d}-{voice.replace(':', '-')}.mp3"
    open(os.path.join(OUT, name), "wb").write(audio)
    print(f"{name}: {len(audio)//1024} KB")
    done += 1

if not done:
    sys.exit("no samples were made")
