"""Writes the two n8n credentials the workflow uses, reading the Gemini key from GEMINI_API_KEY.
Only for the automated test; in the video you add these in the n8n editor."""
import json, os, sys

key = os.environ.get("GEMINI_API_KEY")
if not key:
    sys.exit("GEMINI_API_KEY is not set")
json.dump([
    {"id": "GeminiKeyCred001", "name": "Gemini API key", "type": "httpHeaderAuth",
     "data": {"name": "x-goog-api-key", "value": key}},
    {"id": "PracticeInbox001", "name": "Practice inbox (Mailpit)", "type": "smtp",
     "data": {"user": "", "password": "", "host": "mailpit", "port": 1025, "secure": False, "disableStartTls": True}},
], sys.stdout)
