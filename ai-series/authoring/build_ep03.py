"""LangChain from Zero #3: Chat models, up close.
Lab: ai-series/lab/ep03.py, run 17 Dec 2026 (saved copy: ai-series/lab/runs/ep03-2026-12-17.txt).
Run from the repository root:  python3 ai-series/authoring/build_ep03.py"""
import sys; sys.path.insert(0, "ai-series/authoring")
from lc import *

title = shot([
    pill("ep", 960, 330, "LangChain from Zero · episode 3", "teal", 34),
    word("t", 960, 480, "Chat models, ==up close==", 120),
    word("t2", 960, 640, "settings · limits · three ways to call", 52),
], line("Welcome back to LangChain from Zero. Episode three.", ("Welcome back", {"show": ["ep", "t"]})),
   line("Last time we called a model with four lines. Today we open it up. Its settings, its limits, and three different ways to call it.",
        ("settings", {"show": ["t2"]})))

picture = shot([
    H("A model is a ==machine with dials=="),
    tile("m", "coffee", 960, 470, "the model", "orange", 220, sub="like a coffee machine"),
    card("d1", 340, 440, "DIAL", "Which model", ["Haiku, Sonnet, ..."], "purple", "cpu", w=360),
    card("d2", 1590, 380, "DIAL", "Max length", ["max_tokens"], "teal", "ruler", w=360),
    card("d3", 1590, 760, "DIAL", "How long to wait", ["timeout"], "blue", "timer", w=360),
    card("d4", 340, 780, "DIAL", "Try again", ["max_retries"], "green", "rotate-ccw", w=360),
], line("Think of a model as a coffee machine.", ("coffee machine", {"show": ["h", "m"]})),
   line("First you choose the machine. That's the model name.", ("choose the machine", {"show": ["d1"], "set": {"d1": {"n": 1}}, "d": 20})),
   line("Then you set a few dials. How big the cup is, that's max tokens.", ("How big", {"show": ["d2"], "set": {"d2": {"n": 1}}, "d": 20})),
   line("How long you're willing to wait, that's the timeout.", ("wait", {"show": ["d3"], "set": {"d3": {"n": 1}}, "d": 20})),
   line("And how many times to try again if something goes wrong. Max retries.", ("try again", {"show": ["d4"], "set": {"d4": {"n": 1}}, "d": 20})))

settings = shot([
    H("Setting the ==dials== in code"),
    term("c", 960, 380, "models.py", [
        ["out", "from langchain.chat_models import init_chat_model"],
        ["out", "model = init_chat_model("],
        ["out", "    \"anthropic:claude-haiku-5-5\","],
        ["out", "    max_tokens=300, timeout=30, max_retries=2)"]], w=1400, size=34),
    term("o", 960, 800, "real output · 17 Dec 2026", [
        ["out", "class: ChatAnthropic"],
        ["out", "model: claude-haiku-5-5 | max_tokens: 300 | timeout: 30.0 | max_retries: 2"]], w=1400, size=28),
], line("Here's how that looks in code.", ("in code", {"show": ["h", "c"], "set": {"c": {"n": 4}}, "d": 30})),
   line("The same init chat model function from last time.", ("init chat model", {"set": {"c": {"hl": [0, 1]}}})),
   line("First, the model name.", ("model name", {"set": {"c": {"hl": [2, 2]}}})),
   line("Then the dials. At most three hundred tokens, wait thirty seconds, and retry twice.", ("dials", {"set": {"c": {"hl": [3, 3]}}})),
   line("We print it, and LangChain tells us it built a Chat Anthropic object, with exactly our settings.",
        ("We print it", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 30})))

vary = shot([
    H("Same question, ==different answers=="),
    say("q", 960, 300, "Give me one name for a small dairy shop.", w=1100, size=40),
    term("o", 960, 640, "real output · three runs", [
        ["out", "run 1: Creamery Corner"],
        ["out", "run 2: Creamery Corner"],
        ["key", "run 3: Crescent Creamery"]], w=1000, size=36),
    pill("n", 960, 930, "a model picks likely words, not fixed words", "purple", 30),
], line("Now something that surprises people. We asked the same question three times.", ("same question", {"show": ["h", "q"]})),
   line("Twice we got Creamery Corner. The third time, Crescent Creamery.",
        ("Twice", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20}), ("third time", {"set": {"o": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("That's normal. A model chooses likely words, not fixed words. So for tests, never expect the exact same sentence twice.",
        ("likely words", {"show": ["n"]})))

limit = shot([
    H("max_tokens is a ==hard stop=="),
    term("c", 960, 300, "models.py", [
        ["out", "short = init_chat_model(\"anthropic:claude-haiku-5-5\", max_tokens=12)"],
        ["out", "r = short.invoke(\"Explain what an API is in three sentences.\")"]], w=1500, size=30),
    term("o", 960, 620, "real output", [
        ["out", "An API (Application Programming Interface)"],
        ["err", "stop_reason: max_tokens | output tokens: 12"]], w=1500, size=32),
    pill("n", 960, 880, "check stop_reason: max_tokens means the answer was cut", "orange", 30),
], line("Next, max tokens. It's a hard stop, and it doesn't care if the sentence is finished.",
        ("hard stop", {"show": ["h", "c"], "set": {"c": {"n": 2}}, "d": 20})),
   line("We allowed just twelve tokens, and asked for three sentences.", ("twelve tokens", {"set": {"c": {"hl": [0, 0]}}}), ("three sentences", {"set": {"c": {"hl": [1, 1]}}})),
   line("The answer stops in the middle. And the reply tells us why. Stop reason, max tokens.",
        ("stops", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 12}), ("Stop reason", {"set": {"o": {"n": 2, "hl": [1, 1]}}, "d": 12})),
   line("So if an answer looks cut off, check the stop reason first.", ("check", {"show": ["n"]})))

ways = shot([
    H("Three ways to ==call a model=="),
    tile("a", "send", 380, 400, "invoke", "blue", 170, sub="one question, one answer"),
    tile("b", "layers", 960, 400, "batch", "purple", 170, sub="many questions at once"),
    tile("s", "audio-waveform", 1540, 400, "stream", "teal", 170, sub="the answer in pieces"),
    term("oa", 380, 780, "real output", [["out", "Paris (0.5s)"]], w=520, size=30),
    term("ob", 960, 780, "real output", [["out", "Tokyo · Nairobi · Lima"], ["dim", "three answers in 0.7s"]], w=520, size=30),
    term("os", 1540, 780, "real output · 7 pieces", [["out", "'Welcome to'"], ["out", "' our family'"], ["out", "\"! We're so glad you ch\""]], w=520, size=28),
], line("There are three ways to call a model.", ("three ways", {"show": ["h"]})),
   line("Invoke. One question, one answer. Paris, in half a second.", ("Invoke", {"show": ["a"]}), ("Paris", {"show": ["oa"], "set": {"oa": {"n": 1}}, "d": 8})),
   line("Batch. Many questions at once. Three capitals came back in under a second, because they run side by side.",
        ("Batch", {"show": ["b"]}), ("Three capitals", {"show": ["ob"], "set": {"ob": {"n": 2}}, "d": 20})),
   line("And stream. The answer arrives in small pieces, as it's written. That's why chat apps seem to type.",
        ("stream", {"show": ["s"]}), ("small pieces", {"show": ["os"], "set": {"os": {"n": 3}}, "d": 30})))

stream_code = shot([
    H("Streaming in ==two lines=="),
    term("c", 960, 340, "stream.py", [
        ["out", "for chunk in model.stream(\"Write one friendly sentence welcoming a new customer.\"):"],
        ["out", "    print(chunk.text, end=\"\")"]], w=1600, size=30),
    term("o", 960, 640, "real output", [
        ["out", "Welcome to our family! We're so glad you chose us, and we can't wait"],
        ["out", "to help you find exactly what you need."]], w=1600, size=30),
    pill("n", 960, 870, "users see words in about a second, not after the whole answer", "teal", 30),
], line("Streaming takes almost no code. Loop over model dot stream, and print each piece as it comes.",
        ("almost no code", {"show": ["h", "c"], "set": {"c": {"n": 2}}, "d": 20}), ("Loop", {"set": {"c": {"hl": [0, 0]}}}), ("print each piece", {"set": {"c": {"hl": [1, 1]}}})),
   line("The pieces join into the full sentence.", ("full sentence", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 30})),
   line("Your users see the first words in about a second, instead of waiting for the whole answer.", ("first words", {"show": ["n"]})))

pick = shot([
    H("Choose the model ==when the app runs=="),
    term("c", 960, 330, "pick.py", [
        ["out", "flexible = init_chat_model(max_tokens=60)   # no model yet"],
        ["out", "flexible.invoke(\"Say hello in five words.\","],
        ["out", "    config={\"configurable\": {\"model\": \"anthropic:claude-sonnet-5-5\"}})"]], w=1500, size=30),
    term("o", 960, 700, "real output", [
        ["out", "haiku:  Hello there, friend! How are you?"],
        ["dim", "        Wait, that's six words. Here's one in exactly five: ..."],
        ["out", "sonnet: Hello, it's nice to meet you!"]], w=1500, size=30),
], line("One more trick. You can leave the model name out, and pick it when the app runs.",
        ("leave the model name out", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then each call says which model to use, in its config.", ("each call", {"set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 20})),
   line("That's handy for letting users choose, or for sending easy questions to a cheap model.",
        ("cheap model", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("And yes, Haiku counted its own words, and corrected itself. Sonnet got it right the first time.",
        ("corrected itself", {"set": {"o": {"n": 2, "hl": [1, 1]}}, "d": 10}), ("Sonnet", {"set": {"o": {"n": 3, "hl": [2, 2]}}, "d": 10})))

mistake = shot([
    H("A common mistake: ==old settings=="),
    term("e", 960, 380, "real output · 17 Dec 2026", [
        ["cmd", "init_chat_model(\"anthropic:claude-haiku-5-5\", temperature=0)"],
        ["err", "AnthropicInvalidRequestError: 400 `temperature` is deprecated"],
        ["err", "for this model."]], w=1500, size=32),
    pill("v", 960, 700, "newer models drop some settings · read the error, then remove it", "orange", 28),
    pill("f", 960, 820, "this course: no temperature for Claude Haiku 5.5", "green", 28),
], line("Now a mistake you'll almost certainly see. Many tutorials set temperature, a dial for how creative the answer is.",
        ("mistake", {"show": ["h"]}), ("temperature", {"show": ["e"], "set": {"e": {"n": 1}}, "d": 10})),
   line("On today's Claude Haiku, that fails. Temperature is deprecated for this model.", ("fails", {"set": {"e": {"n": 3, "hl": [1, 2]}}, "d": 12})),
   line("Newer models sometimes drop settings. When you see an error like this, read it, and remove the setting.", ("Newer models", {"show": ["v"]})),
   line("In this course, we simply leave temperature out.", ("leave temperature out", {"show": ["f"]})))

recap = shot([
    H("Remember ==three things=="),
    card("r1", 380, 520, "1", "Model = machine + dials", ["Name, max_tokens,", "timeout, retries"], "purple", "sliders-horizontal"),
    card("r2", 960, 520, "2", "Watch stop_reason", ["max_tokens = cut off"], "orange", "scissors"),
    card("r3", 1540, 520, "3", "invoke · batch · stream", ["One, many, in pieces"], "teal", "audio-waveform"),
    word("nx", 960, 900, "Next: ==messages, tokens and cost==", 56),
], line("Remember three things.", ("three things", {"show": ["h"]})),
   line("One. A model is a machine with dials. Name, max tokens, timeout, retries.", ("One", {"show": ["r1"], "set": {"r1": {"n": 2}}, "d": 30})),
   line("Two. If an answer looks cut off, check the stop reason.", ("Two", {"show": ["r2"], "set": {"r2": {"n": 1}}, "d": 20})),
   line("Three. Invoke for one, batch for many, stream to show words as they come.", ("Three", {"show": ["r3"], "set": {"r3": {"n": 1}}, "d": 20})),
   line("Next time: messages, tokens, and what every call really costs. See you there.", ("Next time", {"show": ["nx"]})))

mid = subscribe("Which of the three, invoke, batch or stream, will you use first?")

save(3, "LangChain from Zero #3: Chat models, up close", [
    ("Introduction", title), ("A machine with dials", picture), ("Settings in code", settings),
    ("Same question, different answers", vary), ("max_tokens is a hard stop", limit), ("Subscribe", mid),
    ("invoke, batch and stream", [ways, stream_code]), ("Choose the model at run time", pick),
    ("A common mistake", mistake), ("Remember", recap)])
