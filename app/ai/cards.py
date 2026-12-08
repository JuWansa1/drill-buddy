"""Rule-built content that never needs a model: the instant Act card and the fallback drill. Bilingual."""
from ..core.rubric import ACTIONS
from ..core.rules import label_of, short_label


def _t(zh, en, lang):
    return en if lang == "en" else zh


def _exit_label(analysis, lang):
    ex = (analysis or {}).get("exits") or []
    return short_label(ex[0]["label_en"] if lang == "en" and ex[0].get("label_en") else ex[0]["label"]) if ex else ""


def rule_card(scenario, analysis, profile, lang="zh"):
    """3 steps from rules + confirmed facts. Shown at 0 s in Act mode; also the fallback when the model fails."""
    prof = (analysis or {}).get("profile") or profile or {}
    pets = prof.get("pet_count", 0)
    if scenario == "earthquake":
        ex = _exit_label(analysis, lang)
        protect = (analysis or {}).get("protect") or {}
        action = ACTIONS.get(protect.get("action_key") or "interior_wall")
        action_txt = action["en" if lang == "en" else "zh"].replace("{target}", _t("桌子", "table", lang))
        steps = [
            {"n": 1, "rule_id": "EQ4", "text": _t("摇晃停了再走：从%s离开，走楼梯，不坐电梯" % ex, "Once shaking stops, leave via the %s — stairs, never the elevator" % ex, lang)
                if ex else _t("摇晃停了再走：按疏散路线走楼梯，不坐电梯", "Once shaking stops, follow the exit route — stairs, never the elevator", lang)},
            {"n": 2, "rule_id": "EQ5", "text": _t("到了室外，远离建筑外墙、玻璃和电线", "Outside, stay clear of walls, glass and power lines", lang)},
            {"n": 3, "rule_id": "EQ1", "text": _t("余震来了就再做一次：", "If an aftershock hits: ", lang) + action_txt},
        ]
        return {"headline": _t("地震 · 摇晃停了", "Earthquake · shaking stopped", lang), "steps": steps,
                "aftershock_note": _t("余震可能随时发生，每次都先保护自己", "Aftershocks can come any time — protect yourself each time", lang),
                "pet_note": _t("先保护自己，停了再找宠物；找不到就告诉救援人员有几只、在哪", "Protect yourself first; look for pets after. Tell rescuers how many and where", lang) if pets else ""}
    hide = [label_of(h, lang) for h in ((analysis or {}).get("pets") or {}).get("hide_spots", [])][:2]
    where = ("、" if lang != "en" else ", ").join(hide)
    steps = [
        {"n": 1, "rule_id": "WF7", "text": _t("看到烟或火光就立刻撤离，不要等撤离令", "See smoke or flame? Leave now — do not wait for an order", lang)},
        {"n": 2, "rule_id": "WF8", "text": _t("给自己 5 分钟上限：只带够得着的宠物和应急包；关门窗、开灯，然后离开", "Give yourself 5 minutes: only reachable pets and the go-bag; close doors and windows, lights on, then go", lang)
            if pets else _t("只带应急包；关门窗、开灯，然后离开", "Grab the go-bag; close doors and windows, lights on, then go", lang)},
        {"n": 3, "rule_id": "WF4", "text": _t("开车走，按事先规划的路线下山", "Drive out on your planned route", lang) if prof.get("car")
            else _t("尽快搭车或去官方撤离点，步行是最后选择", "Get a ride or go to the official pickup point; walking is a last resort", lang)},
    ]
    pet_note = ""
    if pets:
        pet_note = _t("抓不到的宠物：告诉消防员有几只、在哪里" + ("（常躲在%s）" % where if where else ""),
                      "Pets you can't reach: tell firefighters how many and where" + (" (they hide in: %s)" % where if where else ""), lang)
    return {"headline": _t("山火 · 现在撤离", "Wildfire · evacuate now", lang), "steps": steps, "aftershock_note": "", "pet_note": pet_note}


def template_drill(analysis, objects, scenario, lang="zh"):
    """A valid 3-act drill built from rules only — used when the Director fails. Always about THIS room."""
    L = lambda zh, en: _t(zh, en, lang)
    prot = analysis["protect"]
    avoid = prot.get("avoid") or []
    av_ids = [i for a in avoid for i in a["object_ids"]][:2]
    av_name = (avoid[0]["label_en"] if lang == "en" else avoid[0]["label"]) if avoid else L("窗户和悬挂物", "windows and hanging objects")
    if scenario == "earthquake":
        action = ACTIONS[prot["action_key"]]["en" if lang == "en" else "zh"].replace("{target}", L("桌子", "table"))
        ex = _exit_label(analysis, lang)
        acts = [
            {"id": 1, "narration": L("地面突然剧烈摇晃，周围的东西开始晃动。", "The floor suddenly lurches and everything around you starts to sway."),
             "ref_object_ids": [], "timer": 10, "budget_text": "", "options": [
                {"id": "A", "text": action, "correct": True, "rule_id": "EQ1", "feedback": L("这是此刻能做到的最好保护。", "That is the best protection available right here."), "consequence": ""},
                {"id": "B", "text": L("马上冲向门口往外跑", "Run for the door"), "correct": False, "rule_id": "EQ3", "feedback": L("摇晃时奔跑最容易摔倒或被砸。", "Running while it shakes is how people fall and get hit."), "consequence": L("你被晃倒在过道里。", "You're thrown off your feet in the aisle.")},
                {"id": "C", "text": L("站起来拍视频", "Stand up and film it"), "correct": False, "rule_id": "EQ1", "feedback": L("站着最容易被晃倒和被砸。", "Standing is the easiest way to be knocked down or hit."), "consequence": L("你没站稳，手机飞了出去。", "You lose your footing and your phone flies.")}]},
            {"id": 2, "narration": L("摇晃更猛了，%s在晃，有人往那边躲。" % av_name, "It gets stronger. The %s is swaying and someone moves toward it." % av_name),
             "ref_object_ids": av_ids, "timer": 7, "budget_text": "", "options": [
                {"id": "A", "text": L("跟着过去", "Follow them"), "correct": False, "rule_id": "EQ2", "feedback": L("玻璃和悬挂物附近是最危险的地方之一。", "Glass and hanging objects are among the most dangerous places."), "consequence": L("头顶有东西掉了下来。", "Something falls from above.")},
                {"id": "B", "text": L("留在原地保持保护姿势，远离%s" % av_name, "Hold your position, away from the %s" % av_name), "correct": True, "rule_id": "EQ2", "feedback": L("远离玻璃和悬挂物，保持保护姿势。", "Stay away from glass and hanging objects and keep covering."), "consequence": ""},
                {"id": "C", "text": L("换到另一个位置", "Move to a different spot"), "correct": False, "rule_id": "EQ3", "feedback": L("摇晃时移动比留在原地更危险。", "Moving during shaking is riskier than staying put."), "consequence": L("你在移动中摔倒了。", "You fall while moving.")}]},
            {"id": 3, "narration": L("摇晃停了。有人喊快去坐电梯下楼。", "The shaking stops. Someone shouts to take the elevator down."),
             "ref_object_ids": [e["object_id"] for e in analysis["exits"][:1]], "timer": 5, "budget_text": "", "options": [
                {"id": "A", "text": L("跟着去坐电梯", "Take the elevator"), "correct": False, "rule_id": "EQ4", "feedback": L("震后电梯可能断电被困。", "Elevators can fail after a quake."), "consequence": L("电梯停在两层之间。", "The elevator stops between floors.")},
                {"id": "B", "text": L("从%s离开，走楼梯" % ex, "Leave via the %s and take the stairs" % ex) if ex else L("按疏散路线走楼梯", "Follow the exit route and take the stairs"), "correct": True, "rule_id": "EQ4", "feedback": L("摇晃停止后再撤离，走楼梯。", "Evacuate after shaking stops, by the stairs."), "consequence": ""},
                {"id": "C", "text": L("跑出去在建筑旁边等", "Wait right next to the building outside"), "correct": False, "rule_id": "EQ5", "feedback": L("室外也要远离外墙、玻璃和电线。", "Outside, stay clear of walls, glass and power lines."), "consequence": L("外墙上的碎片掉了下来。", "Debris falls from the facade.")}]},
        ]
        return {"title": L("地震：就在这个空间里", "Earthquake: right here"), "prologue": "", "acts": acts}
    pets = analysis["profile"]["pet_count"]
    hide = [h["object_id"] for h in analysis["pets"]["hide_spots"][:2]]
    acts = [
        {"id": 1, "narration": L("窗外山脊上冒起了烟，风正往这边吹。还没有收到撤离令。", "Smoke rises over the ridge and the wind is blowing this way. No order yet."),
         "ref_object_ids": [], "timer": 10, "budget_text": "", "options": [
            {"id": "A", "text": L("立刻撤离", "Leave now"), "correct": True, "rule_id": "WF7", "feedback": L("看到烟就走，不要等撤离令。", "See smoke, go — don't wait for an order."), "consequence": ""},
            {"id": "B", "text": L("等官方撤离令", "Wait for the official order"), "correct": False, "rule_id": "WF7", "feedback": L("撤离令可能来得太晚。", "The order may come too late."), "consequence": L("烟越来越浓，路开始堵。", "The smoke thickens and the road starts to jam.")},
            {"id": "C", "text": L("先刷新闻确认", "Check the news first"), "correct": False, "rule_id": "WF6", "feedback": L("确认信息会浪费最宝贵的几分钟。", "Checking wastes the most valuable minutes."), "consequence": L("十分钟过去了。", "Ten minutes pass.")}]},
        {"id": 2, "narration": L("时间预算 5 分钟。还有宠物躲着没抓到。", "Five-minute budget. Some pets are still hiding.") if pets else L("时间预算 5 分钟。", "Five-minute budget."),
         "ref_object_ids": hide, "timer": 7, "budget_text": L("时间预算：5 分钟", "Time budget: 5 minutes"), "options": [
            {"id": "A", "text": L("继续找，直到全部找到", "Keep searching until you find them all"), "correct": False, "rule_id": "WF8", "feedback": L("没有时间上限会把自己也困住。", "No time limit can trap you too."), "consequence": L("火光已经能看见了。", "You can now see the flames.")},
            {"id": "B", "text": L("带上够得着的和应急包，关门窗开灯，离开后告诉消防员剩下几只、在哪", "Take what you can reach and the go-bag, close up, leave lights on, tell firefighters how many remain and where"), "correct": True, "rule_id": "WF8", "feedback": L("设时间上限，把信息交给消防员。", "Set a hard limit and hand the info to firefighters."), "consequence": ""},
            {"id": "C", "text": L("打开所有门窗让宠物自己跑", "Open all doors and windows so pets can run"), "correct": False, "rule_id": "WF8", "feedback": L("开窗会让火星进屋，宠物也更难找到。", "Open windows let embers in and pets get harder to find."), "consequence": L("火星飘进了屋里。", "Embers drift inside.")}]},
        {"id": 3, "narration": L("下山的路被堵住了，烟很浓，火光在逼近。", "The road down is blocked, the smoke is thick and the fire is closing in."),
         "ref_object_ids": [], "timer": 5, "budget_text": "", "options": [
            {"id": "A", "text": L("下车徒步往山下跑", "Get out and run downhill"), "correct": False, "rule_id": "WF9", "feedback": L("徒步离开只是最后手段。", "Leaving on foot is a last resort."), "consequence": L("浓烟让你看不清路。", "You can't see through the smoke.")},
            {"id": "B", "text": L("停到没有植被的地方，留在车里，关窗开内循环，趴低盖好毯子，打 911", "Park clear of vegetation, stay in, windows up, recirculate, get low under a blanket, call 911"), "correct": True, "rule_id": "WF9", "feedback": L("车是此刻最好的掩体。", "The car is your best shelter now."), "consequence": ""},
            {"id": "C", "text": L("掉头往回开", "Turn around and drive back"), "correct": False, "rule_id": "WF5", "feedback": L("离开后不要回去。", "Once out, don't go back."), "consequence": L("回去的路也被火封住了。", "The way back is cut off too.")}]},
    ]
    return {"title": L("山火：已经犯错之后", "Wildfire: after the first mistake"),
            "prologue": L("三小时前收到撤离警告，你划掉了：每年都发，从来没烧起来过。", "Three hours ago an evacuation warning came. You swiped it away: it comes every year and nothing ever burns."),
            "acts": acts}
