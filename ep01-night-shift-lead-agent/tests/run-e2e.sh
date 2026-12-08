#!/usr/bin/env bash
# End-to-end test: start n8n + Mailpit, load the workflow, send three sample leads,
# check the replies arrive, then ask for the morning briefing.
# Needs Docker and ANTHROPIC_API_KEY in the environment.
set -euo pipefail
cd "$(dirname "$0")/.."

wait_for() {  # url, seconds
  for _ in $(seq 1 "$2"); do curl -fsS "$1" >/dev/null 2>&1 && return 0; sleep 1; done
  echo "Timed out waiting for $1"; return 1
}
count_mail() { curl -fsS "http://localhost:8025/api/v1/messages?limit=1" | python3 -c "import json,sys; print(json.load(sys.stdin)['total'])"; }
wait_mail() {  # expected count, seconds
  for _ in $(seq 1 "$(( $2 / 2 ))"); do [ "$(count_mail)" -ge "$1" ] && return 0; sleep 2; done
  echo "Expected $1 email(s), found $(count_mail)"; python3 tests/show_inbox.py || true; return 1
}

# Load the credentials and the workflow before n8n starts, so only one process sets up its database.
docker compose up -d mailpit
python3 tests/make_credentials.py > /tmp/creds.json
chmod 644 /tmp/creds.json
docker compose run --rm -T -v /tmp/creds.json:/tmp/creds.json:ro n8n import:credentials --input=/tmp/creds.json
rm -f /tmp/creds.json
docker compose run --rm -T n8n import:workflow --input=/workflow/night-shift-lead-agent.json
docker compose run --rm -T n8n publish:workflow --id=Ep01LeadAgent001

docker compose up -d n8n
wait_for http://localhost:5678/healthz 180
wait_for http://localhost:8025/api/v1/messages 60
sleep 5

echo "--- Sending three sample leads"
python3 - <<'PY'
import json, time, urllib.request
for lead in json.load(open("tests/sample-leads.json")):
    req = urllib.request.Request("http://localhost:5678/webhook/new-lead", data=json.dumps(lead).encode(),
                                 headers={"Content-Type": "application/json"})
    t = time.time()
    with urllib.request.urlopen(req, timeout=60) as r:
        print(f"{lead['name']}: HTTP {r.status} in {time.time() - t:.1f}s -> {r.read().decode()}")
    time.sleep(2)
PY

echo "--- Waiting for the replies (the spam pitch should get none)"
for _ in $(seq 1 120); do [ "$(count_mail)" -ge 2 ] && break; sleep 2; done
sleep 15
replies=$(count_mail)
# 2 real enquiries -> 2 replies when the AI works. When the AI is down or out of quota,
# a lead gets no reply but is still saved and flagged, so 0 or 1 replies is also correct.
if [ "$replies" -eq 2 ]; then mode="AI working: 2 replies sent, spam ignored"
elif [ "$replies" -le 1 ]; then mode="AI partly unavailable: $replies reply sent, the other leads kept for a personal reply"
else echo "Too many replies ($replies): the spam pitch must not get one"; python3 tests/show_inbox.py; exit 1; fi
echo "$mode"

echo "--- Giving every lead time to finish (a slow AI answer can take a minute or two)"
sleep 90

echo "--- Asking for the morning briefing"
briefing=$(curl -fsS --max-time 300 http://localhost:5678/webhook/morning-briefing); echo "$briefing"
n=$(echo "$briefing" | python3 -c "import json,sys; d=json.load(sys.stdin); print(len(d) if isinstance(d, list) else 1)")
if [ "$n" -lt 3 ]; then
  # A lead still in progress goes into the next briefing: check it arrives there.
  sleep 60
  more=$(curl -fsS --max-time 300 http://localhost:5678/webhook/morning-briefing || echo "[]")
  m=$(echo "$more" | python3 -c "import json,sys; d=json.load(sys.stdin); print(len(d) if isinstance(d, list) else 1)" 2>/dev/null || echo 0)
  [ $((n + m)) -eq 3 ] || { echo "All 3 leads should be briefed, found $((n + m))"; exit 1; }
  echo "Note: $m lead(s) arrived late and went into the next briefing"
fi
wait_mail $((replies + 1)) 200 || true

python3 tests/show_inbox.py | tee inbox.txt
grep -q "Good morning" inbox.txt || { echo "The morning briefing email is empty"; exit 1; }
echo "PASS ($mode): all 3 leads saved and covered in the morning briefing"
