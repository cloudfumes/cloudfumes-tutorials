"""AI Agents from Zero #1 lab: the same question to a plain model and to an agent with one tool.
Prints every step, so the video can show real output. Model: MODEL variable, e.g. anthropic:claude-haiku-5-5."""
import os, time
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model

ORDERS = {"K-1042": "left the warehouse this morning, arrives on Friday"}  # illustrative shop data
CALLS = []

def order_status(order_id: str) -> str:
    """Look up where a Kartly order is. order_id looks like K-1042."""
    CALLS.append(order_id)
    return ORDERS.get(order_id, "no order with this number")

def main(model=None):
    model = model or init_chat_model(os.environ.get("MODEL", "anthropic:claude-haiku-5-5"), max_tokens=1500)
    question = "Where is my order K-1042? Answer in one short sentence."
    print("## 1. The model alone"); print("$ model.invoke(question)")
    r = model.invoke(question); print(r.text if isinstance(r.text, str) else r.text()); print("tokens:", r.usage_metadata)
    print("\n## 2. The agent"); t = time.time()
    agent = create_agent(model, tools=[order_status], system_prompt="You work at the front desk of Kartly, an online shop. Never guess.")
    for m in agent.invoke({"messages": [{"role": "user", "content": question}]})["messages"]:
        for c in getattr(m, "tool_calls", None) or []: print(f"[{m.type}] wants to call {c['name']}({c['args']})")
        body = m.text if isinstance(m.text, str) else m.text()
        if body: print(f"[{m.type}] {body}")
        if getattr(m, "usage_metadata", None): print("   tokens:", m.usage_metadata["input_tokens"], "in,", m.usage_metadata["output_tokens"], "out")
    print(f"tool calls: {len(CALLS)}, seconds: {time.time() - t:.1f}")

if __name__ == "__main__":
    main()
