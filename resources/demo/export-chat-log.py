"""Export the Claude Code chat for the demo video as a Markdown log (AI usage evidence).

Keeps what was said: the user's messages (including ones sent mid-task) and
Claude's written replies. Tool calls, tool output and hidden reasoning are left
out; a note on each reply lists which tools it used.

Usage: python3 export-chat-log.py SESSION.jsonl [OUT.md]
"""

import json
import re
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "ai-usage-log.md"
tz = ZoneInfo("Europe/London")

TAGS = re.compile(r"<(ide_[a-z_]+|system-reminder)>.*?</\1>", re.S)


def when(ts):
    return datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(tz).strftime("%Y-%m-%d %H:%M")


def user_text(parts):
    if isinstance(parts, str):
        parts = [{"type": "text", "text": parts}]
    text, images = [], 0
    for p in parts:
        if p.get("type") == "text":
            text.append(TAGS.sub("", p["text"]).strip())
        elif p.get("type") == "image":
            images += 1
    body = "\n\n".join(t for t in text if t)
    if images:
        body += ("\n\n" if body else "") + f"*[{images} screenshot{'s' if images > 1 else ''} attached]*"
    return body


entries, seen = [], set()
turn_tools, last_reply = set(), None
model = None


def close_turn():
    global turn_tools, last_reply
    if last_reply is not None and turn_tools:
        last_reply.append(sorted(turn_tools))
    turn_tools, last_reply = set(), None

for line in open(src):
    d = json.loads(line)
    kind = d.get("type")

    if kind == "user" and (d.get("origin") or {}).get("kind") == "human" and not d.get("isCompactSummary"):
        body = user_text(d["message"]["content"])
        if body and body not in seen:
            seen.add(body)
            close_turn()
            entries.append(["User", d["timestamp"], body, None])

    elif kind == "attachment" and d.get("attachment", {}).get("type") == "queued_command":
        body = user_text(d["attachment"]["prompt"])
        if body and body not in seen:
            seen.add(body)
            close_turn()
            entries.append(["User (sent while Claude was working)", d.get("timestamp", ""), body, None])

    elif kind == "assistant":
        msg = d["message"]
        model = msg.get("model") or model
        for p in msg.get("content", []):
            if p.get("type") == "tool_use":
                turn_tools.add(p["name"])
            elif p.get("type") == "text" and p["text"].strip():
                if last_reply is not None:
                    last_reply[2] += "\n\n" + p["text"].strip()
                else:
                    last_reply = ["Claude", d["timestamp"], p["text"].strip(), model]
                    entries.append(last_reply)

close_turn()

with open(out, "w") as f:
    f.write("# AI usage log: demo video\n\n")
    f.write("Chat between Stefan Petrovic and Claude (Anthropic) in Claude Code, used to build the\n")
    f.write("demo video slides.\n\n")
    f.write("Generated from the session transcript by `export-chat-log.py`. Tool calls and their\n")
    f.write("output are summarised, not reproduced. Times are UK time.\n\n---\n")
    for e in entries:
        who, ts, body, mdl = e[:4]
        tools = e[4] if len(e) > 4 else None
        head = f"\n### {who}"
        if ts:
            head += f" · {when(ts)}"
        if mdl:
            head += f" · {mdl}"
        f.write(head + "\n\n" + body + "\n")
        if tools:
            f.write(f"\n*Tools used: {', '.join(tools)}*\n")

print(out, len(entries), "entries")
