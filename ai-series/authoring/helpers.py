"""Small helpers to write an episode spec (episode.json) for the Remotion renderer in video/.
Every helper returns a plain dict. Canvas is 1920x1080; x, y are the CENTRE of an element."""
import json, os

def say(text, **cue): return dict(say=text, **cue)                      # a spoken line; cue = what changes when it starts
def show(text, *ids, **cue): return dict(say=text, show=list(ids), **cue)  # a spoken line that reveals elements
def el(id, k, x, y, **p): return dict(id=id, k=k, x=x, y=y, **p)
def pic(id, icon, x, y, t=None, color="blue", **p):                     # general icon (Lucide name, e.g. "bot")
    return el(id, "lic", x, y, i="i:" + icon, c=color, **({"t": t} if t else {}), **p)
def box(id, x, y, title, sub="", color="blue", w=380, h=130, size=38):
    return el(id, "block", x, y, w=w, h=h, t=title, sub=sub, c=color, size=size, subSize=26)
def text(id, x, y, t, size=40, **p): return el(id, "txt", x, y, t=t, size=size, **p)
def zone(id, x, y, w, h, t, color="blue"): return el(id, "zone", x, y, w=w, h=h, t=t, c=color)
def wire(id, x, y, x2, y2, color="blue", on=True, **p):                 # arrow with one slow moving dot
    return el(id, "wire", x, y, x2=x2, y2=y2, on=on, c=color, n=1, **p)
def term(rows, size=30, title="real output"):
    """rows: [(line_number, kind, text)]; kind = cmd | out | ok | err | dim. line_number = which spoken line reveals it (0 = first)."""
    out, d = [], {}
    for at, kind, t in rows:
        step = d.get(at, 0); out.append(dict(t=t, kind=kind, at=at, d=step)); d[at] = step + (34 if kind == "cmd" else 5)
    return dict(title=title, size=size, lines=out)
def code(file, lines, size=32): return dict(file=file, size=size, lines=[dict(t=t or " ", at=0) for t in lines])  # a blank line needs a space
meera = lambda mood="neutral": el("mee", "person", 420, 600, s=.9, color="purple", hairStyle="long", prop="laptop", mood=mood)
arjun = lambda mood="neutral": el("arj", "person", 820, 620, s=.9, color="orange", mood=mood)
def chapter(label, tag, track, *shots): return dict(label=label, tag=tag, track=track, shots=list(shots))

def save(path, slug, title, tracker, chapters):
    ep = dict(slug=slug, title=title, format="explainer", voice="en-US-AndrewNeural", pace=.9, music="pulse",
              calm=True, tracker=tracker, chapters=chapters)
    for c in chapters:                                                   # catch the usual mistakes before rendering
        for s in c["shots"]:
            ids = [e["id"] for e in s.get("els", [])]
            assert len(ids) == len(set(ids)), f"duplicate element id in {s.get('heading') or s['type']}"
            used = {i for l in s["lines"] for i in l.get("show", [])} | {i for l in s["lines"] for i in l.get("set", {})}
            if s.get("els"):
                shown = {i for l in s["lines"] for i in l.get("show", [])}
                assert used <= set(ids), f"unknown ids {used - set(ids)} in {s.get('heading') or s['type']}"
                assert set(ids) <= shown, f"never shown: {set(ids) - shown} in {s.get('heading') or s['type']}"
    os.makedirs(os.path.dirname(path), exist_ok=True)
    json.dump(ep, open(path, "w"), indent=1, ensure_ascii=False)
    n = sum(len(s["lines"]) for c in chapters for s in c["shots"])
    w = sum(len(l["say"].split()) for c in chapters for s in c["shots"] for l in s["lines"])
    print(f"saved {path}: {n} spoken lines, {w} words, about {w / 150:.1f} minutes")
