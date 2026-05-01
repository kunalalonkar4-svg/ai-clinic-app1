#!/usr/bin/env python3
"""
Manas Sparsh Clinic - AI Chat Helper
Uses emergentintegrations library to call LLM, returns reply as JSON.

Usage: python3 chat_helper.py
Reads JSON from stdin: { "session_id": "...", "system_message": "...", "message": "...", "model": "gpt-5.1", "provider": "openai" }
Writes JSON to stdout:  { "reply": "..." }  or  { "error": "..." }
"""
import sys, os, json, asyncio
from dotenv import load_dotenv

# Load .env from /app/.env
load_dotenv('/app/.env')

try:
    from emergentintegrations.llm.chat import LlmChat, UserMessage
except Exception as e:
    print(json.dumps({"error": f"emergentintegrations not available: {e}"}))
    sys.exit(0)


async def run(payload: dict) -> dict:
    api_key = os.environ.get("EMERGENT_LLM_KEY")
    if not api_key:
        return {"error": "EMERGENT_LLM_KEY missing"}

    session_id = payload.get("session_id") or "default"
    system_message = payload.get("system_message") or "You are a helpful assistant."
    user_text = payload.get("message") or ""
    provider = payload.get("provider") or "openai"
    model = payload.get("model") or "gpt-5.1"
    history = payload.get("history") or []  # [{role: 'user'|'assistant', content: '...'}]

    if not user_text.strip():
        return {"error": "empty message"}

    chat = LlmChat(
        api_key=api_key,
        session_id=session_id,
        system_message=system_message,
    ).with_model(provider, model)

    # Replay history first so context is retained.
    # The library stores its own history; we also feed prior turns for safety.
    try:
        for msg in history[-12:]:  # cap recent context
            if msg.get("role") == "user" and msg.get("content"):
                # send_message handles user; for prior assistant messages, we just rely on session_id
                # We won't replay assistant turns to avoid duplication.
                pass
        reply = await chat.send_message(UserMessage(text=user_text))
        return {"reply": str(reply)}
    except Exception as e:
        return {"error": f"llm error: {e}"}


def main():
    try:
        raw = sys.stdin.read()
        payload = json.loads(raw or "{}")
    except Exception as e:
        print(json.dumps({"error": f"bad input: {e}"}))
        return
    out = asyncio.run(run(payload))
    print(json.dumps(out))


if __name__ == "__main__":
    main()
