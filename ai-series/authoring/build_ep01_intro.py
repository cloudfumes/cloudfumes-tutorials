"""LangChain from Zero #1: course introduction. What the course covers, as animated cards; use cases at the end.
Style: word-timed reveals (xmotion beats), no camera zoom, no sound effects.
Run from the repository root:  python3 ai-series/authoring/build_ep01_intro.py"""
import json, os, sys
sys.path.insert(0, "ai-series/authoring")
from lc import subscribe

def tile(id, icon, x, y, t=None, c="blue", size=150, **p): return dict(id=id, k="tile", i="i:" + icon, x=x, y=y, c=c, size=size, **({"t": t} if t else {}), **p)
def word(id, x, y, t, size=80, **p): return dict(id=id, k="word", x=x, y=y, t=t, size=size, **p)
def wire(id, x, y, x2, y2, c="blue", **p): return dict(id=id, k="wire", x=x, y=y, x2=x2, y2=y2, c=c, **p)
def pill(id, x, y, t, c="blue", size=34, **p): return dict(id=id, k="pill", x=x, y=y, t=t, c=c, size=size, **p)
def card(id, x, y, kicker, t, items, c, icon, w=400, **p): return dict(id=id, k="card", x=x, y=y, kicker=kicker, t=t, items=items, c=c, i="i:" + icon, w=360, s=1.15, n=0, **p)
def line(text, *beats): return dict(say=text, beats=[list(b) for b in beats])
def shot(els, *lines): return dict(type="xmotion", els=els, lines=list(lines))

welcome = shot([
    word("w1", 960, 380, "LangChain ==from Zero==", 130),
    pill("p1", 960, 560, "a free course · step by step · real code", "teal", 36),
    tile("ph", "message-square", 560, 820, "AI chat apps", "blue", 130),
    tile("bot", "bot", 960, 820, "your own AI helper", "orange", 130),
    wire("wq", 650, 820, 860, 820, "orange"),
    tile("cap", "graduation-cap", 1360, 820, "this course", "teal", 130),
], line("Welcome to LangChain from Zero.", ("Welcome", {"show": ["w1"]})),
   line("A free course that takes you from your very first line of LangChain code to real AI helpers for real businesses.",
        ("free course", {"show": ["p1"]})),
   line("If you've used an AI chat app and wondered how people build their own AI helpers, this course is for you.",
        ("chat app", {"show": ["ph"]}), ("their own", {"show": ["wq", "bot"]}), ("for you", {"show": ["cap"]})))

idea = shot([
    word("h", 960, 130, "LangChain in ==one picture==", 64),
    tile("you", "user-round", 230, 540, "you", "grey", 140),
    tile("eng", "cpu", 760, 540, "the model", "purple", 190, sub="the engine"),
    tile("car", "car", 760, 540, "LangChain", "teal", 190, sub="the car around it"),
    tile("tl", "wrench", 1400, 300, "tools", "orange", 120),
    tile("dt", "database", 1650, 540, "your data", "blue", 120),
    tile("mm", "brain", 1400, 790, "memory", "green", 120),
    wire("w1", 330, 540, 640, 540, "grey"), wire("w2", 880, 480, 1320, 320, "orange"),
    wire("w3", 880, 540, 1560, 540, "blue"), wire("w4", 880, 600, 1320, 770, "green"),
], line("So what is LangChain? Here's the whole idea in one picture.", ("one picture", {"show": ["h"]})),
   line("An AI model, like Claude, GPT or Gemini, is a powerful engine. It understands and writes language.",
        ("AI model", {"show": ["you", "w1", "eng"]})),
   line("But an engine alone doesn't take you anywhere. You need a car around it.",
        ("car", {"hide": ["eng"], "show": ["car"]})),
   line("LangChain is that car. It connects the model to tools, to your own data, and to memory.",
        ("tools", {"show": ["w2", "tl"]}), ("data", {"show": ["w3", "dt"]}), ("memory", {"show": ["w4", "mm"]})),
   line("And because it's a car, you can swap the engine for another model, without rebuilding everything.",
        ("swap", {"set": {"car": {"c": "purple"}}}), ("without", {"set": {"car": {"c": "teal"}}})))

y1, y2 = 520, 520
parts = shot([
    word("h", 960, 110, "What we'll ==cover==", 64),
    card("c1", 330, y1, "PART 1", "Talking to a model", ["What LangChain is", "Models", "Messages, tokens, cost", "Prompts", "Structured output"], "blue", "message-square", 400),
    card("c2", 760, y1, "PART 2", "Letting AI act", ["Tools", "Agents", "Guardrails", "Memory", "Streaming"], "orange", "bot", 400),
    card("c3", 1190, y1, "PART 3", "Answers from your files", ["Documents and chunks", "RAG", "MCP tools"], "teal", "file-text", 400),
    card("c4", 1620, y1, "PART 4", "LangGraph and LangSmith", ["Step-by-step flows", "Human approval", "Tracing and tests"], "purple", "workflow", 400),
    pill("fin", 960, 900, "PART 5 · four real business projects", "green", 38),
], line("Here's what we'll cover, in five parts.", ("five parts", {"show": ["h"]})),
   line("Part one, the basics. What LangChain is, how to talk to a model, what a token costs, and how to write good instructions.",
        ("Part one", {"show": ["c1"]}), ("talk to a model", {"set": {"c1": {"n": 2}}, "d": 20}),
        ("token", {"set": {"c1": {"n": 3}}, "d": 12}), ("instructions", {"set": {"c1": {"n": 5}}, "d": 20})),
   line("Part two, agents. We give the AI tools, so it can look things up and take action, safely.",
        ("Part two", {"show": ["c2"]}), ("tools", {"set": {"c2": {"n": 2}}, "d": 20}), ("safely", {"set": {"c2": {"n": 5}}, "d": 30})),
   line("Part three, your own data. The AI answers from your documents, instead of guessing.",
        ("Part three", {"show": ["c3"]}), ("documents", {"set": {"c3": {"n": 3}}, "d": 30})),
   line("Part four, control. With LangGraph you decide every step, and with LangSmith you see what happened.",
        ("Part four", {"show": ["c4"]}), ("every step", {"set": {"c4": {"n": 2}}, "d": 20}), ("LangSmith", {"set": {"c4": {"n": 3}}, "d": 12})),
   line("And part five brings it all together, in four real business projects.", ("part five", {"show": ["fin"]})))

how = shot([
    word("h", 960, 130, "How every episode ==works==", 64),
    pill("s1", 250, 400, "1 · what it is", "blue"), pill("s2", 690, 400, "2 · why you need it", "blue"),
    pill("s3", 1180, 400, "3 · a simple picture", "teal"), pill("s4", 1650, 400, "4 · the code", "orange"),
    dict(id="code", k="term", x=760, y=720, w=980, size=30, t="example.py", lines=[
        ["out", "from langchain.chat_models import init_chat_model"],
        ["out", "model = init_chat_model(\"claude-haiku-5-5\")"],
        ["out", "print(model.invoke(\"Hello!\").text)"]], n=3, hl=[]),
    pill("s5", 1530, 640, "5 · the real result", "green"), pill("s6", 1530, 760, "6 · a common mistake", "red"),
    pill("s7", 1530, 880, "7 · three things to remember", "purple"),
], line("Every episode follows the same simple path.", ("same simple path", {"show": ["h"]})),
   line("First, what the idea is. Then, why you'd need it. Then a simple picture from everyday life.",
        ("what the idea", {"show": ["s1"]}), ("why", {"show": ["s2"]}), ("picture", {"show": ["s3"]})),
   line("Then the code. And as I explain each line, that line lights up, so you always know where to look.",
        ("the code", {"show": ["s4", "code"]}), ("each line", {"set": {"code": {"hl": [0, 0]}}}),
        ("lights up", {"set": {"code": {"hl": [1, 1]}}}), ("where to look", {"set": {"code": {"hl": [2, 2]}}})),
   line("Then the real result, from a real run. A common mistake, so you don't make it. And three things to remember.",
        ("real result", {"show": ["s5"]}), ("mistake", {"show": ["s6"]}), ("three things", {"show": ["s7"]})))

need = shot([
    word("h", 960, 150, "What you ==need==", 64),
    tile("py", "code", 480, 520, "a little Python", "blue", 170),
    tile("lp", "laptop", 960, 520, "any computer", "teal", 170),
    tile("ky", "key-round", 1440, 520, "an API key", "orange", 170, sub="or a free local model"),
], line("What do you need? Just a little Python. If you can write a function, you're ready.", ("little Python", {"show": ["h", "py"]})),
   line("Any computer will do.", ("computer", {"show": ["lp"]})),
   line("And a key for an AI model. Or, if you'd rather not pay anything, a free model that runs on your own machine.",
        ("key", {"show": ["ky"]})))

cases = shot([
    word("h", 960, 130, "At the end: ==four businesses==", 64),
    card("b1", 330, 540, "PROJECT 1", "A dairy", ["Orders on WhatsApp", "Customer questions", "Farmer payments"], "teal", "milk", 400),
    card("b2", 760, 540, "PROJECT 2", "A clinic", ["Appointments", "Policy questions", "Doctor approval"], "blue", "stethoscope", 400),
    card("b3", 1190, 540, "PROJECT 3", "An online shop", ["Order tracking", "Returns and refunds", "Product questions"], "orange", "shopping-cart", 400),
    card("b4", 1620, 540, "PROJECT 4", "A recruitment agency", ["Reading CVs", "Matching jobs", "Morning summary"], "purple", "briefcase", 400),
], line("And at the end of the course, we take four businesses, and build real AI helpers for each one.",
        ("four businesses", {"show": ["h"]})),
   line("A dairy that takes milk orders on WhatsApp.", ("dairy", {"show": ["b1"], "set": {"b1": {"n": 3}}, "d": 40})),
   line("A clinic that books appointments.", ("clinic", {"show": ["b2"], "set": {"b2": {"n": 3}}, "d": 40})),
   line("An online shop that handles returns.", ("online shop", {"show": ["b3"], "set": {"b3": {"n": 3}}, "d": 40})),
   line("And a recruitment agency that reads hundreds of CVs.", ("recruitment", {"show": ["b4"], "set": {"b4": {"n": 3}}, "d": 40})),
   line("Every one of them uses only what you learned in this course. The businesses are made up, but the code and the results are real."))

bye = shot([
    word("h", 960, 420, "Next: ==What is LangChain?==", 90),
    pill("p", 960, 600, "episode 2", "teal", 40),
    pill("q", 960, 760, "which business are you most curious about? tell me in the comments", "orange", 30),
], line("In the next episode, we install LangChain, and write our very first program.", ("next episode", {"show": ["h", "p"]})),
   line("And tell me in the comments: which of the four businesses are you most curious about? See you there.",
        ("comments", {"show": ["q"]})))

ep = dict(slug="langchain-ep01-intro", title="LangChain from Zero #1: Course introduction", format="explainer",
          voice="en-US-AndrewMultilingualNeural", pace=0.9, gap=0.7, music="pulse", calm=True, tracker=[],
          chapters=[dict(label="Welcome", shots=[welcome]), dict(label="LangChain in one picture", shots=[idea]),
                    dict(label="What we'll cover", shots=[parts]), dict(label="How every episode works", shots=[how]), dict(label="Subscribe", shots=[subscribe("What do you want to build with AI?")]),
                    dict(label="What you need", shots=[need]), dict(label="Four business projects", shots=[cases]),
                    dict(label="Next episode", shots=[bye])])
os.makedirs("ai-series/course/ep01", exist_ok=True)
json.dump(ep, open("ai-series/course/ep01/episode.json", "w"), indent=1, ensure_ascii=False)
w = sum(len(l["say"].split()) for c in ep["chapters"] for s in c["shots"] for l in s["lines"])
print(f"saved: {w} words, about {w / 130:.1f} minutes")
