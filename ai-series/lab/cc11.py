"""LangChain crash course, chapter 11 lab: RAG, answers from your own documents.
1. Without RAG the model guesses.  2. Load and split.  3. Embeddings: text to numbers.
4. Store and search.  5. Answer with the found text and its source."""
from langchain.chat_models import init_chat_model
from langchain_core.documents import Document
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

H = "anthropic:claude-haiku-5-5"

PRICE_LIST = """Sunrise Dairy price list, December 2026.
A2 cow milk costs 80 rupees per litre. Buffalo milk costs 70 rupees per litre.
Fresh paneer costs 120 rupees for a 200 gram pack. Curd costs 60 rupees for 500 grams.
Ghee costs 650 rupees for 500 ml."""

POLICY = """Sunrise Dairy delivery and refund policy.
We deliver every morning between 5:30 and 7 am. Orders placed before 9 pm arrive the next morning.
Delivery is free above 150 rupees, otherwise it costs 20 rupees.
If milk is sour or a pack is damaged, send a photo within 24 hours and we refund the full amount or replace it.
We do not refund after 24 hours."""


def text(m):
    return m.text if isinstance(m.text, str) else m.text()


def main():
    model = init_chat_model(H, max_tokens=250)
    question = "How much is paneer at Sunrise Dairy, and can I get a refund if it arrives damaged?"

    print("## 1. Without our documents")
    print(" ", text(model.invoke(question)).strip())

    print("\n## 2. Load and split")
    docs = [Document(PRICE_LIST, metadata={"source": "price-list.txt"}),
            Document(POLICY, metadata={"source": "policy.txt"})]
    splitter = RecursiveCharacterTextSplitter(chunk_size=160, chunk_overlap=20)
    chunks = splitter.split_documents(docs)
    print("  documents:", len(docs), " chunks:", len(chunks))
    for c in chunks[:3]:
        print(f"   - [{c.metadata['source']}] {c.page_content}")

    print("\n## 3. Embeddings turn text into numbers")
    emb = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    v = emb.embed_query("price of paneer")
    print("  numbers per text:", len(v))
    print("  first five:", [round(x, 3) for x in v[:5]])

    print("\n## 4. Store the chunks, then search by meaning")
    store = InMemoryVectorStore.from_documents(chunks, emb)
    for q in ["How much is paneer?", "My milk went bad, what can I do?"]:
        print(f"  search: {q}")
        for d, score in store.similarity_search_with_score(q, k=2):
            print(f"    {score:.2f} [{d.metadata['source']}] {d.page_content[:90]}")

    print("\n## 5. Answer from the found text, with sources")
    found = store.similarity_search(question, k=3)
    context = "\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in found)
    prompt = ("Answer the customer using ONLY the text below. Name the source file in brackets. "
              "If the answer is not there, say you don't know.\n\n"
              f"{context}\n\nQuestion: {question}")
    print(" ", text(model.invoke(prompt)).strip())

    print("\n## 6. A question the documents do not answer")
    q = "Do you sell cheese slices?"
    found = store.similarity_search(q, k=3)
    context = "\n".join(f"[{d.metadata['source']}] {d.page_content}" for d in found)
    print(" ", text(model.invoke(
        "Answer using ONLY the text below. If the answer is not there, say you don't know.\n\n"
        f"{context}\n\nQuestion: {q}")).strip())


if __name__ == "__main__":
    main()
