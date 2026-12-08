"""Offline tests for app/core (no AI calls). Run from the repo root:  python3 tools/test_core_offline.py

Fixtures in tools/fixtures/ are real perception outputs (claude-sonnet-5-5, 2026-12-08) for the three test photos,
so these tests also lock in how the rules behave on real model output.
"""
import json, os, sys, unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)
from app.core import geometry as G, rules as R, validate as V, weak as K
from app.core.rubric import rule_ids


def fixture(name):
    with open(os.path.join(ROOT, "tools", "fixtures", "perception_%s.json" % name), encoding="utf-8") as fh:
        f = json.load(fh)
    W, H = f["size"]
    v = V.validate_perception(f["raw"], W, H)
    return v, W, H


def run(name, scenario, profile=None):
    v, W, H = fixture(name)
    a = R.analyze(v["objects"], v["scene"], scenario, profile or {}, W, H)
    return v, a


def obj(i, kind, bbox, material="unknown", conf=0.9, label=None, **attrs):
    base = {k: False for k in ("overhead", "wall_mounted", "tall", "heat_or_flame", "flammable_soft", "blocks_path", "sturdy", "gap_under")}
    base.update(anchored="unknown", leads_outside="unknown"); base.update(attrs)
    return {"id": i, "label": label or kind, "kind": kind, "material": material, "bbox": bbox, "confidence": conf, "attrs": base}


class Geometry(unittest.TestCase):
    def test_fit_large_photo(self):
        w, h = G.fit_to_tier(4032, 3024, "high")
        self.assertLessEqual(max(w, h), 2576); self.assertLessEqual(G.visual_tokens(w, h), 4784)
        self.assertGreater(G.visual_tokens(w, h), 0.9 * 4784)
        self.assertAlmostEqual(w / h, 4032 / 3024, delta=0.01)

    def test_fit_keeps_small_photo(self):
        self.assertEqual(G.fit_to_tier(1707, 1280, "high"), (1707, 1280))

    def test_standard_tier(self):
        w, h = G.fit_to_tier(1707, 1280, "standard")
        self.assertLessEqual(G.visual_tokens(w, h), 1568)

    def test_cells(self):
        self.assertEqual(G.box_to_cells([0, 0, 100, 100], 900, 900), [1])
        self.assertEqual(G.box_to_cells([0, 0, 900, 300], 900, 900), [1, 2, 3])
        self.assertEqual(G.box_to_cells([310, 310, 590, 590], 900, 900), [5])
        self.assertEqual(G.primary_cell([0, 0, 900, 300], 900, 900), 2)


class Perception(unittest.TestCase):
    def test_cleaning(self):
        raw = {"space_type": "Classroom", "objects": [
            obj("a", "window", [10, 10, 200, 200]),
            obj("a", "window", [12, 12, 198, 205], conf=0.5),          # duplicate id + duplicate box
            obj("c", "spaceship", [300, 300, 400, 400]),               # unknown kind -> other
            obj("d", "door", [-500, 0, 100, 100]),                     # out of range -> dropped
            obj("e", "door", [100, 100, 100.5, 100.5]),                # too small -> dropped
            {"id": "f", "kind": "door", "bbox": "nope"},               # bad box -> dropped
        ]}
        v = V.validate_perception(raw, 1000, 800)
        self.assertTrue(v["ok"])
        self.assertEqual(v["scene"]["space_type"], "classroom")
        kinds = sorted(o["kind"] for o in v["objects"])
        self.assertEqual(kinds, ["other", "window"])
        codes = {w["code"] for w in v["warnings"]}
        self.assertTrue({"DUPLICATE", "UNKNOWN_KIND", "BOX_OUT_OF_RANGE", "BOX_TOO_SMALL", "BOX_INVALID"} <= codes)
        self.assertEqual(len({o["id"] for o in v["objects"]}), len(v["objects"]))

    def test_fatal(self):
        self.assertFalse(V.validate_perception("x", 10, 10)["ok"])
        self.assertFalse(V.validate_perception({"objects": [obj("a", "door", [-99, -99, -50, -50])]}, 100, 100)["ok"])
        self.assertTrue(V.validate_perception({"objects": []}, 100, 100)["ok"])  # empty room is a valid answer

    def test_fixtures_clean(self):
        for n in ("classroom1", "classroom2", "home-wildfire"):
            v, W, H = fixture(n)
            self.assertTrue(v["ok"], n); self.assertGreater(len(v["objects"]), 5, n)


class ClassroomEarthquake(unittest.TestCase):
    """Golden case: no door in frame, no table to get under, overhead lights and projector."""

    def test_no_invented_exit(self):
        for n in ("classroom1", "classroom2"):
            v, a = run(n, "earthquake")
            self.assertEqual(a["exits"], [], n)
            self.assertIn("NO_EXIT_VISIBLE", a["warnings"], n)

    def test_best_action_is_between_seats(self):
        for n in ("classroom1", "classroom2"):
            v, a = run(n, "earthquake")
            self.assertEqual(a["protect"]["action_key"], "between_seats", n)
            self.assertEqual(a["protect"]["level"], "L2")
            self.assertTrue(a["protect"]["text"])

    def test_overhead_is_high_and_avoided(self):
        v, a = run("classroom2", "earthquake")
        kinds = {h["kind"]: h for h in a["hazards"]}
        self.assertEqual(kinds["projector"]["risk"], "high")
        self.assertEqual(kinds["pendant_light"]["risk"], "high")
        self.assertIn("overhead", {x["reason"] for x in a["protect"]["avoid"]})

    def test_screen_is_not_a_window(self):
        v, a = run("classroom2", "earthquake")
        screen = [h for h in a["hazards"] if h["kind"] in ("projector_screen", "whiteboard")]
        self.assertFalse(any("glass" in h["reasons"] for h in screen))
        windows = [h for h in a["hazards"] if h["kind"] == "window"]
        self.assertTrue(windows and all(h["risk"] == "high" for h in windows))


class HomeCases(unittest.TestCase):
    PROFILE = {"pets": "5只猫", "car": "有车", "space_name": "客厅"}

    def test_wildfire_glass_door_is_exit_and_hazard(self):
        v, a = run("home-wildfire", "wildfire", self.PROFILE)
        door = [e for e in a["exits"] if e["kind"] == "door"]
        self.assertTrue(door)
        hz = {h["object_id"]: h for h in a["hazards"]}
        self.assertEqual(hz[door[0]["object_id"]]["risk"], "high")
        self.assertIn("WF10", hz[door[0]["object_id"]]["rule_ids"])
        self.assertEqual(a["protect"]["action_key"], "evacuate_now")

    def test_five_cats_seen(self):
        v, a = run("home-wildfire", "wildfire", self.PROFILE)
        self.assertEqual(a["pets"]["expected"], 5)
        self.assertEqual(len(a["pets"]["seen"]), 5)
        self.assertNotIn("PET_COUNT_MISMATCH", a["warnings"])
        self.assertTrue(any(h["label"] for h in a["pets"]["hide_spots"]))

    def test_table_next_to_window_is_rejected_with_reason(self):
        v, a = run("home-wildfire", "earthquake", self.PROFILE)
        self.assertEqual(a["protect"]["action_key"], "interior_wall")
        rej = a["protect"]["rejected_shelters"]
        self.assertTrue(rej and rej[0]["reason"] == "glass")
        self.assertIn("不建议", a["protect"]["text"])

    def test_low_confidence_hazard_needs_confirmation(self):
        v, a = run("home-wildfire", "earthquake", self.PROFILE)
        low = {o["id"] for o in v["objects"] if o["confidence"] < 0.6}
        hz = {h["object_id"] for h in a["hazards"] if h["risk"] in ("high", "mid")}
        self.assertEqual(set(a["needs_confirmation"]) & (low & hz), low & hz)

    def test_mobility_overrides_table(self):
        v, a = run("home-wildfire", "earthquake", dict(self.PROFILE, mobility="wheelchair"))
        self.assertEqual(a["protect"]["action_key"], "lock_cover_hold")


class Ladder(unittest.TestCase):
    SCENE = {"space_type": "other", "seating": "none"}

    def test_nothing_gives_interior_wall(self):
        p = R.choose_protect([], self.SCENE, {}, [], "earthquake")
        self.assertEqual(p["action_key"], "interior_wall")

    def test_glass_table_is_not_shelter(self):
        objs = [dict(obj("t", "table", [0, 0, 10, 10], material="glass", sturdy=True), cells=[1])]
        self.assertEqual(R.choose_protect(objs, self.SCENE, {}, [], "earthquake")["action_key"], "interior_wall")

    def test_bed(self):
        objs = [dict(obj("b", "bed", [0, 0, 10, 10]), cells=[1])]
        self.assertEqual(R.choose_protect(objs, {"space_type": "bedroom", "seating": "sofa_or_bed"}, {}, [], "earthquake")["action_key"], "stay_in_bed")

    def test_sturdy_table_away_from_glass(self):
        t = dict(obj("t", "table", [0, 0, 10, 10], material="wood", sturdy=True, label="实木餐桌"), cells=[7])
        win = {"object_id": "w", "label": "窗", "kind": "window", "risk": "high", "reasons": ["glass"], "cells": [3], "area": 0.1}
        p = R.choose_protect([t], self.SCENE, {}, [win], "earthquake")
        self.assertEqual((p["action_key"], p["target_object_id"]), ("under_table", "t"))

    def test_shelf_up_high_is_not_a_trip_hazard(self):
        o = dict(obj("s", "clutter", [0, 0, 100, 100], overhead=True, wall_mounted=True), cells=[1])
        hz = R.assess_hazards([o], "earthquake", 1000, 1000)
        self.assertNotIn("trip", hz[0]["reasons"] if hz else [])

    def test_rows_of_seats_beat_a_lone_desk(self):
        objs = [dict(obj("d", "desk", [0, 0, 10, 10], material="wood", sturdy=True, label="讲台桌"), cells=[9])]
        scene = {"space_type": "classroom", "seating": "tablet_arm_chairs"}
        self.assertEqual(R.choose_protect(objs, scene, {}, [], "earthquake")["action_key"], "between_seats")

    def test_elevator_never_exit(self):
        o = obj("e", "elevator", [0, 0, 10, 10], leads_outside="yes"); o["cells"] = [1]
        self.assertEqual(R.find_exits([o]), [])


class MultiPhoto(unittest.TestCase):
    def _obs(self, name, scenario, profile=None):
        from app.ai import pipeline as PL
        v, W, H = fixture(name)
        for o in v["objects"]:
            o["photo"], o["_wh"] = 0, [W, H]
        a = R.analyze(v["objects"], v["scene"], scenario, profile or {}, W, H)
        return dict(version=2, source="ai", scenario=scenario, image={"w": W, "h": H}, scene=v["scene"], objects=v["objects"],
                    trace=[], **{k: a[k] for k in ("hazards", "exits", "protect", "pets", "needs_confirmation", "warnings", "profile", "hint")})

    def test_hint_asks_for_the_door(self):
        o = self._obs("classroom1", "earthquake")
        self.assertEqual(o["hint"]["code"], "exit")

    def test_no_hint_when_covered(self):
        o = self._obs("home-wildfire", "wildfire", {"pets": "5只猫"})
        self.assertIsNone(o["hint"])

    def test_merge_adds_the_exit_from_a_second_photo(self):
        from app.ai import pipeline as PL
        a, b = self._obs("classroom1", "earthquake"), self._obs("home-wildfire", "earthquake")
        m = PL.merge_observations([a, b], "earthquake", {})
        self.assertTrue(m["exits"]); self.assertEqual(m["exits"][0]["photo"], 1)
        self.assertEqual(len(m["photos"]), 2)
        self.assertTrue(all(o["id"].startswith(("p1_", "p2_")) for o in m["objects"]))
        self.assertEqual(m["protect"]["action_key"], "between_seats")   # seating from photo 1 still counts

    def test_merge_dedupes_same_object_across_photos_but_not_pets(self):
        from app.ai import pipeline as PL
        a = self._obs("home-wildfire", "wildfire", {"pets": "5只猫"}); b = self._obs("home-wildfire", "wildfire", {"pets": "5只猫"})
        m = PL.merge_observations([a, b], "wildfire", {"pets": "5只猫"})
        doors = [o for o in m["objects"] if o["kind"] == "door"]
        self.assertEqual(len(doors), 1)
        self.assertEqual(m["pets"]["count"], 5)                       # not 10: best single view
        self.assertNotIn("PET_COUNT_MISMATCH", m["warnings"])


class Profile(unittest.TestCase):
    def test_pets_text(self):
        self.assertEqual(R.parse_profile({"pets": "5只猫"})["pet_count"], 5)
        self.assertEqual(R.parse_profile({"pets": "两只猫一只狗"})["pet_count"], 3)
        self.assertEqual(R.parse_profile({"pets": "2 cats, 1 dog"})["pet_count"], 3)
        self.assertEqual(R.parse_profile({"pets": "无"})["pet_count"], 0)
        self.assertEqual(R.parse_profile({"pets": [{"species": "cat", "count": 2, "names": ["A"]}]})["pet_count"], 2)
        self.assertTrue(R.parse_profile({"car": "有车"})["car"])


class Drill(unittest.TestCase):
    IDS, RULES = {"o1", "o2"}, rule_ids("earthquake")

    def act(self, correct=(True, False, False), rule="EQ1", refs=("o1",), timer=10):
        return {"narration": "x", "timer": timer, "ref_object_ids": list(refs),
                "options": [{"id": c, "text": "t", "correct": v, "rule_id": rule} for c, v in zip("ABC", correct)]}

    def test_valid(self):
        self.assertEqual(V.validate_drill({"acts": [self.act()] * 3}, self.IDS, self.RULES), [])

    def test_codes(self):
        bad = {"acts": [self.act(correct=(False, False, False)), self.act(rule="WF1"), self.act(refs=("zz",), timer=99)]}
        codes = {e["code"] for e in V.validate_drill(bad, self.IDS, self.RULES)}
        self.assertEqual(codes, {"CORRECT_COUNT", "RULE_UNKNOWN", "REF_UNKNOWN", "TIMER_RANGE"})
        self.assertEqual(V.validate_drill({"acts": [self.act()] * 2}, self.IDS, self.RULES)[0]["code"], "ACT_COUNT")
        abd = self.act(); abd["options"][2]["id"] = "D"
        self.assertEqual(V.validate_drill({"acts": [abd] + [self.act()] * 2}, self.IDS, self.RULES)[0]["code"], "OPTION_ID_SET")

    def test_act_card(self):
        ok = {"steps": [{"text": "a", "rule_id": "EQ4"}, {"text": "b", "rule_id": "EQ5"}, {"text": "c", "rule_id": "EQ1"}]}
        self.assertEqual(V.validate_act(ok, self.RULES), [])
        self.assertEqual(V.validate_act({"steps": ok["steps"][:2]}, self.RULES)[0]["code"], "STEP_COUNT")


class Weak(unittest.TestCase):
    def test_schedule(self):
        st = K.update_weak({}, [{"rule_id": "EQ2", "correct": False}, {"rule_id": "EQ1", "correct": True}], now=0)
        self.assertEqual(set(st), {"EQ2"})                       # never-missed rules are not tracked
        self.assertEqual(K.due_weak(st, now=0), ["EQ2"])
        st = K.update_weak(st, [{"rule_id": "EQ2", "correct": True}], now=0)
        self.assertEqual(st["EQ2"]["box"], 1); self.assertEqual(K.due_weak(st, now=0), [])
        self.assertEqual(K.due_weak(st, now=K.DAY), ["EQ2"])
        st = K.update_weak(st, [{"rule_id": "EQ2", "correct": True}, {"rule_id": "EQ2", "correct": False}], now=K.DAY)
        self.assertEqual(st["EQ2"]["box"], 0)                    # any miss in a drill counts as a miss

    def test_legacy_and_score(self):
        self.assertEqual(K.migrate_legacy({"EQ1": 2, "EQ3": 0})["EQ1"]["miss"], 2)
        self.assertEqual(K.score_drill([{"result": "wrong"}, {"result": "timeout"}, {"result": "correct"}]), 30)
        self.assertEqual(K.score_drill([{"result": "timeout"}] * 3), 0)


if __name__ == "__main__":
    r = unittest.main(exit=False, verbosity=1).result
    print("FAILURES: %d" % (len(r.failures) + len(r.errors)))
    sys.exit(1 if (r.failures or r.errors) else 0)
