"""LangChain crash course, chapter 12 lab: LangGraph in brief.
A tiny graph: sort the message, then send it to the right step. Prints the graph and two runs."""
from typing import TypedDict
from langchain.chat_models import init_chat_model
from langgraph.graph import StateGraph, START, END

H = "anthropic:claude-haiku-5-5"
model = init_chat_model(H, max_tokens=150)


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


class State(TypedDict):
    message: str
    kind: str
    reply: str


def sort(state: State):
    r = model.invoke("Answer ORDER or COMPLAINT only. Customer message: " + state["message"])
    return {"kind": "complaint" if "COMPLAINT" in text(r).upper() else "order"}


def take_order(state: State):
    return {"reply": "Order noted. It will arrive tomorrow morning."}


def handle_complaint(state: State):
    r = model.invoke("Write one short, kind sentence saying sorry and that the owner will call back today. "
                     "Customer said: " + state["message"])
    return {"reply": text(r).strip()}


def main():
    g = StateGraph(State)
    g.add_node("sort", sort)
    g.add_node("take_order", take_order)
    g.add_node("handle_complaint", handle_complaint)
    g.add_edge(START, "sort")
    g.add_conditional_edges("sort", lambda s: s["kind"],
                            {"order": "take_order", "complaint": "handle_complaint"})
    g.add_edge("take_order", END)
    g.add_edge("handle_complaint", END)
    app = g.compile()

    print("## 1. The graph")
    print(app.get_graph().draw_mermaid())

    print("## 2. Two messages, two paths")
    for msg in ["Please send 1 kg curd tomorrow.", "The milk this morning was sour again."]:
        out = app.invoke({"message": msg})
        print(f"  {msg}\n    path: sort -> {'handle_complaint' if out['kind'] == 'complaint' else 'take_order'}"
              f"\n    reply: {out['reply']}")


if __name__ == "__main__":
    main()
