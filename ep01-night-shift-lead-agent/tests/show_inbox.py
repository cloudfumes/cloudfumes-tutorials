"""Prints every email in the Mailpit practice inbox, oldest first."""
import json, urllib.request

API = "http://localhost:8025/api/v1"
msgs = json.load(urllib.request.urlopen(f"{API}/messages?limit=50"))["messages"]
for m in reversed(msgs):
    full = json.load(urllib.request.urlopen(f"{API}/message/{m['ID']}"))
    to = ", ".join(t["Address"] for t in full.get("To") or [])
    print("=" * 70)
    print(f"From:    {full['From'].get('Name', '')} <{full['From']['Address']}>")
    print(f"To:      {to}")
    print(f"Subject: {full['Subject']}")
    print("-" * 70)
    print(full.get("Text", "").strip())
print("=" * 70)
print(f"{len(msgs)} email(s) in the practice inbox")
