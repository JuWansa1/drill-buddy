# Drill Buddy · 引擎 v2 技术方案

- 版本：2026-12-08 定稿
- 结构参照 SHEIN O4 项目：`run.py` → `app/server.py`（只用标准库）+ `app/core/`（规则与校验，纯代码）+ `app/ai/`（模型调用与流程编排）
- 第一轮真实识别的结果见文末附录 A。本文里的每个设计决定都能在那里找到对应的现象

---

## 1. 原则

1. **模型负责"看见了什么、在哪里"，代码负责"这意味着什么"。** 风险等级、出口、保护动作、位置建议都由规则得出，每一条结论都挂着依据（规则 ID + 官方来源）。
2. **永远给出当下最好的建议。** "没有桌子"不是一个答案；答案是按官方指引的梯度，找出此刻能做的最好的保护动作（§4.3）。
3. **不编造，也不顶替。** 看不见的东西不列；识别失败就如实说失败的原因，用户自己的流程里永远不出现示例数据。示例只放在首页，并且都是真实识别、经人工核对过的。
4. **离线卡只写用户确认过的事实。** 它是灾难当下唯一的依据。
5. **每一步都可验证。** core 层是纯函数，配有离线测试（`tools/test_core_offline.py`，不调用 AI）；AI 层的每次调用都记录在案，结构化输出由代码再校验一遍。

## 2. 分工表

| 步骤 | 谁 | 说明 |
|---|---|---|
| 图片尺寸 | 代码 | 在模型档位内取最大尺寸（高分辨率档：长边 ≤ 2576、视觉 token ≤ 4784），保证坐标不被二次缩放 |
| 感知：类别、材质、属性、像素坐标框、置信度、场景（空间类型、人群、座位形式） | **AI** | 结构化输出（`output_config.format = json_schema`）。不报格位、不判风险、不判出口 |
| 清洗：枚举、越界框、重复、id | 代码 | 致命错误把错误清单带回去重问一次；仍失败 → 如实失败 |
| 九宫格标注 | 代码 | 由框计算，跨格物体可占多格。**只用于在照片上标注**，不作为位置建议 |
| 风险等级 | 代码 | 规则表 §4.1 |
| 出口 | 代码 | 规则 §4.2，允许为空，为空就如实提示 |
| **保护动作**（替代 v1 的"安全点"） | 代码 | 梯度 §4.3，永不为空，结合档案里的行动方式 |
| 位置建议 | 代码 | 以物体为参照（"远离左侧窗户、别待在吊灯正下方"），§4.4 |
| 宠物 | AI 看见 + 代码 | 照片里看见的宠物数量和位置，加上躲藏点 |
| 待确认 | 用户 | 低置信度的出口和高风险项点一下确认；可手动补出口 |
| 剧本文案 | **AI** | 只能引用确认过的物体；代码校验不变量，失败带错误重问一次，再失败用规则模板 |
| 计分、弱项 | 代码 | 间隔重复 |
| 复盘文案 | **AI** | 事实由代码给出，AI 只负责写话 |
| 实战 3 步 | 代码先出、AI 增强 | 离线卡 0 秒显示；AI 在 8 秒内返回且合法才替换 |

## 3. 目录

```
run.py                       python run.py [--port 8642]
app/server.py                静态文件 + JSON API（标准库 http.server）
app/core/taxonomy.py         物体类别、材质、属性、场景枚举
app/core/geometry.py         尺寸适配、框、九宫格、IoU
app/core/rubric.py           EQ/WF 规则（中英）+ 保护动作梯度 + 官方来源
app/core/rules.py            风险、出口、保护动作、位置建议、宠物
app/core/validate.py         感知清洗、剧本校验、应急卡校验
app/core/weak.py             计分、弱项间隔重复
app/ai/llm.py                Anthropic Messages API 客户端（标准库），错误分类，调用日志
app/ai/prompts.py            各角色 prompt 与 JSON Schema
app/ai/pipeline.py           observe / drill / coach / act 四个流程
examples/<case>/             首页示例：photo.jpg + observe.json + drill.json + coach.json + meta.json
tools/test_core_offline.py   离线测试（不调用 AI）
tools/run_examples.py        用真实 AI 重新生成示例（需要 .env.local）
```

前端（`index.html` / `app.js`）：和服务器同源时调用 `/api/*`；打不开服务器时退回离线模式（规则卡 + 本地离线卡）。示例案例是静态 JSON，在任何部署方式下都能看。

## 4. 规则

### 4.1 风险（每个物体可以命中多条规则；风险取最高，rule_ids 和 reasons 合并）

**地震**

| 规则 | 条件 | 风险 | rubric |
|---|---|---|---|
| glass | `kind==window` 或 `material==glass`（投影幕布、白板除外） | 门/窗或占画面 ≥5% 时为 high，否则 mid | EQ2 |
| overhead | `attrs.overhead` 或 kind ∈ 吊灯 / 吸顶灯 / 轨道灯 / 吊扇 / 投影仪 | 吊灯、吊扇、投影仪为 high；吸顶灯、轨道灯、其他头顶物为 mid | EQ2 |
| topple | kind ∈ 书架 / 衣柜 / 柜子 / 衣架，且未看出固定（`anchored!=yes`） | `tall` 时为 high，否则 mid | EQ2 |
| wall_mounted | `wall_mounted` 且 kind ∈ 电视 / 显示器 / 挂画 / 镜子 | mid | EQ2 |
| high_shelf | kind==other、`wall_mounted` 且 `overhead`（例如高处搁板上放着瓶罐） | mid | EQ2 |
| fire_source | 明火或热源 | mid | — |
| blocks_path | `attrs.blocks_path` | mid | EQ4 |
| trip | 杂物、电线 | low | — |

**山火**：玻璃窗和玻璃门 high（WF10）；易燃软装（窗帘、卷帘、沙发、毛毯）mid（WF10）；热源 mid；挡住通道的物体 high（WF8）；杂物 low。

### 4.2 出口
kind ∈ 门 / 通道 / 楼梯，且 `leads_outside != no`。电梯永远不算出口（EQ4），窗户不算出口。一个都没有时给出 `NO_EXIT_VISIBLE`，界面提示"照片里没看到出口，点一下标出来"。玻璃门**同时**出现在出口和危险里。

### 4.3 保护动作梯度（地震，永不为空）
来源：Earthquake Country Alliance / ShakeOut、FEMA P-1078、Ready.gov（链接在 `rubric.py` 的 `SOURCES` 里，之后可在 Preparation 页提供阅读）。

| 级 | 条件 | 动作 key |
|---|---|---|
| L0 | 档案行动方式 = 轮椅 / 助行器 | `lock_cover_hold`：锁住轮子，坐着前倾，用手臂、书或包护住头颈 |
| L0 | 档案行动方式 = 拄拐 | `seated_cover`：坐下或趴下，双手护住头颈，拐杖放在手边 |
| L1 | 有结实的桌子（table/desk、sturdy、非玻璃） | `under_table`：钻到桌下，一手抓住桌腿，一手护头 |
| L2 | 座位形式为扶手小桌板椅或固定排座（教室、礼堂） | `between_seats`：趴到座位前或两排之间，能挡多少挡多少，双臂护头颈；**不要往门口挤** |
| L3 | 在床上 | `stay_in_bed`：不下床，脸朝下，用枕头护头 |
| L4 | 以上都没有 | `interior_wall`：跪在内墙边，身体前倾护住脏器，双臂护住头颈 |

输出：`{level, action_key, rule_id:'EQ1', target_object_id?, avoid:[object_id…]}`。界面和 Commander 都用 `action_key` 去取对应的中英文案。

山火的"保护动作"就是 WF7（看到烟就走）；困在家里时用 WF10（选离火最远、有两条出路的房间）。

### 4.4 位置建议（以物体为参照）
`avoid` = 所有 high 风险中原因属于 glass / overhead / topple 的物体，按风险和面积排序，最多取 3 个。文案模板："远离{玻璃窗}，别待在{吊装投影仪}正下方"。不说格号。

### 4.5 宠物
`pets_seen` = 照片里 kind==pet 的物体（数量和位置）；`hide_spots` = 档案里有宠物时，kind ∈ 床 / 沙发，或 `gap_under` 的物体。宠物清点优先使用档案里的数量；照片里看到的数量不一致时，提示用户核对。

### 4.6 待确认
出现在出口里、或被判为 high 风险的物体，`confidence < 0.6` 时进入待确认。

## 5. 档案（Setup）
`{space_name, area, pets:[{species,count,names?}], mobility: normal|cane|walker|wheelchair, car: bool}`。兼容 v1 的自由文本 `pets:"5只猫"`：由代码解析，解析不出来就当作没填。

## 6. 剧本、复盘、实战
- **Director**：输入是确认过的物体（id、label、风险、原因）、保护动作、出口、弱项、档案。每幕输出 `ref_object_ids`。由 `validate_drill` 校验，错误码有 ACT_COUNT / OPTION_COUNT / CORRECT_COUNT / OPTION_ID_DUP / RULE_UNKNOWN / REF_UNKNOWN / TIMER_RANGE / TEXT_EMPTY。**地震第 1 幕的正确选项必须和保护动作的级别一致**（教室里就是"趴在座位前护头"，而不是"钻到长桌下"）。
- **Coach**：对错、分数、弱项都由代码先算好；AI 只写 headline、why、next_drill、household_plan。
- **Act**：先返回规则卡（0 秒）；有照片时用精简 schema（只要出口、宠物、高危物）做感知，加上 Commander，8 秒超时，合法才替换。

## 7. 弱项（间隔重复）
答错 → box=0、立即到期；答对 → box+1，到期时间推迟 1 / 3 / 7 / 21 天。下次 Director 只拿已到期的弱项，最多 3 条。

## 8. API
| 方法 | 路径 | 输入 | 输出 |
|---|---|---|---|
| GET | `/api/health` | — | `{ai: bool, model}` |
| GET | `/api/examples` | — | 示例列表 |
| POST | `/api/observe` | `{image_b64, media_type, scenario, profile, lang}` | Observe 结果（§9） |
| POST | `/api/drill` | `{observe, confirmed_ids, scenario, profile, weak, lang}` | 剧本 |
| POST | `/api/coach` | `{drill, answers, scenario, profile, lang}` | 复盘 + 新的弱项状态 |
| POST | `/api/act` | `{image_b64?, scenario, profile, offline_card?, lang}` | 3 步 + 来源 |

所有响应都带 `source: ai|rules|offline` 和 `trace`（每一步做了什么、耗时多少、调用了几次模型），前端的 Agent 日志直接展示 trace。

## 9. Observe 结果
```
{version:2, source, model, scenario, image:{w,h},
 scene:{space_type, summary, crowd, seating, image_quality},
 objects:[{id,label,kind,material,bbox,confidence,attrs,cells,primary_cell}],
 hazards:[{object_id,label,risk,rule_ids,reasons,cells}],
 exits:[{object_id,label,cells,confirmed}],
 protect:{level,action_key,rule_id,target_object_id,avoid:[…],text},
 pets:{seen:[{object_id,label,cells}], hide_spots:[…]},
 needs_confirmation:[object_id], warnings:[code], trace:[…]}
```
另提供 `to_legacy(result)`，转换成 v1 的 `{hazards,safe_spots,exits,pet_hide_spots}` 形状，供前端逐步迁移。

---

## 附录 A：第一轮真实识别（2026-12-08，claude-sonnet-5-5）
- 黑客松当天的配置：`json_object` → 400；`claude-sonnet-4-5` → 404（2026-11-30 退役）。当天 AI 调用不可能成功。
- 修好之后的 v1：两间教室都正确返回"没有出口"，**所以 v1 截图里编出来的门来自兜底演示数据，而不是模型**。v1 的问题在于没有依据的风险判断（例如"木板斜顶 · high"）、含糊的安全点（"屋内中部"），以及教室 1 漏掉了被卷帘遮住的窗户。
- v2 感知原型：教室 1、2 的窗户（被卷帘遮住）、投影幕布、黑板、吊装投影仪、扶手小桌板椅都识别正确，坐标框画回原图位置准确；你家 5 只猫全部找到，位置准确；玻璃对开门的框准确，判定通向室外。
- 发现并已在本方案中处理的问题：图片里的格子 ≠ 房间里的位置（→ §4.4 改为以物体为参照）；两排灯被合并成一个框（→ prompt 要求结构上分开的物体分别列出）；你家那张图 v2 耗时 34 秒（→ 实战模式用精简 schema，§6）。
