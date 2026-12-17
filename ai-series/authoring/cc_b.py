"""LangChain crash course, chapters 5 to 9 (round 2, after the review team).
Real output from ai-series/lab/runs/ep05, cc_errors and cc06..cc09-2026-12-17.txt."""
from lc import *
from cc_a import goal

REAL = lambda d="17 Dec 2026": pill("real", 960, 1010, f"real output · Claude Haiku 5.5 · {d}", "grey", 24)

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
   line("And we got a message ready to send. Good morning, friends! Our fresh A2 milk arrives every day at six.",
        ("ready to send", {"show": ["real"], "set": {"b": {"n": 3}}, "d": 30})))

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
    term("c", 960, 380, "template.py", [
        ["dim", "from langchain_core.prompts import ChatPromptTemplate"],
        ["out", "prompt = ChatPromptTemplate.from_messages(["],
        ["out", "    (\"system\", \"You write short, friendly WhatsApp messages for {shop}. No emojis.\"),"],
        ["out", "    (\"human\", \"Tell customers about: {news}\")])"],
        ["out", "print(prompt.input_variables)"],
        ["out", "prompt.invoke({\"shop\": \"Sunrise Dairy\", \"news\": \"paneer is back in stock\"})"]], w=1700, size=28),
    term("o", 960, 790, "real output", [
        ["dim", "['news', 'shop']"],
        ["out", "system: You write short, friendly WhatsApp messages for Sunrise Dairy. No emojis."],
        ["out", "human: Tell customers about: paneer is back in stock"]], w=1700, size=28),
], line("Once a brief works, you do not want to rewrite it every time. So you turn it into a template. The same brief, with blanks for the parts that change.",
        ("template", {"show": ["h", "c"], "set": {"c": {"n": 4}}, "d": 30})),
   line("We import chat prompt template. Then from messages: here, a system message and a human message.", ("from messages", {"set": {"c": {"hl": [0, 1]}}})),
   line("The words in curly brackets are the blanks. Shop, and news.", ("curly brackets", {"set": {"c": {"hl": [2, 3]}}})),
   line("LangChain finds both blanks by itself.", ("finds both blanks", {"show": ["o"], "set": {"c": {"n": 5, "hl": [4, 4]}, "o": {"n": 1}}, "d": 10})),
   line("We fill the blanks with invoke, and a dictionary of values. Labels and values, like we saw in chapter three.",
        ("fill the blanks", {"set": {"c": {"n": 6, "hl": [5, 5]}}, "d": 12})),
   line("Invoke works on every LangChain piece, and it always means run this piece. On a model, it calls the AI. On a template, it only fills the blanks.",
        ("every LangChain piece", {"set": {"o": {"n": 3}}, "d": 20})),
   line("So here, no AI was called yet. We just got two ready messages.", ("no AI was called", {"set": {"o": {"hl": [1, 2]}}})))

c5_chain = shot([
    H("Template ==|== model: your first chain"),
    tile("p", "file-text", 560, 250, "template", "purple", 130),
    tile("m", "brain", 1360, 250, "model", "teal", 130),
    wire("w", 650, 250, 1270, 250, "teal"),
    term("c", 960, 500, "chain.py", [
        ["out", "chain = prompt | model"],
        ["out", "msg = chain.invoke({\"shop\": \"Sunrise Dairy\", \"news\": \"paneer is back in stock\"})"],
        ["out", "print(msg.text)"]], w=1700, size=29),
    term("o", 960, 830, "real output", [
        ["ok", "Hi! Good news from Sunrise Dairy: our paneer is back in stock. Fresh batches"],
        ["ok", "are available now ..."],
        ["dim", "news = 'we are closed on Sunday'  ->  Hi there! Just a quick note from Sunrise Dairy:"],
        ["dim", "we'll be closed this Sunday. We'll be back ... on Monday."]], w=1700, size=26),
], line("Now we connect the template to the model, with a pipe. That is the upright line key, usually just above Enter.",
        ("Now we connect", {"show": ["h", "p", "m"]}), ("pipe", {"show": ["w", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("This is the important line. It makes a chain. Whatever comes out of the template flows straight into the model.",
        ("important line", {"set": {"c": {"hl": [0, 0]}}})),
   line("Now one invoke does both. We pass in: paneer is back in stock.", ("one invoke", {"set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 20})),
   line("And out comes a finished message. Hi! Good news from Sunrise Dairy: our paneer is back in stock.",
        ("finished message", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})),
   line("Same chain, new news: we are closed on Sunday. Out comes: we will be closed this Sunday, back on Monday.",
        ("new news", {"set": {"o": {"n": 4}}, "d": 20})),
   line("So a chain is just this. The template fills the blanks, and the model writes the message.", ("So a chain", {"set": {"c": {"hl": [0, 0]}}})))

c5_few = shot([
    H("Few-shot: ==teach by example=="),
    term("c", 520, 500, "few_shot prompt", [
        ["dim", "system: Turn a customer message into a category."],
        ["dim", "        Answer with the category only."],
        ["out", "human: My milk didn't come today"],
        ["ok", "ai:    DELIVERY"],
        ["out", "human: I was charged twice"],
        ["ok", "ai:    BILLING"],
        ["key", "human: {msg}"]], w=820, size=26),
    term("o", 1400, 500, "real output", [
        ["out", "Can I pause my order next week?"],
        ["ok", "  -> SUBSCRIPTION"],
        ["out", "The yogurt tasted sour"],
        ["ok", "  -> QUALITY"],
        ["out", "Why is my bill higher this month?"],
        ["ok", "  -> BILLING"]], w=820, size=26),
    REAL(),
], line("Sometimes it is easier to show than to explain. That is called few-shot. A few examples, then the real question.",
        ("show than to explain", {"show": ["h", "c"], "set": {"c": {"n": 2}}, "d": 10})),
   line("The system line says: answer with the category only.", ("category only", {"set": {"c": {"hl": [0, 1]}}})),
   line("Then two examples. We write the model's answers ourselves, as if it had already said them. My milk did not come: delivery. I was charged twice: billing.",
        ("two examples", {"set": {"c": {"n": 6, "hl": [2, 5]}}, "d": 30})),
   line("Then the blank, where the real message goes.", ("the blank", {"set": {"c": {"n": 7, "hl": [6, 6]}}, "d": 10})),
   line("Can I pause my order? Subscription. The yogurt tasted sour? Quality. Why is my bill higher? Billing.",
        ("pause my order", {"show": ["o", "real"], "set": {"o": {"n": 2}}, "d": 10}), ("yogurt", {"set": {"o": {"n": 4}}, "d": 10}), ("my bill", {"set": {"o": {"n": 6}}, "d": 10})),
   line("Short, clean labels, in the same style. But notice: subscription and quality were not in our examples. The model invented them. If you need a fixed list, write the allowed categories in the system message.",
        ("But notice", {"set": {"o": {"hl": [0, 3]}}})))

c5_mistake = shot([
    H("Common mistake: ==a missing blank=="),
    term("o", 960, 440, "what you see", [
        ["out", "prompt.invoke({\"shop\": \"Sunrise Dairy\"})"],
        ["err", "KeyError: \"Input to ChatPromptTemplate is missing variables {'news'}."],
        ["err", "  Expected: ['news', 'shop'] Received: ['shop'] ...\""]], w=1650, size=28),
    say("s", 960, 760, "Every blank in curly brackets needs a value.", w=1000, size=40),
    pill("real", 960, 1010, "real output · LangChain 1.7", "grey", 24),
], line("One mistake you will make. You forget to fill a blank.", ("forget to fill", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("LangChain stops and tells you exactly which one is missing. News.", ("exactly which", {"show": ["real"], "set": {"o": {"n": 3, "hl": [1, 2]}}, "d": 10})),
   line("So every blank in curly brackets needs a value.", ("every blank", {"show": ["s"]})))

ch5 = [c5_goal, c5_vague, c5_brief, c5_template, c5_chain, c5_few, c5_mistake,
       recap("chapter 5", "A clear prompt has a role, task, audience and format. A template makes it reusable. And a pipe joins it to the model.", "structured output"),
       subscribe_cc("What would you build first with a prompt template?")]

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
        ["out", "    day: str | None = Field(default=None, description=\"Delivery day if they said one\")"]], w=1750, size=28),
], line("So we describe the shape we want. Like a paper form with labelled boxes.", ("labelled boxes", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("We use Pydantic, a popular Python library for describing data. LangChain installs it for you.",
        ("Pydantic", {"set": {"c": {"n": 1, "hl": [0, 0]}}})),
   line("A class describes a new kind of thing. Here, an Order: our form. Base model in brackets means it is a Pydantic form.",
        ("new kind of thing", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Each line inside is one box: its name, a colon, then its type. The customer's name is S T R, short for string, which means text.",
        ("one box", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("The item, also text.", ("item", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("The quantity is int, short for integer. A whole number, not text.", ("quantity", {"set": {"c": {"n": 6, "hl": [5, 5]}}, "d": 10})),
   line("The unit: litre, pack or kilogram.", ("unit", {"set": {"c": {"n": 7, "hl": [6, 6]}}, "d": 10})),
   line("And the day. Here the upright line means or: the day is text, or None. None is Python for empty, because a customer may not say a day. This is plain Python, not a chain.",
        ("the day", {"set": {"c": {"n": 8, "hl": [7, 7]}}, "d": 10})),
   line("The descriptions matter. The model reads them, to know what goes in each box.", ("descriptions matter", {"set": {"c": {"hl": [3, 7]}}})))

c6_with = shot([
    H("==with_structured_output=="),
    term("c", 960, 320, "order.py", [
        ["out", "structured = model.with_structured_output(Order)"],
        ["out", "order = structured.invoke(\"Hi, this is Ravi. Please send 2 litres of A2 milk tomorrow morning.\")"],
        ["out", "print(type(order).__name__); print(order)"]], w=1750, size=27),
    term("o", 960, 640, "real output", [
        ["dim", "Order"],
        ["ok", "customer='Ravi' item='A2 milk' quantity=2 unit='litre' day='tomorrow morning'"]], w=1750, size=30),
    REAL(),
], line("Now the important line. With structured output. We hand the model our Order class.",
        ("important line", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then we invoke it with the same customer message.", ("same customer message", {"set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 10})),
   line("What comes back is not text. It is an Order object. An object is one filled in copy of the form. One actual order.",
        ("not text", {"show": ["o", "real"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Ravi. A2 milk. Quantity two. Litre. Tomorrow morning. Every box filled.", ("Every box", {"set": {"o": {"n": 2}}, "d": 20})))

c6_use = shot([
    H("Use it like ==any Python object=="),
    term("c", 960, 340, "bill.py", [
        ["out", "price = {\"A2 milk\": 80, \"paneer\": 120}"],
        ["out", "each = price[order.item]"],
        ["out", "print(\"quantity type:\", type(order.quantity).__name__)"],
        ["out", "print(f\"bill: {order.quantity} x {each} = {order.quantity * each} rupees\")"]], w=1600, size=29),
    term("o", 960, 690, "real output", [
        ["dim", "quantity type: int"],
        ["ok", "bill: 2 x 80 = 160 rupees"]], w=1600, size=34),
], line("Because it is an object, we use it straight away. Order dot item, order dot quantity. One dot name for each box.",
        ("straight away", {"show": ["h", "c"], "set": {"c": {"n": 1}}, "d": 10})),
   line("Look up the price of the item.", ("price of the item", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Check the type of the quantity. And work out the bill.", ("Check the type", {"set": {"c": {"n": 4, "hl": [2, 3]}}, "d": 20})),
   line("The quantity really is a number, so the maths just works. Two times eighty, a hundred and sixty rupees. And your code did the maths, not the model.",
        ("really is a number", {"show": ["o"], "set": {"o": {"n": 2}}, "d": 20})))

c6_more = shot([
    H("Missing details, and ==many orders at once=="),
    term("a", 960, 230, "real output · 'Meena here, one pack of paneer please.'", [
        ["out", "{'customer': 'Meena', 'item': 'paneer', 'quantity': 1, 'unit': 'pack', 'day': None}"]], w=1750, size=27),
    term("c", 960, 480, "orders.py", [
        ["out", "class Orders(BaseModel):"],
        ["out", "    orders: list[Order]"],
        ["out", "many = model.with_structured_output(Orders).invoke(message)"]], w=1750, size=28),
    term("b", 960, 800, "real output · 'Ravi: 2 litres of A2 milk tomorrow. Also 1 kg curd on Friday, and a pack of paneer.'", [
        ["out", "{'customer': 'Ravi', 'item': 'A2 milk', 'quantity': 2, 'unit': 'litre', 'day': 'tomorrow'}"],
        ["out", "{'customer': 'Ravi', 'item': 'curd', 'quantity': 1, 'unit': 'kg', 'day': 'Friday'}"],
        ["out", "{'customer': 'Ravi', 'item': 'paneer', 'quantity': 1, 'unit': 'pack', 'day': None}"]], w=1750, size=27),
    REAL(),
], line("Two more things. Meena did not say a day. So day is None. The model did not invent one.",
        ("did not say a day", {"show": ["h", "a"], "set": {"a": {"n": 1}}, "d": 10})),
   line("And one message can hold several orders. So we make a second class, Orders, that holds a list of Order.",
        ("several orders", {"show": ["c"], "set": {"c": {"n": 2}}, "d": 20})),
   line("We ask for Orders instead.", ("ask for Orders", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Ravi asked for milk tomorrow, curd on Friday, and paneer with no day. Three clean orders, from one message.",
        ("Three clean orders", {"show": ["b", "real"], "set": {"b": {"n": 3}}, "d": 30})))

ch6 = [c6_goal, c6_problem, c6_class, c6_with, c6_use, c6_more,
       recap("chapter 6", "Describe the data with a Pydantic class. Then the method with structured output gives you an object, not text.", "tools")]

# ---------------- Chapter 7: Tools ----------------
c7_goal = goal(7, "==Tools==", "let the model ask your code for help",
               "Chapter seven. Tools.",
               "A model only knows what it learned in training. It does not know your stock, your orders, or today. Tools fix that.")

c7_picture = shot([
    H("A tool is a ==number on the wall=="),
    tile("m", "brain", 480, 470, "the assistant (model)", "purple", 180),
    tile("t", "phone-call", 1440, 470, "check stock", "teal", 180),
    wire("w", 600, 470, 1320, 470, "teal"),
    say("s", 960, 800, "The model only asks. Your program makes the call.", w=1100, size=40),
], line("Picture a new shop assistant. They cannot see the stock room, and they are not allowed to use the phone.",
        ("new shop assistant", {"show": ["h", "m"]})),
   line("But there is a number on the wall: check stock. So they say: please call this number for me.",
        ("number on the wall", {"show": ["t", "w"]})),
   line("You make the call, and tell them the answer.", ("You make the call", {"set": {"t": {"s": 1.06}}})),
   line("A tool is that number. A Python function the model is allowed to ask for. The model only asks. Your program makes the call.",
        ("A tool is", {"show": ["s"]})))

c7_define = shot([
    H("A function becomes a ==tool=="),
    term("c", 960, 380, "tools.py", [
        ["out", "from langchain.tools import tool"],
        ["out", "STOCK = {\"a2 milk\": 40, \"paneer\": 0, \"curd\": 12}"],
        ["out", "@tool"],
        ["out", "def check_stock(item: str) -> str:"],
        ["out", "    \"\"\"Check how many units of a dairy item are in stock today.\"\"\""],
        ["out", "    n = STOCK.get(item.lower())"],
        ["out", "    return f\"{item}: {n} in stock\" if n else f\"{item}: out of stock\""]], w=1700, size=28),
    term("o", 960, 820, "real output · the tool's name, description and args, printed short", [
        ["out", "name: check_stock"],
        ["out", "description: Check how many units of a dairy item are in stock today."],
        ["out", "args: {'item': {'title': 'Item', 'type': 'string'}}"]], w=1700, size=26),
], line("STOCK is a small dictionary of what we have today. Notice: no paneer.",
        ("small dictionary", {"show": ["h", "c"], "set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("Making a tool takes one line. Above a normal function, we write the word tool with an at sign in front. Python calls this a decorator. It turns the function into a tool.",
        ("one line", {"set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Colon S T R says the input is text. The arrow S T R says it returns text.", ("input is text", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("This is the important line. The docstring, the sentence in triple quotes. The model reads it to decide when to use the tool. Write it clearly.",
        ("important line", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("Then plain Python. The get method looks up the item, in lower case. If there is a number, we say how many. Otherwise, out of stock.",
        ("plain Python", {"set": {"c": {"n": 7, "hl": [5, 6]}}, "d": 20})),
   line("LangChain turns all of this into a name, a description, and the arguments the tool needs.",
        ("a name", {"show": ["o"], "set": {"o": {"n": 3}}, "d": 30})))

c7_ask = shot([
    H("The model ==asks== for the tool"),
    term("c", 960, 300, "ask.py", [
        ["out", "with_tools = model.bind_tools([check_stock])"],
        ["out", "question = HumanMessage(\"Do you have paneer today?\")"],
        ["out", "answer = with_tools.invoke([question])"],
        ["out", "print(repr(answer.text)); print(answer.tool_calls)"]], w=1600, size=30),
    term("o", 960, 660, "real output", [
        ["dim", "''"],
        ["ok", "[{'name': 'check_stock', 'args': {'item': 'paneer'}, 'id': 'toolu_01HX...', ...}]"]], w=1600, size=30),
    REAL(),
], line("Bind tools gives the model our list of tools.", ("Bind tools", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("Then we ask, as a human message: do you have paneer today?", ("paneer today", {"set": {"c": {"n": 3, "hl": [1, 2]}}, "d": 20})),
   line("We print the text, and the tool calls.", ("print the text", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("Look at the answer. The text is empty.", ("text is empty", {"show": ["o", "real"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Instead there is a tool call. Please run check stock, with item set to paneer. The model picked the right tool and filled in the argument.",
        ("tool call", {"set": {"o": {"n": 2, "hl": [1, 1]}}, "d": 10})))

c7_run = shot([
    H("We ==run== it, and ==send the result back=="),
    term("c", 960, 300, "ask.py", [
        ["out", "result = check_stock.invoke(answer.tool_calls[0])"],
        ["out", "final = with_tools.invoke([question, answer, result])"]], w=1600, size=30),
    term("o", 960, 600, "real output", [
        ["out", "ToolMessage -> paneer: out of stock"],
        ["ok", "ai: Sorry, we're out of paneer today."]], w=1600, size=32),
    REAL(),
], line("Now our program runs the tool. Tool calls is a list, and square brackets zero take the first one.",
        ("runs the tool", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 10})),
   line("The result is a fourth kind of message: a tool message. The answer from a tool. Paneer, out of stock.",
        ("fourth kind", {"show": ["o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("Then we send all three back to the model. Our question, its tool request, and the tool's result.",
        ("all three back", {"set": {"c": {"n": 2, "hl": [1, 1]}}, "d": 10})),
   line("And it answers the customer in plain words. Sorry, we're out of paneer today.", ("plain words", {"show": ["real"], "set": {"o": {"n": 2}}, "d": 10})),
   line("So that is the round trip. The model asks, our code runs the tool, the result goes back, and the model answers.",
        ("round trip", {"set": {"o": {"hl": [0, 1]}}})))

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
       recap("chapter 7", "A tool is a function the model can ask for. The model asks, your code runs it, and the result goes back.", "agents")]

# ---------------- Chapter 8: Agents ----------------
c8_goal = goal(8, "==Agents==", "the loop that does the tool work for you",
               "Chapter eight. Agents.",
               "In the last chapter we ran the tool and sent the result back by hand. An agent does that loop for us.")

c8_loop = shot([
    H("An agent is a ==loop=="),
    tile("t1", "brain", 480, 400, "think", "purple", 150),
    tile("t2", "wrench", 960, 400, "ask for a tool", "teal", 150),
    tile("t3", "eye", 1440, 400, "read the result", "blue", 150),
    wire("w1", 570, 400, 870, 400, "teal"), wire("w2", 1050, 400, 1350, 400, "teal"),
    tile("t4", "message-circle", 960, 720, "answer", "green", 150),
    wire("w3", 1440, 490, 1050, 720, "green"),
    say("s", 960, 940, "repeat until there is nothing left to look up", w=1000, size=36),
], line("Remember our shop assistant? They still only ask. But now a helper stands next to them, and makes every call they ask for, as many as they need. That helper is the agent.",
        ("shop assistant", {"show": ["h"]})),
   line("A customer asks something. The assistant thinks. Do I need to look something up?", ("assistant thinks", {"show": ["t1"]})),
   line("They ask for a tool, and the helper makes the call. Check the stock.", ("ask for a tool", {"show": ["t2", "w1"]})),
   line("They read the result.", ("read the result", {"show": ["t3", "w2"]})),
   line("And if they need more, they go round again.", ("go round again", {"show": ["s"]})),
   line("When they have everything, they answer. The helper running that loop for you is the agent.", ("they answer", {"show": ["t4", "w3"]})))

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
], line("In LangChain, the whole loop is one function. This is the important line. Create agent.", ("important line", {"show": ["h", "c"], "set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("We give it the model.", ("the model", {"set": {"c": {"hl": [2, 2]}}})),
   line("Two tools. Check stock, and get price, which returns the price of an item.", ("Two tools", {"set": {"c": {"n": 4, "hl": [3, 3]}}, "d": 10})),
   line("And a system prompt, the rules, like in chapter four.", ("system prompt", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("Then we invoke it. An agent takes a dictionary with one label: messages. Inside is our list.", ("invoke it", {"set": {"c": {"n": 7, "hl": [6, 6]}}, "d": 10})),
   line("Each message is written as a small dictionary. Role user means a human message, and content is the text. It is the same human message from chapter four, written another way.",
        ("Role user", {"set": {"c": {"hl": [6, 6]}}})))

c8_run = shot([
    H("Every message ==in one run=="),
    term("o", 960, 470, "real output · every message in out[\"messages\"], printed short", [
        ["out", "human: Is there paneer today?"],
        ["key", "ai asks tool: check_stock({'item': 'paneer'})"],
        ["out", "tool: paneer: 6 in stock"],
        ["ok", "ai: Yes, we have paneer in stock today, with 6 units available."]], w=1500, size=32),
    REAL(),
], line("Here is everything that happened inside that one call. And good news: we restocked, so now there is paneer.",
        ("inside that one call", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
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
   line("And answered. Three packs cost three hundred and sixty rupees. Correct here. But for real money, do the maths in code, like in chapter six. We do that in the project.",
        ("And answered", {"show": ["real"], "set": {"o": {"n": 6}}, "d": 20})))

c8_stream = shot([
    H("Watch each step ==as it happens=="),
    term("c", 960, 300, "agent.py", [
        ["out", "for step in agent.stream(question, stream_mode=\"updates\"):"],
        ["out", "    print(step)            # shortened below"]], w=1500, size=30),
    term("o", 960, 590, "real output · 'How much is curd?'", [
        ["out", "step 'model': tool call get_price"],
        ["out", "step 'tools': curd: 60 rupees"],
        ["ok", "step 'model': Curd costs ₹60 per unit."]], w=1500, size=32),
], line("Remember stream from chapter three? Agents can stream too. Here, question is a variable that holds the same messages dictionary as before.",
        ("Agents can stream", {"show": ["h", "c"], "set": {"c": {"n": 1, "hl": [0, 0]}}, "d": 20})),
   line("Stream mode updates means: give me one piece after each step, not each word. We print a short version of each step.",
        ("Stream mode updates", {"set": {"c": {"n": 2}}, "d": 10})),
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
], line("Agents are useful. But they are not free. Our two tool question used about thirteen hundred tokens.",
        ("not free", {"show": ["h", "o"], "set": {"o": {"n": 1}}, "d": 10})),
   line("A plain one sentence call used sixty two. The loop calls the model more than once, and sends the tool list every time.",
        ("sixty two", {"set": {"o": {"n": 3}}, "d": 20})),
   line("So use an agent when the model must decide which steps to take.", ("decide which steps", {"show": ["a"], "set": {"a": {"n": 1}}, "d": 10})),
   line("If the steps are always the same, write a normal function instead. It is cheaper, faster, and it never surprises you.",
        ("always the same", {"show": ["b"], "set": {"b": {"n": 1}}, "d": 10})))

ch8 = [c8_goal, c8_loop, c8_code, c8_run, c8_two, c8_stream, c8_when,
       recap("chapter 8", "Create agent runs the loop for you: the model thinks and asks, the agent runs the tool, and the model reads the result and answers. Use it when the model must choose the steps.", "memory")]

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
        ["out", "config = {\"configurable\": {\"thread_id\": \"ravi-98450\"}}"],
        ["out", "agent.invoke({\"messages\": [...]}, config)"]], w=1700, size=29),
    tile("nb", "notebook-pen", 960, 830, "a notebook per customer", "orange", 120),
], line("The fix is two small additions. Picture a notebook, one per customer.", ("notebook", {"show": ["h", "nb"]})),
   line("First, a checkpointer. It saves the conversation after every step. The one we use, In Memory Saver, keeps it in the computer's memory. It comes from LangGraph, which was installed together with LangChain, so there is nothing new to install.",
        ("checkpointer", {"show": ["c"], "set": {"c": {"n": 3, "hl": [2, 2]}}, "d": 10})),
   line("Second, a thread id. That is the name on the notebook. Here, Ravi plus his phone number.",
        ("thread id", {"set": {"c": {"n": 5, "hl": [4, 4]}}, "d": 10})),
   line("It goes in a second dictionary, called the config. It is not a message for the model. It is a setting for this one call. LangChain looks under configurable for the thread id. Just copy this shape.",
        ("called the config", {"set": {"c": {"hl": [4, 4]}}})),
   line("This is the important part. You pass the same config on every call. That is how the agent finds the right notebook.",
        ("important part", {"set": {"c": {"n": 6, "hl": [4, 5]}}, "d": 10})))

c9_works = shot([
    H("Now it ==remembers=="),
    pill("t1", 640, 220, "thread: ravi-98450", "teal", 28),
    cust("u2", 330, "What do I usually order?"),
    bot("a2", 470, "You usually order 2 litres of A2 milk, based on what you told me in this chat.", w=780),
    pill("t2", 640, 590, "thread: meena-99001", "purple", 28),
    cust("u3", 680, "What do I usually order?"),
    bot("a3", 820, "I don't have access to your order history, so I can't see what you've ordered before ...", w=780),
    REAL(),
], line("Same question from Ravi, in his thread. You usually order two litres of A2 milk.",
        ("in his thread", {"show": ["h", "t1", "u2"]}), ("two litres", {"show": ["a2"]})),
   line("Now Meena asks the same question, in her own thread.", ("her own thread", {"show": ["t2", "u3"]})),
   line("She gets nothing from Ravi's notebook. Each customer has their own conversation.",
        ("nothing from", {"show": ["a3", "real"]})))

c9_stored = shot([
    H("What is ==stored==, and a common mistake"),
    term("o", 960, 400, "real output · agent.get_state(config)", [
        ["dim", "messages saved: 4"],
        ["out", "- human: Hi, I'm Ravi. I usually take 2 litres of A2 milk."],
        ["out", "- ai: Hi Ravi, thanks for reaching out! I've noted that you usuall..."],
        ["out", "- human: What do I usually order?"],
        ["out", "- ai: You usually order 2 litres of A2 milk, based on what you tol..."]], w=1600, size=28),
    say("m", 960, 740, "Common mistake: a new thread id on every call. Then it forgets.", w=1300, size=36),
    say("s", 960, 910, "In memory = gone when the program stops. Real apps use a database.", w=1300, size=32),
], line("You can look inside the notebook with get state. Four messages saved, exactly the conversation.",
        ("get state", {"show": ["h", "o"], "set": {"o": {"n": 5}}, "d": 40})),
   line("The most common mistake: making a new thread id on every call, or forgetting to pass the config. Then the agent forgets, and it looks like memory is broken.",
        ("most common mistake", {"show": ["m"]})),
   line("One more warning. In memory means it is gone when the program stops. A real app uses a checkpointer that saves to a database. Your code stays the same, you only swap the saver.",
        ("One more warning", {"show": ["s"]})),
   line("And remember chapter four. The notebook grows, and every message is sent again, so long chats cost more.",
        ("notebook grows", {"set": {"s": {"s": 1.04}}})))

ch9 = [c9_goal, c9_forget, c9_code, c9_works, c9_stored,
       recap("chapter 9", "A checkpointer saves the chat, and a thread id keeps one conversation per customer.", "guardrails")]
