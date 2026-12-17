"""LangChain from Zero #5: Prompts and prompt templates.
Lab: ai-series/lab/ep05.py, run 17 Dec 2026 (saved copy: ai-series/lab/runs/ep05-2026-12-17.txt).
Run from the repository root:  python3 ai-series/authoring/build_ep05.py"""
import sys; sys.path.insert(0, "ai-series/authoring")
from lc import *

title = shot([
    pill("ep", 960, 330, "LangChain from Zero · episode 5", "teal", 34),
    word("t", 960, 480, "Prompts and ==templates==", 120),
    word("t2", 960, 640, "write it once, reuse it everywhere", 52),
], line("Welcome back to LangChain from Zero. Episode five.", ("Welcome back", {"show": ["ep", "t"]})),
   line("Today: how to write a prompt that works, and how to turn it into a template you can reuse.",
        ("template", {"show": ["t2"]})))

vague = shot([
    H("A vague prompt vs a ==clear prompt=="),
    term("a", 520, 520, "prompt: Write about our milk.", [
        ["out", "I don't know your dairy's details yet,"],
        ["out", "so here's a flexible draft you can adapt."],
        ["out", "Fill in the bracketed parts ..."],
        ["dim", "At (Farm/Dairy Name), every glass of ..."]], w=820, size=26),
    term("b", 1400, 520, "prompt: role · task · audience · format", [
        ["ok", "Good morning, friends! Our fresh A2 milk"],
        ["ok", "arrives every day at 6 a.m., so come by"],
        ["ok", "early for the best selection."]], w=820, size=26),
    pill("n", 960, 880, "real output · Claude Haiku 5.5 · 17 Dec 2026", "grey", 26),
], line("A prompt is simply the text you send to the model. And the way you write it changes everything.",
        ("changes everything", {"show": ["h", "n"]})),
   line("We asked: write about our milk. The model didn't know what we wanted, so it gave us a template with blanks to fill in.",
        ("write about our milk", {"show": ["a"], "set": {"a": {"n": 4}}, "d": 40})),
   line("Then we were clear. Who we are, what to write, for whom, and in what format.",
        ("we were clear", {"show": ["b"]})),
   line("And we got a message ready to send.", ("ready to send", {"set": {"b": {"n": 3, "hl": [0, 2]}}, "d": 30})))

brief = shot([
    H("A prompt is a ==brief for a new colleague=="),
    card("c1", 300, 520, "1", "Role", ["You write for a dairy shop"], "purple", "user-round", w=360),
    card("c2", 740, 520, "2", "Task", ["One WhatsApp sentence"], "blue", "clipboard-list", w=360),
    card("c3", 1180, 520, "3", "Audience", ["Regular customers"], "teal", "message-circle", w=360),
    card("c4", 1620, 520, "4", "Format", ["Friendly, no emojis"], "orange", "list-checks", w=360),
], line("Think of a prompt as a brief for a smart new colleague, on their first day.", ("brief", {"show": ["h"]})),
   line("Tell them their role.", ("role", {"show": ["c1"], "set": {"c1": {"n": 1}}, "d": 12})),
   line("The task.", ("task", {"show": ["c2"], "set": {"c2": {"n": 1}}, "d": 12})),
   line("Who it's for.", ("for", {"show": ["c3"], "set": {"c3": {"n": 1}}, "d": 12})),
   line("And the format you want back. Four parts, and most prompts get much better.", ("format", {"show": ["c4"], "set": {"c4": {"n": 1}}, "d": 12})))

template = shot([
    H("A prompt ==template=="),
    term("c", 960, 330, "template.py", [
        ["out", "prompt = ChatPromptTemplate.from_messages(["],
        ["out", "    (\"system\", \"You write short, friendly WhatsApp messages for {shop}. No emojis.\"),"],
        ["out", "    (\"human\", \"Tell customers about: {news}\")])"],
        ["out", "prompt.invoke({\"shop\": \"Sunrise Dairy\", \"news\": \"paneer is back in stock\"})"]], w=1700, size=28),
    term("o", 960, 720, "real output", [
        ["dim", "variables: ['news', 'shop']"],
        ["out", "system: You write short, friendly WhatsApp messages for Sunrise Dairy. No emojis."],
        ["out", "human: Tell customers about: paneer is back in stock"]], w=1700, size=28),
], line("Once a prompt works, you don't want to rewrite it every time. So you make it a template.",
        ("template", {"show": ["h", "c"], "set": {"c": {"n": 3}}, "d": 30})),
   line("Chat prompt template, from messages. A system message and a human message.", ("from messages", {"set": {"c": {"hl": [0, 0]}}})),
   line("The parts in curly brackets are blanks. Shop, and news.", ("curly brackets", {"set": {"c": {"hl": [1, 2]}}})),
   line("Fill the blanks with invoke.", ("Fill the blanks", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 12})),
   line("LangChain found both blanks, and built two ready messages.", ("both blanks", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10}), ("two ready messages", {"set": {"o": {"n": 3}}, "d": 20})))

chain = shot([
    H("Template ==|== model: your first chain"),
    tile("p", "file-text", 560, 360, "template", "purple", 160),
    tile("m", "cpu", 1360, 360, "model", "teal", 160),
    wire("w", 660, 360, 1250, 360, "teal"),
    word("code", 960, 560, "chain = prompt ==|== model", 64),
    term("o", 960, 820, "real output", [
        ["out", "paneer is back in stock -> Hi! Good news from Sunrise Dairy: our paneer is back"],
        ["out", "    in stock. Fresh batches are available now, ..."],
        ["out", "we are closed on Sunday -> Hi there! Just a quick note from Sunrise Dairy:"],
        ["out", "    we'll be closed this Sunday. We'll be back ... on Monday."]], w=1700, size=26),
], line("Now the fun part. Connect the template to the model with a pipe.",
        ("Connect", {"show": ["h", "p", "m"]}), ("pipe", {"show": ["w", "code"]})),
   line("That's a chain. Whatever comes out of the template flows into the model.", ("flows into", {"set": {"code": {"s": 1.08}}})),
   line("One template, any news. Paneer is back. We're closed on Sunday. Each one comes out as a finished message.",
        ("Paneer", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20}), ("Sunday", {"set": {"o": {"n": 4}}, "d": 20})))

mid = subscribe("What would you build first with one reusable prompt?")

fewshot = shot([
    H("Show ==examples==, get the same style"),
    term("c", 520, 500, "few_shot.py", [
        ["out", "(\"system\", \"Turn a message into a category.\")"],
        ["key", "(\"human\", \"My milk didn't come today\"),"],
        ["key", "(\"ai\", \"DELIVERY\"),"],
        ["key", "(\"human\", \"I was charged twice\"),"],
        ["key", "(\"ai\", \"BILLING\"),"],
        ["out", "(\"human\", \"{msg}\")"]], w=880, size=26),
    term("o", 1420, 500, "real output", [
        ["out", "Can I pause my order? -> SUBSCRIPTION"],
        ["out", "The yogurt tasted sour -> QUALITY"],
        ["ok", "Why is my bill higher? -> BILLING"]], w=820, size=27),
], line("Sometimes describing what you want isn't enough. Show it instead. That's called few-shot prompting.",
        ("Show it instead", {"show": ["h", "c"], "set": {"c": {"n": 6}}, "d": 30})),
   line("We give two example questions, each with the answer we expect.", ("two example", {"set": {"c": {"hl": [1, 4]}}})),
   line("Then the real message goes in the blank at the end.", ("real message", {"set": {"c": {"hl": [5, 5]}}})),
   line("And the model copies the style. One word, in capitals.", ("copies the style", {"show": ["o"], "set": {"o": {"n": 3}}, "d": 30})))

history = shot([
    H("A blank for the ==whole chat=="),
    term("c", 960, 330, "chat_prompt.py", [
        ["out", "ChatPromptTemplate.from_messages(["],
        ["out", "    (\"system\", \"You are Sunrise Dairy's assistant. Keep answers short.\"),"],
        ["key", "    MessagesPlaceholder(\"history\"),"],
        ["out", "    (\"human\", \"{question}\")])"]], w=1600, size=28),
    term("o", 960, 700, "real output", [
        ["dim", "history: I'm Ravi, order SD-2041. / Hi Ravi! How can I help ...?"],
        ["out", "question: What's my order number?"],
        ["ok", "ai: Your order number is SD-2041."]], w=1600, size=28),
], line("Remember last episode? A chat needs its history. Templates have a special blank for that.",
        ("special blank", {"show": ["h", "c"], "set": {"c": {"n": 4}}, "d": 30})),
   line("Messages placeholder. It drops the whole conversation so far into the prompt.", ("Messages placeholder", {"set": {"c": {"hl": [2, 2]}}})),
   line("We passed in an earlier chat, and asked for the order number.", ("earlier chat", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})),
   line("It answered from the history. S D two zero four one.", ("answered", {"set": {"o": {"n": 3, "hl": [2, 2]}}, "d": 10})))

mistake = shot([
    H("A common mistake: ==examples are not rules=="),
    term("o", 960, 400, "real output · our examples: DELIVERY, BILLING", [
        ["err", "Can I pause my order next week? -> SUBSCRIPTION"],
        ["err", "The yogurt tasted sour -> QUALITY"],
        ["ok", "Why is my bill higher this month? -> BILLING"]], w=1400, size=32),
    pill("v", 960, 700, "the model invented two new categories", "orange", 30),
    pill("f", 960, 820, "need a fixed list? write the list: Answer only DELIVERY, BILLING or OTHER", "green", 28),
], line("Look closely at that few-shot result. Our examples only used delivery and billing.",
        ("Look closely", {"show": ["h", "o"], "set": {"o": {"n": 3}}, "d": 20})),
   line("But the model invented two new categories. Subscription, and quality.",
        ("invented", {"show": ["v"], "set": {"o": {"hl": [0, 1]}}})),
   line("Examples show a style. They are not rules. If your app needs a fixed list, write the list in the prompt.",
        ("fixed list", {"show": ["f"]})))

recap = shot([
    H("Remember ==three things=="),
    card("r1", 380, 520, "1", "Write a brief", ["Role, task,", "audience, format"], "purple", "clipboard-list"),
    card("r2", 960, 520, "2", "Template | model", ["Blanks in {curly}", "Reuse everywhere"], "teal", "file-text"),
    card("r3", 1540, 520, "3", "Examples ≠ rules", ["Show style", "State the list"], "orange", "list-checks"),
    word("nx", 960, 900, "Next: ==structured output==", 56),
], line("Remember three things.", ("three things", {"show": ["h"]})),
   line("One. Write a prompt like a brief. Role, task, audience, format.", ("One", {"show": ["r1"], "set": {"r1": {"n": 2}}, "d": 30})),
   line("Two. Turn it into a template, and pipe it into the model.", ("Two", {"show": ["r2"], "set": {"r2": {"n": 2}}, "d": 30})),
   line("Three. Examples show a style. If you need fixed answers, say so.", ("Three", {"show": ["r3"], "set": {"r3": {"n": 2}}, "d": 30})),
   line("Next time: how to get answers back as clean data, not just text. See you there.", ("Next time", {"show": ["nx"]})))

save(5, "LangChain from Zero #5: Prompts and prompt templates", [
    ("Introduction", title), ("Vague vs clear prompts", vague), ("A prompt is a brief", brief),
    ("Prompt templates", template), ("Your first chain", chain), ("Subscribe", mid),
    ("Few-shot examples", fewshot), ("A blank for the chat history", history),
    ("A common mistake", mistake), ("Remember", recap)])
