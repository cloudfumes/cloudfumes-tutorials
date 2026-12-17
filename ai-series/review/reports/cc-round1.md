# Crash course · review round 1 (17 Dec 2026)

Scores: Pace 6 · Beginner 6 · Simplicity 7 · Examples 6 · Depth and accuracy 6. All REVISE.

Main must-fix themes, all addressed in round 2:
- Too many new ideas in ch 3, 10, 11; outputs flashed and not read (batch answers, chain outputs, search scores).
- Words used before they are explained: invoke, AI message (a package, .text), API, dictionary, class/object/str, decorator, ToolMessage (a fourth kind), the agent input shape, config/configurable, Command/resume, Hugging Face, vector, State/lambda/START/compile.
- Windows users need setx, not export. Python 3.11+ (langchain 1.7 requires it), not 3.10.
- Code panels must print what the output shows; missing code: batch, SystemMessage call, chain.invoke, Orders list class, RAG model call, graph END edges and invoke; Optional import.
- Exact lab text only (₹60, "It's order SD-2050", ch 13 quotes); the two beginner errors captured in a real lab (cc_errors).
- Analogies: one per idea, not reused (form only for Pydantic; map only for embeddings; ch 7 phone picture must say the assistant asks, you call; airport checks explained and reused for injection).
- Ch 10: refunds counter "1" explained; config and imports shown; PII and call limit split; keys rule on its own.
- Ch 11: installs and imports; scores explained; restates between steps.
- Ch 12: StateGraph lines one at a time; LangSmith variables named, privacy note, card labelled as an illustration.
- Ch 13: security hole (phone typed in the message) fixed in code with context_schema and ToolRuntime; totals done in code; photo is a demo; recap and hand-off; longer.
