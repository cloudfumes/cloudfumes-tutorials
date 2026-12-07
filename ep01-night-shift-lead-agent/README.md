# Episode 1: an AI agent that answers your leads at 2 a.m.

Someone fills in the form on your website at 2 a.m. By 2:01 they have a warm, accurate reply with a link to book a call. Spam pitches get nothing. At 8 a.m. you get one email: who came in overnight and who to call first.

Built with **n8n** (free, self-hosted) and **Google Gemini** (free key to start). Video: *coming soon on the [CloudFumes YouTube channel](https://www.youtube.com/@cloudfumes7367)*.

```mermaid
flowchart LR
  A[Website form] -->|POST /webhook/new-lead| B[n8n]
  B --> C{Gemini writes the reply<br/>and spots spam}
  C -->|real enquiry| D[Email the lead]
  C -->|spam| E[No reply]
  D --> F[(Night-shift leads table)]
  E --> F
  G[8 a.m. every day] --> F
  F --> H[Gemini writes your briefing] --> I[Email to you]
```

## What's in this folder

| File | What it is |
|---|---|
| `workflow/night-shift-lead-agent.json` | The n8n workflow. Import it into n8n. |
| `docker-compose.yml` | Runs n8n and **Mailpit**, a practice inbox that catches every email so nothing reaches a real person while you test. |
| `tests/sample-leads.json` | Three sample leads: a wedding-cake quote, a café supply question and an SEO spam pitch. |
| `tests/run-e2e.sh` | The automated test we run on every change (see the Actions tab). |

## Run it in 10 minutes

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) and a free Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

1. **Start it:** in this folder, run `docker compose up -d`.
2. **Open n8n** at http://localhost:5678 and create your (local) account.
3. **Import the workflow:** Workflows → *Import from File* → `workflow/night-shift-lead-agent.json`.
4. **Add two credentials** (the workflow will point at them):
   - *Gemini API key*: type **Header Auth**, Name `x-goog-api-key`, Value = your key.
   - *Practice inbox (Mailpit)*: type **SMTP**, Host `mailpit`, Port `1025`, SSL/TLS off, no user or password.
5. **Make it yours:** open the **Your business settings** node and change the business name, your email, your booking link and, most importantly, the **business facts**. The agent only promises what those facts say.
6. **Publish** the workflow (top right).
7. **Send a test lead:**
   ```bash
   curl -X POST http://localhost:5678/webhook/new-lead \
     -H "Content-Type: application/json" \
     -d '{"name":"Ananya","email":"ananya@example.com","message":"Do you make eggless birthday cakes?"}'
   ```
8. **Watch the reply arrive** in the practice inbox: http://localhost:8025
9. **Get the morning briefing now** instead of waiting for 8 a.m.: open http://localhost:5678/webhook/morning-briefing

Your leads are saved in the **Night-shift leads** data table (in n8n's Data tables section).

## Connect your real website form

Point your form at the webhook. Plain HTML + JavaScript:

```html
<form id="lead-form">
  <input name="name" placeholder="Your name" required>
  <input name="email" type="email" placeholder="Email" required>
  <input name="company" placeholder="Company (optional)">
  <textarea name="message" placeholder="How can we help?" required></textarea>
  <button>Send</button>
</form>
<script>
  document.getElementById('lead-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const res = await fetch('https://YOUR-N8N-ADDRESS/webhook/new-lead', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
    });
    e.target.innerHTML = res.ok ? '<p>Thanks! We\'ll get back to you shortly.</p>' : '<p>Sorry, please email us instead.</p>';
  });
</script>
```

To go live you need n8n on a server with a public address (any small VPS, or n8n Cloud), and a real email account in place of Mailpit: change the SMTP credential to your provider (Gmail with an app password, Google Workspace, Microsoft 365, Zoho, your host's mailbox…).

## How it behaves when things go wrong

- **Gemini is busy** (it happens on the free tier): the agent retries, then switches to the **backup model** in your settings.
- **Both models fail:** the lead is **still saved**, marked *AI unavailable – reply personally*, and your morning email becomes a plain list. A lead is never lost.
- **The website never waits for the AI:** it gets its "thanks" at once, and the AI works in the background.
- **Spam pitches** (SEO, backlinks, marketing offers) are recognised and get no reply, but are counted in your briefing.

## Costs

| Part | Cost |
|---|---|
| n8n (self-hosted) | Free |
| Gemini free tier | Free, with daily limits. Fine for trying it out. |
| Gemini paid tier | A fraction of a rupee (or cent) per lead. Use it for a real business: higher limits, and Google doesn't use your data to improve its products. See [current prices](https://ai.google.dev/pricing). |
| Mailpit | Free (testing only) |

## Ideas to take it further

- Send the reply to you for approval first instead of straight to the lead.
- Save leads to Google Sheets or your CRM instead of the n8n table.
- Answer WhatsApp messages the same way.

---

Want this set up properly for your business? CloudFumes builds AI agents and automations with fixed quotes: https://cloudfumes.com/packages/#ai-agent
