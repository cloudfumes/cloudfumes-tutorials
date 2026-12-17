"""LangChain crash course, chapter 13 lab: the project, Sunrise Dairy's WhatsApp helper.
Everything together: tools, RAG for the price list and policy, memory per customer, and a human before refunds.
Prints a scripted chat for two customers, plus the owner's approval."""
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

H = "anthropic:claude-haiku-5-5"

PRICE_LIST = """Sunrise Dairy price list, December 2026.
A2 cow milk costs 80 rupees per litre. Buffalo milk costs 70 rupees per litre.
Fresh paneer costs 120 rupees for a 200 gram pack. Curd costs 60 rupees for 500 grams.
Ghee costs 650 rupees for 500 ml."""
POLICY = """Sunrise Dairy delivery and refund policy.
We deliver every morning between 5:30 and 7 am. Orders placed before 9 pm arrive the next morning.
Delivery is free above 150 rupees, otherwise it costs 20 rupees.
If milk is sour or a pack is damaged, send a photo within 24 hours and we refund the full amount or replace it.
We do not refund after 24 hours."""

chunks = RecursiveCharacterTextSplitter(chunk_size=160, chunk_overlap=20).split_documents(
    [Document(PRICE_LIST, metadata={"source": "price-list.txt"}),
     Document(POLICY, metadata={"source": "policy.txt"})])
store = InMemoryVectorStore.from_documents(
    chunks, HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2"))

ORDERS = {"SD-2041": {"phone": "98450", "items": "2 litres A2 milk", "total": 160, "status": "delivered today"}}
NEXT = [2050]


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


@tool
def search_shop_info(question: str) -> str:
    """Search Sunrise Dairy's price list and delivery and refund policy."""
    return "\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in store.similarity_search(question, k=3))


@tool
def place_order(phone: str, items: str, total: int) -> str:
    """Place an order for delivery tomorrow morning. total is in rupees, including any delivery charge."""
    oid = f"SD-{NEXT[0]}"
    NEXT[0] += 1
    ORDERS[oid] = {"phone": phone, "items": items, "total": total, "status": "arrives tomorrow 5:30-7 am"}
    return f"Placed {oid}: {items}, {total} rupees, arrives tomorrow 5:30-7 am."


@tool
def find_orders(phone: str) -> str:
    """Find a customer's orders by phone number."""
    mine = [f"{k}: {v['items']}, {v['total']} rupees, {v['status']}" for k, v in ORDERS.items() if v["phone"] == phone]
    return "\n".join(mine) or "No orders found."


@tool
def issue_refund(order_id: str, amount: int, reason: str) -> str:
    """Refund money in rupees for an order."""
    return f"Refunded {amount} rupees for {order_id}."


SYSTEM = """You are the WhatsApp helper for Sunrise Dairy, a small family dairy.
Be warm and short: two or three sentences. Use search_shop_info for prices and rules, never guess them.
The customer's phone number is given at the start of each message."""

agent = create_agent(
    init_chat_model(H, max_tokens=500),
    tools=[search_shop_info, place_order, find_orders, issue_refund],
    system_prompt=SYSTEM,
    middleware=[HumanInTheLoopMiddleware(interrupt_on={"issue_refund": True})],
    checkpointer=InMemorySaver(),
)


def chat(phone, msg):
    cfg = {"configurable": {"thread_id": phone}}
    before = len(agent.get_state(cfg).values.get("messages", []))
    out = agent.invoke({"messages": [{"role": "user", "content": f"(phone {phone}) {msg}"}]}, cfg)
    print(f"  {phone}: {msg}")
    used = [c["name"] for m in out["messages"][before:] if m.type == "ai" for c in m.tool_calls]
    for i in out.get("__interrupt__") or []:
        for a in i.value["action_requests"]:
            print(f"  [owner's phone] approve {a['name']}({a['args']})? -> yes")
        out = agent.invoke(Command(resume={"decisions": [{"type": "approve"}]}), cfg)
    if used:
        print(f"    (tools: {', '.join(dict.fromkeys(used))})")
    print(f"  helper: {text(out['messages'][-1]).strip()}\n")


def main():
    print("## Ravi")
    chat("98450", "Hi! How much is paneer?")
    chat("98450", "Great, send 2 packs tomorrow please.")
    chat("98450", "What did I order just now, and what's the total?")
    chat("98450", "Also, today's milk from order SD-2041 was sour. I have a photo. Can I get my money back?")
    chat("98450", "(photo attached) Here it is. A refund please.")
    print("## Meena (a different chat)")
    chat("99001", "What did I order just now?")
    chat("99001", "Do you deliver on Sunday morning?")


if __name__ == "__main__":
    main()
