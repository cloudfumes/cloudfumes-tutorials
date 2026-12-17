"""LangChain crash course, chapters 1 to 4.
Real output from ai-series/lab/runs/ep02..ep04-2026-12-17.txt (Claude Haiku 5.5, LangChain 1.7)."""
from lc import *

REAL = lambda d="17 Dec 2026": pill("real", 960, 1010, f"real output · Claude Haiku 5.5 · {d}", "grey", 24)

# ---------------- Chapter 1: What is LangChain? ----------------
c1_goal = shot([
    pill("n", 960, 300, "chapter 1", "teal", 32),
    word("t", 960, 450, "What is ==LangChain==?", 110),
    word("g", 960, 620, "and what problem does it solve", 50),
], line("Chapter one. What is LangChain?", ("Chapter one", {"show": ["n", "t"]})),
   line("Before we write any LangChain code, let us look at the problem it solves.", ("problem", {"show": ["g"]})))

c1_app_model = shot([
    H("Your ==app== and the ==model=="),
    tile("app", "app-window", 520, 480, "your app", "blue", 190),
    tile("mdl", "brain", 1400, 480, "AI model", "purple", 190),
    wire("w1", 650, 480, 1270, 480, "teal"),
    pill("q", 960, 400, "question", "teal", 30),
    pill("a", 960, 580, "answer", "purple", 30),
    word("ex", 960, 800, "Claude · GPT · Gemini · Llama", 46),
], line("Every AI app has two sides.", ("two sides", {"show": ["h"]})),
   line("On one side is your app. The program you write in Python.", ("your app", {"show": ["app"]})),
   line("On the other side is an AI model. A program, running somewhere else, that reads text and writes text back.",
        ("AI model", {"show": ["mdl"]})),
   line("Your app sends a question.", ("sends a question", {"show": ["w1", "q"]})),
   line("And the model sends an answer back.", ("answer back", {"show": ["a"]})),
   line("There are many models to choose from. Claude, GPT, Gemini, Llama, and more.", ("many models", {"show": ["ex"]})))

c1_direct = shot([
    H("Calling the model ==directly=="),
    term("c", 960, 420, "direct.py · the model company's own library", [
        ["out", "import anthropic"],
        ["out", "client = anthropic.Anthropic()"],
        ["out", "msg = client.messages.create(model=\"claude-haiku-5-5\", max_tokens=200,"],
        ["out", "        messages=[{\"role\": \"user\", \"content\": Q}])"],
        ["out", "print(msg.content[0].text)"]], w=1650, size=30),
    term("o", 960, 800, "real output", [
        ["out", "A large language model is an AI system trained on vast amounts of text"],
        ["out", "to understand and generate human-like language."]], w=1650, size=28),
    REAL(),
], line("You can talk to a model directly. Each model company gives you its own Python library.",
        ("directly", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 12})),
   line("Here is Anthropic's library, for Claude. We make a client.", ("make a client", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 12})),
   line("We send our question as a message.", ("send our question", {"set": {"c": {"n": 4, "hl": [2, 3]}}, "d": 20})),
   line("And we print the text of the answer.", ("print the text", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 12})),
   line("It works. We asked what a large language model is, and we got one clear sentence back.",
        ("It works", {"show": ["o", "real"], "set": {"o": {"n": 2}}, "d": 30})))

c1_problem = shot([
    H("The problem: ==every model is different=="),
    card("k1", 420, 540, "Claude", "anthropic", ["messages.create()", "content[0].text"], "orange", "message-square", w=440),
    card("k2", 960, 540, "GPT", "openai", ["responses.create()", "output_text"], "green", "message-square", w=440),
    card("k3", 1500, 540, "Gemini", "google-genai", ["generate_content()", "response.text"], "blue", "message-square", w=440),
    pill("pain", 960, 880, "switch model = rewrite your code", "red", 32),
], line("So what is the problem?", ("problem", {"show": ["h"]})),
   line("Every company's library looks different.", ("looks different", {"show": ["k1"], "set": {"k1": {"n": 2}}, "d": 12})),
   line("Different function names.", ("function names", {"show": ["k2"], "set": {"k2": {"n": 1}}, "d": 12})),
   line("And a different place where the answer text lives.", ("answer text", {"show": ["k3"], "set": {"k2": {"n": 2}, "k3": {"n": 2}}, "d": 12})),
   line("So if you want to try another model, you rewrite your code. And when your app grows, with tools, memory and documents, you rewrite even more.",
        ("rewrite your code", {"show": ["pain"]})))

c1_adapter = shot([
    H("LangChain is the ==travel adapter=="),
    tile("plug", "plug", 400, 470, "your app", "blue", 180),
    tile("ad", "plug-zap", 960, 470, "LangChain", "teal", 200),
    wire("wa", 510, 470, 850, 470, "teal"),
    tile("m1", "brain", 1500, 300, "Claude", "orange", 120),
    tile("m2", "brain", 1500, 480, "GPT", "green", 120),
    tile("m3", "brain", 1500, 660, "Gemini", "blue", 120),
    wire("w1", 1070, 440, 1420, 300, "orange"), wire("w2", 1070, 470, 1420, 480, "green"), wire("w3", 1070, 500, 1420, 660, "blue"),
    say("s", 960, 880, "One way to talk to every model.", w=900, size=40),
], line("Here is a picture to keep in mind. A travel adapter.", ("travel adapter", {"show": ["h"]})),
   line("Your phone charger has one plug. Every country has a different socket.", ("one plug", {"show": ["plug"]})),
   line("The adapter sits in the middle, so one plug works everywhere.", ("in the middle", {"show": ["ad", "wa"]})),
   line("LangChain is that adapter. Your app talks to LangChain, and LangChain talks to Claude,",
        ("Claude", {"show": ["m1", "w1"]})),
   line("GPT,", ("GPT", {"show": ["m2", "w2"]})),
   line("or Gemini.", ("Gemini", {"show": ["m3", "w3"]})),
   line("One way of writing code, for every model.", ("One way", {"show": ["s"]})))

c1_same = shot([
    H("The same question ==through LangChain=="),
    term("c", 960, 380, "langchain_way.py", [
        ["out", "from langchain.chat_models import init_chat_model"],
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["out", "answer = model.invoke(Q)"],
        ["out", "print(answer.text)"]], w=1500, size=32),
    term("o", 960, 760, "real output", [
        ["out", "A large language model is an AI system trained on vast amounts of text"],
        ["out", "to understand and generate human-like language."],
        ["dim", "type: AIMessage"]], w=1500, size=28),
    REAL(),
], line("Here is the same question, through LangChain. Four short lines.",
        ("Four short lines", {"show": ["h", "c"], "set": {"c": {"n": 4}}, "d": 40})),
   line("And this is the important line. init chat model. You name the model as one string: the company, a colon, then the model.",
        ("important line", {"set": {"c": {"hl": [1, 1]}}})),
   line("Invoke sends the question.", ("Invoke", {"set": {"c": {"hl": [2, 2]}}})),
   line("Same answer as before. And the answer comes back as an AI message. Remember that name. We meet it again soon.",
        ("Same answer", {"show": ["o", "real"], "set": {"o": {"n": 2}}, "d": 20}), ("AI message", {"set": {"o": {"n": 3}}, "d": 10})))

c1_family = shot([
    H("The ==LangChain family=="),
    card("f1", 420, 540, "build", "LangChain", ["models, prompts, tools", "agents in a few lines"], "teal", "blocks", w=470),
    card("f2", 960, 540, "control", "LangGraph", ["your own step by step flow", "runs under every agent"], "purple", "workflow", w=470),
    card("f3", 1500, 540, "watch", "LangSmith", ["see every step", "time and cost"], "orange", "eye", w=470),
], line("You will hear three names. They are one family.", ("three names", {"show": ["h"]})),
   line("LangChain is where you start. Models, prompts, tools, and agents, in a few lines.",
        ("LangChain is", {"show": ["f1"], "set": {"f1": {"n": 2}}, "d": 20})),
   line("LangGraph is the engine underneath. You use it when you want to draw your own flow, step by step.",
        ("LangGraph", {"show": ["f2"], "set": {"f2": {"n": 2}}, "d": 20})),
   line("And LangSmith is a website where you can watch what your app did, step by step, with time and cost.",
        ("LangSmith", {"show": ["f3"], "set": {"f3": {"n": 2}}, "d": 20})),
   line("In this course, we spend most of our time in LangChain. We visit the other two in chapter twelve.",
        ("most of our time", {"set": {"f1": {"s": 1.08}}})))

c1_old = shot([
    H("Careful with ==old tutorials=="),
    term("o", 960, 480, "real output · LangChain 1.7", [
        ["cmd", "from langchain.chains import LLMChain"],
        ["err", "ModuleNotFoundError: No module named 'langchain.chains'"],
        ["cmd", "from langchain.llms import OpenAI"],
        ["err", "ModuleNotFoundError: No module named 'langchain.llms'"]], w=1500, size=30),
    say("s", 960, 820, "If a tutorial imports these, it is from version 0.", w=1100, size=38),
], line("One common mistake before we move on.", ("common mistake", {"show": ["h"]})),
   line("LangChain changed a lot when it reached version one. Many old tutorials online use code that no longer exists.",
        ("no longer exists", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})),
   line("We tried two old imports in LangChain one point seven. Both failed.", ("Both failed", {"set": {"o": {"n": 4}}, "d": 20})),
   line("So if you copy code from the internet and see these names, it is old. Everything in this course is version one.",
        ("it is old", {"show": ["s"]})))

ch1 = [c1_goal, c1_app_model, c1_direct, c1_problem, c1_adapter, c1_same, c1_family, c1_old,
       recap("chapter 1", "LangChain is an adapter: one way of writing code for every AI model.", "set up and run your first program")]

# ---------------- Chapter 2: Setup and first program ----------------
c2_need = shot([
    pill("n", 960, 260, "chapter 2", "teal", 32),
    word("t", 960, 390, "Setup and your ==first program==", 96),
    card("a", 560, 700, "1", "Python 3.10+", ["you know basic Python"], "blue", "code", w=440),
    card("b", 1060, 700, "2", "Two packages", ["installed with pip"], "teal", "package", w=440),
    card("c", 1560, 700, "3", "An API key", ["your password for the model"], "orange", "key-round", w=440),
], line("Chapter two. Setup, and your first program.", ("Chapter two", {"show": ["n", "t"]})),
   line("You need three things. Python, version three point ten or newer.", ("Python", {"show": ["a"], "set": {"a": {"n": 1}}, "d": 10})),
   line("Two packages.", ("Two packages", {"show": ["b"], "set": {"b": {"n": 1}}, "d": 10})),
   line("And an API key.", ("API key", {"show": ["c"], "set": {"c": {"n": 1}}, "d": 10})))

c2_install = shot([
    H("Install ==two packages=="),
    term("c", 960, 430, "terminal", [
        ["cmd", "pip install langchain langchain-anthropic"],
        ["ok", "Successfully installed langchain-1.7.0 langchain-anthropic-1.9.1 ..."]], w=1500, size=32),
    card("p1", 640, 780, "the core", "langchain", ["the same for every model"], "teal", "blocks", w=500),
    card("p2", 1280, 780, "one per company", "langchain-anthropic", ["the plug for Claude"], "orange", "plug", w=500),
], line("Open a terminal and install two packages with pip.", ("two packages", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 30})),
   line("The first is LangChain itself. It is the same, whichever model you use.", ("LangChain itself", {"show": ["p1"], "set": {"p1": {"n": 1}, "c": {"n": 2}}, "d": 10})),
   line("The second is the plug for one model company. For Claude, that is lang chain anthropic.",
        ("plug", {"show": ["p2"], "set": {"p2": {"n": 1}}, "d": 10})),
   line("Using another company later? You install its plug, and the rest of your code stays the same.",
        ("rest of your code", {"set": {"p1": {"s": 1.06}}})))

c2_key = shot([
    H("The ==API key== is a password"),
    tile("k", "key-round", 420, 470, "API key", "orange", 180),
    tile("v", "shield-check", 960, 470, "environment variable", "teal", 180),
    tile("x", "file-x", 1500, 470, "not in your code", "red", 180),
    term("c", 960, 820, "terminal", [
        ["cmd", "export ANTHROPIC_API_KEY=\"your key here\""]], w=1300, size=32),
], line("The model company needs to know who is calling, and who pays. That is the API key. Think of it as a password.",
        ("password", {"show": ["h", "k"]})),
   line("You get it from the company's website, in your account.", ("account", {"set": {"k": {"s": 1.06}}})),
   line("Keep it in an environment variable. That is a setting on your computer, outside your code.",
        ("environment variable", {"show": ["v", "c"], "set": {"c": {"n": 1}}, "d": 30})),
   line("Never paste the key into your code. Code gets shared, and then your key is shared too.",
        ("Never paste", {"show": ["x"]})),
   line("LangChain finds the key by itself, by its name. You don't write it anywhere else.", ("by its name", {"set": {"v": {"s": 1.06}}})))

c2_first = shot([
    H("Your ==first program=="),
    term("c", 960, 380, "first.py", [
        ["out", "from langchain.chat_models import init_chat_model"],
        ["out", ""],
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["out", "answer = model.invoke(\"In one short sentence: what is a large language model?\")"],
        ["out", "print(answer.text)"]], w=1750, size=30),
    term("o", 960, 790, "real output", [
        ["cmd", "python first.py"],
        ["out", "A large language model is an AI system trained on vast amounts of text"],
        ["out", "to understand and generate human-like language."]], w=1750, size=28),
    REAL(),
], line("Now the first program. Line by line.", ("Line by line", {"show": ["h", "c"]})),
   line("First, we import init chat model.", ("import", {"set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then we make a model. This line does not call the AI yet. It just gets the model ready.",
        ("make a model", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Invoke is the call. Our question goes to Claude, and we wait for the answer.",
        ("Invoke", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("And we print the text.", ("print", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("Run it, and there is our answer. Your first AI program, in four lines.",
        ("Run it", {"show": ["o", "real"], "set": {"o": {"n": 3}}, "d": 30})))

c2_swap = shot([
    H("Switch models: ==change one string=="),
    term("c", 960, 340, "first.py", [
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["key", "model = init_chat_model(\"anthropic:claude-sonnet-5-5\")"]], w=1500, size=32),
    term("o", 960, 640, "real output · Claude Sonnet 5.5", [
        ["out", "A large language model is an AI system trained on vast amounts of text to"],
        ["out", "understand and generate human-like language by predicting what words are"],
        ["out", "likely to come next."],
        ["dim", "tokens: 22 in, 44 out"]], w=1500, size=28),
    say("s", 960, 930, "Haiku: small and quick.  Sonnet: bigger and smarter.", w=1200, size=34),
], line("Here is the adapter at work. Change one string, and you use a different model.",
        ("one string", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10}), ("different model", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Same question, now answered by Claude Sonnet. A slightly longer answer, and nothing else in the code changed.",
        ("Same question", {"show": ["o"], "set": {"o": {"n": 4}}, "d": 30})),
   line("Haiku is small and quick. Sonnet is bigger and smarter, and costs more. We use Haiku in this course.",
        ("Haiku is small", {"show": ["s"]})))

c2_mistake = shot([
    H("Common mistake: ==no key found=="),
    term("o", 960, 440, "what you see", [
        ["cmd", "python first.py"],
        ["err", "TypeError: Anthropic authentication failed: no API key or"],
        ["err", "authorization credentials were provided. Set the"],
        ["err", "ANTHROPIC_API_KEY environment variable ..."]], w=1500, size=30),
    say("s", 960, 780, "Set the variable in the same terminal, then run again.", w=1100, size=38),
    pill("real", 960, 1010, "real output · LangChain 1.7 · no key set", "grey", 24),
], line("The most common first error. Authentication failed: no API key was provided.",
        ("Authentication failed", {"show": ["h", "o", "real"], "set": {"o": {"n": 4}}, "d": 30})),
   line("It almost always means the environment variable is set in a different terminal window, or has a typo in its name. Set it in the same terminal, and run again.",
        ("same terminal", {"show": ["s"]})))

ch2 = [c2_need, c2_install, c2_key, c2_first, c2_swap, c2_mistake,
       recap("chapter 2", "Install two packages, keep the key in an environment variable, and a model is one string.", "chat models up close")]

# ---------------- Chapter 3: Chat models up close ----------------
c3_goal = shot([
    pill("n", 960, 300, "chapter 3", "teal", 32),
    word("t", 960, 450, "Chat models ==up close==", 110),
    word("g", 960, 620, "settings · answers that vary · three ways to call", 46),
], line("Chapter three. Chat models, up close.", ("Chapter three", {"show": ["n", "t"]})),
   line("We look at the settings, why answers change, and three ways to call a model.", ("settings", {"show": ["g"]})))

c3_settings = shot([
    H("A model with ==settings=="),
    term("c", 960, 330, "settings.py", [
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\","],
        ["out", "                        max_tokens=300, timeout=30, max_retries=2)"]], w=1600, size=32),
    card("s1", 420, 700, "how long", "max_tokens", ["the longest answer allowed"], "blue", "ruler", w=440),
    card("s2", 960, 700, "how patient", "timeout", ["seconds to wait"], "orange", "timer", w=440),
    card("s3", 1500, 700, "try again", "max_retries", ["if a call fails"], "teal", "refresh-cw", w=440),
], line("When you make a model, you can give it settings. Three are worth knowing.",
        ("settings", {"show": ["h", "c"], "set": {"c": {"n": 2}}, "d": 30})),
   line("Max tokens. The longest answer you allow. We come back to tokens in the next chapter. For now, think of a token as a piece of a word.",
        ("Max tokens", {"show": ["s1"], "set": {"s1": {"n": 1}}, "d": 10})),
   line("Timeout. How many seconds to wait before giving up.", ("Timeout", {"show": ["s2"], "set": {"s2": {"n": 1}}, "d": 10})),
   line("And max retries. If a call fails, for example the network drops, LangChain tries again for you.",
        ("max retries", {"show": ["s3"], "set": {"s3": {"n": 1}}, "d": 10})))

c3_cut = shot([
    H("max_tokens ==cuts== the answer"),
    term("c", 960, 330, "short.py", [
        ["out", "short = init_chat_model(\"anthropic:claude-haiku-5-5\", max_tokens=12)"],
        ["out", "answer = short.invoke(\"Explain what an API is in three sentences.\")"],
        ["out", "print(answer.response_metadata[\"stop_reason\"])"]], w=1600, size=30),
    term("o", 960, 700, "real output", [
        ["out", "An API (Application Programming Interface)"],
        ["warn", "stop_reason: max_tokens | output tokens: 12"]], w=1600, size=32),
    REAL(),
], line("What happens if max tokens is too small? Let us see.", ("too small", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("We allow only twelve tokens, and ask for three sentences.", ("three sentences", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("The answer stops in the middle. Just the name, an API, and nothing more.",
        ("stops in the middle", {"show": ["o", "real"], "set": {"o": {"n": 1}}, "d": 10})),
   line("The model tells you why. Stop reason: max tokens. It ran out of room.",
        ("Stop reason", {"set": {"c": {"n": 3, "hl": [2, 2]}, "o": {"n": 2}}, "d": 10})),
   line("So if your answers look cut short, check the stop reason first.", ("check the stop reason", {"set": {"o": {"hl": [1, 1]}}})))

c3_vary = shot([
    H("Same question, ==different answers=="),
    term("o", 960, 450, "real output · 'Give me one name for a small dairy shop.'", [
        ["out", "run 1: Creamery Corner"],
        ["out", "run 2: Creamery Corner"],
        ["out", "run 3: Crescent Creamery"]], w=1500, size=34),
    say("s", 960, 760, "A model picks each next word with a bit of chance.", w=1100, size=38),
], line("Now ask the same question three times. One name for a small dairy shop.",
        ("three times", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Creamery Corner. Creamery Corner again.", ("again", {"set": {"o": {"n": 2}}, "d": 10})),
   line("And then, Crescent Creamery.", ("Crescent", {"set": {"o": {"n": 3}}, "d": 10})),
   line("This is normal. A model chooses each next word with a little bit of chance. So never build an app that expects the exact same words every time.",
        ("little bit of chance", {"show": ["s"]})))

c3_temp = shot([
    H("Old setting: ==temperature=="),
    term("c", 960, 330, "old.py", [
        ["out", "init_chat_model(\"anthropic:claude-haiku-5-5\", temperature=0).invoke(\"Hi\")"]], w=1600, size=30),
    term("o", 960, 560, "real output", [
        ["err", "AnthropicInvalidRequestError: 400 `temperature` is deprecated for this model."]], w=1600, size=28),
    say("s", 960, 820, "Newer Claude models choose this themselves. Leave it out.", w=1150, size=38),
], line("Old tutorials control that chance with a setting called temperature.",
        ("temperature", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("Newer Claude models do not accept it. The model is created fine, but the moment we call it, the company's server refuses.",
        ("server refuses", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("So if you see this error, just remove temperature from your code.", ("remove temperature", {"show": ["s"]})))

c3_three = shot([
    H("Three ways to call: ==invoke · batch · stream=="),
    card("i", 420, 470, "one", "invoke", ["one question, one answer", "Paris  (0.5 s)"], "blue", "arrow-right", w=470),
    card("b", 960, 470, "many", "batch", ["three questions together", "Tokyo · Nairobi · Lima  (0.7 s)"], "teal", "layers", w=470),
    card("s", 1500, 470, "live", "stream", ["the answer in pieces", "7 pieces, word by word"], "purple", "audio-waveform", w=470),
    REAL(),
], line("There are three ways to call a model. Think of a restaurant.", ("restaurant", {"show": ["h"]})),
   line("Invoke is one order. One question, one answer. We asked for the capital of France and got Paris, in half a second.",
        ("Invoke", {"show": ["i"], "set": {"i": {"n": 1}}, "d": 10}), ("Paris", {"set": {"i": {"n": 2}}, "d": 10})),
   line("Batch is a table ordering together. Three questions, sent at the same time.",
        ("Batch", {"show": ["b"], "set": {"b": {"n": 1}}, "d": 10})),
   line("Three answers came back in under a second, because they ran side by side.",
        ("side by side", {"show": ["real"], "set": {"b": {"n": 2}}, "d": 10})),
   line("And stream is the kitchen sending each dish as soon as it is ready. The answer arrives in small pieces.",
        ("stream", {"show": ["s"], "set": {"s": {"n": 1}}, "d": 10})),
   line("That is why chat apps show the text typing out. People see something at once, instead of waiting.",
        ("typing out", {"set": {"s": {"n": 2}}, "d": 10})))

c3_stream = shot([
    H("Stream: ==see it arrive=="),
    term("c", 960, 320, "stream.py", [
        ["out", "for piece in model.stream(\"Write one friendly sentence welcoming a new customer.\"):"],
        ["out", "    print(piece.text, end=\"\")"]], w=1700, size=30),
    term("o", 960, 640, "real output · the first pieces", [
        ["out", "'Welcome to'"],
        ["out", "' our family'"],
        ["out", "\"! We're so glad you ch\""],
        ["out", "'ose us'  ..."]], w=1700, size=30),
], line("Here is stream in code. A for loop.", ("for loop", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Each time round the loop, we get the next piece, and print it straight away.",
        ("next piece", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("And these are the real pieces. Welcome to. Our family. Not always whole words. Your program just adds them together.",
        ("real pieces", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20}), ("Not always", {"set": {"o": {"n": 4}}, "d": 20})))

ch3 = [c3_goal, c3_settings, c3_cut, c3_vary, c3_temp, c3_three, c3_stream,
       recap("chapter 3", "Settings control length, waiting and retries; answers vary; and you can invoke, batch or stream.", "messages, tokens and cost")]

# ---------------- Chapter 4: Messages, tokens and cost ----------------
c4_goal = shot([
    pill("n", 960, 300, "chapter 4", "teal", 32),
    word("t", 960, 450, "Messages, tokens and ==cost==", 100),
    word("g", 960, 620, "how a chat really works, and what it costs", 46),
], line("Chapter four. Messages, tokens, and cost.", ("Chapter four", {"show": ["n", "t"]})),
   line("This chapter explains how a chat really works, and what each call costs.", ("really works", {"show": ["g"]})))

c4_kinds = shot([
    H("Three kinds of ==messages=="),
    card("m1", 420, 520, "system", "SystemMessage", ["the rules", "You are a helpful assistant."], "purple", "settings", w=470),
    card("m2", 960, 520, "human", "HumanMessage", ["what the person says", "Hi!"], "blue", "user-round", w=470),
    card("m3", 1500, 520, "ai", "AIMessage", ["what the model said", "Hello! How can I help?"], "teal", "bot", w=470),
], line("A chat is a list of messages. There are three kinds.", ("three kinds", {"show": ["h"]})),
   line("A system message holds the rules. You write it once, at the top.", ("system message", {"show": ["m1"], "set": {"m1": {"n": 2}}, "d": 20})),
   line("A human message is what the person types.", ("human message", {"show": ["m2"], "set": {"m2": {"n": 2}}, "d": 20})),
   line("And an AI message is what the model said back. That is the AI message we saw in chapter one.",
        ("AI message", {"show": ["m3"], "set": {"m3": {"n": 2}}, "d": 20})))

c4_forget = shot([
    H("The model ==forgets=="),
    cust("u1", 300, "My name is Priya."),
    bot("a1", 420, "Hi Priya, nice to meet you! How can I help you today?"),
    cust("u2", 580, "What is my name?"),
    bot("a2", 720, "I don't know your name. This is the start of our conversation ...", w=760),
    pill("p", 960, 930, "two separate calls · real output", "red", 30),
], line("Now a surprise for many beginners. We call the model twice.", ("call the model twice", {"show": ["h"]})),
   line("First call. My name is Priya. The model says hi, Priya.", ("My name is Priya", {"show": ["u1"]}), ("hi, Priya", {"show": ["a1"]})),
   line("Second call. What is my name?", ("What is my name", {"show": ["u2"]})),
   line("And the model says, I don't know your name.", ("And the model says", {"show": ["a2", "p"]})),
   line("The model has no memory between calls. Each call starts from zero.", ("no memory", {"set": {"p": {"s": 1.08}}})))

c4_history = shot([
    H("Send the ==history== and it remembers"),
    term("c", 960, 380, "history.py", [
        ["out", "chat = [HumanMessage(\"My name is Priya.\")]"],
        ["out", "first = model.invoke(chat)"],
        ["out", "chat += [first, HumanMessage(\"What is my name?\")]"],
        ["out", "second = model.invoke(chat)"]], w=1500, size=32),
    term("o", 960, 760, "real output", [
        ["dim", "messages sent: 3"],
        ["ok", "Your name is Priya, as you told me in your first message."]], w=1500, size=30),
], line("So how does a chat app remember? It sends the whole conversation, every time.",
        ("whole conversation", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("We keep a list. We call the model with it.", ("keep a list", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Then we add the model's answer, and the new question, to the same list. This is the important line.",
        ("important line", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("And we call again, with all three messages.", ("call again", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("Now it knows. Your name is Priya. The memory was in our list, not in the model.",
        ("Now it knows", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})))

c4_system = shot([
    H("The ==system message== sets the rules"),
    term("a", 520, 520, "system: You are a helpful assistant.", [
        ["out", "A **refund** is the return of money to a"],
        ["out", "customer after they have paid for a product ..."],
        ["out", "Common reasons for refunds include:"],
        ["dim", "- Returned goods ..."]], w=820, size=26),
    term("b", 1400, 520, "system: one short sentence, for a 10-year-old", [
        ["ok", "A refund is when someone gives your money"],
        ["ok", "back to you after you paid for something."]], w=820, size=26),
    REAL(),
], line("The system message changes everything about the answer. Same question, what is a refund, with two different rules.",
        ("two different rules", {"show": ["h"]})),
   line("With a general rule, we get a long answer with headings and lists.", ("general rule", {"show": ["a"], "set": {"a": {"n": 4}}, "d": 30})),
   line("With a clear rule, one short sentence for a ten year old, we get exactly that.",
        ("clear rule", {"show": ["b", "real"], "set": {"b": {"n": 2}}, "d": 20})))

c4_tokens = shot([
    H("What is a ==token==?"),
    word("w", 960, 360, "Welcome · to · our · family", 70),
    word("w2", 960, 500, "un · believ · able", 70),
    say("s", 960, 720, "About four letters of English is one token. You pay per token, in and out.", w=1300, size=40),
], line("Now, tokens. Models do not read whole words. They read small pieces called tokens.", ("tokens", {"show": ["h", "w"]})),
   line("A short, common word is often one token. A long word can be two or three.", ("long word", {"show": ["w2"]})),
   line("A rough rule: about four letters of English make one token. And you pay for every token you send in, and every token that comes out.",
        ("rough rule", {"show": ["s"]})))

c4_cost = shot([
    H("What ==one call costs=="),
    term("c", 960, 320, "cost.py", [
        ["out", "answer = model.invoke(\"In one sentence: why do businesses use chatbots?\")"],
        ["out", "print(answer.usage_metadata)"]], w=1650, size=30),
    term("o", 960, 590, "real output", [
        ["out", "{'input_tokens': 25, 'output_tokens': 60, 'total_tokens': 85}"],
        ["ok", "cost: $0.0000325   (Haiku 5.5: $0.10 per million in, $0.50 per million out)"],
        ["ok", "1,000 calls like this: $0.0325"]], w=1650, size=28),
    REAL(),
], line("Every answer tells you how many tokens it used. It is in usage metadata.",
        ("usage metadata", {"show": ["h", "c"], "set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 20})),
   line("Twenty five tokens in. Sixty tokens out.", ("Twenty five", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("With Haiku's prices, that call cost a tiny fraction of a cent.", ("tiny fraction", {"set": {"o": {"n": 2}}, "d": 10})),
   line("A thousand calls like this cost about three cents. Cheap. But watch what happens in a long chat.",
        ("thousand calls", {"show": ["real"], "set": {"o": {"n": 3}}, "d": 10})))

c4_grow = shot([
    H("A chat ==keeps growing=="),
    term("o", 960, 470, "real output · five turns of one chat", [
        ["out", "turn 1: input   39 tokens"],
        ["out", "turn 2: input  123 tokens"],
        ["out", "turn 3: input  191 tokens"],
        ["out", "turn 4: input  260 tokens"],
        ["warn", "turn 5: input  340 tokens"]], w=1200, size=34),
    say("s", 960, 860, "Every turn sends the whole history again.", w=1000, size=40),
], line("Here is one chat of five turns.", ("five turns", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Turn one sends thirty nine tokens. Turn two, a hundred and twenty three.", ("Turn two", {"set": {"o": {"n": 2}}, "d": 10})),
   line("And it keeps climbing, to three hundred and forty by turn five.", ("keeps climbing", {"set": {"o": {"n": 5, "hl": [4, 4]}}, "d": 30})),
   line("Why? Because, as we just learned, every turn sends the whole history again. Long chats cost more with every message. Keep that in mind when we build memory later.",
        ("whole history", {"show": ["s"]})))

ch4 = [c4_goal, c4_kinds, c4_forget, c4_history, c4_system, c4_tokens, c4_cost, c4_grow,
       recap("chapter 4", "A chat is a list of messages you send every time; you pay per token, and long chats cost more.", "prompts and templates")]
