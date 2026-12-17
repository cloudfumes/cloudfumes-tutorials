"""LangChain crash course, chapter 8 lab: agents with create_agent.
1. An agent with two tools.  2. Every message in the run.  3. Watching steps live (stream).
4. A question that needs two tools.  5. What the loop costs vs one plain call."""
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langchain.tools import tool

H = "anthropic:claude-haiku-5-5"
STOCK = {"a2 milk": 40, "paneer": 6, "curd": 12}
PRICE = {"a2 milk": 80, "paneer": 120, "curd": 60}


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


@tool
def check_stock(item: str) -> str:
    """Check how many units of a dairy item are in stock today."""
    n = STOCK.get(item.lower())
    return f"We don't sell {item}." if n is None else f"{item}: {n} in stock"


@tool
def get_price(item: str) -> str:
    """Get the price in rupees of one unit of a dairy item."""
    p = PRICE.get(item.lower())
    return f"We don't sell {item}." if p is None else f"{item}: {p} rupees"


def show(messages):
    for m in messages:
        if m.type == "ai" and m.tool_calls:
            for c in m.tool_calls:
                print(f"  ai asks tool: {c['name']}({c['args']})")
        elif m.type == "ai":
            print(f"  ai: {text(m).strip()}")
        else:
            print(f"  {m.type}: {text(m).strip()}")


def tokens(messages):
    return sum((m.usage_metadata or {}).get("total_tokens", 0) for m in messages if m.type == "ai")


def main():
    model = init_chat_model(H, max_tokens=400)
    agent = create_agent(model, tools=[check_stock, get_price],
                         system_prompt="You help customers of Sunrise Dairy. Keep answers short.")

    print("## 1-2. One question, every message in the run")
    out = agent.invoke({"messages": [{"role": "user", "content": "Is there paneer today?"}]})
    show(out["messages"])
    print("  messages:", len(out["messages"]))

    print("\n## 3. Watching each step as it happens (stream)")
    for step in agent.stream({"messages": [{"role": "user", "content": "How much is curd?"}]},
                             stream_mode="updates"):
        for node, update in step.items():
            m = update["messages"][-1]
            what = f"tool call {m.tool_calls[0]['name']}" if m.type == "ai" and m.tool_calls else text(m).strip()
            print(f"  step '{node}': {what}")

    print("\n## 4. A question that needs two tools")
    out = agent.invoke({"messages": [{"role": "user",
                                      "content": "I want 3 packs of paneer. Do you have that many, and what will it cost?"}]})
    show(out["messages"])
    agent_tokens = tokens(out["messages"])

    print("\n## 5. The loop costs more than one call")
    plain = model.invoke("Say hello to a Sunrise Dairy customer in one sentence.")
    print("  agent run tokens:", agent_tokens)
    print("  one plain call tokens:", plain.usage_metadata["total_tokens"])
    print("  model calls in the agent run:", sum(1 for m in out["messages"] if m.type == "ai"))


if __name__ == "__main__":
    main()
