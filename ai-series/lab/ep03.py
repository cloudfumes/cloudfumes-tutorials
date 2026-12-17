"""LangChain from Zero #3 lab: chat models up close.
1. Model settings.  2. Temperature: same question, three answers.  3. max_tokens cuts an answer.
4. invoke, batch and stream.  5. Choosing the model when the app runs (configurable model).
Prints every step, so the video can show real output."""
import time
from langchain.chat_models import init_chat_model

H = "anthropic:claude-haiku-5-5"


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def main():
    print("## 1. A model with settings")
    model = init_chat_model(H, max_tokens=300, timeout=30, max_retries=2)
    print("class:", type(model).__name__)
    print("model:", getattr(model, "model", "?"), "| max_tokens:", model.max_tokens, "| timeout:", model.default_request_timeout, "| max_retries:", model.max_retries)

    print("\n## 2a. An old setting: temperature")
    try:
        init_chat_model(H, temperature=0, max_tokens=30).invoke("Hi")
        print("worked")
    except Exception as e:
        print(f"{type(e).__name__}: {str(e)[:120]}")

    q = "Give me one name for a small dairy shop. Just the name."
    print("\n## 2b. Same question three times (no temperature)")
    m = init_chat_model(H, max_tokens=30)
    for i in range(3):
        print(f"  run {i + 1}: {text(m.invoke(q)).strip()}")

    print("\n## 3. max_tokens=12 cuts the answer")
    short = init_chat_model(H, max_tokens=12)
    r = short.invoke("Explain what an API is in three sentences.")
    print(text(r))
    print("stop_reason:", r.response_metadata.get("stop_reason"), "| output tokens:", r.usage_metadata["output_tokens"])

    print("\n## 4a. invoke: one question, one answer")
    m = init_chat_model(H, max_tokens=60)
    t0 = time.time()
    print(text(m.invoke("Capital of France? One word.")).strip(), f"({time.time() - t0:.1f}s)")

    print("\n## 4b. batch: three questions at once")
    qs = ["Capital of Japan? One word.", "Capital of Kenya? One word.", "Capital of Peru? One word."]
    t0 = time.time()
    for qq, a in zip(qs, m.batch(qs)):
        print(f"  {qq} -> {text(a).strip()}")
    print(f"  three answers in {time.time() - t0:.1f}s")

    print("\n## 4c. stream: the answer arrives in pieces")
    pieces = []
    for chunk in m.stream("Write one friendly sentence welcoming a new customer."):
        pieces.append(text(chunk))
    print("pieces:", len([p for p in pieces if p]))
    print("first pieces:", [p for p in pieces if p][:5])
    print("full:", "".join(pieces).strip())

    print("\n## 5. Pick the model when the app runs")
    flexible = init_chat_model(max_tokens=60)  # no model named yet
    for name in ("anthropic:claude-haiku-5-5", "anthropic:claude-sonnet-5-5"):
        r = flexible.invoke("Say hello in five words.", config={"configurable": {"model": name}})
        print(f"  {name}: {text(r).strip()}")


if __name__ == "__main__":
    main()
