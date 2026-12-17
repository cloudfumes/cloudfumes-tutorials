# LangChain from Zero: handover

Read this before you work on the series. It holds every instruction Ajay (the channel owner) has given. When he gives a new one, add it here in the same commit as the work.

## The rules (from Ajay)

1. **Nothing is uploaded without his yes, per episode, after he has seen it.** Always send him the review copy and the thumbnail first, and wait. A general "go ahead" or "all approved" for episodes he has not watched is NOT approval to upload them: show them first (his words, 17 Dec 2026: "I do not upload anything without my approval. Show me first."). On 17 Dec, episodes 3 to 5 were uploaded too early by mistake and set to private within minutes; they stay private until he approves. "Upload this and go for next" means: publish the one you showed, then start the next.
2. **Never mention or link a repository in the videos or descriptions.** We do not share our code. Showing code on screen is fine; saying "the code is in our repo" is not. This repo will be private.
3. **Clean up after upload.** When a video is on YouTube, remove what we stored for it on GitHub (release files and the like) so no space is wasted. Note: this session type cannot delete GitHub releases; Ajay deletes them, or runs a cleanup workflow himself.
4. **Concept first, business last.** Episodes 2 to 16 explain LangChain itself, with no business-problem framing at the start. Business use cases come only at the end (episodes 17 to 20).
5. **Style: lively but calm.** Animated scenes, cards, Lucide icons, characters; a human voice (en-US-AndrewMultilingualNeural, pace 1.0). No zoom, no sound effects (`calm: true`). Highlight each code line as it is explained. Earlier feedback on Kubernetes was "too fast, too many sounds".
6. **No empty or black-looking screens.** Every scene must open with content on screen, and scene changes are crossfades. The renderer now shows the first group of each `xmotion` scene from frame 0. Before review, run `python3 ai-series/authoring/check_empty.py video.mp4`: it must print nothing (feedback 17 Dec on episode 2).
7. **Ask for subscribe and comments in the middle of each video**, not only at the end ("nobody sees the last part"). Starts with episode 3; episodes 1 and 2 stay as they are.
8. **Thumbnail first, get his approval, then upload.** Use the series template (below). Research what good thumbnails look like and keep improving.
9. **Uploads with full SEO**: title, description with "You'll learn", chapters, comment question, sources, cloudfumes.com link, "Made with AI tools by the CloudFumes team", 3 hashtags, 12 to 15 tags, captions, playlist.
10. API keys live only in GitHub Secrets (he types them). Never in chat, code or logs. Never name his employer or clients. Never send messages in his name. Ask before spending money or creating cloud resources.
11. **Slower, deeper, reviewed.** Ajay (17 Dec): the voice was a little fast; topics must be covered smoothly, simply, with slow examples and depth. So: voice pace 0.9 with 0.7 s between lines (`lc.py` sets this), about 130 words per minute, one idea at a time, and every script passes the review team in `ai-series/review/REVIEW-TEAM.md` (pace, beginner, simplicity, examples, depth and accuracy) before it is rendered. Episodes 1 to 5 are being recreated this way. Episodes 1 and 2 are public on YouTube: ask him before replacing or removing them.
12. **Crash course instead of a series (17 Dec).** Ajay chose ONE LangChain crash course video (about 55 min, chapters, one business project at the end, short clips later). Outline for his review: https://claude.ai/artifact/VBi8CKE5T9Wio9Bmqd2DUK . The 20-episode plan below is on hold. Do not change episodes 1-5 on YouTube without asking him.
13. **Crash-course pattern (17 Dec).** Ajay asked us to learn how Traversy Media teaches crash courses and make our own pattern from it. The result is `ai-series/review/CRASH-COURSE-STYLE.md`: a cold open showing the finished project, the goal named up front, the problem before the tool, one analogy per idea, code built line by line with "the important line" called out, real output, a one-sentence recap and a hand-off per chapter, "when not to use it" plus a security note, and an ending that says what to build next. Take his structure only, never his words or examples. NotebookLM was not reachable, so the study used YouTube transcripts.
14. **Crash course started (17 Dec, "start pls").** Ajay approved the outline but did not answer its four questions, so these defaults apply until he says otherwise: (a) episodes 1-2 stay public and 3-5 private, nothing changes on YouTube without asking; (b) RAG uses a free local embedding model (sentence-transformers/all-MiniLM-L6-v2) inside the GitHub job, no new account; (c) LangSmith is explained with a picture, no live trace (no new account); (d) the dairy ("Sunrise Dairy") is the full project, with clinic, shop and recruitment agency shown briefly at the end. Labs: chapters 1-5 reuse `ep02`-`ep05` runs; chapters 6-13 use `ai-series/lab/cc06.py` ... `cc13.py` (cc13 is the project and the cold-open demo). Labs that import `langchain_huggingface` get CPU torch and `extra-rag.txt` installed by the lab workflow.
15. **Crash course built (17 Dec).** Script: `authoring/cc_a.py`, `cc_b.py`, `cc_c.py`, built by `authoring/build_cc.py` into `course/cc00` ... `cc14` (one render per chapter, slug `lcc-chNN`, so no render hits the 120-minute job limit). Render each with the ai-video workflow (`episode=ccNN`, they run in parallel), download `lcc-chNN.mp4/.srt` from releases `ai-ccNN-video`, then `python3 authoring/join_cc.py <download dir> <out dir>` joins them and writes the srt and the YouTube chapter list. First version: 48.7 minutes, loudness -17.5 dB, no blank screens. Mid-video ask uses `subscribe_cc` (no "next episode" wording). Thumbnail: `PILL="PYTHON · FULL COURSE" EPK="minutes<br><b>full course</b>" python3 authoring/thumb_lc.py 49 "LangChain" "==Crash Course==" "Build AI agents from zero" out.png`. Sent to Ajay for review; NOT uploaded. Release assets ai-cc00..14-video can be deleted once he approves and it is uploaded.
16. Keep this file up to date, so another assistant can take over without asking him again.

## Course layout (approved)

Full layout: https://claude.ai/artifact/CBkDPdhVyv1534Hwep1PZS

| Ep | Topic | Status |
|----|-------|--------|
| 1 | Course introduction (what we cover, cards; ends with the 4 business projects) | Public: https://www.youtube.com/watch?v=r-QDapsmvoE |
| 2 | What is LangChain, and why it exists | Public: https://www.youtube.com/watch?v=6jcpN37k1VI |
| 3 | Chat models up close (settings, max_tokens, invoke/batch/stream, choose model at run time) | Private, waiting for his review: ziVPKKTOhiw |
| 4 | Messages, tokens and cost | Private, waiting for his review: or3wJRcgwGc |
| 5 | Prompts and prompt templates | Private, waiting for his review: Z8Jxwm2fVAY |
| 6 | Structured output | |
| 7 | Tools | |
| 8 | Agents with create_agent | |
| 9 | Middleware and guardrails | |
| 10 | Memory | |
| 11 | Streaming | |
| 12-13 | RAG part 1 and 2 | |
| 14 | MCP | |
| 15 | LangGraph | |
| 16 | LangSmith | |
| 17-20 | Business projects: dairy, clinic, online shop, recruitment agency (made up businesses, real code) | |

Every episode: what the idea is, why you need it, an everyday picture, the code (line by line, lit), the real output from a real run, a common mistake, three things to remember, next episode. Mid-video: subscribe and comment ask.

## Versions and facts (checked 17 Dec 2026)

- langchain 1.7.0, langgraph 1.3.4, langchain-anthropic 1.9.1 (`ai-series/lab/requirements.txt`).
- Main APIs: `init_chat_model("anthropic:claude-haiku-5-5")`, `create_agent`. Old 0.x imports (`langchain.chains`, `langchain.llms`) fail; old code lives in `langchain-classic`.
- Claude Haiku 5.5: $0.10 per million input tokens, $0.50 per million output. Sonnet 5.5: $2 / $10.
- Claude Haiku 5.5 rejects `temperature` ("temperature is deprecated for this model"). Do not pass it.

## How an episode is made

1. Lab: `ai-series/lab/epNN.py` prints every step. Run it with the "ai-lab" workflow (input `script=epNN`); output lands in release `ai-epNN-lab`. Copy the output to `ai-series/lab/runs/epNN-<date>.txt`. Everything shown as output in the video must come from this run.
2. Script: `ai-series/authoring/build_epNN.py` writes `ai-series/course/epNN/episode.json` (scene type `xmotion`: beats `[["spoken words", {cue}]]`, cues show / hide / set). Element kinds are in `video/src/Motion.jsx` (term, tile, word, pill, card, say, cast, phone, wire...).
3. Free layout check: `bash ai-series/authoring/stills.sh ai-series/course/epNN/episode.json` writes contact sheets to `ai-series/out/`. Fix overlaps.
4. Render: "ai-video" workflow (input `episode=epNN`) puts mp4, srt, chapters and a contact sheet in release `ai-epNN-video`.
5. Checks: duration (ffprobe), loudness about -17 dB (`ffmpeg -af volumedetect`), contact sheet, `check_empty.py` prints nothing. Then a 720p review copy for Ajay.
6. Thumbnail: `python3 ai-series/authoring/thumb_lc.py <ep> "LangChain" "from ==ZERO==" "<white tag>" out.png` (env CARDS to change the four cards). Same template for every episode; only the number, tag and cards change.
7. Upload (repo ajayyy123/cloudfumes): thumbnail goes on branch `youtube-media` under `thumbs/lc-epNN.png`; spec `youtube/queue/6N-lc-epNN.json` (see `60-lc-ep01.json`), playlist "AI Agents: LangChain from Zero (Full Course)" (Ajay chose the AI name, 17 Dec); run the "Upload to YouTube" workflow with that spec. Specs waiting for a yes stay in `youtube/hold/`. The daily run uploads everything in `queue`. No square or angle brackets in descriptions. `youtube/manage.py playlist-fix` keeps the playlist in episode order. To publish a private video after his yes: "YouTube manage" workflow, action `public`, videos = ids. Run uploads one at a time: the upload workflow keeps only one waiting run and cancels the others.
8. Cleanup after upload (see rule 3).
