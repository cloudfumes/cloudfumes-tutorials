"""LangChain from Zero #1 lab: the same question to a plain model and to a LangChain agent with one tool.
Story business: Sunrise Dairy (illustrative, invented data). Prints every step, so the video can show real output.
Model: MODEL variable, e.g. anthropic:claude-haiku-5-5."""
import os, time
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model

# Invented subscriptions of an illustrative dairy. No real customers.
SUBSCRIPTIONS = {
    "SD-2041": "1 litre toned milk every morning, paused on 18 December, delivery resumes 19 December",
    "SD-3310": "500 ml full cream milk and 200 g curd every morning, active",
}
CALLS = []


def subscription_status(customer_id: str) -> str:
    """Look up a Sunrise Dairy milk subscription. customer_id looks like SD-2041."""
    CALLS.append(customer_id)
    return SUBSCRIPTIONS.get(customer_id, "no subscription with this customer id")


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def run_agent(agent, question):
    CALLS.clear(); t = time.time()
    print(f"$ agent.invoke({question!r})")
    for m in agent.invoke({"messages": [{"role": "user", "content": question}]})["messages"]:
        for c in getattr(m, "tool_calls", None) or []:
            print(f"[{m.type}] wants to call {c['name']}({c['args']})")
        if text(m):
            print(f"[{m.type}] {text(m)}")
        u = getattr(m, "usage_metadata", None)
        if u:
            print("   tokens:", u["input_tokens"], "in,", u["output_tokens"], "out")
    print(f"tool calls: {len(CALLS)}, seconds: {time.time() - t:.1f}")


def main(model=None):
    model = model or init_chat_model(os.environ.get("MODEL", "anthropic:claude-haiku-5-5"), max_tokens=1000)
    question = "I am customer SD-2041. Will my milk come tomorrow, 18 December? Answer in one short sentence."

    print("## 1. The model alone")
    print("$ model.invoke(question)")
    r = model.invoke(question)
    print(text(r))
    print("tokens:", r.usage_metadata["input_tokens"], "in,", r.usage_metadata["output_tokens"], "out")

    print("\n## 2. A LangChain agent with one tool")
    agent = create_agent(
        model,
        tools=[subscription_status],
        system_prompt="You answer customers of Sunrise Dairy, a milk delivery business. Look things up. Never guess.",
    )
    run_agent(agent, question)

    print("\n## 3. A customer id that does not exist")
    run_agent(agent, "I am customer SD-9999. Will my milk come tomorrow? Answer in one short sentence.")


if __name__ == "__main__":
    main()
