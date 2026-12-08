"""Code-side checks on everything the model returns. Nothing from the model is trusted unchecked."""
import math

from . import taxonomy as T
from .geometry import area_ratio, clamp_box, iou


def _enum(v, allowed, default):
    v = str(v or "").strip().lower()
    return v if v in allowed else default


def validate_perception(raw, W, H):
    """-> {ok, objects, scene, warnings:[{code,id?}], errors:[{code}]}. Drops bad items instead of rejecting all."""
    res = {"ok": False, "objects": [], "scene": {}, "warnings": [], "errors": []}
    if not isinstance(raw, dict):
        res["errors"].append({"code": "NOT_OBJECT"}); return res
    objs = raw.get("objects")
    if not isinstance(objs, list):
        res["errors"].append({"code": "NO_OBJECTS_ARRAY"}); return res
    res["scene"] = {
        "space_type": _enum(raw.get("space_type"), T.SPACE_TYPES, "other"),
        "summary": str(raw.get("summary") or "")[:300],
        "summary_en": str(raw.get("summary_en") or "")[:300],
        "crowd": _enum(raw.get("crowd"), T.CROWD, "none"),
        "seating": _enum(raw.get("seating"), T.SEATING, "none"),
        "image_quality": _enum(raw.get("image_quality"), T.IMAGE_QUALITY, "ok"),
    }
    cleaned, seen_ids = [], set()
    for i, o in enumerate(objs):
        if not isinstance(o, dict):
            res["warnings"].append({"code": "NOT_OBJECT", "id": str(i)}); continue
        oid = str(o.get("id") or "").strip()
        kind = _enum(o.get("kind"), T.KINDS, None)
        if kind is None:
            res["warnings"].append({"code": "UNKNOWN_KIND", "id": oid}); kind = "other"
        b = o.get("bbox")
        if not (isinstance(b, list) and len(b) == 4 and all(isinstance(x, (int, float)) and math.isfinite(x) for x in b)):
            res["warnings"].append({"code": "BOX_INVALID", "id": oid}); continue
        if min(b[0], b[2]) < -0.02 * W or max(b[0], b[2]) > 1.02 * W or min(b[1], b[3]) < -0.02 * H or max(b[1], b[3]) > 1.02 * H:
            res["warnings"].append({"code": "BOX_OUT_OF_RANGE", "id": oid}); continue
        b = clamp_box([float(x) for x in b], W, H)
        if b[0] >= b[2] or b[1] >= b[3]:
            res["warnings"].append({"code": "BOX_INVALID", "id": oid}); continue
        if area_ratio(b, W, H) < 0.0005:
            res["warnings"].append({"code": "BOX_TOO_SMALL", "id": oid}); continue
        a = o.get("attrs") if isinstance(o.get("attrs"), dict) else {}
        attrs = {k: bool(a.get(k)) if isinstance(a.get(k), bool) else False for k in T.ATTR_BOOL}
        attrs.update({k: _enum(a.get(k), T.TRI, "unknown") for k in T.ATTR_TRI})
        conf = o.get("confidence")
        conf = min(1.0, max(0.0, float(conf))) if isinstance(conf, (int, float)) and math.isfinite(conf) else 0.5
        label = str(o.get("label") or "").strip() or kind
        cleaned.append({"id": oid, "label": label[:60], "label_en": str(o.get("label_en") or "")[:60] or label[:60],
                        "note": str(o.get("note") or "")[:120], "kind": kind,
                        "material": _enum(o.get("material"), T.MATERIALS, "unknown"),
                        "bbox": [round(x, 1) for x in b], "confidence": round(conf, 2), "attrs": attrs})
    # ids: unique, non-empty
    for i, o in enumerate(cleaned):
        if not o["id"] or o["id"] in seen_ids:
            o["id"] = "o%d" % (i + 1)
            while o["id"] in seen_ids: o["id"] += "_"
        seen_ids.add(o["id"])
    # duplicates: same kind and IoU >= 0.6 -> keep the more confident
    kept = []
    for o in sorted(cleaned, key=lambda x: -x["confidence"]):
        if any(k["kind"] == o["kind"] and iou(k["bbox"], o["bbox"]) >= 0.6 for k in kept):
            res["warnings"].append({"code": "DUPLICATE", "id": o["id"]}); continue
        kept.append(o)
    order = {o["id"]: i for i, o in enumerate(cleaned)}
    res["objects"] = sorted(kept, key=lambda o: order[o["id"]])
    if objs and not res["objects"]:
        res["errors"].append({"code": "ALL_OBJECTS_INVALID"}); return res
    res["ok"] = True
    return res


def validate_drill(drill, object_ids, rule_ids, acts=3, protect_key=None):
    """-> list of {code, act?, option?}. Empty list = valid."""
    errs = []
    if not isinstance(drill, dict) or not isinstance(drill.get("acts"), list):
        return [{"code": "ACT_COUNT"}]
    if len(drill["acts"]) != acts:
        errs.append({"code": "ACT_COUNT"})
    for ai, act in enumerate(drill["acts"], 1):
        if not isinstance(act, dict):
            errs.append({"code": "TEXT_EMPTY", "act": ai}); continue
        if not str(act.get("narration") or "").strip():
            errs.append({"code": "TEXT_EMPTY", "act": ai})
        t = act.get("timer")
        if not isinstance(t, (int, float)) or not 3 <= t <= 20:
            errs.append({"code": "TIMER_RANGE", "act": ai})
        for r in act.get("ref_object_ids") or []:
            if r not in object_ids:
                errs.append({"code": "REF_UNKNOWN", "act": ai, "ref": r})
        opts = act.get("options")
        if not isinstance(opts, list) or len(opts) != 3:
            errs.append({"code": "OPTION_COUNT", "act": ai}); continue
        if sum(1 for o in opts if isinstance(o, dict) and o.get("correct") is True) != 1:
            errs.append({"code": "CORRECT_COUNT", "act": ai})
        ids = [str(o.get("id")) for o in opts if isinstance(o, dict)]
        if len(set(ids)) != len(ids):
            errs.append({"code": "OPTION_ID_DUP", "act": ai})
        elif sorted(ids) != ["A", "B", "C"]:
            errs.append({"code": "OPTION_ID_SET", "act": ai})
        for o in opts:
            if not isinstance(o, dict): continue
            if o.get("rule_id") not in rule_ids:
                errs.append({"code": "RULE_UNKNOWN", "act": ai, "option": o.get("id")})
            if not str(o.get("text") or "").strip():
                errs.append({"code": "TEXT_EMPTY", "act": ai, "option": o.get("id")})
        if ai == 1 and protect_key:
            right = next((o for o in opts if isinstance(o, dict) and o.get("correct") is True), None)
            if right is not None and right.get("action_key") not in (None, protect_key):
                errs.append({"code": "PROTECT_MISMATCH", "act": ai})
    return errs


def validate_act(card, rule_ids):
    errs = []
    steps = card.get("steps") if isinstance(card, dict) else None
    if not isinstance(steps, list) or len(steps) != 3:
        return [{"code": "STEP_COUNT"}]
    for i, s in enumerate(steps, 1):
        if not isinstance(s, dict) or not str(s.get("text") or "").strip():
            errs.append({"code": "TEXT_EMPTY", "step": i}); continue
        if s.get("rule_id") not in rule_ids:
            errs.append({"code": "RULE_UNKNOWN", "step": i})
    return errs
