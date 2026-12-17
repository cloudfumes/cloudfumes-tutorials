"""Short example (about 1.5 minutes) that uses each main scene type. Copy it to start a real episode.
Run from the repository root:  python3 ai-series/authoring/build_example.py"""
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from helpers import *

opening = dict(type="xstory", bg="office", els=[meera("worried"), arjun("worried"), el("clk", "clock", 420, 330, t="9:00 AM", color="orange"),
    el("n1", "note", 1480, 330, t="Where is my order?", w=430, h=90, size=38, rot=0), el("n2", "note", 1480, 470, t="212 unread messages", w=470, h=90, size=38, rot=0),
    el("b1", "bubble", 860, 390, t="The chatbot can't see orders.", w=440, h=120, size=36)],
    lines=[show("Nine A M. Kartly's customers are asking one question. Where is my order? [p]", "mee", "arj", "clk", "n1"),
           show("Again, and again. [p]", "n2"),
           show("They have a chatbot. But it can only talk. It can't look anything up. [pp]", "b1")])
title = dict(type="xtitle", text="What is an ==AI== ==agent?==", size=130, sub="AI Agents from zero · Basic · Example",
    chips=[dict(t="Idea", icon="1", color="blue"), dict(t="Loop", icon="2", color="teal"), dict(t="Code", icon="3", color="orange")],
    lines=[say("AI agents, from zero. [p]", lit=-1), say("What is an AI agent? [pp]", lit=2)])
loop = dict(type="xflow", heading="An agent: a model, tools, and a loop", els=[
    pic("u", "user-round", 260, 450, "customer", "grey"), pic("m", "brain", 860, 450, "model", "purple", size=180, sub="decides"),
    pic("t", "wrench", 1500, 300, "order lookup", "orange"), pic("r", "package", 1500, 660, "result", "teal"),
    wire("w1", 360, 450, 745, 450, "grey"), wire("w2", 975, 410, 1400, 310, "orange"), wire("w3", 1400, 650, 975, 500, "teal"),
    text("s", 860, 860, "ask, act, look, answer", 44)],
    lines=[show("Think of a new colleague at the front desk. A customer asks a question. [p]", "u", "m", "w1"),
           show("The colleague doesn't guess. They look it up. For an agent, that's a tool. [p]", "t", "w2"),
           show("The answer comes back. [p]", "r", "w3"),
           show("And the model decides. Is that enough, or do I need another look? That's the loop. [pp]", "s")])
program = dict(type="xcode", title="The whole agent, in ==a few lines==", editor=code("agent.py (shortened)", [
        "from langchain.agents import create_agent", "", "def order_status(order_id: str) -> str:", '    """Look up where an order is."""', "    return ORDERS[order_id]", "",
        "agent = create_agent(model, tools=[order_status])"], 34),
    lines=[say("In LangChain, it looks like this. [p]"), say("A tool is a normal Python function, with a clear description. [p]", hl=[2, 4]),
           say("And one line puts the model and the tool together. [pp]", hl=[6, 6])])
proof = dict(type="xcode", title="And the ==real output==", terminal=term([
        (0, "cmd", "python ep01.py"), (0, "dim", "PASTE THE REAL LAB OUTPUT HERE"), (1, "dim", "# never type output by hand; shorten it only with a note on screen")], 32),
    lines=[say("Here, you show the real output of your lab. [p]"), say("Never made up. Viewers copy what they see. [pp]")])
call = dict(type="xcall", label="Kartly today", question="Which job needs an agent?", facts=[dict(t="212", sub="unread messages"), dict(t="1", sub="question, mostly")],
    options=[dict(t="Show the opening hours", proof="a fixed answer: no agent needed"), dict(t="Translate a message", proof="one model call is enough"), dict(t="Find a late order", proof="needs a tool, and maybe a second look")],
    answer=2, lesson="Where does your team look things up all day?",
    lines=[say("Now, you make the call. Which job needs an agent? [p]", ask=True), say("A. Show the opening hours.", opts=1, fact=1), say("B. Translate a message.", opts=2, fact=2), say("Or C. Find a late order.", opts=3),
           say("Your call. [pp][pp][pp][pp]", timer=3, delay=.6), say("Not A. That's a fixed answer. [p]", rule=1), say("Not B. One model call is enough. [p]", rule=2),
           say("It's C. The answer isn't in the model. It has to look. [p]", rule=3), say("Where does your team look things up, all day? [pp]", lesson=True)])
rules = dict(type="xcheck", title="Three things to ==remember==", listTitle="AGENT CHECKLIST", items=[
        dict(t="Model, tools, loop", icon="1", color="purple", sub="That's an agent"), dict(t="Describe your tools", icon="2", color="orange", sub="The model reads the description"), dict(t="Simple first", icon="3", color="teal", sub="Many jobs need no agent")],
    lines=[say("Remember three things. One. An agent is a model, tools, and a loop. [p]", item=1), say("Two. Describe your tools well. [p]", item=2), say("Three. If a simple answer is enough, don't build an agent. [pp]", item=3)])

save("ai-series/course/example/episode.json", "ai-agents-example", "AI Agents from zero: example", ["IDEA", "CODE", "DECIDE"], [
    chapter("Where is my order?", "THE PROBLEM", None, opening, title), chapter("Model, tools, loop", "THE IDEA", 0, loop),
    chapter("A few lines of code", "CODE", 1, program, proof), chapter("Make the call", "DECIDE", 2, call), chapter("Remember", "CHEAT SHEET", None, rules)])
