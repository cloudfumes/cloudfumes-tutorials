"""LangChain crash course, chapter 7 lab: tools.
1. A function becomes a tool.  2. The model asks for a tool.  3. We run the tool.
4. A question that needs no tool.  5. Send the result back, get the final answer."""
from langchain.chat_models import init_chat_model
from langchain.tools import tool
from langchain.messages import HumanMessage

H = "anthropic:claude-haiku-5-5"
STOCK = {"a2 milk": 40, "paneer": 0, "curd": 12}


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


@tool
def check_stock(item: str) -> str:
    """Check how many units of a dairy item are in stock today."""
    n = STOCK.get(item.lower())
    if n is None:
        return f"We don't sell {item}."
    return f"{item}: {n} in stock" if n else f"{item}: out of stock"


def main():
    print("## 1. A function becomes a tool")
    print("name:", check_stock.name)
    print("description:", check_stock.description)
    print("args:", check_stock.args)

    model = init_chat_model(H, max_tokens=300)
    with_tools = model.bind_tools([check_stock])

    print("\n## 2. The model asks for the tool")
    q = HumanMessage("Do you have paneer today?")
    r = with_tools.invoke([q])
    print("text:", repr(text(r).strip()))
    print("tool_calls:", r.tool_calls)

    print("\n## 3. We run the tool with the model's arguments")
    call = r.tool_calls[0]
    result = check_stock.invoke(call)
    print("tool message:", type(result).__name__, "->", result.content)

    print("\n## 4. A question that needs no tool")
    r2 = with_tools.invoke("What time do you open?")
    print("tool_calls:", r2.tool_calls)
    print("text:", text(r2).strip())

    print("\n## 5. Send the result back, get the answer")
    final = with_tools.invoke([q, r, result])
    print("ai:", text(final).strip())


if __name__ == "__main__":
    main()
