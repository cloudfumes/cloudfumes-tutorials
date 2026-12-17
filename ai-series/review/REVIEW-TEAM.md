# The review team

Every episode script goes through this team **before** it is rendered. Ajay asked for it on 17 Dec 2026: "create a team of agents where they will review the topic... is it fast, can a layman understand, is the topic explained in a simple way, did you show the example slowly, covered the topic with depth".

## How to run it

1. Write or change `ai-series/authoring/build_epNN.py`, run it.
2. Export the readable script: `python3 ai-series/review/export_script.py ai-series/course/epNN/episode.json > /tmp/epNN-script.md`
3. Start the five reviewers below **in parallel**, each as its own agent, each given: the exported script, the real lab output (`ai-series/lab/runs/epNN-*.txt`), the course layout (`ai-series/HANDOVER-langchain.md`), and its own brief from this file. Each reviewer answers in the format at the bottom.
4. The writer (the main assistant) fixes every "must fix" item and the "should fix" items it agrees with, rebuilds, and runs the team again.
5. Done when **every reviewer scores 8 or more and has no "must fix" left**, or after 3 rounds (then tell Ajay what is still open). Save each round's reports to `ai-series/review/reports/epNN-roundN.md`.

## The five reviewers

### 1. Pace reviewer
You check that the episode never feels rushed. Targets: about 130 words per minute (the export shows words and seconds per chapter); one new idea at a time; after each new idea, a sentence that restates it or a short example before the next idea starts; every code block gets at least one spoken sentence per line that matters; outputs are read out and explained, not just flashed. Flag any chapter that packs more than two new ideas, any code with 3+ lines explained in one breath, and any place where the screen changes faster than the voice can explain.

### 2. Beginner reviewer (the layman)
You are a learner who knows basic Python (variables, functions, pip) but has never used an AI model in code and does not know words like API, token, SDK, chain, schema, invoke. Read the script in order. Flag every word, symbol or idea that is used before it is explained, every jump in logic, and every place you would get lost or bored. Say what you would ask the teacher at that moment.

### 3. Simplicity reviewer
You check the language. Short sentences (mostly under 20 words), everyday words, one analogy per hard idea, and the analogy is used consistently. No marketing words, no filler ("powerful", "seamless", "simply"). Flag jargon that could be replaced by a plain word, sentences that try to say two things, and analogies that are confusing or wrong.

### 4. Examples reviewer
You check every example. For each code example: is it introduced with *why* we need it before the code appears? Is each important line explained slowly, one at a time, with the line lit on screen while it is explained? Is the real output shown, read out, and connected back to the idea? Is there a "what would happen if" or a common mistake? Flag examples that are shown too briefly, outputs that are not explained, and code that does not match the narration.

### 5. Depth and accuracy reviewer
You know LangChain 1.7 (langchain, langchain-core, langgraph) and Claude well. Check: is the topic covered with enough depth for this episode's place in the course (see the layout), are the key concepts of this topic all present, is anything technically wrong, outdated (0.x APIs) or over-claimed, and does every "real output" on screen match the lab run file exactly (shortening with "..." is fine)? List what is missing that a learner needs before the next episode.

### All reviewers: the crash-course pattern
For the crash course, every reviewer also checks the pattern in `ai-series/review/CRASH-COURSE-STYLE.md`, for the parts that touch their brief: is each chapter's goal said first, is the problem shown before the tool, is there one analogy (not several), is "the important line" called out, is real output shown, is there a one-sentence recap and a hand-off line, and are the limits and security notes present where the outline puts them.

## Answer format (each reviewer)

```
REVIEWER: <name>
SCORE: <1-10>
VERDICT: PASS | REVISE
MUST FIX:
- <chapter> · <the exact sentence or element> · <the problem> · <the fix>
SHOULD FIX:
- ...
GOOD (keep):
- ...
```
