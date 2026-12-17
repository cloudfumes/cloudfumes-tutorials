"""LangChain from Zero #5 lab: prompts and prompt templates.
1. A vague prompt vs a clear prompt.  2. A prompt template with variables.  3. Template | model (a chain).
4. Few-shot examples.  5. A placeholder for chat history.
Prints every step, so the video can show real output."""
from langchain.chat_models import init_chat_model
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.messages import HumanMessage, AIMessage

H = "anthropic:claude-haiku-5-5"


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def main():
    model = init_chat_model(H, temperature=0, max_tokens=200)

    print("## 1a. A vague prompt")
    r = model.invoke("Write about our milk.")
    print(text(r).strip())
    print("words:", len(text(r).split()))

    print("\n## 1b. A clear prompt: role, task, audience, format")
    clear = ("You write for a small dairy shop. Write one sentence for a WhatsApp message "
             "telling regular customers that fresh A2 milk arrives every morning at 6. Friendly, no emojis.")
    r = model.invoke(clear)
    print(text(r).strip())
    print("words:", len(text(r).split()))

    print("\n## 2. A prompt template with variables")
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You write short, friendly WhatsApp messages for {shop}. No emojis."),
        ("human", "Tell customers about: {news}"),
    ])
    print("variables:", prompt.input_variables)
    filled = prompt.invoke({"shop": "Sunrise Dairy", "news": "paneer is back in stock"})
    for m in filled.to_messages():
        print(f"  {m.type}: {m.content}")

    print("\n## 3. template | model: a chain")
    chain = prompt | model
    for news in ["paneer is back in stock", "we are closed on Sunday"]:
        r = chain.invoke({"shop": "Sunrise Dairy", "news": news})
        print(f"  {news} -> {text(r).strip()}")

    print("\n## 4. Few-shot: show examples, get the same style")
    few = ChatPromptTemplate.from_messages([
        ("system", "Turn a customer message into a category. Answer with the category only."),
        ("human", "My milk didn't come today"), ("ai", "DELIVERY"),
        ("human", "I was charged twice"), ("ai", "BILLING"),
        ("human", "{msg}"),
    ])
    for msg in ["Can I pause my order next week?", "The yogurt tasted sour", "Why is my bill higher this month?"]:
        print(f"  {msg} -> {text((few | model).invoke({'msg': msg})).strip()}")

    print("\n## 5. A placeholder for the chat so far")
    chat_prompt = ChatPromptTemplate.from_messages([
        ("system", "You are Sunrise Dairy's assistant. Keep answers short."),
        MessagesPlaceholder("history"),
        ("human", "{question}"),
    ])
    history = [HumanMessage("I'm Ravi, order SD-2041."), AIMessage("Hi Ravi! How can I help with order SD-2041?")]
    r = (chat_prompt | model).invoke({"history": history, "question": "What's my order number?"})
    print("  messages sent:", len(chat_prompt.invoke({"history": history, "question": "x"}).to_messages()))
    print("  ai:", text(r).strip())


if __name__ == "__main__":
    main()
