"""LangChain crash course: writes one episode.json per chapter to ai-series/course/ccNN/.
Run from the repository root:  python3 ai-series/authoring/build_cc.py
Each chapter renders on its own ("ai-video" workflow, episode=ccNN); join_cc.py joins them into one video."""
import re, sys; sys.path.insert(0, "ai-series/authoring")
from lc import save_cc
from cc_a import ch1, ch2, ch3, ch4
from cc_b import ch5, ch6, ch7, ch8, ch9
from cc_c import ch0, ch10, ch11, ch12, ch13, ch14

CHAPTERS = [
    ("Welcome", ch0), ("What is LangChain?", ch1), ("Setup and first program", ch2), ("Chat models up close", ch3),
    ("Messages, tokens and cost", ch4), ("Prompts and templates", ch5), ("Structured output", ch6), ("Tools", ch7),
    ("Agents", ch8), ("Memory", ch9), ("Guardrails", ch10), ("RAG: answers from your documents", ch11),
    ("LangGraph and LangSmith", ch12), ("Project: a dairy's WhatsApp helper", ch13), ("Wrap-up", ch14),
]

norm = lambda w: re.sub(r"[^a-z0-9%]", "", w.lower())


def check_beats(shots, label):
    bad = 0
    for s in shots:
        for l in s["lines"]:
            said = [norm(w) for w in l["say"].split() if norm(w)]
            k = 0
            for words, _ in l["beats"]:
                want = [norm(w) for w in words.split() if norm(w)]
                hit = next((j for j in range(k, len(said) - len(want) + 1) if said[j:j + len(want)] == want), -1)
                if hit < 0:
                    print(f"  BEAT MISSING [{label}] '{words}' in: {l['say']}")
                    bad += 1
                else:
                    k = hit + 1
                if "-" in words or "'" in words:
                    print(f"  beat has a hyphen or apostrophe [{label}] '{words}'")
    return bad


if __name__ == "__main__":
    total, bad = 0, 0
    for n, (label, shots) in enumerate(CHAPTERS):
        bad += check_beats(shots, label)
        total += save_cc(n, label, shots)
    print(f"TOTAL {total} words, about {total / 130:.0f} minutes at 130 wpm; {bad} beat problems")
