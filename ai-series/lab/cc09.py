"""LangChain crash course, chapter 9 lab: memory with a checkpointer.
1. No memory: two calls forget.  2. InMemorySaver + thread_id remembers.  3. Another customer, another thread.
4. What is stored."""
from langchain.agents import create_agent
from langchain.chat_models import init_chat_model
from langgraph.checkpoint.memory import InMemorySaver

H = "anthropic:claude-haiku-5-5"
SYS = "You help customers of Sunrise Dairy. Keep answers to one or two sentences."


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def ask(agent, q, config=None):
    out = agent.invoke({"messages": [{"role": "user", "content": q}]}, config)
    print(f"  you: {q}\n  ai:  {text(out['messages'][-1]).strip()}")
    return out


def main():
    model = init_chat_model(H, max_tokens=200)

    print("## 1. No memory")
    agent = create_agent(model, system_prompt=SYS)
    ask(agent, "Hi, I'm Ravi. I usually take 2 litres of A2 milk.")
    ask(agent, "What do I usually order?")

    print("\n## 2. With a checkpointer and a thread id")
    agent = create_agent(model, system_prompt=SYS, checkpointer=InMemorySaver())
    ravi = {"configurable": {"thread_id": "ravi-98450"}}
    ask(agent, "Hi, I'm Ravi. I usually take 2 litres of A2 milk.", ravi)
    ask(agent, "What do I usually order?", ravi)

    print("\n## 3. Another customer, another thread")
    meena = {"configurable": {"thread_id": "meena-99001"}}
    ask(agent, "What do I usually order?", meena)

    print("\n## 4. What is stored for Ravi")
    msgs = agent.get_state(ravi).values["messages"]
    print("  messages saved:", len(msgs))
    for m in msgs:
        print(f"   - {m.type}: {text(m).strip()[:60]}")


if __name__ == "__main__":
    main()
