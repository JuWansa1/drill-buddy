"""Regenerate the homepage examples with the real model:  python3 tools/run_examples.py [case ...]

For each case: Observer (perception -> rules) and Director, written to examples/<case>/. Each case starts with
"verified": false in meta.json; flip it to true only after a person has checked every item against the photo.
"""
import base64, json, os, shutil, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from app.ai import pipeline as PL
from app.ai.llm import LLM

CASES = {
    "classroom-quake": {"photo": "classroom1.jpg", "scenario": "earthquake", "title": {"zh": "教室 · 地震", "en": "Classroom · earthquake"},
                        "profile": {"space_name": "教室", "area": "UC Berkeley", "pets": [], "mobility": "normal", "car": False}},
    "lecture-quake": {"photo": "classroom2.jpg", "scenario": "earthquake", "title": {"zh": "大教室 · 地震", "en": "Lecture room · earthquake"},
                      "profile": {"space_name": "教室", "area": "UC Berkeley", "pets": [], "mobility": "normal", "car": False}},
    "home-wildfire": {"photo": "home-wildfire.jpg", "scenario": "wildfire", "title": {"zh": "山上的家 · 山火 · 5 只猫", "en": "Hillside home · wildfire · 5 cats"},
                      "profile": {"space_name": "客厅", "area": "Berkeley Hills", "pets": [{"species": "cat", "count": 5}], "mobility": "normal", "car": True}},
    "home-quake": {"photo": "home-wildfire.jpg", "scenario": "earthquake", "title": {"zh": "山上的家 · 地震", "en": "Hillside home · earthquake"},
                   "profile": {"space_name": "客厅", "area": "Berkeley Hills", "pets": [{"species": "cat", "count": 5}], "mobility": "normal", "car": True}},
}


def reuse(name, llm):
    """Re-run rules (and the Director) on the stored perception: no new perception call."""
    c = CASES[name]; out = os.path.join(ROOT, "examples", name)
    with open(os.path.join(out, "observe.zh.json"), encoding="utf-8") as f:
        old = json.load(f)
    old["profile"] = c["profile"]
    for lang in ("zh", "en"):
        obs = PL.relabel(old, lang)
        obs = dict(obs, legacy=PL.to_legacy(obs, lang))
        d = PL.drill(obs, c["scenario"], c["profile"], {}, time.time(), lang, llm)
        for k, v in (("observe", obs), ("drill", d)):
            with open(os.path.join(out, "%s.%s.json" % (k, lang)), "w", encoding="utf-8") as f:
                json.dump(v, f, ensure_ascii=False, indent=1)
        print("%-16s %s rules re-run: protect=%s | %s | drill: %s %s" % (name, lang, obs["protect"]["action_key"],
              obs["protect"]["text"][:60], d["source"], d["drill"]["title"]))


def write_index():
    """examples/index.json — lets a static host (no server) list the examples too."""
    base = os.path.join(ROOT, "examples"); items = []
    for name in sorted(os.listdir(base)):
        mp = os.path.join(base, name, "meta.json")
        if os.path.exists(mp):
            with open(mp, encoding="utf-8") as f:
                m = json.load(f)
            m.update(id=name, base="examples/%s/" % name); items.append(m)
    with open(os.path.join(base, "index.json"), "w", encoding="utf-8") as f:
        json.dump({"examples": items}, f, ensure_ascii=False, indent=1)


def main(names):
    llm = LLM()
    if names and names[0] == "--reuse":
        for name in names[1:] or list(CASES):
            reuse(name, llm)
        write_index(); print("done → examples/"); return
    if not llm.available:
        raise SystemExit("ANTHROPIC_API_KEY not set in .env.local")
    for name in names or list(CASES):
        c = CASES[name]; out = os.path.join(ROOT, "examples", name); os.makedirs(out, exist_ok=True)
        src = os.path.join(ROOT, "test_photos", c["photo"])
        img = base64.b64encode(open(src, "rb").read()).decode()
        t = time.time()
        res = {}
        obs_zh = PL.observe(img, "image/jpeg", c["scenario"], c["profile"], "zh", llm)
        if obs_zh["source"] != "ai":
            print(name, "observe failed:", obs_zh["warnings"], obs_zh["trace"][-1:] if obs_zh["trace"] else ""); continue
        for lang in ("zh", "en"):
            obs = obs_zh if lang == "zh" else PL.relabel(obs_zh, "en")  # one perception, rules in each language
            d = PL.drill(obs, c["scenario"], c["profile"], {}, time.time(), lang, llm)
            obs = dict(obs, legacy=PL.to_legacy(obs, lang))
            res[lang] = {"observe": obs, "drill": d}
            print("%-16s %s observe %.0fs: %d objects, %d hazards, exits=%s, protect=%s, pets=%d | drill: %s %s" % (
                name, lang, obs["ms"] / 1000, len(obs["objects"]), len(obs["hazards"]), [e["label"] for e in obs["exits"]],
                obs["protect"]["action_key"], len(obs["pets"]["seen"]), d["source"], d["drill"]["title"]))
        if len(res) < 2:
            continue
        shutil.copyfile(src, os.path.join(out, "photo.jpg"))
        for lang, r in res.items():
            for k, v in r.items():
                with open(os.path.join(out, "%s.%s.json" % (k, lang)), "w", encoding="utf-8") as f:
                    json.dump(v, f, ensure_ascii=False, indent=1)
        meta = {"title": c["title"], "scenario": c["scenario"], "profile": c["profile"], "model": llm.model,
                "generated": time.strftime("%Y-%m-%d %H:%M"), "seconds": round(time.time() - t), "verified": False}
        with open(os.path.join(out, "meta.json"), "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=1)
    write_index()
    print("done → examples/")


if __name__ == "__main__":
    main(sys.argv[1:])
