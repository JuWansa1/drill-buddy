"""The four agents as flows. Who does what (see docs/ALGO_SPEC.md §2):

  Observer  perception ............ AI  (objects + pixel boxes, structured output)
            cleaning .............. code (re-asked once with the exact errors)
            hazards/exits/protect . code (app/core/rules.py)
  Director  script ................ AI  (only confirmed objects; re-asked once with errors; else rule template)
  Coach     facts ................. code (score, results, weak schedule)   text ... AI
  Commander rule card ............. code (0 s)   AI enhancement only if valid within 8 s
"""
import base64, json, struct, time

from ..core import rules as R, validate as V, weak as K
from ..core.geometry import fit_to_tier
from ..core.rubric import REASON_TEXT, rubric, rule_ids
from . import prompts as P
from .cards import rule_card, template_drill
from .llm import AIError


def _step(trace, step, t0, **kw):
    trace.append(dict(step=step, ms=int((time.time() - t0) * 1000), **kw))


def image_dims(data):
    """(w, h) of a JPEG or PNG from bytes."""
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return struct.unpack(">II", data[16:24])
    i = 2
    while i < len(data) - 9:
        if data[i] != 0xFF:
            i += 1; continue
        marker = data[i + 1]
        if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
            i += 2; continue
        seg = struct.unpack(">H", data[i + 2:i + 4])[0]
        if 0xC0 <= marker <= 0xCF and marker not in (0xC4, 0xC8, 0xCC):
            h, w = struct.unpack(">HH", data[i + 5:i + 9]); return w, h
        i += 2 + seg
    raise ValueError("unsupported image")


def offline_observe(reason, scenario, profile, W=0, H=0, trace=None, lang="zh"):
    """Honest failure: no objects at all, the reason in warnings. The UI says '未识别' and offers manual marking."""
    a = R.analyze([], {"seating": "none", "space_type": "other"}, scenario, profile, W or 1, H or 1, lang)
    return {"version": 2, "source": "offline", "scenario": scenario, "image": {"w": W, "h": H},
            "scene": {}, "objects": [], "hazards": [], "exits": [], "protect": a["protect"],
            "pets": a["pets"], "needs_confirmation": [], "warnings": [reason],
            "profile": a["profile"], "trace": trace or []}


# ── Observer ─────────────────────────────────────────────────────────────────
def observe(image_b64, media_type, scenario, profile, lang, llm, mode="train"):
    trace, t0 = [], time.time()
    try:
        W, H = image_dims(base64.b64decode(image_b64))
    except Exception:
        return offline_observe("IMAGE_UNREADABLE", scenario, profile, trace=trace, lang=lang)
    if fit_to_tier(W, H) != (W, H):  # the client must pre-resize so boxes map 1:1
        return offline_observe("IMAGE_TOO_LARGE:%dx%d" % fit_to_tier(W, H), scenario, profile, W, H, trace, lang)
    if not llm or not llm.available:
        return offline_observe("AI_UNAVAILABLE", scenario, profile, W, H, trace, lang)
    system = P.PERCEPTION_SYSTEM + (P.PERCEPTION_ACT_ADDENDUM if mode == "act" else "")
    image = {"type": "image", "source": {"type": "base64", "media_type": media_type, "data": image_b64}}
    errors, v = None, None
    try:
        for attempt in range(2):
            t1 = time.time()
            raw = llm.json_call(system, [image, {"type": "text", "text": P.perception_user_text(W, H, errors)}],
                                P.PERCEPTION_SCHEMA, "observe.perception", trace,
                                max_tokens=3000 if mode == "act" else 10000, timeout=8 if mode == "act" else 90)
            v = V.validate_perception(raw, W, H)
            _step(trace, "observe.validate", t1, ok=v["ok"], objects=len(v["objects"]),
                  dropped=[w["code"] for w in v["warnings"]], errors=[e["code"] for e in v["errors"]])
            if v["ok"]:
                break
            errors = json.dumps(v["errors"], ensure_ascii=False)
        if not v["ok"]:
            return offline_observe("PERCEPTION_INVALID", scenario, profile, W, H, trace, lang)
    except AIError as e:
        return offline_observe("AI_" + e.kind.upper(), scenario, profile, W, H, trace, lang)
    for o in v["objects"]:
        o["photo"], o["_wh"] = 0, [W, H]
    t2 = time.time()
    a = R.analyze(v["objects"], v["scene"], scenario, profile, W, H, lang)
    _step(trace, "observe.rules", t2, hazards=len(a["hazards"]), exits=len(a["exits"]),
          protect=a["protect"]["action_key"], pets_seen=len(a["pets"]["seen"]))
    return {"version": 2, "source": "ai", "model": llm.model, "scenario": scenario, "image": {"w": W, "h": H},
            "photos": [{"w": W, "h": H, "scene": v["scene"]}],
            "scene": v["scene"], "objects": v["objects"], **{k: a[k] for k in ("hazards", "exits", "protect", "pets",
            "needs_confirmation", "warnings", "profile", "hint")}, "trace": trace, "ms": int((time.time() - t0) * 1000)}


def relabel(obs, lang):
    """Same perception, rules re-run in another language (labels come from label / label_en). No model call."""
    if obs.get("source") != "ai":
        return offline_observe(obs["warnings"][0] if obs.get("warnings") else "AI_UNAVAILABLE", obs["scenario"],
                               obs.get("profile") or {}, obs["image"]["w"], obs["image"]["h"], obs.get("trace"), lang)
    objs = [dict(o) for o in obs["objects"]]
    a = R.analyze(objs, obs["scene"], obs["scenario"], obs.get("profile") or {}, obs["image"]["w"], obs["image"]["h"], lang)
    return dict(obs, objects=objs, **{k: a[k] for k in ("hazards", "exits", "protect", "pets", "needs_confirmation", "warnings", "hint")})


_SEAT_RANK = {"none": 0, "loose_chairs": 1, "sofa_or_bed": 2, "tablet_arm_chairs": 3, "fixed_rows": 3}
_CROWD_RANK = {"none": 0, "few": 1, "many": 2}


def merge_observations(observations, scenario, profile, lang="zh"):
    """Several photos of one space -> one space model. Objects keep their photo index; the rules run on the union.
    The same thing seen in two photos (same kind + same label) is merged, keeping the more confident sighting —
    an approximation, there is no 3D reconstruction."""
    ok = [o for o in observations if o.get("source") == "ai"]
    if not ok:
        return observations[-1] if observations else offline_observe("AI_UNAVAILABLE", scenario, profile, lang=lang)
    objs, photos, seen = [], [], {}
    for i, obs in enumerate(observations):
        photos.append({"w": obs["image"]["w"], "h": obs["image"]["h"], "scene": obs.get("scene") or {}, "source": obs.get("source")})
        if obs.get("source") != "ai":
            continue
        for o in obs["objects"]:
            o = dict(o, photo=i, _wh=[obs["image"]["w"], obs["image"]["h"]])
            o["id"] = "p%d_%s" % (i + 1, str(o["id"]).split("_", 1)[-1] if str(o["id"]).startswith("p") and "_" in str(o["id"]) else o["id"])
            key = (o["kind"], R.short_label(o["label"]))
            j = seen.get(key)
            # same kind + same name seen in an EARLIER photo -> one object (pets are never merged: see rules.find_pets)
            if o["kind"] != "pet" and j is not None and objs[j]["photo"] != i:
                if o["confidence"] > objs[j]["confidence"]:
                    objs[j] = o
                continue
            seen.setdefault(key, len(objs)); objs.append(o)
    scenes = [obs.get("scene") or {} for obs in ok]
    scene = dict(scenes[0])
    scene["seating"] = max((sc.get("seating", "none") for sc in scenes), key=lambda x: _SEAT_RANK.get(x, 0))
    scene["crowd"] = max((sc.get("crowd", "none") for sc in scenes), key=lambda x: _CROWD_RANK.get(x, 0))
    scene["image_quality"] = scenes[-1].get("image_quality", "ok")  # hint about the latest shot only
    W, H = ok[0]["image"]["w"], ok[0]["image"]["h"]
    a = R.analyze(objs, scene, scenario, profile, W, H, lang)
    trace = [t for obs in observations for t in obs.get("trace", [])]
    return {"version": 2, "source": "ai", "model": ok[0].get("model"), "scenario": scenario, "image": {"w": W, "h": H},
            "photos": photos, "scene": scene, "objects": objs,
            **{k: a[k] for k in ("hazards", "exits", "protect", "pets", "needs_confirmation", "warnings", "profile", "hint")},
            "trace": trace}


def apply_confirmation(obs, confirmed_ids=None, rejected_ids=None, lang="zh"):
    """Keep objects the user confirmed, or that were confident enough; drop rejected ones; re-run the rules."""
    confirmed, rejected = set(confirmed_ids or []), set(rejected_ids or [])
    objs = [dict(o) for o in obs.get("objects", []) if o["id"] not in rejected
            and (o["id"] in confirmed or o["confidence"] >= R.CONF_CONFIRM)]
    W, H = obs["image"]["w"] or 1, obs["image"]["h"] or 1
    a = R.analyze(objs, obs.get("scene") or {}, obs["scenario"], obs.get("profile") or {}, W, H, lang)
    return objs, a


def to_legacy(obs, lang="zh"):
    """v2 Observe result -> the v1 UI shape {hazards, safe_spots, exits, pet_hide_spots} (grid = primary cell)."""
    by = {o["id"]: o for o in obs.get("objects", [])}
    lab = lambda i: R.label_of(by[i], lang) if i in by else ""
    cell = lambda i: by[i]["primary_cell"] if i in by else 5
    reason = lambda h: "；".join(REASON_TEXT[r]["en" if lang == "en" else "zh"] for r in h["reasons"])
    p = obs.get("protect") or {}
    safe = [{"name": lab(p["target_object_id"]) if p.get("target_object_id") else p.get("text", ""),
             "grid": cell(p["target_object_id"]) if p.get("target_object_id") else 5, "why": p.get("text", "")}]
    return {"space_type": (obs.get("scene") or {}).get("space_type", ""), "summary": (obs.get("scene") or {}).get("summary", ""),
            "hazards": [{"name": lab(h["object_id"]), "grid": cell(h["object_id"]), "cells": h["cells"], "risk": h["risk"],
                         "reason": reason(h), "object_id": h["object_id"]} for h in obs.get("hazards", [])],
            "safe_spots": safe,
            "exits": [{"name": lab(e["object_id"]), "grid": cell(e["object_id"]), "cells": e["cells"],
                       "object_id": e["object_id"], "confirmed": e["confirmed"]} for e in obs.get("exits", [])],
            "pet_hide_spots": [{"name": lab(h["object_id"]), "grid": cell(h["object_id"])} for h in (obs.get("pets") or {}).get("hide_spots", [])]}


# ── Director ─────────────────────────────────────────────────────────────────
def drill(obs, scenario, profile, weak_state, now, lang, llm, confirmed_ids=None, rejected_ids=None):
    trace = []
    objs, a = apply_confirmation(obs, confirmed_ids, rejected_ids, lang) if obs.get("objects") else (
        [], R.analyze([], {}, scenario, profile, 1, 1, lang))
    by = {o["id"]: o for o in objs}
    due = K.due_weak(weak_state or {}, now)
    payload = {
        "scenario": scenario, "profile": a["profile"],
        "objects": [{"id": o["id"], "label": R.label_of(o, lang), "kind": o["kind"]} for o in objs],
        "hazards": [{"object_id": h["object_id"], "risk": h["risk"], "reasons": h["reasons"]} for h in a["hazards"]],
        "exits": [e["object_id"] for e in a["exits"]], "protect": {"action_key": a["protect"]["action_key"], "text": a["protect"]["text"]},
        "pets": {"expected": a["pets"]["expected"], "hide_spots": [h["object_id"] for h in a["pets"]["hide_spots"]]},
        "rubric": rubric(scenario, lang), "weak_rules": due,
    }
    out, source, errors = None, "rules", None
    if llm and llm.available:
        try:
            for attempt in range(2):
                t1 = time.time()
                text = json.dumps(payload, ensure_ascii=False) + "\n" + P.lang_line(lang)
                if errors:
                    text += "\n上一次的剧本没有通过校验，错误如下，请修正后重新输出：" + json.dumps(errors, ensure_ascii=False)
                d = llm.json_call(P.DIRECTOR_SYSTEM, [{"type": "text", "text": text}], P.DRILL_SCHEMA, "director", trace,
                                  max_tokens=4000, timeout=60)
                errors = V.validate_drill(d, set(by), rule_ids(scenario))
                _step(trace, "director.validate", t1, ok=not errors, errors=[e["code"] for e in errors])
                if not errors:
                    out, source = d, "ai"; break
        except AIError as e:
            trace.append({"step": "director.error", "error": e.kind})
    if out is None:
        out = template_drill(a, objs, scenario, lang)
        trace.append({"step": "director.template", "reason": "AI unavailable or invalid twice"})
    for act in out["acts"]:  # focus grid computed by code from the referenced object
        ref = next((r for r in act.get("ref_object_ids") or [] if r in by), None)
        act["focus_grid"] = by[ref]["primary_cell"] if ref else 5
        act["focus_photo"] = by[ref].get("photo", 0) if ref else 0
    return {"source": source, "drill": out, "weak_due": due, "protect": a["protect"], "trace": trace}


# ── Coach ────────────────────────────────────────────────────────────────────
def coach(drill_doc, answers, scenario, profile, weak_state, now, lang, llm):
    trace, prof = [], R.parse_profile(profile)
    acts = {a["id"]: a for a in drill_doc["acts"]}
    facts, outcomes = [], []
    for ans in answers or []:
        act = acts.get(ans.get("act"))
        if not act: continue
        right = next(o for o in act["options"] if o.get("correct"))
        chosen = next((o for o in act["options"] if o["id"] == ans.get("choice")), None)
        result = "timeout" if chosen is None else ("correct" if chosen.get("correct") else "wrong")
        facts.append({"act": act["id"], "result": result, "rule_id": right["rule_id"], "chosen": chosen["text"] if chosen else None,
                      "right_action": right["text"], "feedback": (chosen or right).get("feedback", "")})
        outcomes.append({"rule_id": right["rule_id"], "correct": result == "correct"})
    score = K.score_drill(facts)
    new_state = K.update_weak(weak_state or {}, outcomes, now)
    missed = []
    for f in facts:
        if f["result"] != "correct" and f["rule_id"] not in missed: missed.append(f["rule_id"])
    if scenario == "wildfire" and prof["pet_count"] and any(f["act"] == 2 and f["result"] != "correct" for f in facts):
        missed = ["WF1"] + [m for m in missed if m != "WF1"]
    text, source = None, "rules"
    if llm and llm.available:
        try:
            msg = json.dumps({"scenario": scenario, "profile": prof, "facts": facts, "score": score, "weak_rules": missed,
                              "rubric": rubric(scenario, lang)}, ensure_ascii=False) + "\n" + P.lang_line(lang)
            text = llm.json_call(P.COACH_SYSTEM, [{"type": "text", "text": msg}], P.COACH_SCHEMA, "coach", trace, max_tokens=3000, timeout=60)
            source = "ai"
        except AIError as e:
            trace.append({"step": "coach.error", "error": e.kind})
    why = {r["act"]: r for r in (text or {}).get("acts_review", [])}
    review = [dict(f, why=why.get(f["act"], {}).get("why") or f["feedback"],
                   right_action=why.get(f["act"], {}).get("right_action") or f["right_action"]) for f in facts]
    hi, mid = (lang == "en") and ("Solid — you'd make it out.", "Mostly right. Drill the misses.") or ("稳住了，你能活下来。", "大体对，把错的那几步再练一遍。")
    low = "Run it again — these are the steps that matter." if lang == "en" else "再来一次，这几步就是关键。"
    return {"source": source, "score": score, "headline": (text or {}).get("headline") or (hi if score >= 90 else mid if score >= 60 else low),
            "acts_review": review, "weak_rules": missed, "weak_state": new_state,
            "next_drill": (text or {}).get("next_drill") or "", "household_plan": (text or {}).get("household_plan"), "trace": trace}


# ── Commander ────────────────────────────────────────────────────────────────
def act(scenario, profile, lang, llm, image_b64=None, media_type="image/jpeg", observed=None):
    """Returns the rule card plus, if possible within the budget, a validated AI card. The client shows its own
    offline card at 0 s and swaps in whatever comes back here."""
    trace, t0 = [], time.time()
    analysis = None
    if observed and observed.get("objects"):
        _, analysis = apply_confirmation(observed, lang=lang)
    elif image_b64:
        o = observe(image_b64, media_type, scenario, profile, lang, llm, mode="act")
        trace += o["trace"]
        if o["source"] == "ai":
            analysis = {k: o[k] for k in ("hazards", "exits", "protect", "pets", "profile")}
    if analysis is None:
        analysis = R.analyze([], {}, scenario, profile, 1, 1, lang)
    analysis["profile"] = R.parse_profile(profile)  # this request's profile wins (car, pets, mobility)
    card, source = rule_card(scenario, analysis, profile, lang), "rules"
    remaining = 8 - (time.time() - t0)
    if llm and llm.available and remaining > 2:
        try:
            msg = json.dumps({"scenario": scenario, "profile": analysis["profile"],
                              "observed": {"exits": [e["label"] for e in analysis["exits"]],
                                           "avoid": analysis["protect"].get("avoid"), "protect": analysis["protect"].get("text"),
                                           "pet_hide_spots": [h["label"] for h in analysis["pets"]["hide_spots"]]},
                              "rubric": rubric(scenario, lang)}, ensure_ascii=False) + "\n" + P.lang_line(lang)
            c = llm.json_call(P.COMMANDER_SYSTEM, [{"type": "text", "text": msg}], P.ACT_SCHEMA, "commander", trace,
                              max_tokens=800, timeout=remaining)
            errs = V.validate_act(c, rule_ids(scenario))
            trace.append({"step": "commander.validate", "ok": not errs, "errors": [e["code"] for e in errs]})
            if not errs:
                card, source = c, "ai"
        except AIError as e:
            trace.append({"step": "commander.error", "error": e.kind})
    return {"source": source, "card": card, "rule_card": rule_card(scenario, analysis, profile, lang),
            "ms": int((time.time() - t0) * 1000), "trace": trace}
