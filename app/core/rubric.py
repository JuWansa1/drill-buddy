"""Rubric rules (shared by Observer, Director, Coach, Commander) and the earthquake protective-action ladder.

Every protective action traces to an official source listed in SOURCES. Keep app.js RUBRIC in sync, or let the
front end read GET /api/rubric.
"""

RUBRIC = {
    "zh": {
        "earthquake": {
            "EQ1": "趴下、掩护、抓牢：有结实的桌子就钻到桌下抓住桌腿；教室或礼堂里就趴在座位前或两排之间；什么都没有就跪在内墙边。始终用双臂护住头颈",
            "EQ2": "远离窗户、玻璃、高柜、书架、吊灯等悬挂物",
            "EQ3": "摇晃时不要往外跑，留在原地",
            "EQ4": "摇晃停止后再撤离：走楼梯，不坐电梯，按出口路线走",
            "EQ5": "到了室外，远离建筑外墙、玻璃和电线",
            "EQ6": "摇晃时不要去追宠物，先保护自己，停了再找",
        },
        "wildfire": {
            "WF1": "收到撤离警告时，家里有宠物、孩子或老人，就立即撤离，不要等撤离令",
            "WF2": "红旗警告/极端火险天气时提前准备：每只宠物一个航空箱放门口，把猫提前关进同一个房间",
            "WF3": "应急包放门口：宠物粮和水、药物、宠物病历、证件、手电、现金",
            "WF4": "开车撤离，提前规划两条以上路线；步行和骑车不是首选",
            "WF5": "离开后不要回去拿东西或找宠物",
            "WF6": "知道自己的疏散区编号，订阅 AC Alert，手机保持开机",
            "WF7": "没听警报也不晚：看到烟或火光时，立刻撤离，不要再等官方撤离令",
            "WF8": "晚撤离要给自己设时间上限：只带够得着的宠物和应急包；关门窗、开灯，然后离开；告诉消防人员还有几只宠物、在哪个房间",
            "WF9": "车被困：车停到没有植被的地方，留在车里，引擎开着、关窗、空调内循环，趴在车内地板上，用棉或羊毛毯子盖住自己，打 911；徒步离开只是最后手段",
            "WF10": "出不了家门：躲到离火最远一侧的房间，确保有两条出路，关好所有门窗，门缝塞湿毛巾",
        },
    },
    "en": {
        "earthquake": {
            "EQ1": "Drop, Cover, Hold On: under a sturdy table, hold a leg; in a classroom or auditorium, drop in front of your seat or between rows; with nothing to get under, kneel by an interior wall. Always cover head and neck with your arms",
            "EQ2": "Stay away from windows, glass, tall cabinets, bookshelves and hanging objects like pendant lights",
            "EQ3": "Do not run outside while it shakes — stay where you are",
            "EQ4": "Evacuate only after shaking stops: stairs, never the elevator, follow the exit route",
            "EQ5": "Once outside, stay away from exterior walls, glass and power lines",
            "EQ6": "Do not chase pets during shaking — protect yourself first, search once it stops",
        },
        "wildfire": {
            "WF1": "On an evacuation WARNING, if your household has pets, kids or elders, leave immediately — do not wait for the ORDER",
            "WF2": "Prepare early on red-flag / extreme fire weather: one carrier per pet by the door, confine cats to one room ahead of time",
            "WF3": "Go-bag by the door: pet food and water, meds, pet medical records, IDs, flashlight, cash",
            "WF4": "Evacuate by car; plan two or more routes ahead; walking or cycling is not the first choice",
            "WF5": "Once out, never go back for things or pets",
            "WF6": "Know your evacuation zone ID, subscribe to AC Alert, keep your phone on",
            "WF7": "Never too late without an alert: see smoke or flame? evacuate immediately, do not wait for an official order",
            "WF8": "Late evacuation needs a hard time limit: take only reachable pets and the go-bag; close doors and windows, leave lights on, then leave; tell firefighters how many pets remain and in which room",
            "WF9": "Trapped in car: park clear of vegetation, stay inside, engine running, windows closed, AC on recirculate, lie on the floor, cover with cotton or wool blanket, call 911; leaving on foot is a last resort",
            "WF10": "Cannot leave home: shelter in the room farthest from the fire with two ways out, close all doors and windows, wet towels in door gaps",
        },
    },
}


def rule_ids(scenario):
    return list(RUBRIC["zh"][scenario].keys())


def rubric(scenario, lang="zh"):
    return RUBRIC["en" if lang == "en" else "zh"][scenario]


# Earthquake protective-action ladder. {target} = the table/desk label.
ACTIONS = {
    "lock_cover_hold": {"zh": "锁住轮子，坐着身体前倾，用手臂、书或包护住头颈，直到摇晃停止",
                        "en": "Lock your wheels, stay seated and bend forward, cover your head and neck with your arms, a book or a bag until the shaking stops"},
    "seated_cover": {"zh": "坐下或趴下，身体前倾，双手护住头颈；拐杖放在手边",
                     "en": "Sit or drop, bend forward and cover your head and neck with both hands; keep your cane within reach"},
    "under_table": {"zh": "趴下钻到{target}下面，一只手抓住桌腿，另一只手护住头颈",
                    "en": "Drop and crawl under the {target}; hold a leg with one hand and cover your head and neck with the other"},
    "between_seats": {"zh": "原地趴到座位前或两排座位之间，尽量躲在小桌板下，双臂护住头颈；摇晃时不要往门口挤",
                      "en": "Drop in front of your seat or between rows, get under the writing tablet as best you can and cover your head and neck; do not push toward the door while it shakes"},
    "stay_in_bed": {"zh": "留在床上，脸朝下，用枕头护住头颈",
                    "en": "Stay in bed, lie face down and cover your head and neck with a pillow"},
    "interior_wall": {"zh": "跪到内墙边，身体前倾护住脏器，双臂护住头颈",
                      "en": "Kneel next to an interior wall, bend over to protect vital organs and cover your head and neck with your arms"},
    "evacuate_now": {"zh": "看到烟或火光就立刻撤离，不要等撤离令",
                     "en": "See smoke or flame? Leave now, do not wait for an order"},
}

AVOID_TEMPLATES = {
    "glass": {"zh": "远离{x}", "en": "stay away from the {x}"},
    "overhead": {"zh": "别待在{x}正下方", "en": "don't stay right under the {x}"},
    "topple": {"zh": "远离{x}（可能倾倒）", "en": "stay away from the {x} (may topple)"},
}

REASON_TEXT = {
    "glass": {"zh": "玻璃可能碎裂", "en": "glass may shatter"},
    "overhead": {"zh": "头顶悬挂物可能掉落", "en": "overhead item may fall"},
    "topple": {"zh": "未固定，可能倾倒", "en": "not anchored, may topple"},
    "wall_mounted": {"zh": "墙挂物可能掉落", "en": "wall-mounted item may fall"},
    "high_shelf": {"zh": "高处物品可能掉落", "en": "items up high may fall"},
    "fire_source": {"zh": "热源或明火，震后可能起火", "en": "heat or flame source"},
    "blocks_path": {"zh": "挡住通道，延误撤离", "en": "blocks the way out"},
    "trip": {"zh": "可能绊倒", "en": "trip hazard"},
    "glass_heat": {"zh": "热辐射可能让玻璃炸裂，火星从这里进入", "en": "radiant heat can break glass and let embers in"},
    "flammable": {"zh": "易燃", "en": "flammable"},
}

SOURCES = [
    {"title": "Drop, Cover, and Hold On — Earthquake Country Alliance / ShakeOut", "url": "https://www.shakeout.org/dropcoverholdon/"},
    {"title": "FEMA P-1078: Protect Yourself During an Earthquake", "url": "https://fema.gov/sites/default/files/documents/fema-p-1078-poster-protect-yourself-during-an-earthquake.pdf"},
    {"title": "Ready.gov — Earthquakes", "url": "https://www.ready.gov/earthquakes"},
    {"title": "Earthquake safety for people with disabilities — Earthquake Country Alliance", "url": "https://www.earthquakecountry.org/disability/"},
]
