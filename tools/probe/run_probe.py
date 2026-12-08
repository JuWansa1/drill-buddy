"""Probe: (A) did the hackathon-day API config ever work, (B) v1 Look baseline, (C) v2 perception preview.

Run from the repo root on your Mac:   python3 tools/probe/run_probe.py
Results go to eval_runs/<timestamp>/ (git-ignored). The key is read from .env.local and never printed.
"""
import glob, json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import REPO, api_key, first_json, jpeg_b64, post, v1_look_system

MODEL = "claude-sonnet-5-5"
CASES = {  # photo -> (scenario, profile)
    "classroom1.jpg": ("地震", {"area": "UC Berkeley 教室", "pets": "", "car": "无车"}),
    "classroom2.jpg": ("地震", {"area": "UC Berkeley 教室", "pets": "", "car": "无车"}),
    "home-wildfire.jpg": ("山火", {"area": "Berkeley Hills", "pets": "5只猫", "car": "有车"}),
}

KINDS = ["door", "window", "opening", "stairs", "elevator", "table", "desk", "tablet_arm_chair", "chair", "bed", "sofa",
         "bookshelf", "cabinet", "wardrobe", "clothes_rack", "pendant_light", "ceiling_light", "track_light", "ceiling_fan",
         "projector", "tv", "monitor", "mirror", "wall_art", "projector_screen", "whiteboard", "appliance", "stove",
         "fireplace", "candle", "heater", "curtain", "blinds", "plant", "clutter", "cable", "pet", "other"]
MATERIALS = ["glass", "wood", "metal", "fabric", "plastic", "stone", "mixed", "unknown"]
B = {"type": "boolean"}
TRI = {"type": "string", "enum": ["yes", "no", "unknown"]}
PERCEPTION_SCHEMA = {
    "type": "object", "additionalProperties": False,
    "required": ["space_type", "summary", "crowd", "seating", "image_quality", "objects"],
    "properties": {
        "space_type": {"type": "string", "enum": ["living_room", "bedroom", "kitchen", "office", "meeting_room", "classroom", "auditorium", "hallway", "other"]},
        "summary": {"type": "string"},
        "crowd": {"type": "string", "enum": ["none", "few", "many"]},
        "seating": {"type": "string", "enum": ["none", "loose_chairs", "tablet_arm_chairs", "fixed_rows", "sofa_or_bed"]},
        "image_quality": {"type": "string", "enum": ["ok", "dark", "blurry", "partial"]},
        "objects": {"type": "array", "items": {
            "type": "object", "additionalProperties": False,
            "required": ["id", "label", "kind", "material", "bbox", "confidence", "attrs"],
            "properties": {
                "id": {"type": "string"}, "label": {"type": "string"},
                "kind": {"type": "string", "enum": KINDS}, "material": {"type": "string", "enum": MATERIALS},
                "bbox": {"type": "array", "items": {"type": "number"}},
                "confidence": {"type": "number"},
                "attrs": {"type": "object", "additionalProperties": False,
                          "required": ["overhead", "wall_mounted", "tall", "heat_or_flame", "flammable_soft", "blocks_path",
                                       "sturdy", "gap_under", "anchored", "leads_outside"],
                          "properties": {"overhead": B, "wall_mounted": B, "tall": B, "heat_or_flame": B, "flammable_soft": B,
                                         "blocks_path": B, "sturdy": B, "gap_under": B, "anchored": TRI, "leads_outside": TRI}}}}}}}

PERCEPTION_SYSTEM = """你是应急安全 App 的"观察员（Observer）"的感知模块。你的唯一任务：如实列出照片里看得见的、与地震/山火安全相关的物体，以及它们在图中的位置。
你不判断风险等级、不判断哪里是出口、不给建议——这些由下游规则完成。

铁律：
1. 只列看得见的东西。看不见就不列。门不在画面里就不要列门；没有桌子就不要列桌子。宁缺毋滥。
2. bbox 用像素坐标 [x1, y1, x2, y2]（左上角为原点，x 向右，y 向下），基于本次收到的图片尺寸（用户消息里会给出宽高）。框住物体可见部分。
3. confidence 是你对"kind 判断正确"的把握（0–1）。被遮挡、看不清、可能是别的东西时降低它，而不是硬猜。
4. label 用简体中文，按实际材质和形态命名："玻璃对开门""被白色卷帘遮住的窗户""投影幕布"。不要用"大门""前门"这种推测性名字。
5. 易混淆项：投影幕布/白板 ≠ 窗户；卷帘后面的窗户 kind=window 并在 label 里写明被遮住；扶手小桌板椅 kind=tablet_arm_chair，不是 desk。
6. 同类大量重复的物体（几十把椅子、一整排灯）合并成一个对象，bbox 框住整片区域，label 写明数量级（"多排扶手小桌板椅"）。人不要列。宠物要列（kind=pet）。
7. attrs 口径：overhead=悬挂或安装在头顶上方；wall_mounted=挂在墙上；tall=明显高于成人肩部；sturdy=实木/金属框、可承受掉落物；gap_under=下方有猫能钻进去的空隙；blocks_path=挡住通道；anchored=是否看得出固定在墙上；leads_outside=门/通道是否通向房间外（看不出就 unknown）。
8. crowd 指画面里的人数多少；seating 指主要的座位形式。"""


def part_a(key):
    print("\n== A. 黑客松当天的配置能不能调通（OpenAI 兼容层）==")
    H = {"Authorization": "Bearer " + key}
    msg = [{"role": "user", "content": 'Return {"ok":true}'}]
    rows = []
    for model, rf in [("claude-sonnet-4-5", True), ("claude-sonnet-4-5", False), (MODEL, True), (MODEL, False)]:
        body = {"model": model, "max_tokens": 30, "messages": msg}
        if rf: body["response_format"] = {"type": "json_object"}
        st, out, dt = post("/chat/completions", body, H)
        note = "OK" if st == 200 else str(out)[:140].replace("\n", " ")
        rows.append({"model": model, "json_object": rf, "status": st, "note": note})
        print(f"  {model:18s} json_object={str(rf):5s} -> HTTP {st}  {note}")
    return rows


def part_b(key, photo, scenario, profile):
    b64, (w, h) = jpeg_b64(photo, 1024)
    content = [{"type": "text", "text": f"Scenario: {scenario}\nUser profile: {json.dumps(profile, ensure_ascii=False)}"},
               {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64," + b64}}]
    st, out, dt = post("/chat/completions", {"model": MODEL, "max_tokens": 4096,
                       "messages": [{"role": "system", "content": v1_look_system()}, {"role": "user", "content": content}]},
                       {"Authorization": "Bearer " + key})
    if st != 200: return {"status": st, "error": out, "seconds": dt}
    text = out["choices"][0]["message"]["content"]
    try: data = first_json(text)
    except Exception as e: data = {"parse_error": repr(e), "raw": text[:2000]}
    return {"status": st, "seconds": dt, "sent_size": [w, h], "data": data}


def part_c(key, photo):
    b64, (w, h) = jpeg_b64(photo, None)  # 1707x1280 fits the high-res tier without resizing
    body = {"model": MODEL, "max_tokens": 8000, "system": PERCEPTION_SYSTEM,
            "messages": [{"role": "user", "content": [
                {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": b64}},
                {"type": "text", "text": f"图片尺寸：宽 {w} 像素，高 {h} 像素。请按要求输出。"}]}],
            "output_config": {"format": {"type": "json_schema", "schema": PERCEPTION_SCHEMA}}}
    st, out, dt = post("/messages", body, {"x-api-key": key, "anthropic-version": "2023-06-01"})
    if st != 200: return {"status": st, "error": out, "seconds": dt}
    text = "".join(c.get("text", "") for c in out.get("content", []) if c.get("type") == "text")
    try: data = json.loads(text)
    except Exception as e: data = {"parse_error": repr(e), "raw": text[:2000]}
    return {"status": st, "seconds": dt, "sent_size": [w, h], "stop_reason": out.get("stop_reason"),
            "usage": out.get("usage"), "data": data}


def main():
    key = api_key()
    run = os.path.join(REPO, "eval_runs", time.strftime("%Y%m%d-%H%M%S")); os.makedirs(run)
    res = {"model": MODEL, "A": part_a(key), "B": {}, "C": {}}
    for name, (scenario, profile) in CASES.items():
        photo = os.path.join(REPO, "test_photos", name)
        if not os.path.exists(photo): print("  missing", photo); continue
        print(f"\n== {name} ==")
        res["B"][name] = b = part_b(key, photo, scenario, profile)
        d = b.get("data", {})
        print(f"  B v1  HTTP {b['status']} {b['seconds']}s  exits={[e.get('name') for e in d.get('exits', [])]}  safe={[s.get('name') for s in d.get('safe_spots', [])]}")
        res["C"][name] = c = part_c(key, photo)
        d = c.get("data", {})
        print(f"  C v2  HTTP {c['status']} {c['seconds']}s  objects={len(d.get('objects', []))}  seating={d.get('seating')}  crowd={d.get('crowd')}")
        if c["status"] != 200: print("   ", str(c.get("error"))[:200])
    json.dump(res, open(os.path.join(run, "probe.json"), "w"), ensure_ascii=False, indent=1)
    print("\n结果已保存：", os.path.relpath(run, REPO) + "/probe.json")


if __name__ == "__main__":
    main()
