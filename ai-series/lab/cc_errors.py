"""LangChain crash course: the two beginner errors shown in chapters 2 and 5, captured for real."""
import os
from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate


def main():
    print("## Chapter 2. No API key set")
    os.environ.pop("ANTHROPIC_API_KEY", None)
    model = init_chat_model("anthropic:claude-haiku-5-5")
    print("model created:", type(model).__name__)
    try:
        model.invoke("In one short sentence: what is a large language model?")
    except Exception as e:
        print(f"{type(e).__name__}: {e}")

    print("\n## Chapter 5. A blank with no value")
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You write short, friendly WhatsApp messages for {shop}. No emojis."),
        ("human", "Tell customers about: {news}")])
    try:
        prompt.invoke({"shop": "Sunrise Dairy"})
    except Exception as e:
        print(f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    main()
