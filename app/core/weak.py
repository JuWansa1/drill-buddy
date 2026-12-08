"""Scoring and weak-rule scheduling (spaced repetition: wrong -> due now; right -> pushed back 1/3/7/21 days)."""
DAY = 86400.0
SCORE = {"start": 100, "wrong": -30, "timeout": -40}
INTERVAL_DAYS = [0, 1, 3, 7, 21]


def score_drill(answers):
    s = SCORE["start"]
    for a in answers or []:
        r = a.get("result")
        if r == "wrong": s += SCORE["wrong"]
        elif r == "timeout": s += SCORE["timeout"]
    return max(0, s)


def migrate_legacy(old):
    """v1 stored {EQ1: 2}; v2 stores {EQ1: {box, due, miss, hit}}."""
    out = {}
    for k, v in (old or {}).items():
        if isinstance(v, dict) and "box" in v:
            out[k] = {"box": int(v["box"]), "due": float(v.get("due", 0)), "miss": int(v.get("miss", 0)), "hit": int(v.get("hit", 0))}
        elif isinstance(v, (int, float)) and v > 0:
            out[k] = {"box": 0, "due": 0.0, "miss": int(v), "hit": 0}
    return out


def update_weak(state, outcomes, now):
    """outcomes: [{rule_id, correct}]. A rule missed anywhere in this drill counts as missed. Pure: returns new state."""
    st = {k: dict(v) for k, v in migrate_legacy(state).items()}
    verdict = {}
    for o in outcomes or []:
        rid = o.get("rule_id")
        if not rid: continue
        verdict[rid] = verdict.get(rid, True) and bool(o.get("correct"))
    for rid, ok in verdict.items():
        if not ok:
            r = st.setdefault(rid, {"box": 0, "due": now, "miss": 0, "hit": 0})
            r.update(box=0, due=now, miss=r["miss"] + 1)
        elif rid in st:
            r = st[rid]
            r["box"] = min(len(INTERVAL_DAYS) - 1, r["box"] + 1)
            r["due"] = now + INTERVAL_DAYS[r["box"]] * DAY
            r["hit"] += 1
    return st


def due_weak(state, now, k=3):
    st = migrate_legacy(state)
    due = [(rid, r) for rid, r in st.items() if r["due"] <= now]
    due.sort(key=lambda x: (x[1]["box"], -x[1]["miss"], x[0]))
    return [rid for rid, _ in due[:k]]
