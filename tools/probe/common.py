"""Shared helpers for local probes. Standard library only; reads the key from .env.local."""
import base64, json, os, re, shutil, subprocess, tempfile, time, urllib.error, urllib.request

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = "https://api.anthropic.com/v1"


def api_key():
    path = os.path.join(REPO, ".env.local")
    for line in open(path, encoding="utf-8"):
        m = re.match(r"\s*ANTHROPIC_API_KEY\s*=\s*(.*?)\s*$", line)
        if m:
            return m.group(1).strip().strip('"').strip("'")
    raise SystemExit("ANTHROPIC_API_KEY not found in .env.local")


def post(path, body, headers, timeout=120):
    req = urllib.request.Request(API + path, data=json.dumps(body).encode("utf-8"),
                                 headers={"content-type": "application/json", **headers})
    t = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, json.load(r), round(time.time() - t, 2)
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")[:500], round(time.time() - t, 2)
    except Exception as e:  # network / timeout
        return 0, repr(e)[:500], round(time.time() - t, 2)


def image_size(path):
    """(w, h) via macOS sips; falls back to parsing JPEG SOF."""
    if shutil.which("sips"):
        out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", path], capture_output=True, text=True).stdout
        w = int(re.search(r"pixelWidth: (\d+)", out).group(1)); h = int(re.search(r"pixelHeight: (\d+)", out).group(1))
        return w, h
    data = open(path, "rb").read(); i = 2
    while i < len(data):
        if data[i] != 0xFF: i += 1; continue
        marker = data[i + 1]; seg = int.from_bytes(data[i + 2:i + 4], "big")
        if 0xC0 <= marker <= 0xC3:
            return int.from_bytes(data[i + 7:i + 9], "big"), int.from_bytes(data[i + 5:i + 7], "big")
        i += 2 + seg
    raise ValueError("cannot read size")


def jpeg_b64(path, max_edge=None):
    """Base64 JPEG, optionally resized so the long edge <= max_edge (macOS sips). Returns (b64, (w, h))."""
    src = path
    if max_edge and max(image_size(path)) > max_edge and shutil.which("sips"):
        tmp = tempfile.NamedTemporaryFile(suffix=".jpg", delete=False).name
        subprocess.run(["sips", "-Z", str(max_edge), "-s", "format", "jpeg", path, "--out", tmp], capture_output=True)
        src = tmp
    return base64.b64encode(open(src, "rb").read()).decode(), image_size(src)


def v1_look_system():
    src = open(os.path.join(REPO, "app.js"), encoding="utf-8").read()
    return re.search(r"const LOOK_SYSTEM = `(.*?)`;", src, re.S).group(1)


def first_json(text):
    s = re.sub(r"```(?:json)?", "", text or "")
    a, b = s.find("{"), s.rfind("}")
    return json.loads(s[a:b + 1])
