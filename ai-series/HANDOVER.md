# Handover: make "AI Agents from Zero" videos the way we make "Kubernetes from Zero"

Written 17 December 2026 by the assistant that made Kubernetes episodes 13 to 18 for Ajay (CloudFumes).
You are another LLM, in another account. This file plus the starter kit is all you need. Read it once from top to bottom, then start at section 2.

## 1. What you are making

A YouTube course that explains AI agent frameworks (LangChain, LangGraph, Strands Agents and others) to beginners, episode by episode, in the same look, voice and story as the Kubernetes course on the CloudFumes channel.

- One idea per episode. A layman must be able to follow it: an everyday comparison first, then the real thing.
- One story company in every episode: **Kartly**, an illustrative online shop, with **Meera** (senior, calm) and **Arjun** (learning, often worried).
- Every command and every output on screen is real. You run a lab first, then write the video around what happened.
- The video is made entirely by code: a JSON script, an AI voice and a renderer. Nobody records a screen or a voice.
- Ajay reviews every episode. Nothing goes public without his clear yes for that episode.

## 2. Start here: first session checklist

1. Ask Ajay these questions before building, in one message:
   - Series name: "AI Agents from Zero"? Is the episode plan in section 13 right?
   - Which GitHub repository should you work in? Either the existing public one (github.com/cloudfumes/cloudfumes-tutorials, needs write access for your account) or a new repository made from the kit.
   - Which model may the labs use? Options: an Anthropic or other API key, Amazon Bedrock, or a free local model with Ollama. Ask for a small spending limit.
   - Length: the Kubernetes episodes run 5 to 7 minutes. Keep that, or longer?
   - Who uploads: you, the CloudFumes account, or Ajay by hand?
2. Check that the repository has the secrets in section 4.
3. Run the example: workflow "AI series - render an episode", episode `example`. If a 2 minute video appears in release `ai-example-video`, your pipeline works.
4. Run the lab `ep01`, then write episode 1.

## 3. The process, from start to end

| Step | What you do | Result |
|---|---|---|
| 1 Research | Read the official docs, check current versions on PyPI, watch what top videos on the topic leave out | Facts with links |
| 2 Lab | Write a small script, run it in GitHub Actions, save the output | `epNN.txt`, real output |
| 3 Story | Find the one surprising or useful thing in the output and build the story around it | Chapter list |
| 4 Script | Short spoken lines; each line says what appears on screen | `build_epNN.py` writes `episode.json` |
| 5 Layout check | Render one still per spoken line without a voice, look at every one, fix overlaps | Contact sheets |
| 6 Render | Run the render workflow (about 5 to 15 minutes) | MP4, SRT, chapters, contact sheet |
| 7 Check | Duration, loudness, contact sheet of the finished video, chapters | Fix and render again if needed |
| 8 Package | Thumbnail, title, description, tags | Upload spec, on hold |
| 9 Review | Send Ajay a smaller review copy and the thumbnail. Wait | His yes, or feedback |
| 10 Publish | Upload, check that it is public, with thumbnail, captions and playlist | Link |
| 11 Log | Write down what you made, what he said and what comes next | Notes for the next session |

Never skip 2, 5 or 9.

## 4. What is in the kit, and how to set it up

```
HANDOVER.md                     this file
ai-series/authoring/helpers.py        functions to write an episode
ai-series/authoring/build_example.py  a 2 minute example with every main scene type: copy it
ai-series/authoring/stills.sh         free layout check, one picture per spoken line
ai-series/lab/ep01.py                 first lab (LangChain agent with one tool)
ai-series/lab/requirements.txt        pinned versions
ai-series/course/<episode>/episode.json   the script the renderer reads (written by the build script)
video/                                the renderer (Remotion, Node 22): make.mjs, src/, assets/
.github/workflows/ai-lab.yml          runs a lab, keeps the output in release ai-<script>-lab
.github/workflows/ai-video.yml        renders an episode, keeps it in release ai-<episode>-video
youtube/                              optional uploader (section 11)
```

If you start a new repository: copy everything in, push to `main`, and make it public if Ajay agrees (GitHub Actions minutes are free for public repositories). Then Ajay adds these under Settings > Secrets and variables > Actions. He types the values in GitHub, never in a chat:

| Secret | For | Notes |
|---|---|---|
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | the voice | Azure AI Speech, free F0 tier is enough; region for example `centralindia` |
| `ANTHROPIC_API_KEY` (or your choice) | the labs | Use a small limit. The log of a public repository is public |
| `YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN` | upload only | Only if you are the one uploading |

Commands that work (GitHub CLI):

```
python3 ai-series/authoring/build_example.py
bash ai-series/authoring/stills.sh ai-series/course/example/episode.json
gh workflow run ai-lab.yml   --ref main -f script=ep01
gh workflow run ai-video.yml --ref main -f episode=ep01
gh release download ai-ep01-video
```

A newly pushed workflow needs 10 to 60 seconds before GitHub can start it: retry. Always pass `--ref main`. If your workspace cannot download workflow artifacts, read the output from the run log or from the release.

## 5. Ajay's style rules (learned the hard way)

These come from his feedback. The order matters: the last decision wins.

1. **Calm wins.** On 16 December he said static screens lose viewers, so we built a version with constant camera movement and an animation on almost every word. He liked a 67 second sample. When a full episode was made that way (17 December), he said it moved too fast, was hard to understand and had too many sounds. He asked for the earlier style with very little movement.
   So: `calm: true` in every spec (helpers.py sets it). Steady screen, no zoom, no bounce, no sound effects, quiet music, pace 0.9.
2. **But not frozen.** Something new should appear with nearly every spoken line, about every 3 to 5 seconds: the next box, the next arrow, the next line of output. If a line adds nothing to the screen, shorten it or give it a visual.
3. **One thing at a time.** Reveal, explain, then reveal the next. Never show a full diagram and then talk over it.
4. **Never explain a comparison with a big table.** Show one option at a time.
5. **Human, not robotic.** A small story, a real problem, plain words. No hype ("revolutionary", "game-changer").
6. **Better assets.** Clean line icons (Lucide, open licence) and our own drawings. Never company logos, never other creators' art.
7. **Test a new style on one full episode before you rely on it.** A short sample hid the problem in rule 1.

## 6. How an episode is built

| Part | Length | Scene type | What happens |
|---|---|---|---|
| Opening | 25 to 35 s | `xstory` | A real problem hits Kartly. Meera and Arjun react |
| Title | 8 s | `xtitle` | Series, level, episode, 3 to 5 chips |
| The idea | 45 to 60 s | `xflow` | Everyday comparison, then the same picture with the real names |
| Build | 60 to 90 s | `xcode` | The few lines of code that matter, highlighted one at a time |
| Proof | 45 to 60 s | `xcode` terminal, `xflow`, `xchart` | Real output from the lab |
| What goes wrong | 40 to 60 s | `xflow`, `xcode` | A mistake, shown failing for real, then fixed |
| Make the call | 35 to 45 s | `xcall` | A question with three answers and a 3 second countdown. About one per episode |
| Cost or risk | 30 s | `xflow` | What it costs, with real token numbers and the date of the price |
| Remember | 20 s | `xcheck` | Three to five rules |
| Ending | 25 s | `xstory`, `xstage` | The problem is solved, a comment question, subscribe, the next episode |

Use the whole course as a chain: "two episodes ago, you met tools". Ask one or two real questions for the comments.

## 7. Writing the script

- Write for the ear. Short sentences, one idea each. Contractions. Present tense.
- Say what the viewer sees at the moment they see it.
- Comparison first: an agent is a new colleague at the front desk, a tool is the phone on that desk, memory is the notebook, a graph is the checklist on the wall.
- Explain each technical word in the same sentence, the first time.
- Round numbers when you speak ("about two and a half minutes"), show the exact number on screen ("154 seconds").
- Spell out what the voice may read wrongly: "A M", "S three", "E K S", "A P I". Write numbers as words in the spoken text.
- Pauses: `[p]` is 0.45 s, `[pp]` is 0.9 s. End most lines with `[p]` and every scene with `[pp]`. Four `[pp]` in a row give the countdown its time.
- About 125 words make one minute. 750 words make about 6 minutes.
- Be honest: say when a tool is not needed, when the result was bad, when something is a preview.

## 8. The episode file

`episode.json` = `slug`, `title`, `format: "explainer"`, `voice: "en-US-AndrewNeural"`, `pace: 0.9`, `music: "pulse"`, `calm: true`, `tracker` (short labels for the progress boxes), `chapters`.
A chapter = `label` (becomes the YouTube chapter), `tag` (top right), `track` (index in tracker, or null), `shots`.
A shot = `type`, its content, and `lines`. A line = `say` plus a cue that takes effect when that line starts.

The canvas is 1920 x 1080 and `x`, `y` are the centre of an element. Keep content between y 150 and y 920: the heading sits above, the logo and progress boxes below.

| Type | Content | Cues |
|---|---|---|
| `xstory` | `bg: "office"`, `els`: person, clock, note, hand, bubble, phone | `show`, `set` |
| `xflow` | `heading`, `els`: pic, box, zone, wire, text (see helpers) | `show: [ids]`, `set: {id: {x, y, t, state, badge, gone}}` |
| `xcode` | `title`, `editor` and/or `terminal` | `hl: [first, last]` lights editor lines (from 0). Terminal rows appear by their line number |
| `xcall` | `label`, `question`, `facts`, `options` (t, proof), `answer`, `lesson` | `ask`, `fact: n`, `opts: n`, `timer`, `delay`, `rule: n`, `lesson` |
| `xcheck` | `title`, `listTitle`, `items` (t, sub, icon, color, code) | `item: n` |
| `xtitle` | `text`, `sub`, `chips` | `lit: n` |
| `xstage` | `title`, `notes` (kind big, chip, ok) | `show` |
| `xchart` | `title`, `data` [[x, y]], `yMax`, `unit`, `xTicks`, `limit`, `marks` | `upto`, `show` |
| `xshot` | `title`, `img` in video/assets/shots, `ratio` (height/width), `file` | `zoom` (avoid it in calm episodes) |

States for pictures: `ready` green, `warming` amber, `fail` red, `off` grey. `gone: true` removes an element. A `set` with new x, y slides it there.
Colours: orange, teal, blue, red, green, yellow, purple, grey. Icon names: https://lucide.dev/icons

Traps we hit:
- `==accent==` in an `xtitle` works per word: write `==AI== ==agent?==`.
- In `xcall`, the right answer must be the last option.
- The helpers stop the build when an element is never shown or an id is wrong. Read the message.
- Two texts that replace each other need `gone` on the first one.
- Long terminal lines wrap: at size 30 a line holds about 90 characters.
- There is also an `xmotion` scene type with camera moves. Ajay rejected it for full episodes: do not use it.

## 9. The lab: real output only

1. One script per episode in `ai-series/lab/`, versions pinned in `requirements.txt`. Print a heading before each part, so you can copy blocks into the video.
2. Run it with the workflow, not on your own machine, so anyone can repeat it.
3. Copy the output into `term(...)` exactly. You may hide rows or shorten names, but say so on screen ("real output, shortened"). Never change a value and never invent output.
4. Model answers differ on every run. Say that in the video, keep the saved run, and do not run it ten times to find a pretty answer without telling the viewer.
5. Show the cost: input and output tokens, times the price on the provider's price page, with the date.
6. Break things on purpose: a tool that fails, a wrong order number, a loop without a limit. The failure is often the best scene.
7. Never print keys. Use invented shop data only, never real customers.
8. Cloud resources cost money: ask first, with an estimate, and delete them in a separate cleanup job that always runs, then check that nothing is left. `eks-ep18.yml` in the public repository shows the pattern.

`ep01.py` was tested with a stand-in model and the versions below, not yet with a paid model. `create_agent` and `init_chat_model` are the current LangChain way to build an agent.

## 10. Quality check before you show it to Ajay

- [ ] Every still checked: no overlap, nothing cut off, nothing under the progress boxes
- [ ] Every number, command and output matches the lab file
- [ ] Every claim has an official source, opened this week
- [ ] The words on screen match the words spoken at that moment
- [ ] Duration as agreed, average loudness about -17 dB (`ffmpeg -af volumedetect`)
- [ ] Contact sheet of the finished video looked at, not only the stills
- [ ] No company logos, no real people, no employer or client names, no secrets, no account numbers
- [ ] You told him what you could not check. You cannot hear the voice: ask him to listen for wrong pronunciation

## 11. Thumbnail, title, upload

- Thumbnail 1280 x 720, the same template for every episode: big series name, level block (Basic green, Intermediate amber, Advanced red), round episode number, two short lines for the topic, a few lines of real terminal text on the left. Only the number and the topic change. Draw it in HTML and take a screenshot with a headless browser.
- Title, at most 100 characters: `AI Agents from Zero #1 (Basic): What Is an AI Agent? (LangChain, Python)`.
- Description: what happens in two sentences, "You'll learn" list, chapters, the comment question, what is illustrative and what is real, sources, link to https://cloudfumes.com, "Made with AI tools by the CloudFumes team", three hashtags. Do not use `[ ]` or `< >`: our uploader refuses them.
- Upload settings: category 28, not made for kids, synthetic media yes (AI voice), captions from the SRT, playlist for the series.
- Our uploader: `youtube/upload.py` reads `youtube/queue/*.json`, see `youtube/example-spec.json`. **A file in `queue` is uploaded automatically by a daily run.** Keep specs in `youtube/hold` until Ajay says yes. Buffer is not used for videos.
- If you do not have the channel's secrets, give Ajay or the CloudFumes account the MP4, SRT, thumbnail and the spec file.

## 12. Working with Ajay

- He writes short, spoken messages. "Upload this and go for next" means: publish the episode you just showed, then start the next one.
- Show a finished thing to react to rather than a long plan. Ask one question at a time, in plain words.
- Ask before: publishing, spending money, creating cloud resources, deleting anything.
- Say what went wrong, plainly, and what you changed.
- When he corrects the style, change the standard for all later episodes and write it down.
- Never name his employer or its clients. If past work must be mentioned: "an international retail brand".
- Never send email or messages in his name.

## 13. The series

### Versions on 17 December 2026 (from PyPI; check again for every episode)

| Package | Version | Released |
|---|---|---|
| langchain | 1.7.0 | 15 Dec 2026 |
| langgraph | 1.3.4 | 16 Dec 2026 |
| langchain-anthropic | 1.9.1 | 11 Dec 2026 |
| strands-agents | 1.70.0 | 15 Dec 2026 |
| crewai | 1.15.52 | 11 Dec 2026 |
| openai-agents | 0.27.0 | 9 Dec 2026 |
| google-adk | 2.17.0 | 17 Dec 2026 |

LangChain and LangGraph are in their 1.x line. The old lines (LangChain 0.3, LangGraph 0.4) get maintenance only until December 2026, so most older tutorials show outdated code. That is a good reason for this series: teach the current way, and say so.

### Episode plan (a draft: get Ajay's yes first)

**Basic**: 1 What is an AI agent? · 2 Your first model call: messages, tokens, cost · 3 LangChain basics: models, prompts, structured output · 4 Tools: let the model look things up · 5 Your first agent with `create_agent` · 6 RAG from zero: answers from your own documents · 7 Memory: this chat, and the next one · 8 The same agent in Strands Agents

**Intermediate**: 9 LangGraph: state, nodes, edges · 10 Checkpoints and human approval · 11 Several agents: supervisor and handoffs · 12 MCP: one plug for many tools · 13 Guardrails · 14 Testing and tracing an agent · 15 LangGraph, Strands, CrewAI, OpenAI Agents SDK, Google ADK: which one, when

**Advanced**: 16 Running an agent on AWS (Bedrock AgentCore) · 17 Agent security: prompt injection, least privilege · 18 Cost and speed · 19 RAG in production · 20 The Kartly support agent from start to end

Episodes can link to the channel's "Design My Architecture" videos, which already cover agents on AWS.

### Episode 1, ready to start

- Problem: 9 AM, 212 messages, all asking "Where is my order?". The chatbot can only talk.
- Comparison: a new colleague who looks things up instead of guessing.
- Picture: customer, model, tool, result, and the loop between them.
- Lab: `ep01.py`. The same question to the model alone, then to an agent with one tool. Show both real answers and the tokens.
- Mistake to show: a tool without a description, or an order number that does not exist.
- Make the call: which job needs an agent? (opening hours, a translation, a late order)
- Question for the comments: what does your team look up all day?

## 14. Official sources

- LangChain and LangGraph: https://docs.langchain.com (Python: /oss/python/langchain and /oss/python/langgraph, release policy: /oss/python/release-policy)
- Strands Agents: https://strandsagents.com
- Model Context Protocol: https://modelcontextprotocol.io
- CrewAI: https://docs.crewai.com · OpenAI Agents SDK: https://openai.github.io/openai-agents-python · Google ADK: https://google.github.io/adk-docs
- Amazon Bedrock AgentCore: https://docs.aws.amazon.com/bedrock-agentcore
- Renderer: https://www.remotion.dev (check its licence terms for your company size) · Icons: https://lucide.dev (ISC licence)
- Finished examples to watch: episode 17 https://www.youtube.com/watch?v=nTGSpWa2B3g and episode 16 https://www.youtube.com/watch?v=SAocTRD1oF0

## 15. A prompt to start the other LLM with

> You will make the video series "AI Agents from Zero" for my YouTube channel. Read HANDOVER.md completely first and follow it. Look at the example in ai-series/authoring/build_example.py. Then ask me the questions in section 2, in one message. After my answers, run the example render to prove that the pipeline works, then make episode 1 and show it to me. Do not publish anything before I say yes.
