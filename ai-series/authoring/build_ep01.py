"""LangChain from Zero #1: What is LangChain? Story business: Sunrise Dairy (illustrative).
Lab output: ai-series/lab/ep01.py, run 17 Dec 2026, release ai-ep01-lab (claude-haiku-5-5, langchain 1.7.0).
Run from the repository root:  python3 ai-series/authoring/build_ep01.py"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from helpers import *

opening = dict(type="xstory", bg="office", els=[meera("worried"), arjun("worried"), el("clk", "clock", 420, 330, t="6:00 AM", color="orange"),
    el("n1", "note", 1480, 300, t="Will my milk come tomorrow?", w=560, h=90, size=36, rot=0),
    el("n2", "note", 1480, 430, t="180 WhatsApp messages", w=500, h=90, size=36, rot=0),
    el("h1", "hand", 1420, 580, t="4,000 homes, every morning", size=42, c="orange", rot=0),
    el("b1", "bubble", 860, 390, t="The chatbot just says: I can't check that.", w=470, h=130, size=34)],
    lines=[show("Six A M at Sunrise Dairy. The milk vans are already out. [p]", "mee", "arj", "clk"),
           show("Sunrise delivers milk to about four thousand homes, every morning. [p]", "h1"),
           show("And the phone keeps buzzing. Will my milk come tomorrow? [p]", "n1"),
           show("A hundred and eighty messages like that, before breakfast. [p]", "n2"),
           show("They tried a chatbot. It's polite. But it can't see a single subscription. [pp]", "b1")])

title = dict(type="xtitle", text="What is ==LangChain?==", size=130, sub="LangChain from zero · Basic · Episode 1",
    chips=[dict(t="Model", icon="1", color="purple"), dict(t="Tools", icon="2", color="orange"), dict(t="Agent", icon="3", color="teal"), dict(t="Cost", icon="4", color="green")],
    lines=[say("LangChain, from zero. Episode one. [p]", lit=-1), say("What is LangChain, and why does almost every AI team use it? [pp]", lit=3)])

idea = dict(type="xflow", heading="A clever new hire on day one", els=[
    pic("u", "user-round", 260, 470, "customer", "grey"),
    pic("m", "brain", 860, 470, "new hire", "purple", size=180, sub="clever, but no records"),
    pic("p", "phone", 1500, 290, "phone to the records", "orange"),
    pic("c", "clipboard-list", 1500, 650, "rules on the desk", "teal"),
    wire("w1", 360, 470, 745, 470, "grey"), wire("w2", 975, 430, 1400, 300, "orange"), wire("w3", 975, 510, 1400, 640, "teal")],
    lines=[show("Think of a clever new hire on day one. A customer asks a question. [p]", "u", "w1"),
           show("They speak well. They know a lot. But they've never seen your records. [p]", "m"),
           say("So what do they do? They guess. Or they say, sorry, I can't check that. [p]", set={"m": {"state": "warming"}}),
           show("Now give them a phone to the records. [p]", "p", "w2"),
           show("And a card with the rules. Look things up. Never guess. [p]", "c", "w3", set={"m": {"state": "ready"}}),
           say("Same person. Suddenly, really useful. [pp]")])

names = dict(type="xflow", heading="The same picture, with the ==real names==", els=[
    box("bm", 400, 330, "Model", "the new hire", "purple"),
    box("bt", 960, 330, "Tools", "the phone", "orange"),
    box("bp", 1520, 330, "Prompt", "the rules card", "teal"),
    zone("zh", 960, 650, 1500, 230, "the harness: everything around the model", "blue"),
    text("eq", 960, 650, "Agent = Model + Harness", 64)],
    lines=[show("Here's the same picture, with the real names. The new hire is the model. Claude, G P T, Gemini. [p]", "bm"),
           show("The phone is a tool. Just a function the model is allowed to call. [p]", "bt"),
           show("The rules card is the prompt. [p]", "bp"),
           show("Everything around the model, LangChain calls the harness. [p]", "zh"),
           show("And this is how its own docs put it. An agent is a model, plus a harness. [p]", "eq"),
           say("LangChain gives you that harness, for almost any model, with one function. [pp]")])

family = dict(type="xflow", heading="Where LangChain ==fits==", els=[
    box("lc", 400, 400, "LangChain", "build an agent fast", "teal", w=420),
    box("lg", 960, 400, "LangGraph", "full control of each step", "purple", w=420),
    box("ls", 1520, 400, "LangSmith", "see what happened", "orange", w=420),
    text("v1", 960, 720, "Version 1: langchain 1.7.0, 15 Dec 2026", 44),
    text("v0", 960, 810, "Many tutorials still show the old 0.x code", 38, c="red")],
    lines=[show("You'll hear three names. LangChain is where you start. It builds an agent, fast. [p]", "lc"),
           show("LangGraph sits underneath. It's for when you want to control every single step. That comes later in this course. [p]", "lg"),
           show("And LangSmith lets you see what your agent did, step by step. [p]", "ls"),
           show("One warning. LangChain is now on version one. This course uses version one point seven. [p]", "v1"),
           show("Lots of tutorials out there still show the old code. If it doesn't run for you, that's often why. [pp]", "v0")])

build = dict(type="xcode", title="The whole agent, in ==a few lines==", editor=code("ep01.py (shortened)", [
        "from langchain.agents import create_agent",
        "",
        "def subscription_status(customer_id: str) -> str:",
        '    """Look up a Sunrise Dairy milk subscription.',
        '    customer_id looks like SD-2041."""',
        "    return SUBSCRIPTIONS.get(customer_id, \"no subscription ...\")",
        "",
        "agent = create_agent(",
        "    model,",
        "    tools=[subscription_status],",
        "    system_prompt=\"... Look things up. Never guess.\")"], 32),
    lines=[say("Now, the code. This is the whole agent. [p]"),
           say("The tool is a plain Python function. It looks up a subscription. [p]", hl=[2, 2]),
           say("And see this text under it? The model reads it, to decide when to call the tool. So write it for a person. [p]", hl=[3, 4]),
           say("Here it just reads from a small table of made-up customers. In real life, that's your database. [p]", hl=[5, 5]),
           say("Then one function, create agent, puts it together. The model. [p]", hl=[7, 8]),
           say("The tools. [p]", hl=[9, 9]),
           say("And the rules card. That's it. [pp]", hl=[10, 10])])

proof1 = dict(type="xcode", title="First: the model ==alone==", terminal=term([
        (0, "cmd", "model.invoke(question)"),
        (0, "dim", "I am customer SD-2041. Will my milk come tomorrow, 18 December?"),
        (1, "out", "I can't access customer delivery schedules, so please check your"),
        (1, "out", "account or contact your milk provider to confirm whether delivery"),
        (1, "out", "is scheduled for 18 December."),
        (2, "dim", "tokens: 45 in, 101 out")], 30, "real output, Claude Haiku 5.5, 17 Dec 2026"),
    lines=[say("We ran this for real. First, the same question to the model alone. Will my milk come tomorrow? [p]"),
           say("It's honest. It says it can't check. Polite, and no help at all. [p]"),
           say("And it cost about a hundred and fifty tokens. Keep that number in mind. [pp]")])

proof2 = dict(type="xcode", title="Now: the ==agent==", terminal=term([
        (0, "cmd", "agent.invoke(question)"),
        (1, "out", "[ai] wants to call subscription_status({'customer_id': 'SD-2041'})"),
        (1, "dim", "   tokens: 467 in, 56 out"),
        (2, "ok", "[tool] 1 litre toned milk every morning, paused on 18 December,"),
        (2, "ok", "       delivery resumes 19 December"),
        (3, "out", "[ai] No, your milk won't come tomorrow, 18 December, because your"),
        (3, "out", "     subscription is paused that day and deliveries resume on 19 December."),
        (3, "dim", "   tokens: 558 in, 44 out"),
        (4, "dim", "tool calls: 1, seconds: 1.3")], 30, "real output, shortened layout"),
    lines=[say("Now the agent. Same question. [p]"),
           say("First, the model doesn't answer. It asks to call our tool, with the customer id. [p]"),
           say("LangChain runs the function. Back comes the record. Paused on the eighteenth. [p]"),
           say("Then the model reads it, and answers. No, your milk won't come tomorrow. It resumes on the nineteenth. [p]"),
           say("One tool call. About one second. That loop, ask, look, answer, is an agent. [pp]")])

wrong = dict(type="xcode", title="What if the customer ==doesn't exist?==", terminal=term([
        (0, "cmd", "agent.invoke('I am customer SD-9999. Will my milk come tomorrow?')"),
        (1, "out", "[ai] wants to call subscription_status({'customer_id': 'SD-9999'})"),
        (1, "err", "[tool] no subscription with this customer id"),
        (2, "out", "[ai] I couldn't find a subscription under customer ID SD-9999, so I"),
        (2, "out", "     can't confirm whether your milk is coming tomorrow; please"),
        (2, "out", "     double-check your ID or contact Sunrise Dairy support.")], 30, "real output, shortened layout"),
    lines=[say("Now let's try to break it. A customer id that doesn't exist. [p]"),
           say("The agent looks it up. The tool says, no such customer. [p]"),
           say("And it doesn't invent a delivery. It says it couldn't find you, and what to do next. [p]"),
           say("That's the rule from the prompt doing its job. Never guess. One honest note: model answers change a little on every run. This is the run we saved. [pp]")])

call = dict(type="xcall", label="Sunrise Dairy", question="Which job needs an agent?",
    facts=[dict(t="180", sub="messages before breakfast"), dict(t="4,000", sub="homes every morning")],
    options=[dict(t="Show today's milk price", proof="a fixed answer: no AI at all"),
             dict(t="Translate a Hindi message", proof="one model call is enough"),
             dict(t="Will my milk come tomorrow?", proof="the answer is in our records: it must look")],
    answer=2, lesson="What does your team look up all day?",
    lines=[say("Now you make the call. Which of these jobs needs an agent? [p]", ask=True),
           say("A. Show today's milk price.", opts=1, fact=1),
           say("B. Translate a customer's Hindi message.", opts=2, fact=2),
           say("Or C. Will my milk come tomorrow?", opts=3),
           say("Your call. [pp][pp][pp][pp]", timer=3, delay=.6),
           say("Not A. That's a fixed answer. You don't need AI at all. [p]", rule=1),
           say("Not B. One model call does it. No tools, no loop. [p]", rule=2),
           say("It's C. The answer lives in your records, so the model has to look. [p]", rule=3),
           say("So, what does your team look up all day? [pp]", lesson=True)])

cost = dict(type="xflow", heading="What did that ==cost?==", els=[
    box("ca", 520, 330, "Model alone", "45 in, 101 out tokens", "grey", w=520),
    box("cb", 1400, 330, "Agent", "1,025 in, 100 out tokens", "teal", w=520),
    text("pr", 960, 560, "Claude Haiku 5.5: $0.10 per million in, $0.50 per million out", 40),
    text("pd", 960, 620, "price page, 17 Dec 2026", 30, c="grey"),
    text("tot", 960, 760, "about $0.00015 per answer · about 15 cents per 1,000", 50)],
    lines=[show("And the cost. The model alone used about a hundred and fifty tokens. [p]", "ca"),
           show("The agent used about eleven hundred. Seven times more, because it reads the tool, and talks twice. [p]", "cb"),
           show("With Claude Haiku five point five, at today's price, [p]", "pr", "pd"),
           show("that's about fifteen cents for a thousand answers. For a hundred and eighty messages a morning, that's pocket change. [pp]", "tot")])

rules = dict(type="xcheck", title="Remember ==three things==", listTitle="LANGCHAIN, EPISODE 1", items=[
        dict(t="Agent = model + harness", icon="1", color="purple", sub="LangChain builds the harness"),
        dict(t="A tool is a function", icon="2", color="orange", sub="with a description the model reads"),
        dict(t="No lookup? No agent", icon="3", color="teal", sub="many jobs need one call, or none")],
    lines=[say("Remember three things. One. An agent is a model plus a harness, and LangChain builds the harness. [p]", item=1),
           say("Two. A tool is just a function, with a description the model reads. [p]", item=2),
           say("Three. If nothing needs looking up, you don't need an agent. [pp]", item=3)])

ending = dict(type="xstory", bg="office", els=[meera("happy"), arjun("happy"), el("clk", "clock", 420, 330, t="6:00 AM", color="green"),
    el("n1", "note", 1480, 330, t="SD-2041: paused on the 18th", w=560, h=90, size=36, rot=0),
    el("n2", "note", 1480, 470, t="Answered in 1 second", w=480, h=90, size=36, rot=0),
    el("b1", "bubble", 860, 390, t="I had my tea while it was still hot.", w=460, h=120, size=34)],
    lines=[show("A week later. Six A M. The messages still come. [p]", "mee", "arj", "clk", "n1"),
           show("But now each one is answered in about a second, from the real records. [p]", "n2"),
           show("And Arjun? He had his tea while it was still hot. [pp]", "b1")])

outro = dict(type="xstage", title="Before you ==go==", glow="teal", notes=[
        dict(id="q", kind="big", x=110, y=300, text="What does your team look up all day?\nThat's your first agent.", size=56),
        dict(id="c", kind="chip", x=110, y=560, text="tell me in the comments"),
        dict(id="s", kind="ok", x=110, y=650, text="subscribe for episode 2: models, messages and tokens")],
    lines=[say("Before you go. What does your team look up all day? That's probably your first agent. Tell me in the comments. [p]", show=["q", "c"]),
           say("And subscribe. In episode two, we open up the model itself. Messages, tokens, and what every call really costs. [pp]", show=["s"])])

save("ai-series/course/ep01/episode.json", "langchain-ep01", "LangChain from zero #1: What is LangChain?", ["IDEA", "CODE", "PROOF", "DECIDE", "COST"], [
    chapter("Will my milk come tomorrow?", "THE PROBLEM", None, opening, title),
    chapter("A clever new hire", "THE IDEA", 0, idea, names),
    chapter("LangChain, LangGraph, LangSmith", "THE IDEA", 0, family),
    chapter("The agent in a few lines", "CODE", 1, build),
    chapter("Model alone vs agent", "PROOF", 2, proof1, proof2),
    chapter("A customer who doesn't exist", "PROOF", 2, wrong),
    chapter("Make the call", "DECIDE", 3, call),
    chapter("What it costs", "COST", 4, cost),
    chapter("Remember", "CHEAT SHEET", None, rules, ending, outro)])
