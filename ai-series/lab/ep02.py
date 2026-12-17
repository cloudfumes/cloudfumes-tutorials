"""LangChain from Zero #2 lab: what LangChain is, and why it exists.
1. The model's own SDK, called directly.  2. The same question through LangChain.
3. Swapping the model by changing one string.  4. Old tutorial code that no longer works in LangChain 1.x.
Prints every step, so the video can show real output."""
import os, importlib

Q = "In one short sentence: what is a large language model?"


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def main():
    print("## 1. Calling the model's own SDK directly")
    import anthropic
    client = anthropic.Anthropic()  # reads ANTHROPIC_API_KEY from the environment
    msg = client.messages.create(model="claude-haiku-5-5", max_tokens=200,
                                 messages=[{"role": "user", "content": Q}])
    print(msg.content[0].text)
    print("tokens:", msg.usage.input_tokens, "in,", msg.usage.output_tokens, "out")

    print("\n## 2. The same question through LangChain")
    from langchain.chat_models import init_chat_model
    model = init_chat_model("anthropic:claude-haiku-5-5", max_tokens=200)
    r = model.invoke(Q)
    print(text(r))
    print("type:", type(r).__name__)
    print("tokens:", r.usage_metadata["input_tokens"], "in,", r.usage_metadata["output_tokens"], "out")

    print("\n## 3. Swap the model: change one string")
    model2 = init_chat_model("anthropic:claude-sonnet-5-5", max_tokens=200)
    r2 = model2.invoke(Q)
    print(text(r2))
    print("tokens:", r2.usage_metadata["input_tokens"], "in,", r2.usage_metadata["output_tokens"], "out")

    print("\n## 4. Old tutorial code (LangChain 0.x) in LangChain 1.x")
    for stmt in ["from langchain.chains import LLMChain", "from langchain.llms import OpenAI"]:
        print(f"$ {stmt}")
        try:
            exec(stmt, {})
            print("worked")
        except Exception as e:
            print(f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    main()
