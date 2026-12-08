"""Writes the two n8n credentials the workflow uses, reading the Claude key from ANTHROPIC_API_KEY.
Only for the automated test; in the video you add these in the n8n editor."""
import json, os, sys

key = os.environ.get("ANTHROPIC_API_KEY")
if not key:
    sys.exit("ANTHROPIC_API_KEY is not set")
json.dump([
    {"id": "ClaudeKeyCred001", "name": "Claude API key", "type": "httpHeaderAuth",
     "data": {"name": "x-api-key", "value": key}},
    {"id": "PracticeInbox001", "name": "Practice inbox (Mailpit)", "type": "smtp",
     "data": {"user": "", "password": "", "host": "mailpit", "port": 1025, "secure": False, "disableStartTls": True}},
], sys.stdout)
