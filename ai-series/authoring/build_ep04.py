"""LangChain from Zero #4: Messages, tokens and cost.
Lab: ai-series/lab/ep04.py, run 17 Dec 2026 (saved copy: ai-series/lab/runs/ep04-2026-12-17.txt).
Run from the repository root:  python3 ai-series/authoring/build_ep04.py"""
import sys; sys.path.insert(0, "ai-series/authoring")
from lc import *

title = shot([
    pill("ep", 960, 330, "LangChain from Zero · episode 4", "teal", 34),
    word("t", 960, 480, "Messages, tokens and ==cost==", 116),
    word("t2", 960, 640, "how a model reads a conversation, and what it costs", 46),
], line("Welcome back to LangChain from Zero. Episode four.", ("Welcome back", {"show": ["ep", "t"]})),
   line("Today: how a model really reads a conversation, and what every call costs you.",
        ("conversation", {"show": ["t2"]})))

kinds = shot([
    H("Three kinds of ==messages=="),
    card("s", 380, 470, "SYSTEM", "The rules", ["Set by you, the builder", "How to behave"], "purple", "shield"),
    card("h", 960, 470, "HUMAN", "The user", ["The question"], "blue", "user-round"),
    card("a", 1540, 470, "AI", "The model", ["The answer"], "teal", "bot"),
    term("o", 960, 850, "real output", [
        ["out", "SystemMessage: role='system' content='You are a helpful assistant.'"],
        ["out", "HumanMessage:  role='human'  content='Hi!'"],
        ["out", "AIMessage:     role='ai'     content='Hello! How can I help?'"]], w=1500, size=28),
], line("Every chat is a list of messages, and there are three kinds.", ("three kinds", {"show": ["h"]})),
   line("A system message holds the rules. You, the builder, write it. The user usually never sees it.",
        ("system message", {"show": ["s"], "set": {"s": {"n": 2}}, "d": 40})),
   line("A human message is what the user types.", ("human message", {"show": ["h"], "set": {"h": {"n": 1}}, "d": 20})),
   line("And an AI message is the model's answer.", ("AI message", {"show": ["a"], "set": {"a": {"n": 1}}, "d": 20})),
   line("In LangChain each one is a small object, with a role and some content.",
        ("small object", {"show": ["o"], "set": {"o": {"n": 3}}, "d": 30})))

forget = shot([
    H("The model ==forgets=="),
    say("u1", 560, 330, "My name is Priya.", w=520, size=36),
    say("a1", 1360, 450, "Hi Priya, nice to meet you!", w=560, size=34, tail="right"),
    say("u2", 560, 640, "What is my name?", w=520, size=36),
    say("a2", 1300, 800, "I don't know your name. This is the start of our conversation.", w=700, size=34, tail="right"),
    pill("n", 960, 960, "real output · two separate calls", "grey", 26),
], line("Here's something that surprises everyone.", ("surprises", {"show": ["h"]})),
   line("We told the model: my name is Priya. It said hi Priya.", ("my name is Priya", {"show": ["u1"]}), ("hi Priya", {"show": ["a1"]})),
   line("Then, in a new call, we asked: what is my name?", ("what is my name", {"show": ["u2"]})),
   line("And it had no idea. This is the start of our conversation.", ("no idea", {"show": ["a2", "n"]})),
   line("A model has no memory between calls. Each call starts from zero.", ("no memory", {"set": {"a2": {"op": 0.6}}})))

letter = shot([
    H("Send the ==whole conversation=="),
    tile("l", "mail", 960, 380, "every call = one letter with the whole chat", "orange", 200),
    term("c", 960, 700, "history.py", [
        ["out", "chat = [HumanMessage(\"My name is Priya.\")]"],
        ["out", "chat += [model.invoke(chat), HumanMessage(\"What is my name?\")]"],
        ["out", "model.invoke(chat)"],
        ["ok", "-> Your name is Priya, as you told me in your first message."]], w=1500, size=30),
], line("So how do chat apps remember? Simple. Every time, they send the whole conversation again.",
        ("whole conversation", {"show": ["h", "l"]})),
   line("Think of it as writing a letter that repeats everything said so far.", ("letter", {"set": {"l": {"s": 1.05}}})),
   line("In code, we keep a list. Add the first message, then the model's answer, then the new question.",
        ("keep a list", {"show": ["c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10}), ("new question", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Send the whole list, and now it knows. Your name is Priya.",
        ("whole list", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10}), ("now it knows", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})))

rules = shot([
    H("The system message ==sets the rules=="),
    term("a", 520, 520, "system: You are a helpful assistant.", [
        ["out", "A **refund** is the return of money to a"],
        ["out", "customer after they have paid for a product"],
        ["out", "or service. It usually happens when ..."],
        ["dim", "Common reasons for refunds include:"],
        ["dim", "- **Returned goods:** A customer sends ..."],
        ["err", "(cut off: it ran out of tokens)"]], w=820, size=26),
    term("b", 1400, 520, "system: one short sentence, for a 10-year-old", [
        ["ok", "A refund is when someone gives your"],
        ["ok", "money back to you after you paid"],
        ["ok", "for something."]], w=820, size=26),
    pill("n", 960, 880, "same question: What is a refund?  ·  real output", "grey", 26),
], line("Now watch what one system message can do. Same question both times. What is a refund?",
        ("system message", {"show": ["h"]}), ("What is a refund", {"show": ["n"]})),
   line("With a plain helpful assistant, we got a long lecture, with headings and lists. It ran out of room.",
        ("long lecture", {"show": ["a"], "set": {"a": {"n": 6}}, "d": 40})),
   line("Then we changed the rules. One short sentence, for a ten-year-old.", ("changed the rules", {"show": ["b"], "set": {"b": {"n": 3}}, "d": 30})),
   line("And that's exactly what we got. The system message is your strongest dial.", ("strongest dial", {"set": {"b": {"hl": [0, 2]}}})))

mid = subscribe("What would you put in your first system message?")

tokens = shot([
    H("What is a ==token?=="),
    word("w", 960, 380, "Businesses use chatbots", 90),
    pill("t1", 560, 560, "Business", "purple", 40), pill("t2", 790, 560, "es", "blue", 40),
    pill("t3", 980, 560, " use", "teal", 40), pill("t4", 1250, 560, " chatbots", "orange", 40),
    pill("n", 960, 760, "a token ≈ a piece of a word · about ¾ of a word in English", "grey", 30),
    pill("p", 960, 880, "you pay per token: what you send (input) + what you get (output)", "orange", 30),
], line("Models don't read words. They read tokens.", ("tokens", {"show": ["h", "w"]})),
   line("A token is a piece of a word. Short words are one token, longer words are split into pieces.",
        ("piece of a word", {"show": ["t1", "t2", "t3", "t4"]})),
   line("In English, a token is roughly three quarters of a word.", ("three quarters", {"show": ["n"]})),
   line("And that's how you pay. For every token you send in, and every token you get back. This split is only an illustration; each model cuts words its own way.",
        ("how you pay", {"show": ["p"]})))

cost = shot([
    H("What ==one call== costs"),
    term("c", 960, 330, "cost.py", [
        ["out", "r = model.invoke(\"In one sentence: why do businesses use chatbots?\")"],
        ["out", "r.usage_metadata"],
        ["ok", "{'input_tokens': 25, 'output_tokens': 60, 'total_tokens': 85}"]], w=1500, size=30),
    card("in", 560, 720, "INPUT", "25 tokens", ["× $0.10 per million"], "blue", "send", w=400),
    card("out", 1360, 720, "OUTPUT", "60 tokens", ["× $0.50 per million"], "orange", "message-square", w=400),
    word("sum", 960, 960, "= $0.0000325 · 1,000 calls ≈ ==3 cents==", 52),
], line("Every reply carries its own bill. It's in usage metadata.",
        ("usage metadata", {"show": ["h", "c"], "set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 20})),
   line("This call sent twenty-five tokens in, and got sixty back.", ("This call sent", {"show": ["in"], "set": {"in": {"n": 1}}, "d": 12}), ("sixty", {"show": ["out"], "set": {"out": {"n": 1}}, "d": 12})),
   line("With Claude Haiku, input costs ten cents per million tokens, and output fifty cents. Output costs five times more.",
        ("ten cents", {"set": {"in": {"s": 1.2}}, "d": 12}), ("fifty cents", {"set": {"out": {"s": 1.2}}, "d": 12})),
   line("So this call cost a tiny fraction of a cent. A thousand calls like it, about three cents.", ("thousand calls", {"show": ["sum"]})))

grow = shot([
    H("Why a long chat ==costs more=="),
    term("o", 960, 480, "real output · one chat, five turns", [
        ["out", "turn 1: input   39 tokens, output  77"],
        ["out", "turn 2: input  123 tokens, output  60"],
        ["out", "turn 3: input  191 tokens, output  55"],
        ["out", "turn 4: input  260 tokens, output  73"],
        ["key", "turn 5: input  340 tokens, output  24"],
        ["dim", "whole chat: $0.000240"]], w=1200, size=34),
    pill("n", 960, 900, "the history is sent again every turn, so input keeps growing", "orange", 30),
], line("Now put the last two ideas together. A chat sends the whole history every time.",
        ("whole history", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("So watch the input tokens over five turns of one chat.", ("five turns", {"set": {"o": {"n": 5}}, "d": 50})),
   line("Thirty-nine. Then one hundred twenty-three. All the way to three hundred forty, for a one-word thank you.",
        ("Then one hundred", {"set": {"o": {"hl": [0, 1]}}}), ("All the way", {"set": {"o": {"hl": [4, 4]}}})),
   line("Still cheap here. But long chats with thousands of users add up. Later in the course, we'll learn to trim the history.",
        ("Still cheap", {"set": {"o": {"n": 6, "hl": [5, 5]}}, "d": 10}), ("add up", {"show": ["n"]})))

mistake = shot([
    H("A common mistake: ==expecting memory=="),
    card("x", 560, 520, "MISTAKE", "Two separate calls", ["model.invoke(\"My name is Priya.\")", "model.invoke(\"What is my name?\")", "→ I don't know your name."], "red", "x", w=560),
    card("y", 1360, 520, "FIX", "Send the history", ["model.invoke(chat)", "→ Your name is Priya."], "green", "check", w=560),
], line("The most common mistake in this episode: expecting the model to remember on its own.",
        ("expecting the model", {"show": ["h", "x"], "set": {"x": {"n": 3}}, "d": 40})),
   line("It won't. Keep the messages in a list, and send them every time. Or later, let LangChain's memory do it for you.",
        ("Keep the messages", {"show": ["y"], "set": {"y": {"n": 2}}, "d": 30})))

recap = shot([
    H("Remember ==three things=="),
    card("r1", 380, 520, "1", "Three messages", ["System, human, AI"], "purple", "message-square"),
    card("r2", 960, 520, "2", "No memory", ["Send the whole chat"], "orange", "mail"),
    card("r3", 1540, 520, "3", "Tokens = cost", ["Output costs more", "Long chats cost more"], "teal", "coins"),
    word("nx", 960, 900, "Next: ==prompts and templates==", 56),
], line("Remember three things.", ("three things", {"show": ["h"]})),
   line("One. A chat is a list of system, human and AI messages.", ("One", {"show": ["r1"], "set": {"r1": {"n": 1}}, "d": 20})),
   line("Two. The model has no memory. You send the whole chat each time.", ("Two", {"show": ["r2"], "set": {"r2": {"n": 1}}, "d": 20})),
   line("Three. You pay per token. Output costs more, and long chats cost more.", ("Three", {"show": ["r3"], "set": {"r3": {"n": 2}}, "d": 30})),
   line("Next time: how to write prompts that work, and reuse them with templates. See you there.", ("Next time", {"show": ["nx"]})))

save(4, "LangChain from Zero #4: Messages, tokens and cost", [
    ("Introduction", title), ("Three kinds of messages", kinds), ("The model forgets", forget),
    ("Send the whole conversation", letter), ("System messages set the rules", rules), ("Subscribe", mid),
    ("What is a token?", tokens), ("What one call costs", cost), ("Why long chats cost more", grow),
    ("A common mistake", mistake), ("Remember", recap)])
