"""LangChain crash course, chapters 5 to 9.
Real output from ai-series/lab/runs/ep05-2026-12-17.txt and cc06..cc09-2026-12-17.txt."""
from lc import *

REAL = lambda d="17 Dec 2026": pill("real", 960, 1010, f"real output · Claude Haiku 5.5 · {d}", "grey", 24)


def goal(n, title, sub, intro, sub_say):
    return shot([
        pill("n", 960, 300, f"chapter {n}", "teal", 32),
        word("t", 960, 450, title, 100),
        word("g", 960, 620, sub, 46),
    ], line(intro, (intro.split(".")[0], {"show": ["n", "t"]})),
       line(sub_say, (sub_say.split()[0] + " " + sub_say.split()[1], {"show": ["g"]})))


# ---------------- Chapter 5: Prompts and templates ----------------
c5_goal = goal(5, "Prompts and ==templates==", "write it well once, reuse it everywhere",
               "Chapter five. Prompts and templates.",
               "The text you send decides the answer you get. So let us learn to write it well, once, and reuse it.")

c5_vague = shot([
    H("A vague prompt vs a ==clear prompt=="),
    term("a", 520, 520, "prompt: Write about our milk.", [
        ["out", "I don't know your dairy's details yet,"],
        ["out", "so here's a flexible draft you can adapt."],
        ["out", "Fill in the bracketed parts ..."],
        ["dim", "At [Farm/Dairy Name], every glass of ..."]], w=820, size=26),
    term("b", 1400, 520, "prompt: role · task · audience · format", [
        ["ok", "Good morning, friends! Our fresh A2 milk"],
        ["ok", "arrives every day at 6 a.m., so come by"],
        ["ok", "early for the best selection."]], w=820, size=26),
    REAL(),
], line("A prompt is the text you send to the model. Watch how much the wording matters.", ("wording matters", {"show": ["h"]})),
   line("We asked: write about our milk. The model did not know which dairy, or for whom. So it gave us a draft full of blanks.",
        ("write about our milk", {"show": ["a"], "set": {"a": {"n": 4}}, "d": 40})),
   line("Then we were clear. Who we are, what to write, for whom, and in what format.", ("we were clear", {"show": ["b"]})),
   line("And we got a message ready to send to customers.", ("ready to send", {"show": ["real"], "set": {"b": {"n": 3}}, "d": 30})))

c5_brief = shot([
    H("A prompt is a ==brief for a new colleague=="),
    card("c1", 300, 520, "1", "Role", ["You write for a dairy shop"], "purple", "user-round", w=360),
    card("c2", 740, 520, "2", "Task", ["One WhatsApp sentence"], "blue", "clipboard-list", w=360),
    card("c3", 1180, 520, "3", "Audience", ["Regular customers"], "teal", "message-circle", w=360),
    card("c4", 1620, 520, "4", "Format", ["Friendly, no emojis"], "orange", "list-checks", w=360),
], line("Think of a prompt as a brief for a smart new colleague, on their first day. They know a lot, but nothing about your shop.",
        ("brief", {"show": ["h"]})),
   line("So tell them their role.", ("role", {"show": ["c1"], "set": {"c1": {"n": 1}}, "d": 12})),
   line("The task.", ("task", {"show": ["c2"], "set": {"c2": {"n": 1}}, "d": 12})),
   line("Who it is for.", ("for", {"show": ["c3"], "set": {"c3": {"n": 1}}, "d": 12})),
   line("And the format you want back. Four parts, and most prompts get much better.", ("format", {"show": ["c4"], "set": {"c4": {"n": 1}}, "d": 12})))

c5_template = shot([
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
], line("Once a prompt works, you do not want to rewrite it every time. So you turn it into a template. Like a form with blanks.",
        ("template", {"show": ["h", "c"], "set": {"c": {"n": 3}}, "d": 30})),
   line("Chat prompt template, from messages. Here, a system message and a human message.", ("from messages", {"set": {"c": {"hl": [0, 0]}}})),
   line("The words in curly brackets are the blanks. Shop, and news.", ("curly brackets", {"set": {"c": {"hl": [1, 2]}}})),
   line("We fill the blanks by calling invoke, with a dictionary of values.", ("fill the blanks", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 12})),
   line("LangChain found both blanks.", ("both blanks", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("And it built two ready messages, with our values filled in. No AI was called yet. This is just text.",
        ("two ready messages", {"set": {"o": {"n": 3}}, "d": 20})))

c5_chain = shot([
    H("Template ==|== model: your first chain"),
    tile("p", "file-text", 560, 330, "template", "purple", 150),
    tile("m", "brain", 1360, 330, "model", "teal", 150),
    wire("w", 660, 330, 1250, 330, "teal"),
    word("code", 960, 520, "chain = prompt ==|== model", 64),
    term("o", 960, 790, "real output", [
        ["out", "paneer is back in stock -> Hi! Good news from Sunrise Dairy: our paneer is back"],
        ["out", "    in stock. Fresh batches are available now ..."],
        ["out", "we are closed on Sunday -> Hi there! Just a quick note from Sunrise Dairy:"],
        ["out", "    we'll be closed this Sunday. We'll be back ... on Monday."]], w=1700, size=26),
], line("Now we connect the template to the model, with a pipe. The straight line character on your keyboard.",
        ("Now we connect", {"show": ["h", "p", "m"]}), ("pipe", {"show": ["w", "code"]})),
   line("This is the important line. It makes a chain. Whatever comes out of the template flows straight into the model.",
        ("important line", {"set": {"code": {"s": 1.08}}})),
   line("Now one call does both. Paneer is back.", ("Paneer is back", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})),
   line("We are closed on Sunday. One template, any news, a finished message every time.", ("closed on Sunday", {"set": {"o": {"n": 4}}, "d": 20})))

c5_few = shot([
    H("Few-shot: ==teach by example=="),
    term("c", 520, 500, "few_shot prompt", [
        ["dim", "system: Answer with the category only."],
        ["out", "human: My milk didn't come today"],
        ["ok", "ai:    DELIVERY"],
        ["out", "human: I was charged twice"],
        ["ok", "ai:    BILLING"],
        ["key", "human: {msg}"]], w=820, size=27),
    term("o", 1400, 500, "real output", [
        ["out", "Can I pause my order next week?"],
        ["ok", "  -> SUBSCRIPTION"],
        ["out", "The yogurt tasted sour"],
        ["ok", "  -> QUALITY"],
        ["out", "Why is my bill higher this month?"],
        ["ok", "  -> BILLING"]], w=820, size=27),
    REAL(),
], line("Sometimes it is easier to show than to explain. That is called few-shot. A few examples, then the real question.",
        ("show than to explain", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("We show two customer messages, each with the category we want.", ("two customer messages", {"set": {"c": {"n": 5}}, "d": 40})),
   line("Then the real message goes in the blank.", ("real message", {"set": {"c": {"n": 6, "hl": [5, 5]}}, "d": 10})),
   line("Can I pause my order? Subscription. The yogurt tasted sour? Quality.", ("pause my order", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 10}), ("yogurt", {"set": {"o": {"n": 4}}, "d": 10})),
   line("Why is my bill higher? Billing. Short, clean labels, in the same style as our examples.", ("my bill", {"show": ["real"], "set": {"o": {"n": 6}}, "d": 10})))

c5_mistake = shot([
    H("Common mistake: ==a missing blank=="),
    term("o", 960, 440, "what you see", [
        ["out", "prompt.invoke({\"shop\": \"Sunrise Dairy\"})"],
        ["err", "KeyError: \"Input to ChatPromptTemplate is missing variables {'news'}. ...\""]], w=1650, size=28),
    say("s", 960, 740, "Every blank in curly brackets needs a value.", w=1000, size=40),
    pill("real", 960, 1010, "real output · LangChain 1.7", "grey", 24),
], line("One mistake you will make. You forget to fill a blank.", ("forget to fill", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("LangChain stops and tells you exactly which one is missing. News.", ("exactly which", {"show": ["real"], "set": {"o": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("So every blank in curly brackets needs a value.", ("every blank", {"show": ["s"]})))

ch5 = [c5_goal, c5_vague, c5_brief, c5_template, c5_chain, c5_few, c5_mistake,
       recap("chapter 5", "A clear prompt has a role, task, audience and format; a template makes it reusable, and a pipe joins it to the model.", "structured output"),
       subscribe("What would you build first with a prompt template?")]

# ---------------- Chapter 6: Structured output ----------------
c6_goal = goal(6, "Structured ==output==", "clean data your code can use",
               "Chapter six. Structured output.",
               "So far the model gives us text. Now we get clean data that our code can use directly.")

c6_problem = shot([
    H("Text is easy to read, ==hard to use in code=="),
    cust("u", 330, "Hi, this is Ravi. Please send 2 litres of A2 milk tomorrow morning.", x=960, w=1100, size=34),
    term("o", 960, 650, "real output · plain text", [
        ["out", "**Who:** Ravi"],
        ["out", "**What:** A2 milk"],
        ["out", "**How much:** 2 litres"],
        ["out", "**When:** Tomorrow morning"],
        ["dim", "I can't place orders or see your delivery service, but ..."]], w=1300, size=28),
], line("Here is an order, as a customer would send it.", ("customer would send", {"show": ["h", "u"]})),
   line("We asked the model who is ordering what. The answer is correct.", ("correct", {"show": ["o"], "set": {"o": {"n": 4}}, "d": 30})),
   line("But it is text, with stars for bold, and extra chat at the end. To use the number two in code, we would have to cut it out of the text. That breaks easily.",
        ("breaks easily", {"set": {"o": {"n": 5}}, "d": 10})))

c6_class = shot([
    H("Describe the shape with a ==Pydantic class=="),
    term("c", 960, 440, "order.py", [
        ["out", "from pydantic import BaseModel, Field"],
        ["out", ""],
        ["out", "class Order(BaseModel):"],
        ["out", "    customer: str = Field(description=\"The customer's first name\")"],
        ["out", "    item: str = Field(description=\"What they want, e.g. A2 milk, paneer\")"],
        ["out", "    quantity: int = Field(description=\"How many units\")"],
        ["out", "    unit: str = Field(description=\"litre, pack or kg\")"],
        ["out", "    day: Optional[str] = Field(default=None, description=\"Delivery day if they said one\")"]], w=1750, size=28),
], line("So we describe the shape we want. Like a form with labelled boxes.", ("labelled boxes", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("We use Pydantic. It is a popular Python library for describing data, and LangChain installs it for you.",
        ("Pydantic", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Each line is one box. A name for the customer, which is text.", ("customer", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("The item.", ("item", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("The quantity. And here we say int. A whole number, not text.", ("quantity", {"set": {"c": {"n": 6, "hl": [5, 5]}}, "d": 10})),
   line("The unit, and the day. Optional, because a customer may not say a day.", ("unit", {"set": {"c": {"n": 8, "hl": [6, 7]}}, "d": 20})),
   line("The descriptions matter. The model reads them, to know what goes in each box.", ("descriptions matter", {"set": {"c": {"hl": [3, 7]}}})))

c6_with = shot([
    H("==with_structured_output=="),
    term("c", 960, 320, "order.py", [
        ["out", "structured = model.with_structured_output(Order)"],
        ["out", "order = structured.invoke(\"Hi, this is Ravi. Please send 2 litres of A2 milk tomorrow morning.\")"]], w=1750, size=27),
    term("o", 960, 640, "real output", [
        ["dim", "type: Order"],
        ["ok", "customer='Ravi' item='A2 milk' quantity=2 unit='litre' day='tomorrow morning'"]], w=1750, size=30),
    REAL(),
], line("Now the important line. With structured output. We hand the model our Order class.",
        ("important line", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then we invoke it with the same customer message.", ("same customer message", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("What comes back is not text. It is an Order object.", ("not text", {"show": ["o", "real"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Ravi. A2 milk. Quantity two. Litre. Tomorrow morning. Every box filled.", ("Every box", {"set": {"o": {"n": 2}}, "d": 20})))

c6_use = shot([
    H("Use it like ==any Python object=="),
    term("c", 960, 340, "bill.py", [
        ["out", "price = {\"A2 milk\": 80, \"paneer\": 120}"],
        ["out", "each = price[order.item]"],
        ["out", "print(order.quantity * each)"]], w=1400, size=32),
    term("o", 960, 660, "real output", [
        ["dim", "quantity type: int"],
        ["ok", "bill: 2 x 80 = 160 rupees"]], w=1400, size=34),
], line("And because it is an object, we use it straight away.", ("straight away", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("Look up the price of the item.", ("price of the item", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Multiply by the quantity.", ("Multiply", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("The quantity really is a number, so the maths just works. Two times eighty, a hundred and sixty rupees.",
        ("really is a number", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})))

c6_more = shot([
    H("Missing details, and ==many orders at once=="),
    term("a", 960, 330, "real output · 'Meena here, one pack of paneer please.'", [
        ["out", "{'customer': 'Meena', 'item': 'paneer', 'quantity': 1, 'unit': 'pack', 'day': None}"]], w=1700, size=28),
    term("b", 960, 640, "real output · a list of orders", [
        ["out", "{'customer': 'Ravi', 'item': 'A2 milk', 'quantity': 2, 'unit': 'litre', 'day': 'tomorrow'}"],
        ["out", "{'customer': 'Ravi', 'item': 'curd', 'quantity': 1, 'unit': 'kg', 'day': 'Friday'}"],
        ["out", "{'customer': 'Ravi', 'item': 'paneer', 'quantity': 1, 'unit': 'pack', 'day': None}"]], w=1700, size=28),
    REAL(),
], line("Two more things. Meena did not say a day. So day is None, which is Python for empty. The model did not invent one.",
        ("did not say a day", {"show": ["h", "a"], "set": {"a": {"n": 1}}, "d": 10})),
   line("And one message can hold several orders. We wrap Order in a list, and get three clean orders back.",
        ("several orders", {"show": ["b", "real"], "set": {"b": {"n": 3}}, "d": 40})))

ch6 = [c6_goal, c6_problem, c6_class, c6_with, c6_use, c6_more,
       recap("chapter 6", "Describe the data with a Pydantic class, and with_structured_output gives you an object instead of text.", "tools")]

# ---------------- Chapter 7: Tools ----------------
c7_goal = goal(7, "==Tools==", "let the model ask your code for help",
               "Chapter seven. Tools.",
               "A model only knows what it learned in training. It does not know your stock, your orders, or today. Tools fix that.")

c7_picture = shot([
    H("A tool is a ==phone number on the wall=="),
    tile("m", "brain", 480, 470, "model", "purple", 180),
    tile("t", "phone-call", 1440, 470, "check_stock", "teal", 180),
    wire("w", 600, 470, 1320, 470, "teal"),
    say("s", 960, 800, "The model cannot open the stock room. It can ask you to call.", w=1200, size=40),
], line("Picture a new shop assistant. They cannot see the stock room. But there is a number on the wall: call this to check stock.",
        ("number on the wall", {"show": ["h", "m", "t"]})),
   line("A tool is that number. A Python function the model is allowed to ask for.", ("A tool is", {"show": ["w"]})),
   line("And here is the key idea. The model never runs your code. It only asks. Your program does the call.",
        ("never runs your code", {"show": ["s"]})))

c7_define = shot([
    H("A function becomes a ==tool=="),
    term("c", 960, 380, "tools.py", [
        ["out", "from langchain.tools import tool"],
        ["out", ""],
        ["out", "@tool"],
        ["out", "def check_stock(item: str) -> str:"],
        ["out", "    \"\"\"Check how many units of a dairy item are in stock today.\"\"\""],
        ["out", "    n = STOCK.get(item.lower())"],
        ["out", "    return f\"{item}: {n} in stock\" if n else f\"{item}: out of stock\""]], w=1700, size=28),
    term("o", 960, 820, "real output", [
        ["out", "name: check_stock"],
        ["out", "description: Check how many units of a dairy item are in stock today."],
        ["out", "args: {'item': {'title': 'Item', 'type': 'string'}}"]], w=1700, size=26),
], line("Making a tool takes one line. The at tool decorator, on top of a normal function.",
        ("one line", {"show": ["h", "c"], "set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("The function takes the item name and returns how many we have. Plain Python.",
        ("Plain Python", {"set": {"c": {"n": 7, "hl": [3, 6]}}, "d": 30})),
   line("This is the important line. The docstring, the sentence in triple quotes. The model reads it to decide when to use the tool. Write it clearly.",
        ("important line", {"set": {"c": {"hl": [4, 4]}}})),
   line("LangChain turns all of this into a name, a description, and the arguments the tool needs.",
        ("a name", {"show": ["o"], "set": {"o": {"n": 3}}, "d": 30})))

c7_ask = shot([
    H("The model ==asks== for the tool"),
    term("c", 960, 300, "ask.py", [
        ["out", "with_tools = model.bind_tools([check_stock])"],
        ["out", "answer = with_tools.invoke(\"Do you have paneer today?\")"],
        ["out", "print(answer.tool_calls)"]], w=1600, size=30),
    term("o", 960, 620, "real output", [
        ["dim", "text: ''"],
        ["ok", "tool_calls: [{'name': 'check_stock', 'args': {'item': 'paneer'}, ...}]"]], w=1600, size=30),
    REAL(),
], line("Bind tools gives the model our list of tools.", ("Bind tools", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then we ask: do you have paneer today?", ("paneer today", {"set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 20})),
   line("Look at the answer. The text is empty.", ("text is empty", {"show": ["o", "real"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Instead there is a tool call. Please run check stock, with item set to paneer. The model picked the right tool and filled in the argument.",
        ("tool call", {"set": {"o": {"n": 2, "hl": [1, 1]}}, "d": 10})))

c7_run = shot([
    H("We ==run== it, and ==send the result back=="),
    term("c", 960, 300, "ask.py", [
        ["out", "result = check_stock.invoke(answer.tool_calls[0])"],
        ["out", "final = with_tools.invoke([question, answer, result])"]], w=1600, size=30),
    term("o", 960, 600, "real output", [
        ["out", "tool message: ToolMessage -> paneer: out of stock"],
        ["ok", "ai: Sorry, we're out of paneer today."]], w=1600, size=32),
    REAL(),
], line("Now our program runs the tool, with the model's arguments.", ("runs the tool", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("The result comes back as a tool message. Paneer, out of stock.", ("tool message", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Then we send everything back to the model. The question, its tool call, and the result.", ("send everything back", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("And it answers the customer in plain words. Sorry, we're out of paneer today.", ("plain words", {"show": ["real"], "set": {"o": {"n": 2}}, "d": 10})))

c7_none = shot([
    H("No tool needed? ==No tool call=="),
    cust("u", 330, "What time do you open?", x=960, w=800, size=36),
    term("o", 960, 620, "real output", [
        ["dim", "tool_calls: []"],
        ["out", "I don't have access to store hours, so I can't tell you when we open."],
        ["out", "My only available tool checks how many units of a dairy item are in stock."]], w=1600, size=28),
    REAL(),
], line("What if the question has nothing to do with stock? What time do you open?", ("What time", {"show": ["h", "u"]})),
   line("No tool call. The model knew check stock would not help, and said so honestly. It did not make up an opening time.",
        ("No tool call", {"show": ["o", "real"], "set": {"o": {"n": 3}}, "d": 30})))

ch7 = [c7_goal, c7_picture, c7_define, c7_ask, c7_run, c7_none,
       recap("chapter 7", "A tool is a function the model can ask for; the model asks, your code runs it, and the result goes back.", "agents")]

# ---------------- Chapter 8: Agents ----------------
c8_goal = goal(8, "==Agents==", "the loop that does the tool work for you",
               "Chapter eight. Agents.",
               "In the last chapter we ran the tool and sent the result back by hand. An agent does that loop for us.")

c8_loop = shot([
    H("An agent is a ==loop=="),
    tile("t1", "brain", 480, 400, "think", "purple", 150),
    tile("t2", "wrench", 960, 400, "use a tool", "teal", 150),
    tile("t3", "eye", 1440, 400, "read the result", "blue", 150),
    wire("w1", 570, 400, 870, 400, "teal"), wire("w2", 1050, 400, 1350, 400, "teal"),
    tile("t4", "message-circle", 960, 720, "answer", "green", 150),
    wire("w3", 1440, 490, 1050, 720, "green"),
    say("s", 960, 940, "repeat until there is nothing left to look up", w=1000, size=36),
], line("Think of a good assistant at a counter. A customer asks something.", ("good assistant", {"show": ["h"]})),
   line("They think. Do I need to look something up?", ("They think", {"show": ["t1"]})),
   line("They use a tool. Check the stock.", ("use a tool", {"show": ["t2", "w1"]})),
   line("They read the result.", ("read the result", {"show": ["t3", "w2"]})),
   line("And if they need more, they go round again.", ("go round again", {"show": ["s"]})),
   line("When they have everything, they answer. That loop is an agent.", ("they answer", {"show": ["t4", "w3"]})))

c8_code = shot([
    H("==create_agent=="),
    term("c", 960, 400, "agent.py", [
        ["out", "from langchain.agents import create_agent"],
        ["out", ""],
        ["out", "agent = create_agent(model,"],
        ["out", "    tools=[check_stock, get_price],"],
        ["out", "    system_prompt=\"You help customers of Sunrise Dairy. Keep answers short.\")"],
        ["out", ""],
        ["out", "out = agent.invoke({\"messages\": [{\"role\": \"user\", \"content\": \"Is there paneer today?\"}]})"]], w=1750, size=28),
], line("In LangChain, the loop is one function. Create agent.", ("Create agent", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("We give it the model.", ("the model", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Two tools. Check stock, and get price, which returns the price of an item.", ("Two tools", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("And a system prompt, the rules, like in chapter four.", ("system prompt", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("Then we invoke it with a list of messages. Here, one message from the user.", ("list of messages", {"set": {"c": {"n": 7, "hl": [6, 6]}}, "d": 10})))

c8_run = shot([
    H("Every message ==in one run=="),
    term("o", 960, 470, "real output", [
        ["out", "human: Is there paneer today?"],
        ["key", "ai asks tool: check_stock({'item': 'paneer'})"],
        ["out", "tool: paneer: 6 in stock"],
        ["ok", "ai: Yes, we have paneer in stock today, with 6 units available."]], w=1500, size=32),
    REAL(),
], line("Here is everything that happened inside that one call.", ("inside that one call", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("The model asked for check stock.", ("asked for", {"set": {"o": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("The agent ran the tool for us. Six in stock.", ("ran the tool", {"set": {"o": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("And the model answered. Four messages, and we did not write the loop.", ("Four messages", {"show": ["real"], "set": {"o": {"n": 4, "hl": [3, 3]}}, "d": 10})))

c8_two = shot([
    H("A question that needs ==two tools=="),
    cust("u", 280, "I want 3 packs of paneer. Do you have that many, and what will it cost?", x=960, w=1300, size=32),
    term("o", 960, 640, "real output", [
        ["key", "ai asks tool: check_stock({'item': 'paneer'})"],
        ["key", "ai asks tool: get_price({'item': 'paneer'})"],
        ["out", "tool: paneer: 6 in stock"],
        ["out", "tool: paneer: 120 rupees"],
        ["ok", "ai: Yes, we have 6 packs of paneer in stock. Three packs cost 360 rupees"],
        ["ok", "    (120 rupees each)."]], w=1600, size=28),
    REAL(),
], line("Now a harder question. Three packs: do you have them, and what will it cost?", ("harder question", {"show": ["h", "u"]})),
   line("The model asked for both tools at once. Stock, and price.", ("both tools", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})),
   line("It read both results.", ("both results", {"set": {"o": {"n": 4}}, "d": 20})),
   line("And did the maths. Three times a hundred and twenty is three hundred and sixty rupees. We never told it to multiply. It worked that out.",
        ("did the maths", {"show": ["real"], "set": {"o": {"n": 6}}, "d": 20})))

c8_stream = shot([
    H("Watch each step ==as it happens=="),
    term("c", 960, 300, "agent.py", [
        ["out", "for step in agent.stream(question, stream_mode=\"updates\"):"],
        ["out", "    print(step)"]], w=1500, size=30),
    term("o", 960, 590, "real output · 'How much is curd?'", [
        ["out", "step 'model': tool call get_price"],
        ["out", "step 'tools': curd: 60 rupees"],
        ["ok", "step 'model': Curd costs 60 rupees per unit."]], w=1500, size=32),
], line("Remember stream from chapter three? Agents can stream too. But now you see each step, not each word.",
        ("each step", {"show": ["h", "c"], "set": {"c": {"n": 2}}, "d": 20})),
   line("The model step asks for the price. The tools step runs it.", ("model step", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10}), ("tools step", {"set": {"o": {"n": 2}}, "d": 10})),
   line("And the model step answers. Great for showing progress, and for finding problems.", ("answers", {"set": {"o": {"n": 3}}, "d": 10})))

c8_when = shot([
    H("When ==not== to use an agent"),
    term("o", 960, 400, "real output", [
        ["out", "agent run tokens:         1314"],
        ["out", "one plain call tokens:      62"],
        ["out", "model calls in the agent run: 2"]], w=1300, size=34),
    card("a", 600, 780, "use an agent", "many possible steps", ["the model must decide what to look up"], "green", "check", w=560),
    card("b", 1320, 780, "skip the agent", "the steps never change", ["a normal function is cheaper and safer"], "red", "x", w=560),
], line("Agents are great. But they are not free. Our two tool question used about thirteen hundred tokens.",
        ("not free", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("A plain call used sixty two. The loop calls the model more than once, and sends the tool list every time.",
        ("sixty two", {"set": {"o": {"n": 3}}, "d": 20})),
   line("So use an agent when the model must decide which steps to take.", ("decide which steps", {"show": ["a"], "set": {"a": {"n": 1}}, "d": 10})),
   line("If the steps are always the same, write a normal function instead. It is cheaper, faster, and it never surprises you.",
        ("always the same", {"show": ["b"], "set": {"b": {"n": 1}}, "d": 10})))

ch8 = [c8_goal, c8_loop, c8_code, c8_run, c8_two, c8_stream, c8_when,
       recap("chapter 8", "create_agent runs the loop of think, use a tool, read, and answer; use it when the model must choose the steps.", "memory")]

# ---------------- Chapter 9: Memory ----------------
c9_goal = goal(9, "==Memory==", "one conversation per customer",
               "Chapter nine. Memory.",
               "In chapter four we kept the chat history in a list by hand. Agents can do that for us.")

c9_forget = shot([
    H("An agent ==without memory=="),
    cust("u1", 300, "Hi, I'm Ravi. I usually take 2 litres of A2 milk."),
    bot("a1", 430, "Hi Ravi, thanks for letting us know! ..."),
    cust("u2", 580, "What do I usually order?"),
    bot("a2", 720, "I don't have access to your order history, so I can't see what you usually order ...", w=780),
    REAL(),
], line("Here is our agent, as it is. Ravi says he usually takes two litres of A2 milk.", ("as it is", {"show": ["h", "u1", "a1"]})),
   line("Then he asks, what do I usually order?", ("usually order", {"show": ["u2"]})),
   line("And it has no idea. Same problem as chapter four. Each call starts from zero.", ("no idea", {"show": ["a2", "real"]})))

c9_code = shot([
    H("A ==checkpointer== and a ==thread id=="),
    term("c", 960, 380, "memory.py", [
        ["out", "from langgraph.checkpoint.memory import InMemorySaver"],
        ["out", ""],
        ["out", "agent = create_agent(model, system_prompt=SYS, checkpointer=InMemorySaver())"],
        ["out", ""],
        ["out", "ravi = {\"configurable\": {\"thread_id\": \"ravi-98450\"}}"],
        ["out", "agent.invoke({\"messages\": [...]}, ravi)"]], w=1700, size=29),
    tile("nb", "notebook-pen", 960, 830, "a notebook per customer", "orange", 120),
], line("The fix is two small additions. Picture a notebook, one per customer.", ("notebook", {"show": ["h", "nb"]})),
   line("First, a checkpointer. It saves the conversation after every step. In memory saver keeps it in the computer's memory.",
        ("checkpointer", {"show": ["c"], "set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Second, a thread id. That is the name on the notebook. Here, Ravi's phone number.",
        ("thread id", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("This is the important part. You pass the same thread id on every call. That is how the agent finds the right notebook.",
        ("important part", {"set": {"c": {"n": 6, "hl": [4, 5]}}, "d": 10})))

c9_works = shot([
    H("Now it ==remembers=="),
    cust("u2", 330, "What do I usually order?"),
    bot("a2", 470, "You usually order 2 litres of A2 milk, based on what you told me in this chat.", w=780),
    pill("t1", 640, 220, "thread: ravi-98450", "teal", 28),
    cust("u3", 680, "What do I usually order?"),
    bot("a3", 820, "I don't have access to your order history, so I can't see what you've ordered before ...", w=780),
    pill("t2", 640, 590, "thread: meena-99001", "purple", 28),
    REAL(),
], line("Same question from Ravi, in his thread. You usually order two litres of A2 milk.",
        ("in his thread", {"show": ["h", "t1", "u2"]}), ("two litres", {"show": ["a2"]})),
   line("Now Meena asks the same question, in her own thread.", ("her own thread", {"show": ["t2", "u3"]})),
   line("She gets nothing from Ravi's notebook. Each customer has their own private conversation. That matters for privacy.",
        ("nothing from", {"show": ["a3", "real"]})))

c9_stored = shot([
    H("What is ==stored=="),
    term("o", 960, 450, "real output · agent.get_state(ravi)", [
        ["dim", "messages saved: 4"],
        ["out", "- human: Hi, I'm Ravi. I usually take 2 litres of A2 milk."],
        ["out", "- ai: Hi Ravi, thanks for reaching out! I've noted that you usuall..."],
        ["out", "- human: What do I usually order?"],
        ["out", "- ai: You usually order 2 litres of A2 milk, based on what you tol..."]], w=1600, size=28),
    say("s", 960, 830, "In memory = gone when the program stops. Real apps use a database.", w=1300, size=36),
], line("You can look inside the notebook with get state. Four messages saved, exactly the conversation.",
        ("get state", {"show": ["h", "o"], "set": {"o": {"n": 5}}, "d": 40})),
   line("One warning. In memory means it is gone when the program stops. A real app uses a checkpointer that saves to a database. The code stays the same, you only swap the saver.",
        ("One warning", {"show": ["s"]})),
   line("And remember chapter four. The notebook grows, and every message is sent again, so long chats cost more.",
        ("notebook grows", {"set": {"s": {"s": 1.04}}})))

ch9 = [c9_goal, c9_forget, c9_code, c9_works, c9_stored,
       recap("chapter 9", "A checkpointer saves the chat, and a thread id keeps one conversation per customer.", "guardrails")]
