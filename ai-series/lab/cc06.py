"""LangChain crash course, chapter 6 lab: structured output.
1. Plain text answer.  2. A Pydantic class + with_structured_output.  3. Use the result in code.
4. A field the customer did not give.  5. Several orders in one message."""
from typing import Optional
from pydantic import BaseModel, Field
from langchain.chat_models import init_chat_model

H = "anthropic:claude-haiku-5-5"
MSG = "Hi, this is Ravi. Please send 2 litres of A2 milk tomorrow morning."


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


class Order(BaseModel):
    """One order from a customer message."""
    customer: str = Field(description="The customer's first name")
    item: str = Field(description="What they want, e.g. A2 milk, paneer")
    quantity: int = Field(description="How many units")
    unit: str = Field(description="litre, pack or kg")
    day: Optional[str] = Field(default=None, description="Delivery day if they said one")


class Orders(BaseModel):
    """All orders in one message."""
    orders: list[Order]


def main():
    model = init_chat_model(H, max_tokens=300)

    print("## 1. Plain text: hard to use in code")
    r = model.invoke(f"Who is ordering what, how much, and when? {MSG}")
    print(text(r).strip())

    print("\n## 2. with_structured_output(Order)")
    structured = model.with_structured_output(Order)
    order = structured.invoke(MSG)
    print("type:", type(order).__name__)
    print(order)
    print(order.model_dump())

    print("\n## 3. Use it in code like any Python object")
    price = {"A2 milk": 80, "paneer": 120}
    print("quantity type:", type(order.quantity).__name__)
    each = price.get(order.item, 0)
    print(f"bill: {order.quantity} x {each} = {order.quantity * each} rupees")

    print("\n## 4. The customer did not say a day")
    o = structured.invoke("Meena here, one pack of paneer please.")
    print(o.model_dump())

    print("\n## 5. Several orders in one message")
    many = model.with_structured_output(Orders).invoke(
        "Ravi: 2 litres of A2 milk tomorrow. Also 1 kg curd on Friday, and a pack of paneer.")
    for o in many.orders:
        print(" ", o.model_dump())


if __name__ == "__main__":
    main()
