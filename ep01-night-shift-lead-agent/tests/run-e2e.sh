#!/usr/bin/env bash
# End-to-end test: start n8n + Mailpit, load the workflow, send three sample leads,
# check the replies arrive, then ask for the morning briefing.
# Needs Docker and GEMINI_API_KEY in the environment.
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

echo "--- Waiting for the two replies (the spam pitch should get none)"
wait_mail 2 200
sleep 10
[ "$(count_mail)" -eq 2 ] || { echo "Expected exactly 2 replies, found $(count_mail)"; exit 1; }

echo "--- Asking for the morning briefing"
briefing=$(curl -fsS --max-time 300 http://localhost:5678/webhook/morning-briefing); echo "$briefing"
n=$(echo "$briefing" | python3 -c "import json,sys; d=json.load(sys.stdin); print(len(d) if isinstance(d, list) else 1)")
[ "$n" -eq 3 ] || { echo "The briefing should cover all 3 leads, it covered $n"; exit 1; }
wait_mail 3 200

python3 tests/show_inbox.py | tee inbox.txt
echo "PASS: 2 replies to real leads, spam ignored, 1 morning briefing covering all 3 leads"
