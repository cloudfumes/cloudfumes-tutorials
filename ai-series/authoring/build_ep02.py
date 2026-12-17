"""LangChain from Zero #2: What is LangChain, and why does it exist?
Lab: ai-series/lab/ep02.py, run 17 Dec 2026 (saved copy: ai-series/lab/runs/ep02-2026-12-17.txt).
Run from the repository root:  python3 ai-series/authoring/build_ep02.py"""
import json, os

def tile(id, icon, x, y, t=None, c="blue", size=150, **p): return dict(id=id, k="tile", i="i:" + icon, x=x, y=y, c=c, size=size, **({"t": t} if t else {}), **p)
def word(id, x, y, t, size=80, **p): return dict(id=id, k="word", x=x, y=y, t=t, size=size, **p)
def wire(id, x, y, x2, y2, c="blue", **p): return dict(id=id, k="wire", x=x, y=y, x2=x2, y2=y2, c=c, **p)
def pill(id, x, y, t, c="blue", size=34, **p): return dict(id=id, k="pill", x=x, y=y, t=t, c=c, size=size, **p)
def card(id, x, y, kicker, t, items, c, icon, **p): return dict(id=id, k="card", x=x, y=y, kicker=kicker, t=t, items=items, c=c, i="i:" + icon, w=420, s=1.15, n=0, **p)
def term(id, x, y, title, lines, w=1400, size=32, **p): return dict(id=id, k="term", x=x, y=y, w=w, size=size, t=title, lines=lines, n=0, hl=[], **p)
def line(text, *beats): return dict(say=text, beats=[list(b) for b in beats])
def shot(els, *lines): return dict(type="xmotion", els=els, lines=list(lines))
H = lambda t: word("h", 960, 120, t, 62)

title = shot([
    pill("ep", 960, 330, "LangChain from Zero · episode 2", "teal", 34),
    word("t", 960, 480, "What is ==LangChain?==", 130),
    word("t2", 960, 640, "and why does it exist?", 60),
], line("Welcome back to LangChain from Zero. Episode two.", ("Episode two", {"show": ["ep"]})),
   line("What is LangChain? And why does it exist at all?", ("What is", {"show": ["t"]}), ("why", {"show": ["t2"]})))

layers = shot([
    H("First: an app and a ==model=="),
    tile("you", "user-round", 260, 560, "you", "grey", 140),
    tile("app", "message-square", 760, 560, "the chat app", "blue", 170, sub="what you see"),
    tile("llm", "cpu", 1340, 560, "the model (LLM)", "purple", 210, sub="what does the thinking"),
    wire("w1", 350, 560, 650, 560, "grey"), wire("w2", 870, 560, 1210, 560, "purple"),
    pill("def", 1340, 860, "trained on huge amounts of text", "purple", 30),
    pill("api", 1030, 420, "API", "orange", 30),
], line("Let's start with something you already know. A chat app. You type a question, and it answers.",
        ("chat app", {"show": ["h", "you", "app", "w1"]})),
   line("But the app itself isn't the clever part. Behind it sits a model. A large language model, or L L M.",
        ("Behind it", {"show": ["w2", "llm"]})),
   line("It's a program that was trained on huge amounts of text, so it can understand and write language.",
        ("trained", {"show": ["def"]})),
   line("The app talks to the model through an A P I. Think of it as a phone line to the model.",
        ("A P I", {"show": ["api"]})))

why = shot([
    H("So why not just ==call the model?=="),
    card("p1", 380, 560, "PROBLEM 1", "Every model is different", ["Different code", "Different formats", "Hard to switch"], "orange", "plug"),
    card("p2", 960, 560, "PROBLEM 2", "It can't see your world", ["No access to your data", "Can't take actions", "Forgets the last chat"], "red", "lock"),
    card("p3", 1540, 560, "PROBLEM 3", "A lot of plumbing", ["Tools", "Memory", "Documents", "Safety checks"], "purple", "wrench"),
], line("So if you want to build your own AI app, why not just call the model directly? You can. But you'll quickly hit three problems.",
        ("three problems", {"show": ["h"]})),
   line("One. Every model company has its own way of talking. Different code, different formats. Switching from one model to another means rewriting your app.",
        ("One", {"show": ["p1"]}), ("Different code", {"set": {"p1": {"n": 2}}, "d": 20}), ("Switching", {"set": {"p1": {"n": 3}}, "d": 12})),
   line("Two. The model can't see your world. Not your data, not your systems. And it forgets the last conversation.",
        ("Two", {"show": ["p2"]}), ("Not your data", {"set": {"p2": {"n": 1}}, "d": 12}), ("systems", {"set": {"p2": {"n": 2}}, "d": 12}),
        ("forgets", {"set": {"p2": {"n": 3}}, "d": 12})),
   line("Three. To fix that, you'd write a lot of plumbing yourself. Tools, memory, documents, safety checks.",
        ("Three", {"show": ["p3"]}), ("Tools", {"set": {"p3": {"n": 1}}, "d": 8}), ("memory", {"set": {"p3": {"n": 2}}, "d": 8}),
        ("documents", {"set": {"p3": {"n": 3}}, "d": 8}), ("safety", {"set": {"p3": {"n": 4}}, "d": 8})))

adapter = shot([
    H("LangChain is the ==adapter, and the toolbox=="),
    tile("ad", "plug-zap", 960, 470, "LangChain", "teal", 220, sub="one plug for every model"),
    pill("m1", 380, 250, "Claude", "purple", 34), pill("m2", 380, 470, "GPT", "green", 34), pill("m3", 380, 690, "Gemini", "blue", 34),
    pill("m4", 380, 880, "free local model", "grey", 30),
    wire("a1", 500, 250, 830, 430, "purple"), wire("a2", 470, 470, 830, 470, "green"), wire("a3", 500, 690, 830, 510, "blue"),
    tile("o1", "wrench", 1560, 280, "tools", "orange", 120), tile("o2", "database", 1680, 520, "your data", "blue", 120),
    tile("o3", "brain", 1560, 760, "memory", "green", 120),
    wire("b1", 1090, 430, 1470, 300, "orange"), wire("b2", 1090, 470, 1590, 520, "blue"), wire("b3", 1090, 510, 1470, 740, "green"),
], line("LangChain solves all three. Think of the travel adapter you carry abroad. One plug that fits every socket.",
        ("travel adapter", {"show": ["h", "ad"]})),
   line("In the same way, your code talks to LangChain, and LangChain talks to Claude, to G P T, to Gemini, or to a free model on your own computer.",
        ("Claude", {"show": ["m1", "a1"]}), ("G P T", {"show": ["m2", "a2"]}), ("Gemini", {"show": ["m3", "a3"]}), ("free model", {"show": ["m4"]})),
   line("And on the other side, it gives the model what it was missing. Tools, your data, and memory.",
        ("Tools", {"show": ["o1", "b1"]}), ("your data", {"show": ["o2", "b2"]}), ("memory", {"show": ["o3", "b3"]})))

whatis = shot([
    H("LangChain in ==one sentence=="),
    word("def", 960, 330, "A free, open-source framework", 66),
    word("def2", 960, 420, "for building apps on top of ==language models==", 58),
    pill("py", 760, 540, "Python", "blue", 32), pill("js", 1160, 540, "JavaScript", "yellow", 32),
    card("f1", 430, 790, "START HERE", "LangChain", ["Models, tools, agents"], "teal", "link"),
    card("f2", 960, 790, "LATER", "LangGraph", ["Control every step"], "purple", "workflow"),
    card("f3", 1490, 790, "LATER", "LangSmith", ["See what happened"], "orange", "eye"),
], line("So here it is in one sentence. LangChain is a free, open-source framework for building apps on top of language models.",
        ("one sentence", {"show": ["h"]}), ("free", {"show": ["def"]}), ("building apps", {"show": ["def2"]})),
   line("It works in Python and in JavaScript. In this course, we use Python.",
        ("Python", {"show": ["py"]}), ("JavaScript", {"show": ["js"]})),
   line("You'll also hear two sister names. LangChain is where we start.",
        ("LangChain is where", {"show": ["f1"], "set": {"f1": {"n": 1}}, "d": 20})),
   line("LangGraph is for when you want to control every single step. And LangSmith shows you what your app did. Both come later in the course.",
        ("LangGraph", {"show": ["f2"], "set": {"f2": {"n": 1}}, "d": 20}), ("LangSmith", {"show": ["f3"], "set": {"f3": {"n": 1}}, "d": 20})))

install = shot([
    H("Let's ==install it=="),
    term("t", 960, 440, "terminal", [
        ["cmd", "pip install langchain langchain-anthropic"],
        ["dim", "Successfully installed langchain-1.7.0 langchain-anthropic-1.9.1 ..."],
        ["cmd", "export ANTHROPIC_API_KEY=your-key-here"]], w=1500, size=32),
    pill("k", 960, 760, "keep the key out of your code", "red", 32),
], line("Enough talk. Let's install it. One line in the terminal: pip install langchain, and the package for the model we want. Here, Claude.",
        ("install", {"show": ["h", "t"]}), ("pip install", {"set": {"t": {"n": 2}}, "d": 30})),
   line("Then you give it your key for the model, as a setting on your computer. Never paste the key into your code.",
        ("key", {"set": {"t": {"n": 3}}, "d": 30}), ("Never", {"show": ["k"]})))

sdk = shot([
    H("Without LangChain: the ==model's own code=="),
    term("c", 960, 400, "direct.py (shortened)", [
        ["out", "import anthropic"],
        ["out", "client = anthropic.Anthropic()"],
        ["out", "msg = client.messages.create("],
        ["out", "    model=\"claude-haiku-5-5\", max_tokens=200,"],
        ["out", "    messages=[{\"role\": \"user\", \"content\": question}])"],
        ["out", "print(msg.content[0].text)"]], w=1400, size=32),
    term("o", 960, 860, "real output · 17 Dec 2026", [
        ["out", "A large language model is an AI system trained on vast amounts"],
        ["out", "of text to understand and generate human-like language."]], w=1400, size=28),
], line("First, let's see life without LangChain. This is how you'd call Claude using its own code.",
        ("without LangChain", {"show": ["h", "c"], "set": {"c": {"n": 6}}, "d": 40})),
   line("You import that company's library, and create a client.", ("import", {"set": {"c": {"hl": [0, 1]}}})),
   line("Then you build the request in exactly the shape this company expects.", ("request", {"set": {"c": {"hl": [2, 4]}}})),
   line("And you dig the answer out of its reply. We asked, what is a large language model? And it works.",
        ("dig", {"set": {"c": {"hl": [5, 5]}}}), ("it works", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})),
   line("But every line here belongs to one company. Switch to another model, and you rewrite all of it.",
        ("every line", {"set": {"c": {"hl": [0, 5]}}})))

lc = shot([
    H("With LangChain: ==four lines=="),
    term("c", 960, 380, "with_langchain.py (shortened)", [
        ["out", "from langchain.chat_models import init_chat_model"],
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["out", "reply = model.invoke(question)"],
        ["out", "print(reply.text)"]], w=1400, size=34),
    term("o", 960, 790, "real output · 17 Dec 2026", [
        ["out", "A large language model is an AI system trained on vast amounts"],
        ["out", "of text to understand and generate human-like language."],
        ["dim", "type: AIMessage   tokens: 22 in, 32 out"]], w=1400, size=28),
], line("Now the same thing with LangChain. Four lines.", ("LangChain", {"show": ["h", "c"], "set": {"c": {"n": 4}}, "d": 30})),
   line("Line one brings in one function, init chat model.", ("Line one", {"set": {"c": {"hl": [0, 0]}}})),
   line("Line two picks the model, written as company, colon, model name.", ("Line two", {"set": {"c": {"hl": [1, 1]}}})),
   line("Line three asks the question. Invoke just means, run it.", ("Line three", {"set": {"c": {"hl": [2, 2]}}})),
   line("And line four prints the reply.", ("line four", {"set": {"c": {"hl": [3, 3]}}})),
   line("Same answer. And the reply comes back as a standard message object, with the token count attached. Every model returns that same shape.",
        ("Same answer", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20}), ("token count", {"set": {"o": {"n": 3}}, "d": 12})))

swap = shot([
    H("Switch the model: ==change one string=="),
    term("c", 960, 330, "with_langchain.py", [
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["key", "model = init_chat_model(\"anthropic:claude-sonnet-5-5\")"]], w=1400, size=34, rows=2),
    term("o", 960, 650, "real output · Claude Sonnet 5.5", [
        ["out", "A large language model is an AI system trained on vast amounts of text"],
        ["out", "to understand and generate human-like language by predicting what"],
        ["out", "words are likely to come next."],
        ["dim", "tokens: 22 in, 44 out"]], w=1400, size=28),
    pill("n", 960, 930, "another company? install its package, add its key, change the string", "teal", 26),
], line("Now the magic trick. Want a different model? Change one string.",
        ("one string", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("Here we swap the small, fast Haiku for the bigger Sonnet. Nothing else changes.",
        ("swap", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 12})),
   line("And it answers, a little more fully this time.", ("answers", {"show": ["o"], "set": {"o": {"n": 4}}, "d": 30})),
   line("Moving to another company works the same way. Install its package, add its key, and change that one string.",
        ("another company", {"show": ["n"]})))

mistake = shot([
    H("A common mistake: ==old tutorials=="),
    term("e", 960, 420, "real output · langchain 1.7.0", [
        ["cmd", "from langchain.chains import LLMChain"],
        ["err", "ModuleNotFoundError: No module named 'langchain.chains'"],
        ["cmd", "from langchain.llms import OpenAI"],
        ["err", "ModuleNotFoundError: No module named 'langchain.llms'"]], w=1400, size=32),
    pill("v", 960, 730, "LangChain 1.0 cleaned house: old code moved to langchain-classic", "orange", 28),
    pill("f", 960, 850, "check the date on any tutorial · this course uses 1.7", "green", 28),
], line("Before we finish, a mistake almost every beginner makes.", ("mistake", {"show": ["h"]})),
   line("You find a popular tutorial, copy its code, and it breaks. We tried two famous lines from older tutorials on today's LangChain.",
        ("breaks", {"show": ["e"], "set": {"e": {"n": 2}}, "d": 30}), ("two famous lines", {"set": {"e": {"n": 4}}, "d": 30})),
   line("Both fail. Module not found.", ("Both fail", {"set": {"e": {"hl": [1, 1]}}}), ("not found", {"set": {"e": {"hl": [3, 3]}}})),
   line("That's because LangChain version one cleaned house. The old pieces moved to a separate package, called LangChain classic.",
        ("cleaned house", {"show": ["v"]})),
   line("So always check the date on a tutorial. Everything in this course runs on version one point seven.",
        ("check the date", {"show": ["f"]})))

recap = shot([
    H("Remember ==three things=="),
    card("r1", 380, 520, "1", "Model vs app", ["The model thinks", "The app is the screen"], "purple", "cpu"),
    card("r2", 960, 520, "2", "LangChain = adapter", ["One plug for any model", "Plus tools, data, memory"], "teal", "plug-zap"),
    card("r3", 1540, 520, "3", "Check the version", ["This course: 1.7", "Old code: classic"], "orange", "refresh-cw"),
    word("nx", 960, 900, "Next: ==models, up close==", 56),
], line("Remember three things.", ("three things", {"show": ["h"]})),
   line("One. The app is the screen. The model does the thinking.", ("One", {"show": ["r1"], "set": {"r1": {"n": 2}}, "d": 30})),
   line("Two. LangChain is the adapter. One plug for any model, plus tools, data and memory.", ("Two", {"show": ["r2"], "set": {"r2": {"n": 2}}, "d": 30})),
   line("Three. Check the version. Old tutorial code may not run anymore.", ("Three", {"show": ["r3"], "set": {"r3": {"n": 2}}, "d": 30})),
   line("Next time, we open up the model itself. How to choose one, and how to control its answers. Which model do you use today? Tell me in the comments. See you there.",
        ("Next time", {"show": ["nx"]})))

ep = dict(slug="langchain-ep02", title="LangChain from Zero #2: What is LangChain, and why does it exist?", format="explainer",
          voice="en-US-AndrewMultilingualNeural", pace=1.0, music="pulse", calm=True, tracker=[],
          chapters=[dict(label="Introduction", shots=[title]), dict(label="An app and a model", shots=[layers]),
                    dict(label="Why not call the model directly?", shots=[why]), dict(label="LangChain, the adapter", shots=[adapter]),
                    dict(label="LangChain in one sentence", shots=[whatis]), dict(label="Install", shots=[install]),
                    dict(label="Without LangChain", shots=[sdk]), dict(label="With LangChain", shots=[lc]),
                    dict(label="Switch the model", shots=[swap]), dict(label="A common mistake", shots=[mistake]),
                    dict(label="Remember", shots=[recap])])
os.makedirs("ai-series/course/ep02", exist_ok=True)
json.dump(ep, open("ai-series/course/ep02/episode.json", "w"), indent=1, ensure_ascii=False)
w = sum(len(l["say"].split()) for c in ep["chapters"] for s in c["shots"] for l in s["lines"])
print(f"saved: {w} words, about {w / 160:.1f} minutes")
