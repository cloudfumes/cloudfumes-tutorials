"""LangChain from Zero #4 lab: messages, tokens and cost.
1. Message types.  2. The model forgets: no history vs history.  3. A system message changes behaviour.
4. Tokens and cost of every call.  5. How a growing chat grows the bill.
Prints every step, so the video can show real output."""
from langchain.chat_models import init_chat_model
from langchain.messages import SystemMessage, HumanMessage, AIMessage

H = "anthropic:claude-haiku-5-5"
IN_PRICE, OUT_PRICE = 0.10, 0.50  # US dollars per million tokens, Claude Haiku 5.5


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def cost(u):
    return u["input_tokens"] * IN_PRICE / 1e6 + u["output_tokens"] * OUT_PRICE / 1e6


def main():
    model = init_chat_model(H, temperature=0, max_tokens=150)

    print("## 1. Three kinds of messages")
    for m in [SystemMessage("You are a helpful assistant."), HumanMessage("Hi!"), AIMessage("Hello! How can I help?")]:
        print(f"  {type(m).__name__}: role={m.type!r} content={m.content!r}")

    print("\n## 2a. The model forgets (two separate calls)")
    print("  you: My name is Priya.")
    print("  ai: ", text(model.invoke("My name is Priya.")).strip())
    print("  you: What is my name?")
    print("  ai: ", text(model.invoke("What is my name?")).strip())

    print("\n## 2b. Send the history, and it remembers")
    chat = [HumanMessage("My name is Priya.")]
    a1 = model.invoke(chat)
    chat += [a1, HumanMessage("What is my name?")]
    a2 = model.invoke(chat)
    print("  messages sent:", len(chat))
    print("  ai: ", text(a2).strip())

    print("\n## 3. A system message sets the rules")
    q = HumanMessage("What is a refund?")
    for rules in ["You are a helpful assistant.", "You answer in exactly one short sentence, like talking to a 10-year-old."]:
        r = model.invoke([SystemMessage(rules), q])
        print(f"  system: {rules}")
        print(f"  ai: {text(r).strip()}")

    print("\n## 4. Tokens and cost of one call")
    r = model.invoke("In one sentence: why do businesses use chatbots?")
    u = r.usage_metadata
    print("  answer:", text(r).strip())
    print("  usage_metadata:", {k: u[k] for k in ("input_tokens", "output_tokens", "total_tokens")})
    print(f"  cost: ${cost(u):.7f}  (prices: ${IN_PRICE}/M in, ${OUT_PRICE}/M out)")
    print(f"  1,000 calls like this: ${cost(u) * 1000:.4f}")

    print("\n## 5. A chat that keeps growing")
    chat = [SystemMessage("You are a friendly shop assistant. Keep answers short.")]
    total = 0.0
    for turn, msg in enumerate(["Hi, do you sell milk?", "What sizes?", "And yogurt?", "Can you deliver tomorrow?", "Thanks!"], 1):
        chat.append(HumanMessage(msg))
        r = model.invoke(chat)
        chat.append(r)
        u = r.usage_metadata
        total += cost(u)
        print(f"  turn {turn}: input {u['input_tokens']:4d} tokens, output {u['output_tokens']:3d}")
    print(f"  whole chat: ${total:.6f}")


if __name__ == "__main__":
    main()
