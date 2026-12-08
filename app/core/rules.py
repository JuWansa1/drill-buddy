"""Observer rules: perception objects -> hazards, exits, protective action, avoid-list, pets.

Deterministic and explainable: every conclusion carries rule ids and reason keys. No model calls here.
"""
import re

from . import taxonomy as T
from .geometry import area_ratio, box_to_cells, primary_cell
from .rubric import ACTIONS, AVOID_TEMPLATES

CONF_CONFIRM = 0.6
RISK_ORDER = {"low": 0, "mid": 1, "high": 2}
MOBILITY = {"normal", "cane", "walker", "wheelchair"}
_PET_WORDS = [("cat", r"猫|cats?|kitt(?:y|ies|en)s?"), ("dog", r"狗|dogs?|pupp(?:y|ies)"),
              ("bird", r"鸟|birds?"), ("rabbit", r"兔|rabbits?|bunn(?:y|ies)")]
_CN_NUM = {"一": 1, "两": 2, "二": 2, "三": 3, "四": 4, "五": 5, "六": 6, "七": 7, "八": 8, "九": 9, "十": 10}


# ── profile ──────────────────────────────────────────────────────────────────
def _parse_pets_text(text):
    """'5只猫' / '两只猫一只狗' / '2 cats, 1 dog' -> [{species,count}]; unparseable -> []."""
    out, text = [], str(text or "").strip()
    if not text or text.lower() in {"无", "没有", "none", "no", "0"}:
        return out
    for species, pat in _PET_WORDS:
        for m in re.finditer(r"(\d+|[一两二三四五六七八九十])\s*(?:只|条|个)?\s*(?:" + pat + ")", text, re.I):
            n = m.group(1)
            out.append({"species": species, "count": int(n) if n.isdigit() else _CN_NUM[n], "names": []})
    return out


def parse_profile(p):
    p = dict(p or {})
    pets = p.get("pets")
    if isinstance(pets, list):
        pets = [{"species": str(x.get("species") or "pet"), "count": max(0, int(x.get("count") or 0)),
                 "names": [str(n) for n in (x.get("names") or [])]} for x in pets if isinstance(x, dict)]
        pets = [x for x in pets if x["count"] > 0]
    else:
        pets = _parse_pets_text(pets)
    mobility = p.get("mobility") if p.get("mobility") in MOBILITY else "normal"
    car = p.get("car")
    car = car if isinstance(car, bool) else str(car or "").strip() in {"有车", "yes", "true", "1", "car"}
    return {"space_name": str(p.get("space_name") or ""), "area": str(p.get("area") or ""), "pets": pets,
            "pet_count": sum(x["count"] for x in pets), "mobility": mobility, "car": car}


# ── multi-photo helpers ──────────────────────────────────────────────────────
def _dims(o, W, H):
    wh = o.get("_wh")
    return (wh[0], wh[1]) if wh else (W, H)


def _ph(o):
    return o.get("photo", 0)


# ── hazards ──────────────────────────────────────────────────────────────────
_GLASS_WORD = re.compile(r"玻璃|glass", re.I)


def is_glass(o):
    """Glass by material, or a door/window whose label says glass (wood-framed glass doors often come back as 'mixed')."""
    return o["material"] == "glass" or (o["kind"] in {"door", "window"} and bool(_GLASS_WORD.search(o["label"])))


def _hits_earthquake(o, ar):
    k, a = o["kind"], o["attrs"]
    hits = []
    if (k == "window" or is_glass(o)) and k not in T.NOT_GLASS_HAZARD:
        hits.append(("high" if k in {"door", "window"} or ar >= 0.05 else "mid", "EQ2", "glass"))
    if k in T.OVERHEAD_HIGH_KINDS:
        hits.append(("high", "EQ2", "overhead"))
    elif k in T.OVERHEAD_MID_KINDS or (a["overhead"] and k not in {"window", "blinds", "curtain", "other"}):
        hits.append(("mid", "EQ2", "overhead"))
    if k in T.TOPPLE_KINDS and a["anchored"] != "yes":
        hits.append(("high" if a["tall"] else "mid", "EQ2", "topple"))
    if a["wall_mounted"] and k in T.WALL_KINDS:
        hits.append(("mid", "EQ2", "wall_mounted"))
    if k == "other" and a["wall_mounted"] and a["overhead"]:
        hits.append(("mid", "EQ2", "high_shelf"))
    if a["heat_or_flame"] or k in T.FIRE_KINDS:
        hits.append(("mid", None, "fire_source"))
    if a["blocks_path"] and k not in {"tablet_arm_chair", "chair"}:
        hits.append(("mid", "EQ4", "blocks_path"))
    if k in T.TRIP_KINDS and not (a["overhead"] or a["wall_mounted"]):
        hits.append(("low", None, "trip"))
    return hits


def _hits_wildfire(o, ar):
    k, a = o["kind"], o["attrs"]
    hits = []
    if k == "window" or (k == "door" and is_glass(o)):
        hits.append(("high", "WF10", "glass_heat"))
    if k in T.SOFT_KINDS or a["flammable_soft"]:
        hits.append(("mid", "WF10", "flammable"))
    if a["heat_or_flame"] or k in T.FIRE_KINDS:
        hits.append(("mid", None, "fire_source"))
    if a["blocks_path"] and k not in {"tablet_arm_chair", "chair"}:
        hits.append(("high", "WF8", "blocks_path"))
    if k in T.TRIP_KINDS and not (a["overhead"] or a["wall_mounted"]):
        hits.append(("low", None, "trip"))
    return hits


def assess_hazards(objects, scenario, W, H):
    out = []
    for o in objects:
        if o["kind"] == "pet":
            continue
        ar = area_ratio(o["bbox"], *_dims(o, W, H))
        hits = (_hits_earthquake if scenario == "earthquake" else _hits_wildfire)(o, ar)
        if not hits:
            continue
        risk = max((h[0] for h in hits), key=RISK_ORDER.get)
        rule_ids, reasons = [], []
        for _, rid, reason in hits:
            if rid and rid not in rule_ids: rule_ids.append(rid)
            if reason not in reasons: reasons.append(reason)
        out.append({"object_id": o["id"], "label": o["label"], "label_en": o.get("label_en", o["label"]), "kind": o["kind"], "risk": risk, "rule_ids": rule_ids,
                    "reasons": reasons, "cells": o["cells"], "area": ar, "photo": _ph(o),
                    "confidence": o["confidence"]})
    out.sort(key=lambda h: (-RISK_ORDER[h["risk"]], -h["area"]))
    return out


# ── exits ────────────────────────────────────────────────────────────────────
def find_exits(objects):
    ex = [o for o in objects if o["kind"] in T.EXIT_KINDS and o["attrs"]["leads_outside"] != "no"]
    ex.sort(key=lambda o: -o["confidence"])
    return [{"object_id": o["id"], "label": o["label"], "label_en": o.get("label_en", o["label"]), "kind": o["kind"],
             "cells": o["cells"], "photo": _ph(o), "confidence": o["confidence"],
             "confirmed": o["confidence"] >= CONF_CONFIRM} for o in ex]


# ── protective action ────────────────────────────────────────────────────────
KIND_NAME = {
    "window": {"zh": "窗户", "en": "windows"}, "door": {"zh": "玻璃门", "en": "glass doors"},
    "pendant_light": {"zh": "吊灯", "en": "hanging lights"}, "ceiling_fan": {"zh": "吊扇", "en": "ceiling fans"},
    "projector": {"zh": "投影仪", "en": "projectors"}, "track_light": {"zh": "轨道灯", "en": "track lights"},
    "bookshelf": {"zh": "书架", "en": "bookshelves"}, "wardrobe": {"zh": "衣柜", "en": "wardrobes"},
    "cabinet": {"zh": "柜子", "en": "cabinets"}, "clothes_rack": {"zh": "衣架", "en": "clothes racks"},
}
_PAREN = re.compile(r"[（(][^）)]*[）)]")


def short_label(label):
    """'被白色卷帘遮住的窗户（右，较大）' -> '被白色卷帘遮住的窗户'."""
    return _PAREN.sub("", label or "").strip() or label


def _lc(x):
    return x[:1].lower() + x[1:] if x and not x[:2].isupper() else x


def label_of(o, lang="zh"):
    return short_label(o.get("label_en") if lang == "en" and o.get("label_en") else o.get("label", ""))


def _fmt(template, lang, **kw):
    s = template["en" if lang == "en" else "zh"]
    return s.format(**kw) if kw else s


def avoid_list(hazards, k=3):
    """High-risk glass / overhead / topple items as object references (not grid cells). Same reason + kind merge into one entry."""
    groups = []
    for h in hazards:  # already sorted by risk then area
        if h["risk"] != "high":
            continue
        reason = next((r for r in ("overhead", "glass", "topple") if r in h["reasons"]), None)
        if not reason:
            continue
        g = next((g for g in groups if g["reason"] == reason and g["kind"] == h["kind"]), None)
        if g:
            g["object_ids"].append(h["object_id"])
        else:
            groups.append({"reason": reason, "kind": h["kind"], "object_ids": [h["object_id"]],
                           "label": short_label(h["label"]), "label_en": short_label(h.get("label_en") or h["label"])})
    return groups[:k]


def avoid_text(avoid, lang="zh"):
    L = "en" if lang == "en" else "zh"
    parts = []
    for a in avoid:
        name = KIND_NAME.get(a["kind"], {}).get(L) if len(a["object_ids"]) > 1 else None
        parts.append(_fmt(AVOID_TEMPLATES[a["reason"]], lang, x=name or (_lc(a["label_en"]) if L == "en" else a["label"])))
    return ("；" if L == "zh" else "; ").join(parts)


def choose_protect(objects, scene, profile, hazards, scenario, lang="zh"):
    """Best available protective action right now. Never empty (ShakeOut / FEMA ladder, see rubric.SOURCES)."""
    prof = profile if "pet_count" in (profile or {}) else parse_profile(profile)
    if scenario != "earthquake":  # wildfire: the action is to leave; exits are given separately, no avoid-list
        res = {"level": "WF", "action_key": "evacuate_now", "rule_id": "WF7", "target_object_id": None, "avoid": [],
               "rejected_shelters": []}
    else:
        danger = {}  # cell -> reason, from high glass / overhead hazards (image-space proximity: approximate)
        for h in hazards:
            if h["risk"] == "high":
                for r in ("glass", "overhead"):
                    if r in h["reasons"]:
                        for c in h["cells"]: danger.setdefault((h.get("photo", 0), c), (r, h))
        candidates = [o for o in objects if o["kind"] in T.SHELTER_KINDS and o["attrs"]["sturdy"]
                      and o["material"] != "glass" and o["confidence"] >= 0.5]
        tables, rejected = [], []
        for o in sorted(candidates, key=lambda o: -o["confidence"]):
            near = next((danger[(_ph(o), c)] for c in o["cells"] if (_ph(o), c) in danger), None)
            if near:
                rejected.append({"object_id": o["id"], "label": o["label"], "label_en": o.get("label_en", o["label"]),
                                 "reason": near[0], "near_object_id": near[1]["object_id"]})
            else:
                tables.append(o)
        target = None
        if prof["mobility"] in {"wheelchair", "walker"}:
            key, level = "lock_cover_hold", "L0"
        elif prof["mobility"] == "cane":
            key, level = "seated_cover", "L0"
        elif scene.get("seating") in {"tablet_arm_chairs", "fixed_rows"} or scene.get("space_type") in {"classroom", "auditorium"}:
            # rows of seats: most people are seated, a lone desk (often the presenter's lectern) is not reachable
            key, level = "between_seats", "L2"
        elif tables:
            key, level, target = "under_table", "L1", tables[0]
        elif scene.get("seating") == "sofa_or_bed" and any(o["kind"] == "bed" for o in objects):
            key, level = "stay_in_bed", "L3"
        else:
            key, level = "interior_wall", "L4"
        res = {"level": level, "action_key": key, "rule_id": "EQ1",
               "target_object_id": target["id"] if target else None, "avoid": avoid_list(hazards),
               "rejected_shelters": rejected}
    target_label = next((label_of(o, lang) for o in objects if o["id"] == res["target_object_id"]), "")
    text = _fmt(ACTIONS[res["action_key"]], lang, target=target_label) if target_label else _fmt(ACTIONS[res["action_key"]], lang)
    if res["avoid"]:
        tail = avoid_text(res["avoid"], lang)
        text = text + ". " + tail[:1].upper() + tail[1:] if lang == "en" else text + "。" + tail
    for r in res.get("rejected_shelters", [])[:1]:
        why = {"glass": ("挨着玻璃", "it is next to glass"), "overhead": ("在悬挂物下面", "it is under a hanging object")}[r["reason"]]
        name = short_label(_lc(r["label_en"]) if lang == "en" else r["label"])
        r["text"] = "%s%s，不建议躲在下面" % (name, why[0]) if lang != "en" else "Not the %s: %s" % (name, why[1])
        text += ("。" + r["text"]) if lang != "en" else (". " + r["text"])
    res["text"] = text
    return res


# ── pets ─────────────────────────────────────────────────────────────────────
def find_pets(objects, profile):
    prof = profile if "pet_count" in (profile or {}) else parse_profile(profile)
    seen = [{"object_id": o["id"], "label": o["label"], "cells": o["cells"], "photo": _ph(o)} for o in objects if o["kind"] == "pet"]
    hide = []
    if prof["pet_count"] > 0:
        hide = [{"object_id": o["id"], "label": o["label"], "cells": o["cells"], "photo": _ph(o)} for o in objects
                if o["kind"] in T.PET_HIDE_KINDS
                or (o["attrs"]["gap_under"] and o["kind"] not in {"pet", "table", "desk", "chair", "tablet_arm_chair"})]
    per_photo = {}
    for p in seen:
        per_photo[p["photo"]] = per_photo.get(p["photo"], 0) + 1
    count = max(per_photo.values()) if per_photo else 0  # the same cat may appear in two photos: count = best single view
    warn = []
    if prof["pet_count"] and count and count != prof["pet_count"]:
        warn.append("PET_COUNT_MISMATCH")
    return {"expected": prof["pet_count"], "seen": seen, "count": count, "hide_spots": hide}, warn


# ── analyze ──────────────────────────────────────────────────────────────────
def analyze(objects, scene, scenario, profile, W, H, lang="zh"):
    """objects must already be validated (validate.validate_perception). Adds cells; returns the Observe core."""
    prof = parse_profile(profile)
    for o in objects:
        w, h = _dims(o, W, H)
        o["cells"] = box_to_cells(o["bbox"], w, h)
        o["primary_cell"] = primary_cell(o["bbox"], w, h)
    hazards = assess_hazards(objects, scenario, W, H)
    exits = find_exits(objects)
    protect = choose_protect(objects, scene, prof, hazards, scenario, lang)
    pets, warnings = find_pets(objects, prof)
    if not exits:
        warnings.append("NO_EXIT_VISIBLE")
    exit_ids = {e["object_id"] for e in exits}
    high_ids = {h["object_id"] for h in hazards if h["risk"] in ("high", "mid")}
    needs = [o["id"] for o in objects if (o["id"] in exit_ids or o["id"] in high_ids) and o["confidence"] < CONF_CONFIRM]
    return {"hazards": hazards, "exits": exits, "protect": protect, "pets": pets,
            "needs_confirmation": needs, "warnings": warnings, "profile": prof,
            "hint": next_photo_hint(objects, scene, scenario, prof, protect, pets, exits, lang)}


# ── active perception: which photo the Observer still needs ─────────────────
MAX_PHOTOS = 4
HINTS = {
    "quality": ("照片太暗或太糊，开灯后再拍一张", "The photo is too dark or blurry — turn on a light and take another"),
    "exit": ("还没看到出口：转身，拍门所在的那面墙", "No exit seen yet: turn around and photograph the wall with the door"),
    "shelter": ("还没看到能躲的地方：拍房间另一侧，看看有没有结实的桌子", "Nowhere to take cover yet: photograph the other side of the room — is there a sturdy table?"),
    "pets": ("档案里有 {e} 只宠物，照片里只看到 {s} 只：拍一下床底和沙发下面", "Your profile lists {e} pets but only {s} are visible: photograph under the bed and the sofa"),
}


def next_photo_hint(objects, scene, scenario, prof, protect, pets, exits, lang="zh", n_photos=1):
    """Rule-based 'what is still missing'. None means the space is covered well enough to drill."""
    L = 1 if lang == "en" else 0
    def mk(code, **kw):
        return {"code": code, "text": HINTS[code][L].format(**kw)}
    if scene.get("image_quality") in ("dark", "blurry"):
        return mk("quality")
    if not exits:
        return mk("exit")
    if scenario == "earthquake" and protect.get("action_key") == "interior_wall" and not protect.get("rejected_shelters"):
        return mk("shelter")
    if pets["expected"] and pets["count"] < pets["expected"] and not pets["hide_spots"]:
        return mk("pets", e=pets["expected"], s=pets["count"])
    return None
