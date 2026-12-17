"""LangChain crash course, chapters 1 to 4 (round 2, after the review team).
Real output from ai-series/lab/runs/ep02..ep04-2026-12-17.txt and cc_errors (Claude Haiku 5.5, LangChain 1.7)."""
from lc import *

REAL = lambda d="17 Dec 2026": pill("real", 960, 1010, f"real output · Claude Haiku 5.5 · {d}", "grey", 24)


def goal(n, title, sub, intro, sub_say):
    return shot([
        pill("n", 960, 300, f"chapter {n}", "teal", 32),
        word("t", 960, 450, title, 100),
        word("g", 960, 620, sub, 46),
    ], line(intro, (intro.split(".")[0], {"show": ["n", "t"]})),
       line(sub_say, (" ".join(sub_say.split()[:2]), {"show": ["g"]})))


# ---------------- Chapter 1: What is LangChain? ----------------
c1_goal = goal(1, "What is ==LangChain==?", "and what problem does it solve",
               "Chapter one. What is LangChain?",
               "Before we write any LangChain code, let us look at the problem it solves.")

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
   line("On the other side is an AI model. A program, running on a company's computers, that reads text and writes text back.",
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
   line("Here is Anthropic's library, for Claude. We make a client. That is the part that talks to Claude for us.",
        ("make a client", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 12})),
   line("We send our question, Q, as a message.", ("send our question", {"set": {"c": {"n": 4, "hl": [2, 3]}}, "d": 20})),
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
   line("So if you want to try another model, you rewrite your code.", ("rewrite your code", {"show": ["pain"]})),
   line("And as your app grows, with tools, memory and documents, you rewrite even more.", ("as your app grows", {"set": {"pain": {"s": 1.06}}})))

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
   line("LangChain is that adapter. Your app talks to LangChain, and LangChain talks to Claude.",
        ("Claude", {"show": ["m1", "w1"]})),
   line("Or to GPT.", ("GPT", {"show": ["m2", "w2"]})),
   line("Or to Gemini.", ("Gemini", {"show": ["m3", "w3"]})),
   line("One way of writing code, for every model.", ("One way", {"show": ["s"]})))

c1_same = shot([
    H("The same question ==through LangChain=="),
    term("c", 960, 360, "langchain_way.py", [
        ["out", "from langchain.chat_models import init_chat_model"],
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["out", "answer = model.invoke(Q)"],
        ["out", "print(answer.text)"],
        ["out", "print(type(answer).__name__)"]], w=1500, size=32),
    term("o", 960, 770, "real output", [
        ["out", "A large language model is an AI system trained on vast amounts of text"],
        ["out", "to understand and generate human-like language."],
        ["dim", "AIMessage"]], w=1500, size=28),
    REAL(),
], line("Here is the same question, through LangChain.",
        ("through LangChain", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("This is the important line. Init chat model. Init is short for initialise, which means set up. You name the model in one string: the company, a colon, then the model name.",
        ("important line", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Invoke is LangChain's word for run it. On a model, invoke sends our question, and waits for the answer.",
        ("Invoke", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Then we print the answer's text, and the type of the answer.", ("print", {"set": {"c": {"n": 5, "hl": [3, 4]}}, "d": 20})),
   line("Same answer as before.", ("Same answer", {"show": ["o", "real"], "set": {"o": {"n": 2}}, "d": 20})),
   line("And the type is AI message. The answer is not plain text. It is a small package, with the words plus some extra details. Dot text takes out just the words.",
        ("AI message", {"set": {"o": {"n": 3}}, "d": 10})))

c1_family = shot([
    H("The ==LangChain family=="),
    card("f1", 600, 540, "build", "LangChain", ["models, prompts, tools", "agents in a few lines"], "teal", "blocks", w=520),
    card("f2", 1320, 540, "later, chapter 12", "LangGraph · LangSmith", ["run your own steps", "watch every step"], "purple", "workflow", w=520),
], line("You will also hear two more names: LangGraph and LangSmith. They belong to the same family.",
        ("two more names", {"show": ["h", "f2"], "set": {"f2": {"n": 2}}, "d": 20})),
   line("We spend almost all of this course in LangChain, and visit the other two in chapter twelve.",
        ("almost all", {"show": ["f1"], "set": {"f1": {"n": 2}}, "d": 20})))

c1_old = shot([
    H("Common mistake: ==old tutorials=="),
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
    card("a", 560, 700, "1", "Python 3.11+", ["you know basic Python"], "blue", "code", w=440),
    card("b", 1060, 700, "2", "Two packages", ["installed with pip"], "teal", "package", w=440),
    card("c", 1560, 700, "3", "An API key", ["your pass to the model"], "orange", "key-round", w=440),
], line("Chapter two. Setup, and your first program.", ("Chapter two", {"show": ["n", "t"]})),
   line("You need three things. Python, version three point eleven or newer.", ("Python", {"show": ["a"], "set": {"a": {"n": 1}}, "d": 10})),
   line("Two packages.", ("Two packages", {"show": ["b"], "set": {"b": {"n": 1}}, "d": 10})),
   line("And an API key.", ("API key", {"show": ["c"], "set": {"c": {"n": 1}}, "d": 10})))

c2_install = shot([
    H("Install ==two packages=="),
    term("c", 960, 400, "terminal", [
        ["cmd", "pip install langchain langchain-anthropic"]], w=1300, size=34),
    card("p1", 640, 720, "the core", "langchain", ["the same for every model"], "teal", "blocks", w=500),
    card("p2", 1280, 720, "one per company", "langchain-anthropic", ["the plug for Claude"], "orange", "plug", w=500),
], line("Open a terminal and install two packages with pip.", ("two packages", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 30})),
   line("The first is LangChain itself. It is the same, whichever model you use.", ("LangChain itself", {"show": ["p1"], "set": {"p1": {"n": 1}}, "d": 10})),
   line("The second is the plug for one model company. For Claude, that is lang chain anthropic.",
        ("plug", {"show": ["p2"], "set": {"p2": {"n": 1}}, "d": 10})),
   line("Using another company later? You install its plug, and the rest of your code stays the same.",
        ("rest of your code", {"set": {"p1": {"s": 1.06}}})))

c2_key = shot([
    H("The ==API key== is your pass"),
    tile("k", "key-round", 420, 430, "API key", "orange", 170),
    tile("v", "shield-check", 960, 430, "environment variable", "teal", 170),
    tile("x", "file-x", 1500, 430, "not in your code", "red", 170),
    term("c", 960, 790, "terminal", [
        ["cmd", "export ANTHROPIC_API_KEY=\"your key here\"      # Mac or Linux"],
        ["cmd", "setx ANTHROPIC_API_KEY \"your key here\"        # Windows, then open a new terminal"]], w=1600, size=30),
], line("First, what is an API? It is the door a company opens so that programs, not people, can use its service.",
        ("what is an API", {"show": ["h"]})),
   line("The API key is your pass through that door. It tells the company who is calling, and who pays.",
        ("your pass", {"show": ["k"]})),
   line("You get it from the company's website, in your account. Treat it like a password.", ("like a password", {"set": {"k": {"s": 1.06}}})),
   line("Keep it in an environment variable. That is a setting on your computer, outside your code.",
        ("environment variable", {"show": ["v"]})),
   line("On Mac or Linux, you type export.", ("export", {"show": ["c"], "set": {"c": {"n": 1}}, "d": 20})),
   line("On Windows, you type set x, and then open a new terminal.", ("Windows", {"set": {"c": {"n": 2}}, "d": 20})),
   line("Never paste the key into your code. Code gets shared, and then your key is shared too.",
        ("Never paste", {"show": ["x"]})),
   line("LangChain finds the key by itself, by its name. You do not write it anywhere else.", ("by its name", {"set": {"v": {"s": 1.06}}})))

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
], line("Now your first program, line by line.", ("Line by line", {"show": ["h", "c"]})),
   line("First, we import init chat model.", ("import", {"set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then we make a model. This line does not call the AI yet. It just sets the model up.",
        ("make a model", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("This is the important line. Invoke is the call. Our question goes to Claude, and we wait for the answer.",
        ("important line", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("And we print the text.", ("print", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("Run it, and there is our answer. Your first AI program, in four lines.",
        ("Run it", {"show": ["o", "real"], "set": {"o": {"n": 3}}, "d": 30})))

c2_swap = shot([
    H("Switch models: ==change one string=="),
    term("c", 960, 330, "first.py", [
        ["dim", "# model = init_chat_model(\"anthropic:claude-haiku-5-5\")"],
        ["key", "model = init_chat_model(\"anthropic:claude-sonnet-5-5\")"]], w=1500, size=32),
    term("o", 960, 630, "real output · Claude Sonnet 5.5", [
        ["out", "A large language model is an AI system trained on vast amounts of text to"],
        ["out", "understand and generate human-like language by predicting what words are"],
        ["out", "likely to come next."]], w=1500, size=28),
    say("s", 960, 900, "Haiku: small and quick.  Sonnet: bigger and smarter.", w=1200, size=34),
], line("Here is the adapter at work. Change one string, and you use a different model.",
        ("one string", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10}), ("different model", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Same question, now answered by Claude Sonnet. A slightly longer answer, and nothing else in the code changed.",
        ("Same question", {"show": ["o"], "set": {"o": {"n": 3}}, "d": 30})),
   line("Haiku is small and quick. Sonnet is bigger and smarter, and costs more. We use Haiku in this course.",
        ("Haiku is small", {"show": ["s"]})))

c2_mistake = shot([
    H("Common mistake: ==no key found=="),
    term("o", 960, 440, "what you see", [
        ["cmd", "python first.py"],
        ["dim", "model created: ChatAnthropic"],
        ["err", "TypeError: Anthropic authentication failed: no API key or"],
        ["err", "authorization credentials were provided. Set the"],
        ["err", "ANTHROPIC_API_KEY environment variable ..."]], w=1500, size=30),
    say("s", 960, 780, "Set the variable in the same terminal, then run again.", w=1100, size=38),
    pill("real", 960, 1010, "real output · LangChain 1.7 · no key set", "grey", 24),
], line("The most common first error. Authentication failed: no API key was provided. Notice it appears when you invoke, not when you make the model.",
        ("Authentication failed", {"show": ["h", "o", "real"], "set": {"o": {"n": 5, "hl": [1, 1]}}, "d": 30})),
   line("Usually the key was set in a different terminal window. Or its name has a typo. Set it in the same terminal and run again. Or on Windows, after set x, open a new terminal.",
        ("different terminal", {"show": ["s"]})))

ch2 = [c2_need, c2_install, c2_key, c2_first, c2_swap, c2_mistake,
       recap("chapter 2", "Install two packages, keep the key in an environment variable, and a model is one string.", "chat models up close")]

# ---------------- Chapter 3: Chat models up close ----------------
c3_goal = goal(3, "Chat models ==up close==", "settings, answers that vary, three ways to call",
               "Chapter three. Chat models, up close.",
               "We look at settings, why answers change, and three ways to call a model.")

c3_settings = shot([
    H("A model with ==settings=="),
    term("c", 960, 300, "settings.py", [
        ["out", "model = init_chat_model(\"anthropic:claude-haiku-5-5\","],
        ["out", "                        max_tokens=300, timeout=30, max_retries=2)"]], w=1600, size=32),
    card("s1", 420, 620, "how long", "max_tokens", ["the longest answer allowed"], "blue", "ruler", w=440),
    card("s2", 960, 620, "how patient", "timeout", ["seconds to wait"], "orange", "timer", w=440),
    card("s3", 1500, 620, "try again", "max_retries", ["if a call fails"], "teal", "refresh-cw", w=440),
    term("o", 960, 900, "real output · class and settings, printed short", [
        ["out", "class: ChatAnthropic"],
        ["out", "model: claude-haiku-5-5 | max_tokens: 300 | timeout: 30.0 | max_retries: 2"]], w=1600, size=26),
], line("When you make a model, you can give it settings. Three are worth knowing.",
        ("settings", {"show": ["h", "c"], "set": {"c": {"n": 2}}, "d": 30})),
   line("Max tokens. The longest answer you allow. We look at tokens properly in the next chapter. For now, a token is a piece of a word.",
        ("Max tokens", {"show": ["s1"], "set": {"s1": {"n": 1}}, "d": 10})),
   line("Timeout. How many seconds to wait before giving up.", ("Timeout", {"show": ["s2"], "set": {"s2": {"n": 1}}, "d": 10})),
   line("And max retries. If a call fails, for example the network drops, LangChain tries again for you.",
        ("max retries", {"show": ["s3"], "set": {"s3": {"n": 1}}, "d": 10})),
   line("When we look inside the model, we see LangChain picked the right Claude piece for us, called Chat Anthropic, with our three settings.",
        ("look inside the model", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})))

c3_cut = shot([
    H("max_tokens ==cuts== the answer"),
    term("c", 960, 330, "short.py", [
        ["out", "short = init_chat_model(\"anthropic:claude-haiku-5-5\", max_tokens=12)"],
        ["out", "answer = short.invoke(\"Explain what an API is in three sentences.\")"],
        ["out", "print(answer.text)"],
        ["out", "print(\"stop_reason:\", answer.response_metadata[\"stop_reason\"])"]], w=1600, size=29),
    term("o", 960, 720, "real output", [
        ["out", "An API (Application Programming Interface)"],
        ["warn", "stop_reason: max_tokens"]], w=1600, size=32),
    REAL(),
], line("What happens if max tokens is too small? Let us see.", ("too small", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("We allow only twelve tokens, and ask for three sentences.", ("three sentences", {"set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 10})),
   line("The answer stops in the middle. Just the name, an API, and nothing more.",
        ("stops in the middle", {"show": ["o", "real"], "set": {"o": {"n": 1}}, "d": 10})),
   line("So we print the stop reason. It lives in response metadata. That is extra information that comes with the answer, like a receipt.",
        ("stop reason", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("Response metadata is a dictionary. A Python collection of labels and values. The square brackets read one label: stop reason.",
        ("dictionary", {"set": {"o": {"n": 2}}, "d": 10})),
   line("Here it says max tokens. The model ran out of room. So if your answers look cut short, check the stop reason first.",
        ("ran out of room", {"set": {"o": {"hl": [1, 1]}}})))

c3_vary = shot([
    H("Same question, ==different answers=="),
    term("o", 960, 420, "real output · 'Give me one name for a small dairy shop.'", [
        ["out", "run 1: Creamery Corner"],
        ["out", "run 2: Creamery Corner"],
        ["out", "run 3: Crescent Creamery"]], w=1500, size=34),
    say("s", 960, 700, "A model picks each next word with a bit of chance.", w=1100, size=38),
    term("t", 960, 900, "real output · old setting", [
        ["err", "temperature=0  ->  400 `temperature` is deprecated for this model."]], w=1500, size=26),
], line("Now ask the same question three times. One name for a small dairy shop.",
        ("three times", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Creamery Corner. Creamery Corner again.", ("again", {"set": {"o": {"n": 2}}, "d": 10})),
   line("And then, Crescent Creamery.", ("Crescent", {"set": {"o": {"n": 3}}, "d": 10})),
   line("This is normal. A model chooses each next word with a little bit of chance. So never build an app that expects the exact same words every time.",
        ("little bit of chance", {"show": ["s"]})),
   line("Old tutorials control that chance with a setting called temperature. If we set it, the company sends back error four hundred: temperature is deprecated. That means this model no longer accepts it. So just remove temperature.",
        ("temperature", {"show": ["t"], "set": {"t": {"n": 1}}, "d": 10})))

c3_three = shot([
    H("Three ways to call: ==invoke · batch · stream=="),
    card("i", 420, 470, "one order", "invoke", ["one question, one answer", "Paris  (0.5 s)"], "blue", "arrow-right", w=470),
    card("b", 960, 470, "the whole table", "batch", ["several questions together", "Tokyo · Nairobi · Lima  (0.7 s)"], "teal", "layers", w=470),
    card("s", 1500, 470, "dish by dish", "stream", ["one answer, in pieces", "word by word"], "purple", "audio-waveform", w=470),
    REAL(),
], line("So far: settings shape the answer, and the answer can vary. Now, three ways to send a question. Think of a restaurant.",
        ("restaurant", {"show": ["h"]})),
   line("Invoke is one order. One question, one answer. We asked for the capital of France and got Paris, in half a second.",
        ("Invoke", {"show": ["i"], "set": {"i": {"n": 1}}, "d": 10}), ("Paris", {"set": {"i": {"n": 2}}, "d": 10})),
   line("Batch is the whole table ordering at once. Several questions, sent together.",
        ("Batch", {"show": ["b"], "set": {"b": {"n": 1}}, "d": 10})),
   line("And stream is one meal served dish by dish, as each is ready, instead of all at the end. One answer, arriving in pieces.",
        ("stream", {"show": ["s"], "set": {"s": {"n": 1}}, "d": 10})),
   line("Let us see batch and stream in code.", ("in code", {"show": ["real"]})))

c3_batch = shot([
    H("==batch==: a list in, a list out"),
    term("c", 960, 330, "batch.py", [
        ["out", "questions = [\"Capital of Japan? One word.\", \"Capital of Kenya? One word.\","],
        ["out", "             \"Capital of Peru? One word.\"]"],
        ["out", "answers = model.batch(questions)"],
        ["out", "for q, a in zip(questions, answers):"],
        ["out", "    print(q, \"->\", a.text)"]], w=1650, size=29),
    term("o", 960, 730, "real output", [
        ["out", "Capital of Japan? One word. -> Tokyo"],
        ["out", "Capital of Kenya? One word. -> Nairobi"],
        ["out", "Capital of Peru? One word. -> Lima"],
        ["dim", "three answers in 0.7s"]], w=1650, size=29),
    REAL(),
], line("Batch takes a list of questions.", ("list of questions", {"show": ["h", "c"], "set": {"c": {"n": 2, "hl": [0, 1]}}, "d": 20})),
   line("And gives back a list of answers, in the same order.", ("list of answers", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("We loop over both lists together, and print each pair.", ("loop", {"set": {"c": {"n": 5, "hl": [3, 4]}}, "d": 20})),
   line("Tokyo. Nairobi. Lima. All three came back in under a second, because they ran side by side.",
        ("Tokyo", {"show": ["o", "real"], "set": {"o": {"n": 3}}, "d": 30}), ("side by side", {"set": {"o": {"n": 4}}, "d": 10})))

c3_stream = shot([
    H("==stream==: see it arrive"),
    term("c", 960, 320, "stream.py", [
        ["out", "for piece in model.stream(\"Write one friendly sentence welcoming a new customer.\"):"],
        ["out", "    print(repr(piece.text))"]], w=1700, size=29),
    term("o", 960, 620, "real output · the first pieces", [
        ["out", "'Welcome to'"],
        ["out", "' our family'"],
        ["out", "\"! We're so glad you ch\""],
        ["out", "'ose us'  ..."]], w=1700, size=30),
    say("s", 960, 900, "Chat apps print the pieces side by side, so the text types out.", w=1300, size=34),
], line("Stream is a for loop.", ("for loop", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Each time round the loop, we get the next piece. Here we print each piece in quotes, on its own line, so you can see where the cuts are.",
        ("next piece", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Welcome to. Our family. Not always whole words.", ("Welcome to", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20}), ("Not always", {"set": {"o": {"n": 4}}, "d": 20})),
   line("A chat app prints the pieces one after another, so the answer seems to type out. People see something at once, instead of waiting.",
        ("type out", {"show": ["s"]})))

ch3 = [c3_goal, c3_settings, c3_cut, c3_vary, c3_three, c3_batch, c3_stream,
       recap("chapter 3", "Settings control length, waiting and retries. Answers vary. And you can invoke, batch or stream.", "messages, tokens and cost")]

# ---------------- Chapter 4: Messages, tokens and cost ----------------
c4_goal = goal(4, "Messages, tokens and ==cost==", "how a chat really works, and what it costs",
               "Chapter four. Messages, tokens, and cost.",
               "This chapter explains how a chat really works, and what each call costs.")

c4_kinds = shot([
    H("Three kinds of ==messages=="),
    card("m1", 420, 520, "system", "SystemMessage", ["the rules", "You are a helpful assistant."], "purple", "settings", w=470),
    card("m2", 960, 520, "human", "HumanMessage", ["what the person says", "Hi!"], "blue", "user-round", w=470),
    card("m3", 1500, 520, "ai", "AIMessage", ["what the model said", "Hello! How can I help?"], "teal", "bot", w=470),
], line("A chat is a list of messages. There are three kinds.", ("three kinds", {"show": ["h"]})),
   line("A system message holds the rules. You write it once, at the top.", ("system message", {"show": ["m1"], "set": {"m1": {"n": 2}}, "d": 20})),
   line("A human message is what the person types.", ("human message", {"show": ["m2"], "set": {"m2": {"n": 2}}, "d": 20})),
   line("And an AI message is what the model said back. The same package we met in chapter one.",
        ("AI message", {"show": ["m3"], "set": {"m3": {"n": 2}}, "d": 20})))

c4_forget = shot([
    H("Common surprise: ==the model forgets=="),
    cust("u1", 300, "My name is Priya."),
    bot("a1", 420, "Hi Priya, nice to meet you! How can I help you today?"),
    cust("u2", 580, "What is my name?"),
    bot("a2", 720, "I don't know your name. This is the start of our conversation ...", w=760),
    pill("p", 960, 930, "two separate calls · real output", "red", 30),
], line("Now a surprise for many beginners. We call the model twice.", ("call the model twice", {"show": ["h"]})),
   line("First call. My name is Priya. The model says hi, Priya.", ("My name is Priya", {"show": ["u1"]}), ("says hi", {"show": ["a1"]})),
   line("Second call. What is my name?", ("What is my name", {"show": ["u2"]})),
   line("And the model says it does not know.", ("does not know", {"show": ["a2", "p"]})),
   line("The model has no memory between calls. Each call starts from zero.", ("no memory", {"set": {"p": {"s": 1.08}}})))

c4_history = shot([
    H("Send the ==history== and it remembers"),
    term("c", 960, 380, "history.py", [
        ["dim", "from langchain.messages import HumanMessage, SystemMessage"],
        ["out", "chat = [HumanMessage(\"My name is Priya.\")]"],
        ["out", "first = model.invoke(chat)"],
        ["out", "chat += [first, HumanMessage(\"What is my name?\")]"],
        ["out", "second = model.invoke(chat)"],
        ["out", "print(\"messages sent:\", len(chat)); print(second.text)"]], w=1500, size=30),
    term("o", 960, 780, "real output", [
        ["dim", "messages sent: 3"],
        ["ok", "Your name is Priya, as you told me in your first message."]], w=1500, size=30),
], line("So how does a chat app remember? It sends the whole conversation, every time.",
        ("whole conversation", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("First we import the message kinds, from LangChain's messages module.", ("import the message kinds", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("We keep a Python list. We call the model with it. Invoke also accepts a list of messages, not only a string.",
        ("keep a Python list", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Then we add the model's answer, and the new question, to the same list. This is the important line.",
        ("important line", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("And we call again, with all three messages.", ("call again", {"set": {"c": {"n": 6, "hl": [4, 5]}}, "d": 10})),
   line("Now it knows. Your name is Priya. The memory was in our list, not in the model.",
        ("Now it knows", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})))

c4_system = shot([
    H("The ==system message== sets the rules"),
    term("c", 960, 250, "rules.py", [
        ["out", "model.invoke([SystemMessage(rules), HumanMessage(\"What is a refund?\")])"]], w=1700, size=28),
    term("a", 520, 610, "system: You are a helpful assistant.", [
        ["out", "A **refund** is the return of money to a"],
        ["out", "customer after they have paid for a product ..."],
        ["out", "Common reasons for refunds include:"],
        ["dim", "- Returned goods ..."]], w=820, size=25),
    term("b", 1400, 610, "system: You answer in exactly one short sentence, like talking to a 10-year-old.", [
        ["ok", "A refund is when someone gives your money"],
        ["ok", "back to you after you paid for something."]], w=820, size=25),
    REAL(),
], line("The system message goes first in the list. Same question, what is a refund, with two different rules.",
        ("goes first", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("With a general rule, you are a helpful assistant, we get a long answer with headings and lists.",
        ("general rule", {"show": ["a"], "set": {"a": {"n": 4}}, "d": 30})),
   line("With a clear rule, one short sentence for a ten year old, we get exactly that.",
        ("clear rule", {"show": ["b", "real"], "set": {"b": {"n": 2}}, "d": 20})))

c4_tokens = shot([
    H("What is a ==token==?"),
    word("w", 960, 360, "Welcome · to · our · family", 70),
    word("w2", 960, 500, "un · believ · able", 70),
    pill("ill", 960, 600, "illustration · real splits depend on the model", "grey", 24),
    say("s", 960, 720, "About four letters of English is one token. You pay per token, in and out.", w=1300, size=40),
], line("So far: a chat is a list of messages, and the system message sets the rules. Now, what it all costs.",
        ("what it all costs", {"show": ["h"]})),
   line("Models do not read whole words. They read small pieces called tokens. A short, common word is often one token.",
        ("tokens", {"show": ["w"]})),
   line("A long word may be split into pieces. For example, unbelievable might become three.", ("For example", {"show": ["w2", "ill"]})),
   line("A rough rule: about four letters of English make one token. And you pay for every token you send in, and every token that comes out.",
        ("rough rule", {"show": ["s"]})))

c4_cost = shot([
    H("What ==one call costs=="),
    term("c", 960, 320, "cost.py", [
        ["out", "answer = model.invoke(\"In one sentence: why do businesses use chatbots?\")"],
        ["out", "print(answer.usage_metadata)"]], w=1650, size=30),
    term("o", 960, 590, "real output", [
        ["out", "{'input_tokens': 25, 'output_tokens': 60, 'total_tokens': 85}"],
        ["ok", "cost: $0.0000325   (tokens x Haiku 5.5 prices: $0.10 per million in, $0.50 per million out)"],
        ["ok", "1,000 calls like this: $0.0325"]], w=1650, size=28),
    REAL(),
], line("Every answer tells you how many tokens it used. It is in usage metadata.",
        ("usage metadata", {"show": ["h", "c"], "set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 20})),
   line("Twenty five tokens in. Sixty tokens out.", ("Twenty five", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Multiply the tokens by Haiku's prices, and that call cost about three thousandths of a cent.", ("three thousandths", {"set": {"o": {"n": 2}}, "d": 10})),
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
   line("Why? Because every turn sends the whole history again. Long chats cost more with every message. Keep that in mind when we build memory later.",
        ("whole history", {"show": ["s"]})))

ch4 = [c4_goal, c4_kinds, c4_forget, c4_history, c4_system, c4_tokens, c4_cost, c4_grow,
       recap("chapter 4", "A chat is a list of messages you send every time. You pay per token, and long chats cost more.", "prompts and templates")]
