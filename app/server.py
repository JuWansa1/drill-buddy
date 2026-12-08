"""Drill Buddy server: static pages + JSON API. Standard library only (same shape as the SHEIN O4 server).

Run from the project root:  python run.py   (or: python -m app.server --port 8642)
"""
import argparse, json, mimetypes, os, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

from .ai import pipeline as PL
from .ai.llm import LLM
from .core.rubric import RUBRIC, SOURCES

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXAMPLES = os.path.join(ROOT, "examples")
MAX_BODY = 12 * 1024 * 1024
STATIC_OK = {".html", ".js", ".css", ".png", ".jpg", ".jpeg", ".webp", ".svg", ".ico", ".json", ".webmanifest", ".md"}
SCENARIOS = {"earthquake", "wildfire"}
LLM_ = LLM()


def list_examples():
    out = []
    if not os.path.isdir(EXAMPLES):
        return out
    for name in sorted(os.listdir(EXAMPLES)):
        meta = os.path.join(EXAMPLES, name, "meta.json")
        if os.path.exists(meta):
            with open(meta, encoding="utf-8") as f:
                m = json.load(f)
            m["id"] = name; m["base"] = "examples/%s/" % name
            out.append(m)
    return out


class Handler(BaseHTTPRequestHandler):
    server_version = "DrillBuddy/2"

    def log_message(self, fmt, *args):  # quieter console: one line per API call
        if self.path.startswith("/api/"):
            print("%s %s" % (self.command, fmt % args))

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)

    def _body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n > MAX_BODY:
            raise ValueError("BODY_TOO_LARGE")
        return json.loads(self.rfile.read(n) or b"{}")

    # ── GET ──
    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/health":
            return self._json(200, {"ok": True, "ai": LLM_.available, "model": LLM_.model, "disabled": LLM_.disabled})
        if path == "/api/examples":
            return self._json(200, {"examples": list_examples()})
        if path == "/api/rubric":
            return self._json(200, {"rubric": RUBRIC, "sources": SOURCES})
        rel = "index.html" if path in ("/", "") else path.lstrip("/")
        full = os.path.normpath(os.path.join(ROOT, rel))
        if not full.startswith(ROOT + os.sep) or os.path.splitext(full)[1].lower() not in STATIC_OK \
                or "/." in "/" + rel or rel.startswith(("app/", "tools/", "eval_runs/", "test_photos/", "native/")) \
                or not os.path.isfile(full):
            return self._json(404, {"error": "not_found"})
        ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        if full.endswith(".webmanifest"): ctype = "application/manifest+json"
        with open(full, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype + ("; charset=utf-8" if ctype.startswith(("text/", "application/javascript", "application/json")) else ""))
        self.send_header("Content-Length", str(len(data)))
        self.end_headers(); self.wfile.write(data)

    # ── POST ──
    def do_POST(self):
        path = urlparse(self.path).path
        try:
            b = self._body()
        except ValueError as e:
            return self._json(413 if "LARGE" in str(e) else 400, {"error": str(e) or "bad_json"})
        scenario, lang = b.get("scenario"), "en" if b.get("lang") == "en" else "zh"
        if scenario not in SCENARIOS:
            return self._json(400, {"error": "scenario must be earthquake or wildfire"})
        profile, now = b.get("profile") or {}, float(b.get("now") or time.time())
        if path == "/api/observe":
            if not b.get("image_b64"):
                return self._json(400, {"error": "image_b64 required"})
            obs = PL.observe(b["image_b64"], b.get("media_type") or "image/jpeg", scenario, profile, lang, LLM_)
            obs["legacy"] = PL.to_legacy(obs, lang)
            return self._json(200, obs)
        if path == "/api/drill":
            obs = b.get("observe") or {"objects": [], "scenario": scenario, "image": {"w": 1, "h": 1}}
            return self._json(200, PL.drill(obs, scenario, profile, b.get("weak") or {}, now, lang, LLM_,
                                            b.get("confirmed_ids"), b.get("rejected_ids")))
        if path == "/api/coach":
            if not isinstance(b.get("drill"), dict):
                return self._json(400, {"error": "drill required"})
            return self._json(200, PL.coach(b["drill"], b.get("answers") or [], scenario, profile, b.get("weak") or {}, now, lang, LLM_))
        if path == "/api/merge":
            obs_list = b.get("observations")
            if not isinstance(obs_list, list) or not obs_list:
                return self._json(400, {"error": "observations required"})
            m = PL.merge_observations(obs_list, scenario, profile, lang); m["legacy"] = PL.to_legacy(m, lang)
            return self._json(200, m)
        if path == "/api/relabel":
            obs = b.get("observe")
            if not isinstance(obs, dict):
                return self._json(400, {"error": "observe required"})
            o = PL.relabel(obs, lang); o["legacy"] = PL.to_legacy(o, lang)
            return self._json(200, o)
        if path == "/api/act":
            return self._json(200, PL.act(scenario, profile, lang, LLM_, b.get("image_b64"), b.get("media_type") or "image/jpeg",
                                          b.get("observe")))
        return self._json(404, {"error": "not_found"})


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", 8642)))
    ap.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    a = ap.parse_args(argv)
    print("Drill Buddy  http://%s:%d   AI: %s (%s)" % (a.host, a.port, "on" if LLM_.available else "off — rules/offline mode", LLM_.model))
    ThreadingHTTPServer((a.host, a.port), Handler).serve_forever()


if __name__ == "__main__":
    main()
