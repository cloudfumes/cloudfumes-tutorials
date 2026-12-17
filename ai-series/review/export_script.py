"""Turn an episode.json into a readable script for the review team.
Shows, per chapter: what is on screen (headings, cards, code, output) and what is said, plus pace numbers.
Usage: python3 ai-series/review/export_script.py ai-series/course/ep03/episode.json > script.md"""
import json, sys, re

WPM = 130  # narration speed at pace 0.9, words per minute (measured target)


def plain(t):
    return re.sub(r"==", "", str(t))


def screen(e):
    k = e.get("k")
    if k == "term":
        body = "\n".join("    " + l[1] for l in e["lines"])
        return f"  [code/terminal: {e.get('t', '')}]\n{body}"
    if k == "card":
        return f"  [card {e.get('kicker', '')}: {e.get('t')}] " + " / ".join(e.get("items", []))
    if k in ("word", "pill", "say"):
        return f"  [{k}] {plain(e.get('t'))}"
    if k == "tile":
        return f"  [icon {e.get('i', '').replace('i:', '')}] {e.get('t', '')} {e.get('sub', '')}".rstrip()
    return None


ep = json.load(open(sys.argv[1]))
total = 0
out = [f"# {ep['title']}", ""]
for c in ep["chapters"]:
    words = sum(len(l["say"].split()) for s in c["shots"] for l in s["lines"])
    total += words
    out.append(f"## {c['label']}  ({words} words, about {words / WPM * 60:.0f} s)")
    for s in c["shots"]:
        out.append("On screen:")
        out += [x for x in (screen(e) for e in s.get("els", [])) if x]
        out.append("Narration:")
        out += [f"  - {l['say']}" for l in s["lines"]]
    out.append("")
out.insert(1, f"Total: {total} words, about {total / WPM:.1f} minutes at {WPM} words per minute.")
print("\n".join(out))
