"""Shared helpers for LangChain from Zero episode builders (xmotion scenes)."""
import json, os

def tile(id, icon, x, y, t=None, c="blue", size=150, **p): return dict(id=id, k="tile", i="i:" + icon, x=x, y=y, c=c, size=size, **({"t": t} if t else {}), **p)
def word(id, x, y, t, size=80, **p): return dict(id=id, k="word", x=x, y=y, t=t, size=size, **p)
def wire(id, x, y, x2, y2, c="blue", **p): return dict(id=id, k="wire", x=x, y=y, x2=x2, y2=y2, c=c, **p)
def pill(id, x, y, t, c="blue", size=34, **p): return dict(id=id, k="pill", x=x, y=y, t=t, c=c, size=size, **p)
def card(id, x, y, kicker, t, items, c, icon, w=420, **p): return dict(id=id, k="card", x=x, y=y, kicker=kicker, t=t, items=items, c=c, i="i:" + icon, w=w, s=1.15, n=0, **p)
def term(id, x, y, title, lines, w=1400, size=32, **p): return dict(id=id, k="term", x=x, y=y, w=w, size=size, t=title, lines=lines, n=0, hl=[], **p)
def say(id, x, y, t, w=560, size=38, **p): return dict(id=id, k="say", x=x, y=y, t=t, w=w, size=size, **p)
def line(text, *beats): return dict(say=text, beats=[list(b) for b in beats])
def shot(els, *lines): return dict(type="xmotion", els=els, lines=list(lines))
H = lambda t: word("h", 960, 120, t, 62)


def subscribe(question):
    """Mid-video ask (Ajay, 17 Dec 2026): subscribe and comment, around the middle of every episode from 3 on."""
    return shot([
        tile("bell", "bell-ring", 960, 380, None, "red", 230),
        pill("sub", 960, 600, "Subscribe · new episode every week", "red", 34),
        say("q", 960, 800, question, w=1100, size=40),
    ], line("Quick pause. If this is helping you, hit subscribe, so you don't miss the next episode.",
            ("Quick pause", {"show": ["bell"]}), ("subscribe", {"show": ["sub"]})),
       line("And tell me in the comments: " + question, ("tell me", {"show": ["q"]})))


def subscribe_cc(question):
    """Mid-video ask for the single crash course video: no 'next episode' wording."""
    return shot([
        tile("bell", "bell-ring", 960, 380, None, "red", 230),
        pill("sub", 960, 600, "Subscribe · more AI agents videos coming", "red", 34),
        say("q", 960, 800, question, w=1100, size=40),
    ], line("Quick pause. If this is helping you, hit subscribe, so you don't miss the next video.",
            ("Quick pause", {"show": ["bell"]}), ("subscribe", {"show": ["sub"]})),
       line("And tell me in the comments: " + question, ("tell me", {"show": ["q"]})))


def save(n, title, chapters):
    ep = dict(slug=f"langchain-ep{n:02d}", title=title, format="explainer",
              voice="en-US-AndrewMultilingualNeural", pace=0.9, gap=0.7, music="pulse", calm=True, tracker=[],
              chapters=[dict(label=l, shots=s if isinstance(s, list) else [s]) for l, s in chapters])
    d = f"ai-series/course/ep{n:02d}"
    os.makedirs(d, exist_ok=True)
    json.dump(ep, open(f"{d}/episode.json", "w"), indent=1, ensure_ascii=False)
    w = sum(len(l["say"].split()) for c in ep["chapters"] for s in c["shots"] for l in s["lines"])
    print(f"saved {d}: {w} words, about {w / 130:.1f} minutes")


# ---- crash course (one long video, rendered one chapter per folder, then joined) ----
def cust(id, y, t, x=640, w=720, size=32, **p):
    """A customer's chat bubble (left)."""
    return say(id, x, y, t, w=w, size=size, **p)


def bot(id, y, t, x=1280, w=720, size=32, **p):
    """The helper's chat bubble (right)."""
    return say(id, x, y, t, w=w, size=size, tail="right", **p)


def recap(label, text_, nxt):
    """Chapter close, per the crash-course pattern: a one-sentence recap, then the hand-off."""
    return shot([
        pill("rk", 960, 300, "recap · " + label, "teal", 34),
        say("rs", 960, 520, text_, w=1300, size=44),
        word("nx", 960, 820, "next: ==" + nxt + "==", 56),
    ], line("Quick recap. " + text_, ("Quick recap", {"show": ["rk", "rs"]})),
       line("Next up: " + nxt + ".", ("Next up", {"show": ["nx"]})))


def save_cc(n, label, shots):
    ep = dict(slug=f"lcc-ch{n:02d}", title=f"LangChain crash course · {label}", format="explainer",
              voice="en-US-AndrewMultilingualNeural", pace=0.9, gap=0.7, music="pulse", calm=True, tracker=[],
              chapters=[dict(label=label, shots=shots)])
    d = f"ai-series/course/cc{n:02d}"
    os.makedirs(d, exist_ok=True)
    json.dump(ep, open(f"{d}/episode.json", "w"), indent=1, ensure_ascii=False)
    w = sum(len(l["say"].split()) for s in shots for l in s["lines"])
    print(f"cc{n:02d} {label}: {w} words, about {w / 130:.1f} min")
    return w
