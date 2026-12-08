"""Anthropic Messages API client, standard library only. Structured outputs via output_config.format (json_schema).

Every call is appended to `trace` as {purpose, model, ms, status, input_tokens, output_tokens, error?}. Failures raise
AIError with a kind; nothing is swallowed.
"""
import json, os, re, time, urllib.error, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API_URL = os.environ.get("ANTHROPIC_BASE_URL", "https://api.anthropic.com/v1").rstrip("/") + "/messages"


def load_env_file(path=os.path.join(ROOT, ".env.local")):
    """KEY=VALUE lines into os.environ without overriding variables already set."""
    if not os.path.exists(path):
        return
    with open(path, encoding="utf-8") as f:
        for line in f:
            m = re.match(r"\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$", line)
            if m and m.group(1) not in os.environ:
                os.environ[m.group(1)] = m.group(2).strip().strip('"').strip("'")


class AIError(Exception):
    """kind: no_key | auth | bad_request | rate_limit | overloaded | server | timeout | network | truncated | refusal | parse"""

    def __init__(self, kind, message="", status=None):
        super().__init__("%s: %s" % (kind, message)); self.kind, self.status, self.message = kind, status, message

    @property
    def retryable(self):
        return self.kind in ("rate_limit", "overloaded", "server", "timeout", "network")


def _kind_for(status):
    if status in (401, 403): return "auth"
    if status == 429: return "rate_limit"
    if status == 529: return "overloaded"
    if status >= 500: return "server"
    return "bad_request"


class LLM(object):
    def __init__(self, model=None, key=None):
        load_env_file()
        self.key = key if key is not None else os.environ.get("ANTHROPIC_API_KEY", "")
        self.model = model or os.environ.get("DB_MODEL") or "claude-sonnet-5-5"
        self.disabled = ""

    @property
    def available(self):
        return bool(self.key) and not self.disabled

    def json_call(self, system, content, schema, purpose, trace, max_tokens=4096, timeout=60, retry_delay=0.8):
        if not self.key:
            raise AIError("no_key", "ANTHROPIC_API_KEY is not set")
        if self.disabled:
            raise AIError("auth", self.disabled)
        body = {"model": self.model, "max_tokens": max_tokens, "system": system,
                "messages": [{"role": "user", "content": content}],
                "output_config": {"format": {"type": "json_schema", "schema": schema}}}
        data = json.dumps(body).encode("utf-8")
        last = None
        for attempt in range(2):
            t0 = time.time(); rec = {"purpose": purpose, "model": self.model, "attempt": attempt + 1}
            try:
                req = urllib.request.Request(API_URL, data=data, headers={
                    "content-type": "application/json", "x-api-key": self.key, "anthropic-version": "2023-06-01"})
                with urllib.request.urlopen(req, timeout=timeout) as r:
                    resp = json.load(r)
                rec.update(ms=int((time.time() - t0) * 1000), status=200,
                           input_tokens=(resp.get("usage") or {}).get("input_tokens"),
                           output_tokens=(resp.get("usage") or {}).get("output_tokens"))
                stop = resp.get("stop_reason")
                if stop == "max_tokens":
                    raise AIError("truncated", "hit max_tokens=%d" % max_tokens, 200)
                if stop == "refusal":
                    raise AIError("refusal", "model refused", 200)
                text = "".join(c.get("text", "") for c in resp.get("content", []) if c.get("type") == "text")
                try:
                    out = json.loads(text)
                except ValueError as e:
                    raise AIError("parse", "%s: %s" % (e, text[:200]), 200)
                trace.append(rec)
                return out
            except urllib.error.HTTPError as e:
                detail = e.read().decode("utf-8", "replace")[:400]
                last = AIError(_kind_for(e.code), detail, e.code)
            except AIError as e:
                last = e
            except Exception as e:  # timeout, DNS, connection reset
                kind = "timeout" if "timed out" in str(e).lower() else "network"
                last = AIError(kind, repr(e)[:300])
            rec.update(ms=int((time.time() - t0) * 1000), status=last.status, error=last.kind, detail=last.message[:200])
            trace.append(rec)
            if last.kind == "auth":
                self.disabled = "API key rejected (401/403)"
            if not last.retryable or attempt == 1:
                raise last
            time.sleep(retry_delay)
        raise last
