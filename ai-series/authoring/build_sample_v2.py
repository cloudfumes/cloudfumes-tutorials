"""Style sample v2 for LangChain from Zero (under a minute): context first, then code, then real output.
Word-timed reveals (xmotion beats), no camera zoom, no sound effects, a more conversational voice.
Run from the repository root:  python3 ai-series/authoring/build_sample_v2.py"""
import json, os

def tile(id, icon, x, y, t=None, c="blue", size=170, **p): return dict(id=id, k="tile", i="i:" + icon, x=x, y=y, c=c, size=size, **({"t": t} if t else {}), **p)
def word(id, x, y, t, size=90, **p): return dict(id=id, k="word", x=x, y=y, t=t, size=size, **p)
def say(id, x, y, t, **p): return dict(id=id, k="say", x=x, y=y, t=t, **p)
def wire(id, x, y, x2, y2, c="blue", **p): return dict(id=id, k="wire", x=x, y=y, x2=x2, y2=y2, c=c, **p)
def line(text, *beats): return dict(say=text, beats=[list(b) for b in beats])

context = dict(type="xmotion", els=[
    dict(id="ph", k="phone", x=520, y=540, screen="msg", time="9:41", msg="Write a birthday wish for my mom", who="You", **{"in": "up"}),
    tile("brain", "brain", 1320, 470, "the model", "purple", 230),
    tile("web", "globe", 1690, 250, "the internet", "blue", 120),
    wire("w0", 1620, 300, 1440, 400, "blue"),
    dict(id="mee", k="cast", x=330, y=560, c="purple", hairStyle="long", mood="neutral", t="Meera"),
    tile("dairy", "milk", 860, 420, "Sunrise Dairy", "teal", 150),
    dict(id="cnt", k="count", x=860, y=720, v=0, unit="homes", c="teal", size=120),
    say("q", 420, 250, "Will my milk come tomorrow?", w=560),
    say("no", 1320, 160, "Sorry, I can't check that.", w=480, tail="right"),
    tile("db", "database", 1320, 860, "Meera's records", "orange", 130),
    wire("w1", 1320, 620, 1320, 770, "orange"),
    tile("rules", "clipboard-list", 1700, 700, "rules", "teal", 120),
    word("lc", 960, 540, "This is ==LangChain==", 120),
], lines=[
    line("You've used an AI chat app. You type a question, and it answers.",
         ("AI chat app", {"show": ["ph"]}), ("answers", {"set": {"ph": {"screen": "msg"}}})),
    line("Behind it sits a model: a brain that has read much of the internet.",
         ("model", {"show": ["brain"]}), ("internet", {"show": ["web", "w0"]})),
    line("Now meet Meera. She runs Sunrise Dairy: milk for four thousand homes.",
         ("Meera", {"hide": ["ph", "web", "w0"], "show": ["mee"]}), ("Sunrise", {"show": ["dairy"]}),
         ("four thousand", {"show": ["cnt"], "set": {"cnt": {"v": 4000}}, "d": 40})),
    line("A customer asks: will my milk come tomorrow? She asks the brain.",
         ("customer", {"hide": ["cnt"], "show": ["q"]}), ("asks the brain", {"set": {"brain": {"c": "yellow"}}})),
    line("It has no idea. It has never seen Meera's records.",
         ("no idea", {"show": ["no"], "set": {"brain": {"c": "red"}}}), ("records", {"show": ["db"]})),
    line("It needs a way to reach those records, and some rules.",
         ("reach", {"show": ["w1"]}), ("rules", {"show": ["rules"]})),
    line("That connecting is what LangChain does.",
         ("LangChain", {"hide": ["mee", "dairy", "q", "no", "db", "w1", "rules", "brain"], "show": ["lc"]})),
])

code = dict(type="xmotion", els=[
    word("t2", 960, 140, "The whole idea, in ==a few lines==", 64),
    dict(id="code", k="term", x=960, y=560, w=1500, size=34, t="dairy_agent.py", lines=[
        ["out", "def subscription_status(customer_id: str) -> str:"],
        ["dim", '    """Look up a Sunrise Dairy milk subscription."""'],
        ["out", "    return records.get(customer_id)"],
        ["out", " "],
        ["out", "agent = create_agent("],
        ["out", "    model,"],
        ["out", "    tools=[subscription_status],"],
        ["out", '    system_prompt="Look things up. Never guess.")'],
    ], n=0, hl=[]),
], lines=[
    line("Here it is, in a few lines.",
         ("Here it is", {"show": ["t2", "code"]}), ("few lines", {"set": {"code": {"n": 8}}, "d": 50})),
    line("A normal Python function looks up one customer. That's a tool.",
         ("normal Python function", {"set": {"code": {"hl": [0, 0]}}}), ("looks up", {"set": {"code": {"hl": [2, 2]}}}),
         ("tool", {"set": {"code": {"hl": [0, 2]}}})),
    line("The model reads this sentence to know when to use it.",
         ("sentence", {"set": {"code": {"hl": [1, 1]}}})),
    line("Then create agent hands the model its tool, and its rules.",
         ("create agent", {"set": {"code": {"hl": [4, 4]}}}), ("tool", {"set": {"code": {"hl": [6, 6]}}}),
         ("rules", {"set": {"code": {"hl": [7, 7]}}})),
])

proof = dict(type="xmotion", els=[
    word("t3", 960, 140, "Same question, ==real output==", 64),
    dict(id="out", k="term", x=960, y=540, w=1640, size=30, t="real output · Claude Haiku 5.5 · 17 Dec 2026", lines=[
        ["cmd", "agent.invoke('I am SD-2041. Will my milk come tomorrow?')"],
        ["key", "[ai]   calls subscription_status('SD-2041')"],
        ["ok", "[tool] paused on 18 December, delivery resumes 19 December"],
        ["out", "[ai]   No, your milk won't come tomorrow, 18 December, because"],
        ["out", "       your subscription is paused that day."],
    ], n=1, hl=[]),
    say("yes", 1500, 880, "That's an agent.", w=420),
], lines=[
    line("Same question again.", ("Same question", {"show": ["t3", "out"]})),
    line("This time it calls the tool. Back comes the record: paused on the eighteenth.",
         ("calls the tool", {"set": {"out": {"n": 2, "hl": [1, 1]}}, "d": 14}),
         ("record", {"set": {"out": {"n": 3, "hl": [2, 2]}}, "d": 14})),
    line("So: no milk tomorrow. Look it up, then answer. That's an agent.",
         ("no milk", {"set": {"out": {"n": 5, "hl": [3, 4]}}, "d": 20}), ("agent", {"show": ["yes"]})),
])

ep = dict(slug="langchain-style-sample-v2", title="LangChain from Zero: style sample v2", format="explainer",
          voice="en-US-AndrewMultilingualNeural", pace=1.0, music="pulse", calm=True, tracker=[],
          chapters=[dict(label="Why LangChain?", tag=None, track=None, shots=[context]),
                    dict(label="The code", tag=None, track=None, shots=[code]),
                    dict(label="Real output", tag=None, track=None, shots=[proof])])
os.makedirs("ai-series/course/sample-v2", exist_ok=True)
json.dump(ep, open("ai-series/course/sample-v2/episode.json", "w"), indent=1, ensure_ascii=False)
w = sum(len(l["say"].split()) for c in ep["chapters"] for s in c["shots"] for l in s["lines"])
print(f"saved: {w} words, about {w / 160 * 60:.0f} s")
