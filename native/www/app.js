'use strict';
/* ══════════ CONFIG ══════════ */
const CONFIG = {
  API_BASE: "https://api.anthropic.com/v1",
  API_KEY: "",
  MODEL: "claude-sonnet-5-5",
  DEMO_MODE: false,
};

/* ══════════ I18N ══════════ */
let LANG = localStorage.getItem('db_lang')==='en' ? 'en' : 'zh';
const I18N = {
zh: {
app_title:'Drill Buddy · 应急与训练', tab_emerg:'应急', tab_train:'训练', btn_profile:'我的档案',
badge_demo:'演示模式', badge_local:'本地兜底',
home_h1:'现在发生了什么？', home_sub:'选一个情景，Drill Buddy 立刻给你此刻该做的事。',
mode_emerg:'应急模式 · 真实事件，此刻行动', mode_train:'训练模式 · 计分演练，可以犯错',
step_photo:'拍照', step_look:'观察', step_drill:'演练', step_debrief:'复盘', sel_tag:'已选', home_go:'立即 →',
aria_lang:'切换语言', alt_photo:'空间照片', alt_photo_preview:'空间照片预览', lang_translating:'正在把 AI 内容翻译成中文…',
home_off_title:'来自你的训练', home_off_empty:'完成一次训练后，这里会存下针对你家/这个空间的离线应急卡与撤离清单。断网、AI 超时都能用。',
home_disclaimer:'本工具为演练与应急辅助，不替代官方警报与消防指挥。听到官方撤离令，以官方为准。',
home_app_link:'安装 App 版 →', install_t:'安装 Drill Buddy', install_s:'添加到主屏幕，像原生 App 一样打开', install_btn:'安装', install_ios:'点浏览器「分享」→「添加到主屏幕」', install_done:'已安装，去主屏幕打开吧',
ask_h1:'还在摇晃吗？', ask_sub:'先确认状态，再决定下一步。', ask_still:'还在晃', ask_stopped:'停了',
hold_h1:'放下手机。<br>趴下、掩护、抓牢。', hold_sub:'躲到结实的桌子下抓住桌腿；没有桌子就靠内墙蹲下，护住头颈。摇晃时不要往外跑。', hold_stopped:'停了',
ephoto_h1:'拍一张你现在的空间', ephoto_sub:'观察员会认出这间屋子的出口和危险位置。没有照片也可以跳过。',
ephoto_btn:'拍照 / 上传', ephoto_change:'更换照片', ephoto_go:'生成此刻 3 步 →', ephoto_skip:'跳过，直接给建议',
e_back_home:'返回首页', e_count_label:'撤离时间预算', e_count_done:'时间到：只带够得着的宠物和应急包，关门窗、开灯，立刻离开。',
e_tools:'工具', e_pet_title:'宠物清点', e_pet_hint:'点状态切换：未确认 → 已带 → 躲藏中。躲藏中的位置会写进消防员卡。',
e_sms_t:'通知家人和邻居', e_sms_s:'预填短信，由你自己发送', e_tel_t:'打 911', e_tel_s:'火困住人、宠物失联、有人受伤',
e_ff_t:'给消防员看', e_ff_s:'全屏大字：位置、宠物、躲藏点', e_off_title:'来自你的训练', e_off_card:'离线应急卡', e_off_plan:'撤离清单',
src_ai:'实时 AI', src_demo:'示例数据', src_offline:'离线卡', src_default:'默认卡',
tag_demo:'(示例数据)', tag_offline:'(离线卡)', tag_default:'(默认卡)',
cmd_thinking:'指挥官思考中…', cmd_loading:'④ 指挥官正在结合这个空间给你此刻 3 步…', headline_fallback:'此刻 3 步',
sc_earthquake:'地震', sc_wildfire:'山火', sc_school:'校园枪击', sc_house:'室内火灾', sc_soon:'即将推出',
sc_eq_desc:'趴下 · 掩护 · 抓牢', sc_wf_desc:'家庭撤离 · 带宠物',
train_chip_edit:'修改 ›', setup_h1:'拍一张你所在的空间', setup_sub:'AI 会看懂这个房间，为你写一场只属于这里的演练。',
setup_btn_photo:'拍照 / 上传空间照片', setup_photo_ready:'照片已就绪（点击更换）', setup_rephoto:'更换',
setup_scen:'选择情景', setup_start:'开始观察 →', setup_hint:'请先上传一张空间照片（演示模式下可直接开始）',
setup_privacy:'请只拍空间，不要拍人脸。本工具为演练辅助，不替代学校或消防部门的正式培训。',
look_h2:'① 观察员看到的空间', look_loading:'观察员正在分析这个空间…',
look_haz:'危险物', look_safe:'安全点', look_exit:'出口', look_pet:'宠物躲藏处', look_btn_drill:'开始演练', grid_n:'{g} 号格',
risk_high:'高', risk_mid:'中', risk_low:'低',
look_demo_note:'示例标注 · 未分析这张照片：当前为本地兜底，九宫格标注是示例数据。接入 API key 后，观察员才会真正识别你的空间。',
prologue_kicker:'序 幕', prologue_alert:'AC ALERT · 紧急警报', prologue_ago:'3 小时前',
prologue_warn_t:'撤离警告 Evacuation Warning', prologue_warn_s:'您所在区域存在山火威胁，请做好撤离准备…', prologue_swipe:'︿ 上滑忽略', prologue_continue:'继续',
hud_score:'生存分数', act_label:'第 {i} / {n} 幕 · {title}', banner_pre:'⚠ 上一幕的代价：', banner_timeout:'你愣住了，时间白白流走。', banner_fallback:'你的错误决定造成了后果。',
fb_correct:'✓ 正确。', fb_rule:'规则 {id}：{text}', fb_timeout:'⏱ 你愣住了。真正的危险里，犹豫也会付出代价。', fb_timeout_right:'正确做法（{id}）：{text}', fb_wrong_fallback:'这个决定带来代价。',
debrief_loading:'③ 教练正在复盘…', debrief_score:'生存分数', debrief_review:'逐幕复盘', debrief_act:'第 {n} 幕', debrief_right:'正确做法：',
debrief_memory:'记忆更新', debrief_no_weak:'本次没有弱项，记忆保持。', debrief_again:'再练一次（针对弱项）', debrief_newspace:'换一个空间',
share_footer:'Drill Buddy · 截图分享给家人',
coach_head_hi:'冷静、果断。今天的你，可以保护自己和家人。', coach_head_mid:'你撑过来了，但有几个决定值得再练一次。', coach_head_low:'这次演练暴露了真实的弱点——这正是演练的意义。',
coach_timeout_why:'犹豫超过了时限。真正的危险里，犹豫也会付出代价。',
coach_next_weak:'下次优先训练：{weak}。导演会围绕这些规则出题。', coach_next_all:'全部正确！换一个空间，或挑战更短的反应时间。',
log_workflow:'Agent 工作流', log_empty:'开始任一流程后，这里实时显示每个 Agent 的步骤与原始 JSON。',
log_foot:'演练辅助 · 规则来源 FEMA / ShakeOut / CAL FIRE / NFPA', log_json:'查看原始 JSON ▸', none:'无',
log_profile:'读取档案', log_profile_sub:'{summary}', log_look:'① 观察员 Look', log_look_run:'正在识别空间…',
log_look_found:'发现 {h} 个危险物、{s} 个安全点、{e} 个出口、{p} 个宠物躲藏处',
log_look_skip:'已跳过（无照片），指挥官按档案与通用规则给建议',
log_cmd:'④ 指挥官 Commander', log_cmd_run:'正在生成此刻 3 步…', log_cmd_done:'此刻 3 步已生成（{src}）',
log_tools:'工具就绪', log_tools_sub:'宠物清点 / 短信 / 911 / 消防员卡 已挂载',
log_dir:'② 导演 Drill Director', log_dir_run:'正在编写 3 幕剧本…', log_dir_done:'已根据空间 + 档案 + 弱项 [{weak}] 生成 {n} 幕剧本《{title}》',
log_exec:'演练执行', log_exec_sub:'前端运行，零 AI 延迟',
log_coach:'③ 教练 Coach', log_coach_run:'正在复盘…', log_coach_done:'复盘完成，弱项 [{weak}] 已写入记忆；离线应急卡已存本机',
log_adapt:'↻ 记忆', log_adapt_sub:'下次将优先训练 [{weak}]',
profile_title:'我的档案', profile_shared:'两个 tab 共用', profile_back:'‹ 返回', preset_venue:'比赛场地', preset_home:'我家（5 只猫）',
f_area:'所在区域', f_floor:'楼层', f_members:'家庭成员', f_car:'是否有车', f_pets:'宠物（种类 + 数量 + 备注）', f_zone:'疏散区编号（可空）',
ph_area:'例如：北伯克利山区', ph_floor:'例如：1 楼 / 高层 12 楼', ph_members:'例如：1 人（成人）', ph_pets:'例如：猫 5 只（Coco 易应激…）；无宠物留空', ph_zone:'例如：BRK-E052',
car_yes:'有车', car_no:'无车', profile_save:'保存档案', profile_note:'档案保存在本机，应急与训练共用。',
unfilled_area:'未填写区域', unfilled:'未填写', no_pets:'无宠物',
ff_kicker:'给消防员看 · FIRE CREW INFO', ff_close:'关闭', ff_loc:'位置', ff_people:'人员', ff_pets:'宠物', ff_petpos:'宠物位置', ff_haz:'屋内危险', ff_car:'车辆', ff_zone:'疏散区 ',
ff_pets_v:'共 {n} 只 · 已带 {taken} 只{rest}', ff_pets_rest:' · 屋内可能还有 {n} 只', ff_hiding:'躲藏中：{names}', ff_unconf:'未确认：{names}', ff_spots:'可能位置：{spots}',
pet_s0:'未确认', pet_s1:'已带', pet_s2:'躲藏中', pet_taken:'已带', pet_hiding:'躲藏中', pet_fallback:'宠物 {i}',
sms_body:'[Drill Buddy {scen}] 我在 {area}（{floor}）。{pets}我正在撤离，请回复确认。收到官方警报以官方为准。',
sms_pets:'{n} 只宠物，{taken} 只已带。',
alert_img_fail:'图片读取失败，请换一张或跳过', placeholder_photo:'演示空间（未上传照片）',
card_title_eq:'地震 · 离线应急卡', card_title_wf:'山火 · 离线应急卡',
card_eq1_exit:'摇晃停后从 {name}{gs} 走楼梯撤离，不坐电梯。', card_eq1_gen:'摇晃停止后再撤离：走楼梯，不坐电梯，按出口路线走。',
card_eq2_haz:'到室外远离外墙、电线和 {name} 一类玻璃/悬挂物。', card_eq2_gen:'到了室外，远离建筑外墙、玻璃和电线。',
card_eq3:'余震来时立刻再次趴下、掩护、抓牢。', card_eq_aft:'余震可能几分钟内到来：再晃就再趴下。', card_eq_pet:'摇晃时不要追宠物，先保护自己，停了再找（EQ6）。',
card_wf1:'看到烟或火光立刻撤离，不等官方撤离令。',
card_wf2_pets:'给自己设时间上限：只带够得着的宠物和应急包{hide}，关门窗、开灯，把位置告诉消防员。',
card_wf2_hide:'；抓不到的可能在 {hide}', card_wf2_gen:'给自己设时间上限：只带够得着的宠物和应急包；关门窗、开灯，然后离开。',
card_wf3_car:'开车撤离，走预想的两条路线之一；路上不回头。', card_wf3_nocar:'撤离优先搭车；步行和骑车不是首选；路上不回头。',
card_wf_pet:'红旗警告日就把每只宠物一个航空箱放门口、猫提前关进同一个房间（WF2）。',
grid_suffix:'（{g} 号格）', plan_none:'这次训练没有生成撤离清单（无宠物家庭情景）。', dir_writing:'导演正在为这个空间编写剧本…',
other_lang_tag:' · 中文', cmd_head_suffix:'：此刻 3 步',
},
en: {
app_title:'Drill Buddy · Emergency & Drill', tab_emerg:'Emergency', tab_train:'Drill', btn_profile:'Profile',
badge_demo:'Demo mode', badge_local:'Local fallback',
home_h1:'What is happening right now?', home_sub:'Pick a scenario — Drill Buddy tells you what to do this second.',
mode_emerg:'EMERGENCY · real event, act now', mode_train:'DRILL MODE · scored practice, mistakes OK',
step_photo:'Photo', step_look:'Look', step_drill:'Drill', step_debrief:'Debrief', sel_tag:'Selected', home_go:'Now →',
aria_lang:'Switch language', alt_photo:'Space photo', alt_photo_preview:'Space photo preview', lang_translating:'Translating AI content into English…',
home_off_title:'From your drills', home_off_empty:'Finish one drill and an offline emergency card + evacuation checklist for your home / this space is saved here. Works with no network and when AI times out.',
home_disclaimer:'Drill and emergency aid only — not a replacement for official alerts or fire command. If an official evacuation order arrives, follow it.',
home_app_link:'Get the app version →', install_t:'Install Drill Buddy', install_s:'Add to Home Screen and launch like a native app', install_btn:'Install', install_ios:'Tap Share → Add to Home Screen', install_done:'Installed — open it from your Home Screen',
ask_h1:'Is it still shaking?', ask_sub:'Confirm the state first, then decide the next move.', ask_still:'Still shaking', ask_stopped:'It stopped',
hold_h1:'Put the phone down.<br>Drop. Cover. Hold on.', hold_sub:'Get under a sturdy table and hold a leg; no table? Crouch by an interior wall, protect head and neck. Do not run outside while it shakes.', hold_stopped:'It stopped',
ephoto_h1:'Photograph the space you are in', ephoto_sub:'The Look agent will spot exits and hazards in this room. No photo? You can skip.',
ephoto_btn:'Take / upload photo', ephoto_change:'Change photo', ephoto_go:'Generate my 3 steps →', ephoto_skip:'Skip, just give advice',
e_back_home:'Back to home', e_count_label:'Evacuation time budget', e_count_done:'Time is up: take only reachable pets and the go-bag, close doors and windows, leave lights on, get out now.',
e_tools:'Tools', e_pet_title:'Pet roll call', e_pet_hint:'Tap to cycle: unconfirmed → with me → hiding. Hiding locations go onto the fire-crew card.',
e_sms_t:'Text family & neighbors', e_sms_s:'Prefilled SMS — you press send', e_tel_t:'Call 911', e_tel_s:'Fire traps people, pets missing, anyone injured',
e_ff_t:'Show to fire crew', e_ff_s:'Full-screen big type: location, pets, hiding spots', e_off_title:'From your drills', e_off_card:'Offline card', e_off_plan:'Evacuation list',
src_ai:'Live AI', src_demo:'Sample data', src_offline:'Offline card', src_default:'Default card',
tag_demo:'(sample)', tag_offline:'(offline)', tag_default:'(default)',
cmd_thinking:'Commander thinking…', cmd_loading:'④ Commander is writing your 3 steps for this space…', headline_fallback:'Your 3 steps now',
sc_earthquake:'Earthquake', sc_wildfire:'Wildfire', sc_school:'Campus shooter', sc_house:'House fire', sc_soon:'Coming soon',
sc_eq_desc:'Drop · Cover · Hold on', sc_wf_desc:'Home evacuation · with pets',
train_chip_edit:'Edit ›', setup_h1:'Photograph the space you are in', setup_sub:'AI reads this room and writes a drill that belongs only to it.',
setup_btn_photo:'Take / upload a space photo', setup_photo_ready:'Photo ready (tap to change)', setup_rephoto:'Change',
setup_scen:'Pick a scenario', setup_start:'Start looking →', setup_hint:'Upload a space photo first (in demo mode you can start directly)',
setup_privacy:'Photograph the space only, never faces. Drill aid — not a replacement for school or fire-department training.',
look_h2:'① What the Look agent sees', look_loading:'Look agent is reading this space…',
look_haz:'Hazards', look_safe:'Safe spots', look_exit:'Exits', look_pet:'Pet hiding spots', look_btn_drill:'Start the drill', grid_n:'cell {g}',
risk_high:'high', risk_mid:'mid', risk_low:'low',
look_demo_note:'Sample overlay · this photo was not analyzed: running on local fallback, so the grid labels are sample data. Connect an API key and the Look agent will recognize your actual space.',
prologue_kicker:'PROLOGUE', prologue_alert:'AC ALERT · EMERGENCY', prologue_ago:'3h ago',
prologue_warn_t:'Evacuation Warning', prologue_warn_s:'Wildfire threat in your area. Prepare to evacuate…', prologue_swipe:'︿ swipe up to dismiss', prologue_continue:'Continue',
hud_score:'Survival score', act_label:'Act {i} / {n} · {title}', banner_pre:'⚠ Cost of the last act: ', banner_timeout:'You froze. The time burned away.', banner_fallback:'Your wrong call had consequences.',
fb_correct:'✓ Correct.', fb_rule:'Rule {id}: {text}', fb_timeout:'⏱ You froze. In a real emergency, hesitation costs too.', fb_timeout_right:'Right move ({id}): {text}', fb_wrong_fallback:'That call has a cost.',
debrief_loading:'③ Coach is reviewing…', debrief_score:'Survival score', debrief_review:'Act-by-act review', debrief_act:'Act {n}', debrief_right:'Right move: ',
debrief_memory:'Memory update', debrief_no_weak:'No weak rules this run — memory unchanged.', debrief_again:'Drill again (target weak rules)', debrief_newspace:'Try another space',
share_footer:'Drill Buddy · screenshot & share with family',
coach_head_hi:'Calm and decisive. Today, you can protect yourself and your family.', coach_head_mid:'You made it through — but a few calls deserve another rep.', coach_head_low:'This run exposed real weak spots — that is exactly what drills are for.',
coach_timeout_why:'Hesitation ran past the limit. In a real emergency, hesitation costs too.',
coach_next_weak:'Next drill prioritizes: {weak}. The Director will build acts around these rules.', coach_next_all:'All correct! Try another space, or race a shorter clock.',
log_workflow:'Agent workflow', log_empty:'Start any flow and each agent step + raw JSON appears here live.',
log_foot:'Drill aid · rules from FEMA / ShakeOut / CAL FIRE / NFPA', log_json:'View raw JSON ▸', none:'none',
log_profile:'Read profile', log_profile_sub:'{summary}', log_look:'① Look', log_look_run:'Reading the space…',
log_look_found:'Found {h} hazards, {s} safe spots, {e} exits, {p} pet hiding spots',
log_look_skip:'Skipped (no photo). Commander advises from profile + general rules',
log_cmd:'④ Commander', log_cmd_run:'Writing your 3 steps…', log_cmd_done:'3 steps ready ({src})',
log_tools:'Tools ready', log_tools_sub:'Pet roll call / SMS / 911 / fire-crew card mounted',
log_dir:'② Drill Director', log_dir_run:'Writing the 3-act script…', log_dir_done:'Built {n} acts from space + profile + weak rules [{weak}]: “{title}”',
log_exec:'Drill runtime', log_exec_sub:'Runs in frontend, zero AI latency',
log_coach:'③ Coach', log_coach_run:'Reviewing…', log_coach_done:'Review done. Weak rules [{weak}] written to memory; offline card saved on device',
log_adapt:'↻ Memory', log_adapt_sub:'Next drill prioritizes [{weak}]',
profile_title:'My Profile', profile_shared:'shared by both tabs', profile_back:'‹ Back', preset_venue:'Hackathon venue', preset_home:'My home (5 cats)',
f_area:'Area', f_floor:'Floor', f_members:'Household members', f_car:'Car available?', f_pets:'Pets (species + count + notes)', f_zone:'Evacuation zone ID (optional)',
ph_area:'e.g. North Berkeley hills', ph_floor:'e.g. 1st floor / 12th floor', ph_members:'e.g. 1 adult', ph_pets:'e.g. 5 cats (Coco stress-prone…); leave empty if none', ph_zone:'e.g. BRK-E052',
car_yes:'Has car', car_no:'No car', profile_save:'Save profile', profile_note:'Profile stays on this device, shared by Emergency and Drill.',
unfilled_area:'Area not set', unfilled:'Not set', no_pets:'No pets',
ff_kicker:'SHOW TO FIRE CREW · INFO', ff_close:'Close', ff_loc:'LOCATION', ff_people:'PEOPLE', ff_pets:'PETS', ff_petpos:'PET LOCATIONS', ff_haz:'INDOOR HAZARDS', ff_car:'VEHICLE', ff_zone:'zone ',
ff_pets_v:'{n} total · {taken} with me{rest}', ff_pets_rest:' · up to {n} still inside', ff_hiding:'Hiding: {names}', ff_unconf:'Unconfirmed: {names}', ff_spots:'Likely spots: {spots}',
pet_s0:'Unconfirmed', pet_s1:'With me', pet_s2:'Hiding', pet_taken:'with me', pet_hiding:'hiding', pet_fallback:'Pet {i}',
sms_body:'[Drill Buddy {scen}] I am at {area} ({floor}). {pets}I am evacuating now — please reply OK. Official alerts override this message.',
sms_pets:'{n} pets, {taken} with me. ',
alert_img_fail:'Could not read that image. Try another or skip.', placeholder_photo:'Demo space (no photo uploaded)',
card_title_eq:'Earthquake · offline card', card_title_wf:'Wildfire · offline card',
card_eq1_exit:'Once shaking stops, leave via {name}{gs} — stairs, never the elevator.', card_eq1_gen:'Evacuate only after shaking stops: stairs, no elevator, follow the exit route.',
card_eq2_haz:'Outside, stay away from exterior walls, power lines and glass / hanging objects like {name}.', card_eq2_gen:'Outside, stay away from exterior walls, glass and power lines.',
card_eq3:'If an aftershock hits: drop, cover, hold on again immediately.', card_eq_aft:'Aftershocks can arrive within minutes: if it shakes again, drop again.', card_eq_pet:'Do not chase pets while shaking — protect yourself first, search once it stops (EQ6).',
card_wf1:'See smoke or flame? Evacuate immediately — do not wait for an official order.',
card_wf2_pets:'Set yourself a time limit: take only reachable pets and the go-bag{hide}; close doors and windows, leave lights on, tell firefighters where the rest are.',
card_wf2_hide:'; unreachable ones may be at {hide}', card_wf2_gen:'Set yourself a time limit: take only reachable pets and the go-bag; close doors and windows, leave lights on, then leave.',
card_wf3_car:'Drive out via one of your two planned routes; never turn back.', card_wf3_nocar:'Leave by car if at all possible; walking or cycling is not the first choice; never turn back.',
card_wf_pet:'On red-flag days: one carrier per pet by the door, cats confined to one room early (WF2).',
grid_suffix:' (cell {g})', plan_none:'This drill produced no evacuation checklist (no-pet household scenario).', dir_writing:'Director is writing a script for this space…',
other_lang_tag:' · EN', cmd_head_suffix:': your 3 steps now',
}
};
function t(k,vars){
  let s = (I18N[LANG]&&I18N[LANG][k]) || I18N.zh[k] || k;
  if(vars) for(const key of Object.keys(vars)) s = s.split('{'+key+'}').join(String(vars[key]));
  return s;
}
function scenName(sc){ return t('sc_'+sc); }
function rubric(sc){ return LANG==='en'?RUBRIC_EN[sc]:RUBRIC[sc]; }
function carLabel(v){ return v==='有车'?t('car_yes'):v==='无车'?t('car_no'):v; }
function joinSep(){ return LANG==='en'?', ':'、'; }
let toastTimer=null;
function showToast(msg){
  const el=$('toast'); el.textContent=msg; el.classList.remove('hidden');
  if(toastTimer)clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.add('hidden'),3200);
}
let langEpoch=0;
function applyLang(){
  langEpoch++;
  const ep=langEpoch;
  const guard=fn=>tr=>{ if(ep===langEpoch) fn(tr); };
  document.documentElement.lang = LANG==='en'?'en':'zh-CN';
  document.title = t('app_title');
  document.querySelectorAll('[data-i18n]').forEach(el=>{ el.textContent=t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-html]').forEach(el=>{ el.innerHTML=t(el.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el=>{ el.placeholder=t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el=>{ el.alt=t(el.dataset.i18nAlt); });
  $('btnLang').setAttribute('aria-label',t('aria_lang'));
  $('langLabel').textContent = LANG==='en'?'中文':'EN';
  $('demoBadge').textContent = CONFIG.DEMO_MODE?t('badge_demo'):t('badge_local');
  syncPresetLang();
  $('trainProfileText').textContent = profileSummary(S.profile);
  renderScenGrid(); renderEHome(); renderLog(); renderStepper();
  $('btnPhoto').textContent = S.photo?t('setup_photo_ready'):t('setup_btn_photo');
  $('btnEPhoto').textContent = E.photo?t('ephoto_change'):t('ephoto_btn');
  if(S.lookSource==='demo' && S.look) S.look=demoLook(S.scenario);
  if(E.step==='eSteps' && E.card){
    if(E.src==='demo') E.card=demoCommander(E.scenario);
    else if(E.src==='offline'){
      const oc=offlineCardLang(E.scenario);
      if(oc) E.card={headline:oc.title.split(' · ')[0]+t('cmd_head_suffix'),steps:oc.steps,aftershock_note:oc.aftershock_note,pet_note:oc.pet_note};
      else { E.card=buildCard(E.scenario,S.profile,E.look); E.src='default'; }
    }
    else if(E.src==='default') E.card=buildCard(E.scenario,S.profile,E.look);
    renderEStepsContent(); renderPetCheck(); updateSms(); refreshEOffline();
  }
  if(S.view==='look' && S.look) renderLook();
  if(S.view==='drill' && S.drill){
    if(S.drillSource==='demo'){ S.drill=demoDrill(S.scenario); }
    if(!$('prologue').classList.contains('hidden')) $('prologueText').textContent=S.drill.prologue||'';
    if(!$('drillMain').classList.contains('hidden')){ renderActContent(S.actIndex); refreshDrillFeedback(); }
  }
  if(S.view==='debrief' && S.lastCoach){
    if(S.coachSource==='demo') S.lastCoach=coachFallback();
    renderDebrief(S.lastCoach);
  }
  if(S.photoPlaceholder){ S.photo=placeholderPhoto(); if(S.view==='look'&&S.look)renderLook(); }
  if(!$('cardViewer').classList.contains('hidden')) renderViewer();
  if(!$('ffOverlay').classList.contains('hidden')) renderFF();
  if(!$('profilePage').classList.contains('hidden')) fillProfile(S.profile);
  const jobs=[];
  if(S.lookSource==='ai'&&S.look) jobs.push(autoTranslate(S.look).then(guard(tr=>{ S.look=tr; if(S.view==='look')renderLook(); })));
  if(S.drillSource==='ai'&&S.drill) jobs.push(autoTranslate(S.drill).then(guard(tr=>{ S.drill=tr;
    if(!$('prologue').classList.contains('hidden')) $('prologueText').textContent=tr.prologue||'';
    if(S.view==='drill'&&!$('drillMain').classList.contains('hidden')){ renderActContent(S.actIndex); refreshDrillFeedback(); } })));
  if(S.coachSource==='ai'&&S.lastCoach) jobs.push(autoTranslate(S.lastCoach).then(guard(tr=>{ S.lastCoach=tr; if(S.view==='debrief')renderDebrief(tr); })));
  if(E.lookSrc==='ai'&&E.look) jobs.push(autoTranslate(E.look).then(guard(tr=>{ E.look=tr; })));
  if(E.src==='ai'&&E.card) jobs.push(autoTranslate(E.card).then(guard(tr=>{ E.card=tr; if(E.step==='eSteps')renderEStepsContent(); })));
  if(jobs.length){ showToast(t('lang_translating')); Promise.all(jobs).then(()=>{ if(ep===langEpoch) $('toast').classList.add('hidden'); }); }
}
function syncPresetLang(){
  const p=S.profile; if(!p||!p.preset) return;
  const other=LANG==='en'?'zh':'en';
  const src=PRESETS[other]&&PRESETS[other][p.preset];
  if(!src) return;
  const cur=Object.assign({},p); delete cur.preset;
  if(JSON.stringify(cur)!==JSON.stringify(src)) return;
  S.profile=Object.assign({},PRESETS[LANG][p.preset],{preset:p.preset});
  localStorage.setItem('profile',JSON.stringify(S.profile));
}
function sysTranslate(){
  return LANG==='en'
    ? 'You are a translation engine. Translate every human-readable string value in the given JSON into English. Keep all keys, ids, rule_id values, grid numbers, booleans and array lengths exactly unchanged. Return only the JSON object.'
    : '你是一个翻译引擎。把给定 JSON 中所有人类可读的字符串值翻译成简体中文。保持所有键名、id、rule_id 值、格号、布尔值与数组长度完全不变。只返回 JSON 对象。';
}
async function autoTranslate(obj){
  const keys=JSON.stringify(Object.keys(obj));
  const r=await callAI(sysTranslate(), JSON.stringify(obj), ()=>obj,
    d=>d&&typeof d==='object'&&JSON.stringify(Object.keys(d))===keys, 8000, 'offline');
  return r.data;
}
function setLang(l){
  if(l===LANG)return;
  LANG=l; localStorage.setItem('db_lang',l);
  applyLang();
}

/* ══════════ RUBRIC ══════════ */
const RUBRIC = {
earthquake: {
EQ1:"趴下、掩护、抓牢（Drop, Cover, Hold On）：躲到结实的桌子下抓住桌腿；没有桌子就靠内墙蹲下，护住头颈",
EQ2:"远离窗户、玻璃、高柜、书架、吊灯等悬挂物",
EQ3:"摇晃时不要往外跑，留在原地",
EQ4:"摇晃停止后再撤离：走楼梯，不坐电梯，按出口路线走",
EQ5:"到了室外，远离建筑外墙、玻璃和电线",
EQ6:"摇晃时不要去追宠物，先保护自己，停了再找"},
wildfire: {
WF1:"收到撤离警告时，家里有宠物、孩子或老人，就立即撤离，不要等撤离令",
WF2:"红旗警告/极端火险天气时提前准备：每只宠物一个航空箱放门口，把猫提前关进同一个房间",
WF3:"应急包放门口：宠物粮和水、药物、宠物病历、证件、手电、现金",
WF4:"开车撤离，提前规划两条以上路线；步行和骑车不是首选",
WF5:"离开后不要回去拿东西或找宠物",
WF6:"知道自己的疏散区编号，订阅 AC Alert，手机保持开机",
WF7:"没听警报也不晚：看到烟或火光时，立刻撤离，不要再等官方撤离令",
WF8:"晚撤离要给自己设时间上限：只带够得着的宠物和应急包；关门窗、开灯，然后离开；告诉消防人员还有几只宠物、在哪个房间",
WF9:"车被困：车停到没有植被的地方，留在车里，引擎开着、关窗、空调内循环，趴在车内地板上，用棉或羊毛毯子盖住自己，打 911；徒步离开只是最后手段",
WF10:"出不了家门：躲到离火最远一侧的房间，确保有两条出路，关好所有门窗，门缝塞湿毛巾"}
};
const RUBRIC_EN = {
earthquake: {
EQ1:"Drop, Cover, Hold On: get under a sturdy table and hold a leg; no table? crouch by an interior wall, protect head and neck",
EQ2:"Stay away from windows, glass, tall cabinets, bookshelves and hanging objects like pendant lights",
EQ3:"Do not run outside while it shakes — stay where you are",
EQ4:"Evacuate only after shaking stops: stairs, never the elevator, follow the exit route",
EQ5:"Once outside, stay away from exterior walls, glass and power lines",
EQ6:"Do not chase pets during shaking — protect yourself first, search once it stops"},
wildfire: {
WF1:"On an evacuation WARNING, if your household has pets, kids or elders, leave immediately — do not wait for the ORDER",
WF2:"Prepare early on red-flag / extreme fire weather: one carrier per pet by the door, confine cats to one room ahead of time",
WF3:"Go-bag by the door: pet food and water, meds, pet medical records, IDs, flashlight, cash",
WF4:"Evacuate by car; plan two or more routes ahead; walking or cycling is not the first choice",
WF5:"Once out, never go back for things or pets",
WF6:"Know your evacuation zone ID, subscribe to AC Alert, keep your phone on",
WF7:"Never too late without an alert: see smoke or flame? evacuate immediately, do not wait for an official order",
WF8:"Late evacuation needs a hard time limit: take only reachable pets and the go-bag; close doors and windows, leave lights on, then leave; tell firefighters how many pets remain and in which room",
WF9:"Trapped in car: park clear of vegetation, stay inside, engine running, windows closed, AC on recirculate, lie on the floor, cover with cotton or wool blanket, call 911; leaving on foot is a last resort",
WF10:"Cannot leave home: shelter in the room farthest from the fire with two ways out, close all doors and windows, wet towels in door gaps"}
};

/* ══════════ SYSTEM PROMPTS ══════════ */
const LOOK_SYSTEM = `你是应急安全观察员。分析这张室内空间照片，把画面分成 3x3 九宫格（1=左上，2=上中，3=右上，4=左中，5=中心，6=右中，7=左下，8=下中，9=右下）。找出与当前情景相关的危险物、可以躲避的安全点、出口（门、走廊、窗）。如果档案里有宠物，额外找出宠物可能躲藏的地方（床底、沙发下、柜子后）。只描述照片里能看到的东西，不要猜测看不到的东西。
命名纪律：门和窗按画面里的实际材质与类型命名（玻璃推拉门、玻璃门、木门、落地窗……）。画面里是玻璃门就写"玻璃门/玻璃推拉门"，不要写成"前门/大门"。玻璃门和大窗一律同时列入 hazards（地震易碎、山火热辐射易炸裂）；若玻璃门是唯一可见的出口，exits 里仍写它的真实名字，不要美化。grid 必须是该物体在画面中的实际格位，先看清再标。只返回 JSON：
{"space_type":"","summary":"一句话描述","hazards":[{"name":"","grid":1,"risk":"high|mid|low","reason":""}],"safe_spots":[{"name":"","grid":1,"why":""}],"exits":[{"name":"","grid":1}],"pet_hide_spots":[{"name":"","grid":1}]}`;

const DIRECTOR_SYSTEM = `你是应急演练导演。基于这个真实空间和用户档案，写一个 3 幕的分支演练剧本，用第二人称"你"，每幕 1-2 句，紧张但克制，不渲染血腥。
通用要求：
- 剧情必须引用空间里真实的物品和九宫格位置（例如"你坐在 5 号格的长桌旁，3 号格是落地窗"）。
- 每幕 3 个选项，恰好 1 个正确；错误选项必须是人在慌乱中真会做的事。
- 每个选项都要标注 rule_id，必须来自给定的 RUBRIC。
- 如果 weak_rules 不为空，至少一幕专门考察出错次数最多的那条规则。
- timer：第 1 幕 10，第 2 幕 7，第 3 幕 5。
地震剧本结构：①开始摇晃 ②东西掉落或靠近窗户/悬挂物 ③摇晃停止，该撤离了。
山火剧本结构（"已经犯错之后"的绝望剧本）：
- prologue：三小时前收到撤离警告，你划掉了，旁白"每年都发，从来没烧起来过。"
- ① 看到窗外山脊冒烟，风往这边吹（考 WF7）
- ② 时间预算 5 分钟：一部分宠物已经抓到，另一部分躲在 pet_hide_spots 的真实位置（考 WF8），budget_text 写"时间预算：5 分钟"
- ③ 下山路被堵，烟浓、火光逼近（考 WF9）
只返回 JSON：
{"title":"","prologue":"（可空）","acts":[{"id":1,"narration":"","focus_grid":1,"timer":10,"budget_text":"（可空）","options":[{"id":"A","text":"","correct":true,"rule_id":"","feedback":"为什么对/错，一句话","consequence":"选错时的后果，一句话；正确选项留空"}]}]}`;

const COACH_SYSTEM = `你是应急演练教练。根据作答记录复盘，语气克制、诚实、鼓励，只依据 RUBRIC 解释对错。如果是山火情景且有宠物没能带走，用平静不煽情的语气指出"如果在收到警报时就离开，就不需要做这个选择"，并把 WF1 列为最优先的弱项。有宠物的家庭情景要输出 household_plan，内容根据档案个性化（例如"准备 5 个航空箱"），并包含一份「红旗警告日 10 分钟准备清单」。只返回 JSON：
{"headline":"","acts_review":[{"act":1,"result":"correct|wrong|timeout","rule_id":"","why":"","right_action":""}],"weak_rules":[""],"next_drill":"","household_plan":{"title":"","items":[""]}}`;

const COMMANDER_SYSTEM = `你是应急指挥官。用户正处在真实灾害中，时间极短，可能正在发抖。基于空间观察 JSON（可能为 null，表示没有照片）、用户档案和 RUBRIC，给出"此刻 3 步"：每步一句话、命令式、可立即执行。
要求：
- 有空间观察时，必须引用真实出口和危险物的九宫格位置（例如"从 9 号格的门走楼梯"）。
- 地震：优先 EQ4、EQ5，第三步提醒余震时再次趴下、掩护、抓牢（EQ1）；aftershock_note 必填。
- 山火：优先 WF7、WF8、WF4；有宠物时 pet_note 结合 WF2/WF8，写明抓不到就告诉消防员位置。
- 不渲染恐慌，不编造空间里不存在的东西。只返回 JSON：
{"headline":"","steps":[{"n":1,"text":"","rule_id":""}],"aftershock_note":"","pet_note":""}`;

const LOOK_SYSTEM_EN = `You are an emergency-safety Look agent. Analyze this indoor photo and divide the frame into a 3x3 grid (1=top-left, 2=top-center, 3=top-right, 4=mid-left, 5=center, 6=mid-right, 7=bottom-left, 8=bottom-center, 9=bottom-right). Find hazards relevant to the scenario, safe spots to take cover, exits (doors, corridors, windows). If the profile lists pets, also find likely pet hiding spots (under beds, under sofas, behind cabinets). Describe only what is visible in the photo; never guess unseen things.
Naming discipline: name doors and windows by their actual material and type as seen (sliding glass door, glass door, solid wood door, floor-to-ceiling window...). If it is a glass door, call it a glass door — never "front door" or "main entry". Glass doors and big windows are hazards (they shatter in quakes and burst under radiant heat): always list them in hazards; if a glass door is the only visible way out, keep its true name in exits as well. Each grid number must be the cell where the object actually appears — look carefully before assigning. Return JSON only:
{"space_type":"","summary":"one sentence","hazards":[{"name":"","grid":1,"risk":"high|mid|low","reason":""}],"safe_spots":[{"name":"","grid":1,"why":""}],"exits":[{"name":"","grid":1}],"pet_hide_spots":[{"name":"","grid":1}]}`;

const DIRECTOR_SYSTEM_EN = `You are an emergency-drill Director. Based on this real space and the user profile, write a 3-act branching drill script in second person ("you"), 1-2 sentences per act, tense but restrained, never gory.
Rules:
- The plot must reference real objects and grid cells from the space (e.g. "you sit at the long table in cell 5; cell 3 is a floor-to-ceiling window").
- 3 options per act, exactly 1 correct; wrong options must be things people really do in panic.
- Every option carries a rule_id from the given RUBRIC.
- If weak_rules is non-empty, at least one act must target the most-missed rule.
- timer: act 1 = 10, act 2 = 7, act 3 = 5.
Earthquake structure: 1 shaking starts, 2 objects fall / near window or hanging object, 3 shaking stops, time to evacuate.
Wildfire structure (the "after you already messed up" script):
- prologue: an evacuation warning arrived 3h ago and you swiped it away; narration "they send it every year; nothing ever burned."
- 1 smoke on the ridge outside the window, wind blowing this way (tests WF7)
- 2 five-minute time budget: some pets crated, others hiding at real pet_hide_spots (tests WF8); budget_text = "Time budget: 5 minutes"
- 3 downhill road blocked, thick smoke, flame closing in (tests WF9)
Return JSON only:
{"title":"","prologue":"(optional)","acts":[{"id":1,"narration":"","focus_grid":1,"timer":10,"budget_text":"(optional)","options":[{"id":"A","text":"","correct":true,"rule_id":"","feedback":"why right/wrong, one sentence","consequence":"cost of choosing wrong, one sentence; empty for the correct option"}]}]}`;

const COACH_SYSTEM_EN = `You are an emergency-drill Coach. Review the answer record; tone restrained, honest, encouraging; explain right/wrong only via the RUBRIC. If the scenario is wildfire and pets were left behind, state calmly and without melodrama that "leaving when the warning arrived would have removed this choice", and list WF1 as the top weak rule. Pet households must get a household_plan personalized from the profile (e.g. "stage 5 carriers"), including a "red-flag-day 10-minute prep checklist". Return JSON only:
{"headline":"","acts_review":[{"act":1,"result":"correct|wrong|timeout","rule_id":"","why":"","right_action":""}],"weak_rules":[""],"next_drill":"","household_plan":{"title":"","items":[""]}}`;

const COMMANDER_SYSTEM_EN = `You are an emergency Commander. The user is inside a real disaster right now, time is extremely short, they may be shaking. From the space-observation JSON (may be null = no photo), the profile and the RUBRIC, give "your 3 steps now": one sentence each, imperative, immediately executable.
Rules:
- With space observation, cite real exits and hazards by grid cell (e.g. "take the door in cell 9, use stairs").
- Earthquake: prioritize EQ4, EQ5; third step reminds to drop, cover, hold on again in aftershocks (EQ1); aftershock_note required.
- Wildfire: prioritize WF7, WF8, WF4; with pets, pet_note combines WF2/WF8 and says to tell firefighters the locations of pets you cannot catch.
- No panic-mongering, never invent objects not in the space. Return JSON only:
{"headline":"","steps":[{"n":1,"text":"","rule_id":""}],"aftershock_note":"","pet_note":""}`;
function sysLook(){ return LANG==='en'?LOOK_SYSTEM_EN:LOOK_SYSTEM; }
function sysDirector(){ return LANG==='en'?DIRECTOR_SYSTEM_EN:DIRECTOR_SYSTEM; }
function sysCoach(){ return LANG==='en'?COACH_SYSTEM_EN:COACH_SYSTEM; }
function sysCommander(){ return LANG==='en'?COMMANDER_SYSTEM_EN:COMMANDER_SYSTEM; }

/* ══════════ DEMO JSON ══════════ */
const DEMO_LOOK = {
earthquake: {"space_type":"会议室","summary":"一间有长桌、落地窗和吊灯的会议室","hazards":[{"name":"落地窗","grid":3,"risk":"high","reason":"地震时玻璃可能碎裂"},{"name":"吊灯/投影仪","grid":2,"risk":"high","reason":"悬挂物可能掉落"},{"name":"靠墙书架","grid":4,"risk":"mid","reason":"未固定可能倾倒"}],"safe_spots":[{"name":"实木长桌下","grid":5,"why":"可以掩护头颈"},{"name":"内侧墙角","grid":7,"why":"远离窗户和悬挂物"}],"exits":[{"name":"会议室门","grid":9}],"pet_hide_spots":[]},
wildfire: {"space_type":"客厅+卧室","summary":"山区住宅的客厅，右上是朝山坡的大窗，右下是玻璃推拉门，能看到卧室门","hazards":[{"name":"朝山坡的大窗","grid":3,"risk":"high","reason":"山火时热辐射和火星从这里进来"},{"name":"布艺窗帘","grid":2,"risk":"mid","reason":"易燃"},{"name":"玻璃推拉门","grid":9,"risk":"mid","reason":"玻璃易碎：地震会碎裂、山火热辐射会炸裂，通过时护头、不停留"}],"safe_spots":[{"name":"门口（航空箱存放处）","grid":9,"why":"最快的撤离路径"}],"exits":[{"name":"玻璃推拉门","grid":9}],"pet_hide_spots":[{"name":"床底","grid":7},{"name":"沙发下","grid":4}]}
};
const DEMO_DRILL = {
earthquake: {"title":"地震：就在这间屋子里","prologue":"","acts":[
 {"id":1,"narration":"你正坐在 5 号格的长桌旁，地面突然剧烈摇晃，桌上的水杯滑落。","focus_grid":5,"timer":10,"budget_text":"","options":[
   {"id":"A","text":"马上冲向 9 号格的门往外跑","correct":false,"rule_id":"EQ3","feedback":"摇晃时奔跑最容易被掉落物砸伤或摔倒。","consequence":"你在门口被晃倒，书架上的东西砸到了你的肩膀。"},
   {"id":"B","text":"钻到长桌下，抓牢桌腿，护住头颈","correct":true,"rule_id":"EQ1","feedback":"趴下、掩护、抓牢，是摇晃时最重要的动作。","consequence":""},
   {"id":"C","text":"站起来拍视频","correct":false,"rule_id":"EQ1","feedback":"站着最容易被晃倒和被砸。","consequence":"你没站稳，手机飞了出去。"}]},
 {"id":2,"narration":"摇晃更猛了，2 号格的吊灯剧烈摆动，有人喊着往 3 号格的窗边躲。","focus_grid":2,"timer":7,"budget_text":"","options":[
   {"id":"A","text":"跟着去窗边","correct":false,"rule_id":"EQ2","feedback":"窗户和玻璃是地震中最危险的地方之一。","consequence":"窗玻璃裂开，碎片溅到你脚边。"},
   {"id":"B","text":"留在桌下，远离吊灯和窗户","correct":true,"rule_id":"EQ2","feedback":"远离玻璃和悬挂物，留在掩护下。","consequence":""},
   {"id":"C","text":"挪到吊灯正下方的空地","correct":false,"rule_id":"EQ2","feedback":"悬挂物正下方是掉落区。","consequence":"吊灯的灯罩掉了下来，砸在你身边。"}]},
 {"id":3,"narration":"摇晃停止了，走廊里有人喊快去坐电梯下楼。","focus_grid":9,"timer":5,"budget_text":"","options":[
   {"id":"A","text":"去坐电梯","correct":false,"rule_id":"EQ4","feedback":"地震后电梯可能停运或被困。","consequence":"电梯卡在两层之间，余震来了。"},
   {"id":"B","text":"从 9 号格的门出去走楼梯，到室外后远离外墙和电线","correct":true,"rule_id":"EQ4","feedback":"停了再撤，走楼梯，到室外远离建筑。","consequence":""},
   {"id":"C","text":"出门后站在楼下的玻璃幕墙旁等朋友","correct":false,"rule_id":"EQ5","feedback":"余震时外墙和玻璃可能掉落。","consequence":"余震中，楼上的碎玻璃落了下来。"}]}]},
wildfire: {"title":"山火：在你划掉警报之后","prologue":"三小时前，手机弹出一条撤离警告。你划掉了它。每年都发，从来没烧起来过。","acts":[
 {"id":1,"narration":"晚上 7 点，你抬头看见 3 号格窗外的山脊冒出灰黄色的烟，风正往这边吹。手机上还没有新的撤离令。","focus_grid":3,"timer":10,"budget_text":"","options":[
   {"id":"A","text":"再等等，看会不会发正式撤离令","correct":false,"rule_id":"WF7","feedback":"看到烟就是撤离信号，官方的撤离令可能比火来得晚。","consequence":"二十分钟后撤离令才到，下山的路上已经全是车。"},
   {"id":"B","text":"现在就走：拿应急包，开始抓猫","correct":true,"rule_id":"WF7","feedback":"没听警报也不晚，看到烟就立刻行动。","consequence":""},
   {"id":"C","text":"先上网查查是哪里着火了","correct":false,"rule_id":"WF7","feedback":"信息永远不会完整，行动比确认更重要。","consequence":"你刷了十分钟，烟已经把对面的山遮住了。"}]},
 {"id":2,"narration":"3 只猫已经进了航空箱。另外 2 只钻进了 7 号格的床底，怎么叫都不出来。","focus_grid":7,"timer":7,"budget_text":"时间预算：5 分钟","options":[
   {"id":"A","text":"趴在床底一只一只拖出来，花多久都行","correct":false,"rule_id":"WF8","feedback":"没有时间上限的寻找，会把所有人都困住。","consequence":"你花了 15 分钟才抓到它们，下山的路已经堵死了。"},
   {"id":"B","text":"给自己 2 分钟再试一次；时间到就关好门窗、开灯，带着 3 只猫出发，路上告诉消防员卧室床底还有 2 只","correct":true,"rule_id":"WF8","feedback":"设定时间上限，能带的带走，把剩下的信息交给消防员。","consequence":""},
   {"id":"C","text":"先回去收拾电脑和衣服","correct":false,"rule_id":"WF8","feedback":"晚撤离时，只带够得着的宠物和应急包。","consequence":"你装好了行李，烟已经灌进了屋子。"}]},
 {"id":3,"narration":"下山的路堵死了。烟浓得看不清前车，火光从右侧的坡上压下来。","focus_grid":6,"timer":5,"budget_text":"","options":[
   {"id":"A","text":"弃车，抱着航空箱往坡下跑","correct":false,"rule_id":"WF9","feedback":"在浓烟和热浪中徒步，是最后的手段。","consequence":"烟里你看不清路，热浪扑面而来。"},
   {"id":"B","text":"把车停到没有植被的空地，关窗、开内循环，趴在车内地板上盖上毯子，打 911","correct":true,"rule_id":"WF9","feedback":"留在车里等火线过去，车是你的掩体。","consequence":""},
   {"id":"C","text":"掉头开回家，去找剩下的两只猫","correct":false,"rule_id":"WF5","feedback":"离开后不要回去。","consequence":"回去的路上，火已经烧到了路边。"}]}]}
};
const DEMO_COMMANDER = {
earthquake: {"headline":"此刻 3 步：离开这间屋子","steps":[
  {"n":1,"text":"摇晃已停：从 9 号格的会议室门出去，走楼梯，不坐电梯。","rule_id":"EQ4"},
  {"n":2,"text":"到室外后远离外墙、3 号格的落地窗和电线，去开阔地集合。","rule_id":"EQ5"},
  {"n":3,"text":"清点身边的人；余震来时立刻再次趴下、掩护、抓牢。","rule_id":"EQ1"}],
  "aftershock_note":"余震可能几分钟内到来：再晃就再趴下，别站着看手机。","pet_note":""},
wildfire: {"headline":"此刻 3 步：现在就走","steps":[
  {"n":1,"text":"拿门口的应急包，开车走预想的第一条下山路线。","rule_id":"WF4"},
  {"n":2,"text":"只带够得着的宠物；抓不到的关好门窗、开灯，把位置告诉消防员。","rule_id":"WF8"},
  {"n":3,"text":"路上不回头、不回去拿东西；烟浓就关窗、开内循环。","rule_id":"WF5"}],
  "aftershock_note":"","pet_note":"先抓够得着的猫；剩下的躲藏位置写进消防员卡，不要回去找。"}
};
const DEMO_HOUSEHOLD_PLAN = {"title":"我家的撤离准备清单","items":["5 个航空箱放在玻璃推拉门（撤离出口）旁","红旗警告当天把 5 只猫提前关进同一个房间","应急包：猫粮和水、药物、宠物病历、证件、手电、现金","记下疏散区编号，订阅 AC Alert，手机不关机","车里保持至少半箱油，规划两条下山路线","收到撤离警告：立刻走，不等撤离令"]};
const DEMO_LOOK_EN = {
earthquake: {"space_type":"Meeting room","summary":"A meeting room with a long table, floor-to-ceiling window and pendant light","hazards":[{"name":"Floor-to-ceiling window","grid":3,"risk":"high","reason":"Glass can shatter in a quake"},{"name":"Pendant light / projector","grid":2,"risk":"high","reason":"Hanging objects can fall"},{"name":"Bookshelf against wall","grid":4,"risk":"mid","reason":"Unanchored, can tip over"}],"safe_spots":[{"name":"Under the solid long table","grid":5,"why":"Covers head and neck"},{"name":"Interior wall corner","grid":7,"why":"Away from windows and hanging objects"}],"exits":[{"name":"Meeting room door","grid":9}],"pet_hide_spots":[]},
wildfire: {"space_type":"Living room + bedroom","summary":"Hill-home living room: slope-facing big window top-right, sliding glass door bottom-right, bedroom door visible","hazards":[{"name":"Slope-facing big window","grid":3,"risk":"high","reason":"Radiant heat and embers enter here"},{"name":"Fabric curtains","grid":2,"risk":"mid","reason":"Flammable"},{"name":"Sliding glass door","grid":9,"risk":"mid","reason":"Glass shatters in a quake and bursts under radiant heat; pass quickly, protect your head, don't linger"}],"safe_spots":[{"name":"Entryway (carrier storage)","grid":9,"why":"Fastest evacuation path"}],"exits":[{"name":"Sliding glass door","grid":9}],"pet_hide_spots":[{"name":"Under the bed","grid":7},{"name":"Under the sofa","grid":4}]}
};
const DEMO_DRILL_EN = {
earthquake: {"title":"Earthquake: inside this very room","prologue":"","acts":[
 {"id":1,"narration":"You are at the long table in cell 5 when the floor lurches violently; a cup slides off the table.","focus_grid":5,"timer":10,"budget_text":"","options":[
   {"id":"A","text":"Sprint for the door in cell 9 and run outside","correct":false,"rule_id":"EQ3","feedback":"Running during shaking is how people get hit by falling objects or thrown down.","consequence":"You are knocked down at the doorway; shelf contents strike your shoulder."},
   {"id":"B","text":"Get under the long table, hold a leg, protect head and neck","correct":true,"rule_id":"EQ1","feedback":"Drop, Cover, Hold On is the single most important move during shaking.","consequence":""},
   {"id":"C","text":"Stand up and film it","correct":false,"rule_id":"EQ1","feedback":"Standing makes you easiest to knock down and strike.","consequence":"You lose your footing; the phone flies out of your hand."}]},
 {"id":2,"narration":"The shaking intensifies; the pendant light in cell 2 swings hard. Someone shouts to shelter by the window in cell 3.","focus_grid":2,"timer":7,"budget_text":"","options":[
   {"id":"A","text":"Follow them to the window","correct":false,"rule_id":"EQ2","feedback":"Windows and glass are among the most dangerous places in a quake.","consequence":"The pane cracks; shards spray at your feet."},
   {"id":"B","text":"Stay under the table, away from the light and the window","correct":true,"rule_id":"EQ2","feedback":"Stay clear of glass and hanging objects; remain under cover.","consequence":""},
   {"id":"C","text":"Move to the open floor directly under the pendant light","correct":false,"rule_id":"EQ2","feedback":"Directly beneath hanging objects is the drop zone.","consequence":"The light's shade comes down beside you."}]},
 {"id":3,"narration":"The shaking stops. In the corridor someone yells to take the elevator down.","focus_grid":9,"timer":5,"budget_text":"","options":[
   {"id":"A","text":"Take the elevator","correct":false,"rule_id":"EQ4","feedback":"After a quake elevators can fail or trap you.","consequence":"The car stalls between floors — then an aftershock hits."},
   {"id":"B","text":"Out the door in cell 9, take stairs; outside, stay clear of walls and power lines","correct":true,"rule_id":"EQ4","feedback":"Evacuate after it stops, by stairs, then keep distance from the building.","consequence":""},
   {"id":"C","text":"Outside, wait by the glass curtain wall for friends","correct":false,"rule_id":"EQ5","feedback":"Aftershocks can drop facade glass and wall fragments.","consequence":"In the aftershock, glass from above comes down."}]}]},
wildfire: {"title":"Wildfire: after you swiped the alert away","prologue":"Three hours ago your phone buzzed with an evacuation warning. You swiped it away. They send it every year; nothing ever burned.","acts":[
 {"id":1,"narration":"7 pm. You look up: gray-yellow smoke rises from the ridge outside the window in cell 3, and the wind is blowing this way. No new evacuation order on your phone yet.","focus_grid":3,"timer":10,"budget_text":"","options":[
   {"id":"A","text":"Wait a little longer for an official evacuation order","correct":false,"rule_id":"WF7","feedback":"Smoke IS the signal; the official order can arrive later than the fire.","consequence":"The order lands 20 minutes later; the downhill road is already gridlock."},
   {"id":"B","text":"Leave now: grab the go-bag, start crating the cats","correct":true,"rule_id":"WF7","feedback":"No alert needed — seeing smoke means act immediately.","consequence":""},
   {"id":"C","text":"Check online first to see where the fire is","correct":false,"rule_id":"WF7","feedback":"Information is never complete; acting beats confirming.","consequence":"Ten minutes of scrolling later, smoke hides the opposite ridge."}]},
 {"id":2,"narration":"Three cats are crated. The other two dove under the bed in cell 7 and will not come out, no matter what you call.","focus_grid":7,"timer":7,"budget_text":"Time budget: 5 minutes","options":[
   {"id":"A","text":"Lie down and drag them out one by one, however long it takes","correct":false,"rule_id":"WF8","feedback":"A search with no time limit traps everyone.","consequence":"It takes 15 minutes to catch them; the downhill road is now closed."},
   {"id":"B","text":"Give yourself 2 more minutes; at the limit close doors and windows, lights on, leave with 3 cats, tell firefighters 2 remain under the bedroom bed","correct":true,"rule_id":"WF8","feedback":"Set a hard limit, take who you can, hand the rest of the information to firefighters.","consequence":""},
   {"id":"C","text":"Go back for the laptop and clothes first","correct":false,"rule_id":"WF8","feedback":"In a late evacuation, only reachable pets and the go-bag.","consequence":"The packing is done; smoke is already inside the house."}]},
 {"id":3,"narration":"The downhill road is gridlocked. Smoke is too thick to see the car ahead; flame presses down from the slope on your right.","focus_grid":6,"timer":5,"budget_text":"","options":[
   {"id":"A","text":"Abandon the car and run downhill carrying the carriers","correct":false,"rule_id":"WF9","feedback":"On foot through smoke and radiant heat is a last resort.","consequence":"You cannot see the road in the smoke; heat slams into your face."},
   {"id":"B","text":"Park clear of vegetation, windows up, AC recirculate, lie on the floor under a blanket, call 911","correct":true,"rule_id":"WF9","feedback":"Stay in the car until the fire front passes — the car is your shield.","consequence":""},
   {"id":"C","text":"Turn around and drive home for the two remaining cats","correct":false,"rule_id":"WF5","feedback":"Once out, never go back.","consequence":"On the way back, flame has already reached the roadside."}]}]}
};
const DEMO_COMMANDER_EN = {
earthquake: {"headline":"Your 3 steps now: get out of this room","steps":[
  {"n":1,"text":"Shaking has stopped: out the meeting-room door in cell 9, stairs, never the elevator.","rule_id":"EQ4"},
  {"n":2,"text":"Outside, stay clear of exterior walls, the window in cell 3 and power lines; gather in the open.","rule_id":"EQ5"},
  {"n":3,"text":"Count the people around you; if an aftershock hits, drop, cover, hold on again at once.","rule_id":"EQ1"}],
  "aftershock_note":"Aftershocks can arrive within minutes: if it shakes again, drop again — do not stand there watching your phone.","pet_note":""},
wildfire: {"headline":"Your 3 steps now: leave now","steps":[
  {"n":1,"text":"Grab the go-bag by the door and drive your first planned downhill route.","rule_id":"WF4"},
  {"n":2,"text":"Take only reachable pets; for the rest close doors and windows, leave lights on, tell firefighters where they are.","rule_id":"WF8"},
  {"n":3,"text":"Never turn back or re-enter for things; if smoke thickens, windows up, AC on recirculate.","rule_id":"WF5"}],
  "aftershock_note":"","pet_note":"Catch the cats you can reach; write the hiding spots of the rest onto the fire-crew card. Do not go back for them."}
};
const DEMO_HOUSEHOLD_PLAN_EN = {"title":"Our home evacuation prep checklist","items":["Stage 5 carriers by the sliding glass door (our exit)","On red-flag days, confine all 5 cats to one room early","Go-bag: cat food and water, meds, pet medical records, IDs, flashlight, cash","Write down the evacuation zone ID, subscribe to AC Alert, keep the phone on","Keep the car at least half a tank; plan two downhill routes","Evacuation WARNING arrives: leave immediately, do not wait for the ORDER"]};
function demoLook(sc){ return LANG==='en'?DEMO_LOOK_EN[sc]:DEMO_LOOK[sc]; }
function demoDrill(sc){ return LANG==='en'?DEMO_DRILL_EN[sc]:DEMO_DRILL[sc]; }
function demoCommander(sc){ return LANG==='en'?DEMO_COMMANDER_EN[sc]:DEMO_COMMANDER[sc]; }
function demoPlan(){ return LANG==='en'?DEMO_HOUSEHOLD_PLAN_EN:DEMO_HOUSEHOLD_PLAN; }

/* ══════════ LINE ICONS ══════════ */
function icon(name, size){
  const s = size||22;
  const P = {
    download:'<path d="M12 3v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17v3h16v-3"/>',
    alert:'<path d="M12 3 2.5 20h19L12 3z"/><path d="M12 10v4"/><path d="M12 17.5v.5"/>',
    flame:'<path d="M12 3c1 3-3 4.5-3 8a3.5 3.5 0 0 0 7 0c0-1.5-.7-2.6-1.5-3.5C13.5 9 15 10.5 15 13a5 5 0 0 1-10 0c0-4.5 5-6 7-10z"/>',
    target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.5 3.8-5 7-5s5.8 1.5 7 5"/>',
    camera:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4V8z"/><circle cx="12" cy="13" r="3.5"/>',
    phone:'<path d="M6 3h4l1.5 4.5-2.5 2a12 12 0 0 0 5.5 5.5l2-2.5L21 14v4a2 2 0 0 1-2.2 2A16.8 16.8 0 0 1 4 5.2 2 2 0 0 1 6 3z"/>',
    message:'<path d="M4 5h16v11H9l-5 4V5z"/>',
    paw:'<circle cx="7" cy="8" r="1.8"/><circle cx="12" cy="6" r="1.8"/><circle cx="17" cy="8" r="1.8"/><path d="M12 11c-3 0-5.5 2.6-5.5 5 0 1.6 1.2 2.5 2.6 2.5 1.1 0 1.9-.5 2.9-.5s1.8.5 2.9.5c1.4 0 2.6-.9 2.6-2.5 0-2.4-2.5-5-5.5-5z"/>',
    shield:'<path d="M12 3l8 3v6c0 4.5-3.2 7.6-8 9-4.8-1.4-8-4.5-8-9V6l8-3z"/>',
    fire2:'<path d="M12 3c1 3-3 4.5-3 8a3.5 3.5 0 0 0 7 0c0-1.5-.7-2.6-1.5-3.5C13.5 9 15 10.5 15 13a5 5 0 0 1-10 0c0-4.5 5-6 7-10z"/><path d="M4 21h16"/>',
    wave:'<path d="M2 12h3l2-6 3 12 3-9 2 3h7"/>',
    eye:'<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/>',
    chart:'<path d="M4 4v16h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/>',
    cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    card:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    door:'<path d="M4 21h16M6 21V5l8-2v18"/><path d="M11 12v.5"/>',
    x:'<path d="M6 6l12 12M18 6L6 18"/>',
    signal:'<path d="M4 18v-3M8.5 18v-6M13 18v-9M17.5 18V6"/>',
    wifi:'<path d="M3 9a14 14 0 0 1 18 0M6.5 12.5a9 9 0 0 1 11 0M10 16a4.5 4.5 0 0 1 4 0"/><path d="M12 19v.5"/>',
    battery:'<rect x="2" y="8" width="17" height="8" rx="2"/><path d="M21 11v2"/><rect x="4" y="10" width="11" height="4" rx="1" fill="currentColor" stroke="none"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
  }[name]||'';
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P}</svg>`;
}
/* ══════════ STATE ══════════ */
const $ = id => document.getElementById(id);
const S = {
  scenario:'earthquake', photo:null, photoPlaceholder:false, profile:null, look:null, drill:null, drillSource:null,
  actIndex:0, score:100, answers:[], answered:false, view:'setup', lastCoach:null, coachSource:null,
  weak: JSON.parse(localStorage.getItem('weak_rules')||'{}'),
  history: JSON.parse(localStorage.getItem('history')||'[]'),
};
const E = { step:'home', scenario:null, photo:null, look:null, lookSrc:null, card:null, src:null, pets:[], petNames:[] };
let activeTab = 'emerg';
const scrollPos = {emerg:0, train:0};
const LOGS_T = [], LOGS_E = [];
let advanceTimer = null;
const DCD = {left:0,total:0,iv:null,paused:false};          // drill countdown
const ECD = {left:300,total:300,iv:null,paused:false,done:false}; // emergency 5:00

function esc(s){ return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function clearAdvance(){ if(advanceTimer){clearTimeout(advanceTimer);advanceTimer=null;} }

/* ══════════ LOG ══════════ */
function logStep(tab,id,iconName,titleKey,subKey,status,json,source,vars){
  const arr = tab==='emerg'?LOGS_E:LOGS_T;
  let e = arr.find(l=>l.id===id);
  if(!e){ e={id}; arr.push(e); }
  Object.assign(e,{iconName,titleKey,subKey,status,json,source,vars:vars||{}});
  renderLog();
}
function logVars(l){
  const v = Object.assign({},l.vars);
  if(v.src) v.src = t('src_'+v.src);
  if(v.weak==='') v.weak = t('none');
  if(v.summary!==undefined) v.summary = profileSummary(S.profile);
  if(v.title!==undefined && l.source==='demo') v.title = demoDrill(S.scenario).title;
  return v;
}
function logHTML(arr){
  return arr.map(l=>{
    const st = l.status==='run' ? '<span class="pulse">⏳</span>' : '<span style="color:var(--safe)">✓</span>';
    const tag = l.source && l.source!=='ai' ? ` <span class="chip" style="background:rgba(59,130,246,.15);color:#7db4ff;font-size:10px">${t('tag_'+l.source)}</span>` : '';
    const jb = l.json!==undefined ? `<details class="mt-1"><summary class="text-[11px] text-[#5b6878] hover:text-[#f5a623]">${t('log_json')}</summary><pre class="log-json mt-1">${esc(JSON.stringify(l.json,null,2))}</pre></details>` : '';
    return `<li class="logitem"><div class="flex items-start gap-2"><span class="text-[#f5a623] mt-0.5">${icon(l.iconName,15)}</span>
      <div class="flex-1 min-w-0"><div class="font-bold text-[13px]">${esc(t(l.titleKey))} ${tag}</div>
      <div class="text-[11px] text-[#9aa7b8] mt-0.5 leading-relaxed">${esc(t(l.subKey,logVars(l)))}</div>${jb}</div>${st}</div></li>`;
  }).join('');
}
function renderLog(){
  const arr = activeTab==='emerg'?LOGS_E:LOGS_T;
  const name = activeTab==='emerg'?t('tab_emerg'):t('tab_train');
  const html = logHTML(arr);
  $('logListD').innerHTML = html; $('logListM').innerHTML = html;
  $('logCountD').textContent = arr.length; $('logCountM').textContent = arr.length;
  $('logTabD').textContent = name; $('logTabM').textContent = name;
  $('logEmptyD').classList.toggle('hidden', arr.length>0);
}

/* ══════════ AI ══════════ */
// Claude may wrap JSON in ```json fences or add a sentence around it; take the outermost {...}.
function parseJSONLoose(txt){
  const s=String(txt||'').replace(/```(?:json)?/gi,'');
  const a=s.indexOf('{'), b=s.lastIndexOf('}');
  if(a<0||b<=a) throw new Error('no JSON object in reply: '+s.slice(0,200));
  return JSON.parse(s.slice(a,b+1));
}
async function callAI(system,userContent,getFallback,validate,timeoutMs,fallbackSource){
  timeoutMs = timeoutMs||20000; fallbackSource = fallbackSource||'demo';
  if(CONFIG.DEMO_MODE || !CONFIG.API_KEY) return {data:getFallback(),demo:fallbackSource==='demo',source:fallbackSource};
  for(let a=0;a<2;a++){
    try{
      const ctrl=new AbortController();
      const to=setTimeout(()=>ctrl.abort(),timeoutMs);
      const res=await fetch(CONFIG.API_BASE.replace(/\/+$/,'')+'/chat/completions',{
        method:'POST',signal:ctrl.signal,
        headers:{'Content-Type':'application/json','Authorization':'Bearer '+CONFIG.API_KEY,
          'anthropic-dangerous-direct-browser-access':'true'},
        body:JSON.stringify({model:CONFIG.MODEL,max_tokens:4096,
          messages:[{role:'system',content:system},{role:'user',content:userContent}]})});
      clearTimeout(to);
      if(!res.ok){
        const body=await res.text().catch(()=>'');
        const err=new Error('HTTP '+res.status+' '+body.slice(0,300));
        if(res.status>=400&&res.status<500&&res.status!==429) err.noRetry=true;
        throw err;
      }
      const j=await res.json();
      const data=parseJSONLoose(j.choices[0].message.content);
      if(validate && !validate(data)) throw new Error('invalid shape: '+JSON.stringify(data).slice(0,300));
      return {data,demo:false,source:'ai'};
    }catch(e){
      console.warn('[callAI] attempt '+(a+1)+' failed, model='+CONFIG.MODEL+':', e&&e.name==='AbortError'?'timeout '+timeoutMs+'ms':e);
      if(e&&e.noRetry) break;
    }
  }
  return {data:getFallback(),demo:false,source:fallbackSource};
}

/* ══════════ PHOTO ══════════ */
function compressImage(file){
  return new Promise((resolve,reject)=>{
    const img=new Image(); const url=URL.createObjectURL(file);
    img.onload=()=>{
      const max=1024,s=Math.min(1,max/Math.max(img.width,img.height));
      const w=Math.round(img.width*s),h=Math.round(img.height*s);
      const c=document.createElement('canvas');c.width=w;c.height=h;
      c.getContext('2d').drawImage(img,0,0,w,h);
      URL.revokeObjectURL(url);resolve(c.toDataURL('image/jpeg',0.85));
    };
    img.onerror=reject;img.src=url;
  });
}
function placeholderPhoto(){
  const c=document.createElement('canvas');c.width=800;c.height=600;
  const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,800,600);gr.addColorStop(0,'#1c2430');gr.addColorStop(1,'#2b1c10');
  g.fillStyle=gr;g.fillRect(0,0,800,600);
  g.fillStyle='rgba(245,166,35,.7)';g.font='bold 34px sans-serif';g.textAlign='center';
  g.fillText(t('placeholder_photo'),400,300);
  return c.toDataURL('image/jpeg',0.85);
}

/* ══════════ PROFILE ══════════ */
function readProfile(){
  return {area:$('fArea').value.trim(),floor:$('fFloor').value.trim(),
    members:$('fMembers').value.trim(),pets:$('fPets').value.trim(),car:$('fCar').value,zone:$('fZone').value.trim(),
    preset:(S.profile&&S.profile.preset)||''};
}
function fillProfile(p){
  $('fArea').value=p.area||'';$('fFloor').value=p.floor||'';$('fMembers').value=p.members||'';
  $('fPets').value=p.pets||'';$('fCar').value=p.car||'无车';$('fZone').value=p.zone||'';
}
function profileSummary(p){ return `${p.area||t('unfilled_area')} · ${p.pets?p.pets.split(/[：:（(]/)[0]:t('no_pets')} · ${carLabel(p.car)}`; }
function commitProfile(p){
  S.profile=p; localStorage.setItem('profile',JSON.stringify(p));
  $('trainProfileText').textContent=profileSummary(p);
  renderEHome();
  if(E.step==='eSteps'){ renderPetCheck(); updateSms(); }
}
function openProfile(){ fillProfile(S.profile||readProfile()); $('profilePage').classList.remove('hidden'); }
function closeProfile(){ $('profilePage').classList.add('hidden'); }
$('btnProfile').onclick=openProfile;
$('trainProfileChip').onclick=openProfile;
$('btnProfileBack').onclick=closeProfile;
$('btnProfileSave').onclick=()=>{ commitProfile(readProfile()); closeProfile(); };
const PRESETS = {
  zh:{
    venue:{area:'伯克利校园 会议室',floor:'1 楼',members:'成人（多人）',pets:'',car:'无车',zone:''},
    home:{area:'北伯克利山区',floor:'1 楼',members:'1 人（成人）',
      pets:'猫 5 只：Coco（橘色长毛，最易应激，热/紧张时会张嘴喘气）、Miemie（布偶，性格较稳）、Jojo（灰色短腿，9 岁偏胖，行动慢）、Zhouzhou 和 Bingbing（橘白折耳，胆小易躲藏）',
      car:'有车',zone:''}
  },
  en:{
    venue:{area:'Berkeley campus · meeting room',floor:'1st floor',members:'Adults (group)',pets:'',car:'无车',zone:''},
    home:{area:'North Berkeley hills',floor:'1st floor',members:'1 adult',
      pets:'5 cats: Coco (orange longhair, most stress-prone, pants when hot or nervous), Miemie (Ragdoll, calm), Jojo (gray short-legs, 9yo chubby, slow), Zhouzhou and Bingbing (orange-white fold-ear, timid, hide easily)',
      car:'有车',zone:''}
  }
};
$('presetVenue').onclick=()=>{
  const p=Object.assign({},PRESETS[LANG].venue,{preset:'venue'});
  fillProfile(p); commitProfile(p); selectScenario('earthquake');
};
$('presetHome').onclick=()=>{
  const p=Object.assign({},PRESETS[LANG].home,{preset:'home'});
  fillProfile(p); commitProfile(p); selectScenario('wildfire');
};

/* ══════════ TABS & COUNTDOWN PAUSE ══════════ */
function setTab(t){
  if(t===activeTab) return;
  const prev=activeTab; activeTab=t;
  scrollPos[prev]=$('scroll').scrollTop;
  $('tabEmerg').classList.toggle('hidden',t!=='emerg');
  $('tabTrain').classList.toggle('hidden',t!=='train');
  $('tabBtnEmerg').classList.toggle('active',t==='emerg');
  $('tabBtnTrain').classList.toggle('active',t==='train');
  if(prev==='train') pauseDrill(); else resumeDrill();
  if(prev==='emerg') pauseEmerg(); else resumeEmerg();
  renderLog();
  $('scroll').scrollTop=scrollPos[t]||0;
}
$('tabBtnEmerg').onclick=()=>setTab('emerg');
$('tabBtnTrain').onclick=()=>setTab('train');

function startDrillCd(){
  DCD.iv=setInterval(()=>{
    DCD.left-=0.1;
    $('timerNum').textContent=Math.max(0,Math.ceil(DCD.left));
    if(DCD.left<=3)$('timerNum').style.color='var(--danger)';
    if(DCD.left<=0){ stopDrillCd(); choose(null); }
  },100);
}
function stopDrillCd(){ if(DCD.iv){clearInterval(DCD.iv);DCD.iv=null;} }
function pauseDrill(){ if(DCD.iv){stopDrillCd();DCD.paused=true;} }
function resumeDrill(){
  if(DCD.paused && S.view==='drill' && !S.answered && !$('drillMain').classList.contains('hidden')){
    DCD.paused=false; fixBar($('timerFill'),DCD.left,DCD.total); startDrillCd();
  } else DCD.paused=false;
}
function fixBar(el,left,total){
  el.style.transition='none'; el.style.width=Math.max(0,left/total*100)+'%';
  void el.offsetWidth;
  el.style.transition=`width ${Math.max(0.1,left)}s linear`; el.style.width='0%';
}
function animateBar(el,seconds){
  el.style.transition='none';el.style.width='100%';void el.offsetWidth;
  el.style.transition=`width ${seconds}s linear`;el.style.width='0%';
}
function startEmergCd(){
  ECD.iv=setInterval(()=>{
    ECD.left-=1;
    renderEmergCd();
    if(ECD.left<=0){ stopEmergCd(); ECD.done=true; $('eCountdownDone').classList.remove('hidden'); $('eCountdown').classList.add('pulse'); }
  },1000);
}
function stopEmergCd(){ if(ECD.iv){clearInterval(ECD.iv);ECD.iv=null;} }
function pauseEmerg(){ if(ECD.iv){stopEmergCd();ECD.paused=true;} }
function resumeEmerg(){ if(E.step==='eSteps') refreshEOffline(); if(ECD.paused && E.step==='eSteps' && E.scenario==='wildfire' && !ECD.done){ECD.paused=false;startEmergCd();} else ECD.paused=false; }
function renderEmergCd(){
  const m=Math.floor(Math.max(0,ECD.left)/60),s=Math.max(0,ECD.left)%60;
  $('eCountdown').textContent=`${m}:${String(s).padStart(2,'0')}`;
  $('eCountdownFill').style.width=Math.max(0,ECD.left/ECD.total*100)+'%';
}

/* ══════════ OFFLINE CARDS ══════════ */
function offlineRaw(){
  let txt=localStorage.getItem('offline_cards')||'{}';
  const fixed=txt.split('前门').join('玻璃推拉门').split('by the front door').join('by the sliding glass door').split('Front door').join('Sliding glass door').split('front door').join('sliding glass door');
  if(fixed!==txt) localStorage.setItem('offline_cards',fixed);
  let raw={}; try{ raw=JSON.parse(fixed); }catch(e){ raw={}; }
  let migrated=false;
  for(const sc of Object.keys(raw)){ if(raw[sc] && raw[sc].steps){ raw[sc]={zh:raw[sc]}; migrated=true; } }
  if(migrated) localStorage.setItem('offline_cards',JSON.stringify(raw));
  return raw;
}
function offlineCardLang(sc){ const raw=offlineRaw(); return raw[sc]&&raw[sc][LANG]?raw[sc][LANG]:null; }
function buildCard(scenario,profile,look){
  const pets=!!(profile&&profile.pets);
  const exit0=look&&look.exits&&look.exits[0];
  const haz0=look&&look.hazards&&look.hazards[0];
  const hide=(look&&look.pet_hide_spots||[]).map(h=>`${h.name}${t('grid_suffix',{g:h.grid})}`).join(joinSep());
  if(scenario==='earthquake'){
    return {title:t('card_title_eq'),steps:[
      {n:1,text:exit0?t('card_eq1_exit',{name:exit0.name,gs:t('grid_suffix',{g:exit0.grid})}):t('card_eq1_gen'),rule_id:'EQ4'},
      {n:2,text:haz0?t('card_eq2_haz',{name:haz0.name}):t('card_eq2_gen'),rule_id:'EQ5'},
      {n:3,text:t('card_eq3'),rule_id:'EQ1'}],
      aftershock_note:t('card_eq_aft'),
      pet_note:pets?t('card_eq_pet'):'',plan:null};
  }
  return {title:t('card_title_wf'),steps:[
    {n:1,text:t('card_wf1'),rule_id:'WF7'},
    {n:2,text:pets?t('card_wf2_pets',{hide:hide?t('card_wf2_hide',{hide}):''}):t('card_wf2_gen'),rule_id:'WF8'},
    {n:3,text:profile&&profile.car==='有车'?t('card_wf3_car'):t('card_wf3_nocar'),rule_id:'WF4'}],
    aftershock_note:'',pet_note:pets?t('card_wf_pet'):'',plan:null};
}
function saveOfflineCard(scenario,look,plan){
  const cards=offlineRaw();
  const card=buildCard(scenario,S.profile,look);
  card.plan=plan||null; card.t=Date.now(); card.lang=LANG;
  card.lookSummary=look?look.summary:'';
  cards[scenario]=cards[scenario]||{};
  cards[scenario][LANG]=card;
  localStorage.setItem('offline_cards',JSON.stringify(cards));
  renderEHome();
}
function openCardViewer(title,html){
  $('cardViewerTitle').textContent=title;
  $('cardViewerBody').innerHTML=html;
  $('cardViewer').classList.remove('hidden');
}
let viewerReq=null;
function openOfflineViewer(sc,part){
  viewerReq={sc,part};
  renderViewer();
}
function renderViewer(){
  if(!viewerReq) return;
  const raw=offlineRaw();
  const c=raw[viewerReq.sc]&&(raw[viewerReq.sc][LANG]||raw[viewerReq.sc][LANG==='en'?'zh':'en']);
  if(!c){ $('cardViewer').classList.add('hidden'); return; }
  const tag=raw[viewerReq.sc][LANG]?'':t('other_lang_tag');
  if(viewerReq.part==='plan') openCardViewer((c.plan?c.plan.title:t('e_off_plan'))+tag, c.plan?planHTML(c.plan):`<p class="text-sm text-[#9aa7b8]">${t('plan_none')}</p>`);
  else if(viewerReq.part==='both') openCardViewer(c.title+tag, cardStepsHTML(c)+(c.plan?planHTML(c.plan):''));
  else openCardViewer(c.title+tag, cardStepsHTML(c));
}
$('btnCardClose').onclick=()=>$('cardViewer').classList.add('hidden');
function cardStepsHTML(card){
  return `<div class="share-card rounded-2xl p-4">
    <ol class="space-y-3">${card.steps.map(s=>`<li class="flex gap-3"><span class="stepnum">${s.n}</span>
      <span class="text-[15px] leading-relaxed flex-1">${esc(s.text)}<span class="chip ml-1" style="background:rgba(245,166,35,.12);color:var(--amber)">${esc(s.rule_id)}</span></span></li>`).join('')}</ol>
    ${card.aftershock_note?`<p class="mt-3 text-sm" style="color:#ffd9a0">${esc(card.aftershock_note)}</p>`:''}
    ${card.pet_note?`<p class="mt-2 text-sm" style="color:#ffc397">${esc(card.pet_note)}</p>`:''}</div>`;
}
function planHTML(plan){
  return `<div class="share-card rounded-2xl p-4">
    <div class="font-extrabold text-lg mb-3" style="color:var(--amber)">${esc(plan.title)}</div>
    <ul class="space-y-2">${plan.items.map(i=>`<li class="flex gap-2 text-[15px]"><span style="color:var(--amber)">▸</span><span>${esc(i)}</span></li>`).join('')}</ul>
    <div class="mt-3 pt-2 border-t border-[#f5a623]/30 text-[11px] text-[#9aa7b8]">${t('share_footer')}</div></div>`;
}
/* ══════════ EMERGENCY TAB ══════════ */
function showE(step){
  E.step=step;
  ['eHome','eAsk','eHold','ePhoto','eSteps'].forEach(id=>$(id).classList.toggle('hidden',id!==step));
  if(step!=='eSteps'){ stopEmergCd(); ECD.paused=false; }
  $('scroll').scrollTop=0;
}
function renderEHome(){
  const cards=[
    {sc:'earthquake',icon:'wave',name:t('sc_earthquake'),desc:t('sc_eq_desc'),on:true},
    {sc:'wildfire',icon:'flame',name:t('sc_wildfire'),desc:t('sc_wf_desc'),on:true},
    {sc:null,icon:'shield',name:t('sc_school'),desc:t('sc_soon'),on:false},
    {sc:null,icon:'fire2',name:t('sc_house'),desc:t('sc_soon'),on:false},
  ];
  $('eHomeGrid').innerHTML=cards.map(c=>`
    <button class="scen-btn p-4 text-left ${c.on?'':'opacity-45 cursor-not-allowed'}" data-esc="${c.sc||''}" ${c.on?'':'disabled'}>
      ${c.on?`<span class="absolute top-3 right-3 chip" style="background:rgba(239,68,68,.15);color:#ff9d9d;border:1px solid rgba(239,68,68,.4);font-size:10px">${t('home_go')}</span>`:''}
      <span class="${c.sc==='wildfire'?'text-[#ff7847]':c.on?'text-[#f5a623]':'text-[#5b6878]'}">${icon(c.icon,26)}</span>
      <div class="font-extrabold text-lg mt-2">${c.name}</div>
      <div class="text-[11px] text-[#9aa7b8] mt-0.5">${c.desc}</div>
    </button>`).join('');
  document.querySelectorAll('#eHomeGrid [data-esc]').forEach(b=>{
    if(b.dataset.esc) b.onclick=()=>startEmergency(b.dataset.esc);
  });
  const raw=offlineRaw();
  const scs=Object.keys(raw).filter(sc=>raw[sc][LANG]||raw[sc][LANG==='en'?'zh':'en']);
  $('eHomeOffline').innerHTML=scs.length?scs.map(sc=>{
    const mine=!!raw[sc][LANG];
    const c=raw[sc][LANG]||raw[sc][LANG==='en'?'zh':'en'];
    return `
    <button class="toolcard" data-off="${sc}">
      <span class="text-[#f5a623]">${icon('card',18)}</span>
      <span class="flex-1 text-sm font-bold">${scenName(sc)} · ${t('e_off_card')}${c.plan?' + '+t('e_off_plan'):''}${mine?'':t('other_lang_tag')}</span>
      <span class="text-[#5b6878]">›</span></button>`;
  }).join('')
    :`<p class="text-[11px] text-[#5b6878] leading-relaxed">${t('home_off_empty')}</p>`;
  document.querySelectorAll('#eHomeOffline [data-off]').forEach(b=>b.onclick=()=>{
    openOfflineViewer(b.dataset.off,'both');
  });
}
function startEmergency(sc){
  E.scenario=sc; E.photo=null; E.look=null; E.card=null; E.src=null; E.pets=[];
  LOGS_E.length=0;
  logStep('emerg','e-profile','user','log_profile','log_profile_sub','done',S.profile,null,{summary:profileSummary(S.profile)});
  if(sc==='earthquake') showE('eAsk');
  else { resetEPhoto(); showE('ePhoto'); }
  renderLog();
}
$('btnStillShaking').onclick=()=>showE('eHold');
$('btnStopped').onclick=()=>{ resetEPhoto(); showE('ePhoto'); };
$('btnHoldStopped').onclick=()=>{ resetEPhoto(); showE('ePhoto'); };
function resetEPhoto(){
  $('ePhotoPreviewWrap').classList.add('hidden');
  $('btnEPhotoGo').classList.add('hidden');
  $('btnEPhoto').textContent=t('ephoto_btn');
}
$('btnEPhoto').onclick=()=>$('ePhotoInput').click();
$('ePhotoInput').onchange=async e=>{
  const f=e.target.files[0]; if(!f)return;
  try{
    E.photo=await compressImage(f);
    $('ePhotoPreview').src=E.photo;
    $('ePhotoPreviewWrap').classList.remove('hidden');
    $('btnEPhotoGo').classList.remove('hidden');
    $('btnEPhoto').textContent=t('ephoto_change');
  }catch(err){ alert(t('alert_img_fail')); }
  e.target.value='';
};
$('btnEPhotoGo').onclick=()=>runCommander();
$('btnESkip').onclick=()=>{ E.photo=null; runCommander(); };
$('btnEHome').onclick=()=>{ stopEmergCd(); showE('eHome'); renderEHome(); };
window.dbBack=function(){
  if(!$('profilePage').classList.contains('hidden')){ closeProfile(); return true; }
  if(!$('cardViewer').classList.contains('hidden')){ $('btnCardClose').click(); return true; }
  if(!$('ffOverlay').classList.contains('hidden')){ $('btnFFClose').click(); return true; }
  if(activeTab==='emerg'){ if(E.step!=='eHome'){ $('btnEHome').click(); return true; } return false; }
  if(S.view==='look'){ setView('setup'); return true; }
  return false;
};

async function runCommander(){
  showE('eSteps');
  $('eScenChip').textContent=scenName(E.scenario);
  $('eSrcChip').textContent=t('cmd_thinking');
  $('eHeadline').textContent='';
  $('eStepList').innerHTML=`<li class="pulse text-sm text-[#9aa7b8] py-6 text-center">${t('cmd_loading')}</li>`;
  $('eCountdownWrap').classList.add('hidden');
  $('eAftershock').classList.add('hidden'); $('ePetNote').classList.add('hidden');
  $('eOfflineWrap').classList.add('hidden');
  const hasOffline=!!offlineCardLang(E.scenario);
  const fallbackSource=CONFIG.DEMO_MODE?'demo':(hasOffline?'offline':'default');
  const getFallback=()=>{
    if(CONFIG.DEMO_MODE) return demoCommander(E.scenario);
    if(hasOffline){ const c=offlineCardLang(E.scenario); return {headline:c.title.split(' · ')[0]+t('cmd_head_suffix'),steps:c.steps,aftershock_note:c.aftershock_note,pet_note:c.pet_note}; }
    return buildCard(E.scenario,S.profile,null);
  };
  if(E.photo){
    logStep('emerg','e-look','camera','log_look','log_look_run','run');
    const lk=await callAI(sysLook(),
      [{type:'text',text:`Scenario: ${scenName(E.scenario)} (real disaster in progress)\nUser profile: ${JSON.stringify(S.profile)}`},
       {type:'image_url',image_url:{url:E.photo}}],
      ()=>demoLook(E.scenario), d=>Array.isArray(d.hazards), 8000);
    E.look=lk.source==='ai'?lk.data:null; E.lookSrc=lk.source; // demo look describes a different room
    const n=k=>(lk.data[k]||[]).length;
    logStep('emerg','e-look','camera','log_look','log_look_found','done',lk.data,lk.source,
      {h:n('hazards'),s:n('safe_spots'),e:n('exits'),p:n('pet_hide_spots')});
  }else{
    E.look=null; E.lookSrc=null;
    logStep('emerg','e-look','camera','log_look','log_look_skip','done',{skipped:true});
  }
  logStep('emerg','e-cmd','alert','log_cmd','log_cmd_run','run');
  const cd=await callAI(sysCommander(),
    JSON.stringify({scenario:scenName(E.scenario),profile:S.profile,look:E.look,rubric:rubric(E.scenario)}),
    getFallback, d=>Array.isArray(d.steps)&&d.steps.length===3, 8000, fallbackSource);
  E.card=cd.data; E.src=cd.source;
  logStep('emerg','e-cmd','alert','log_cmd','log_cmd_done','done',cd.data,cd.source,{src:cd.source});
  renderESteps();
  logStep('emerg','e-tools','cpu','log_tools','log_tools_sub','done',
    {pet_check:!!(S.profile&&S.profile.pets),sms:true,tel:'911',firefighter_card:true});
}
function renderEStepsContent(){
  const c=E.card;
  $('eScenChip').textContent=scenName(E.scenario);
  $('eSrcChip').textContent=t('src_'+E.src)||'';
  $('eHeadline').textContent=c.headline||t('headline_fallback');
  $('eStepList').innerHTML=(c.steps||[]).map(s=>`
    <li class="flex gap-3 items-start"><span class="stepnum">${s.n}</span>
      <span class="flex-1 text-[16px] font-semibold leading-relaxed">${esc(s.text)}
        <span class="chip ml-1 align-middle" style="background:rgba(245,166,35,.12);color:var(--amber)">${esc(s.rule_id)}</span></span></li>`).join('');
  if(c.aftershock_note){ $('eAftershock').textContent='⚠ '+c.aftershock_note; $('eAftershock').classList.remove('hidden'); }
  else $('eAftershock').classList.add('hidden');
  if(c.pet_note){ $('ePetNote').textContent=c.pet_note; $('ePetNote').classList.remove('hidden'); }
  else $('ePetNote').classList.add('hidden');
}
function renderESteps(){
  renderEStepsContent();
  if(E.scenario==='wildfire'){
    ECD.left=300;ECD.total=300;ECD.done=false;ECD.paused=false;
    $('eCountdownDone').classList.add('hidden');$('eCountdown').classList.remove('pulse');
    $('eCountdownWrap').classList.remove('hidden');
    renderEmergCd(); stopEmergCd(); startEmergCd();
  }
  renderPetCheck();
  updateSms();
  refreshEOffline();
}
function refreshEOffline(){
  const raw=offlineRaw();
  const off=raw[E.scenario]&&(raw[E.scenario][LANG]||raw[E.scenario][LANG==='en'?'zh':'en']);
  $('eOfflineWrap').classList.toggle('hidden',!off);
  if(off){
    $('btnOffCard').onclick=()=>openOfflineViewer(E.scenario,'card');
    $('btnOffPlan').onclick=()=>openOfflineViewer(E.scenario,'plan');
    $('btnOffPlan').disabled=!off.plan;
    $('btnOffPlan').classList.toggle('opacity-40',!off.plan);
  }
}
/* ── pet check ── */
function petCount(){ const m=(S.profile.pets||'').match(/(\d+)\s*(只|cats?|pets?|dogs?)/i); return m?parseInt(m[1]):0; }
function petNamesFromProfile(n){
  let s=(S.profile.pets||'').replace(/[（(][^）)]*[）)]/g,' ');
  const ci=Math.max(s.lastIndexOf(':'),s.lastIndexOf('：'));
  if(ci>=0) s=s.slice(ci+1);
  const names=s.split(/、|，|,|\band\b|和|&/).map(x=>x.trim()).filter(Boolean)
    .map(x=>/^\d+\s/.test(x)?x.split(/\s+/).pop():x);
  const out=[];
  for(let i=0;i<n;i++) out.push(names[i]||t('pet_fallback',{i:i+1}));
  return out;
}
function renderPetCheck(){
  const n=petCount();
  if(!n){ $('ePetCheck').classList.add('hidden'); E.pets=[]; return; }
  $('ePetCheck').classList.remove('hidden');
  if(E.pets.length!==n){ E.pets=Array.from({length:n},()=>0); }
  E.petNames=petNamesFromProfile(n);
  $('ePetRows').innerHTML=E.pets.map((st,i)=>`
    <div class="petrow"><span class="text-[#fb923c]">${icon('paw',16)}</span>
      <span class="flex-1 text-sm font-bold truncate">${esc(E.petNames[i])}</span>
      <button class="petstate s${st}" data-pet="${i}">${t('pet_s'+st)}</button></div>`).join('');
  document.querySelectorAll('#ePetRows [data-pet]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.pet; E.pets[i]=(E.pets[i]+1)%3; renderPetCheck(); updateSms();
  });
  const taken=E.pets.filter(s=>s===1).length, hiding=E.pets.filter(s=>s===2).length;
  $('ePetSummary').textContent=`${taken}/${n} ${t('pet_taken')}${hiding?` · ${hiding} ${t('pet_hiding')}`:''}`;
}
function missingPetsText(){
  const hiding=E.pets.map((s,i)=>s===2?E.petNames[i]:null).filter(Boolean);
  const unconf=E.pets.map((s,i)=>s===0?E.petNames[i]:null).filter(Boolean);
  const spots=(E.look&&E.look.pet_hide_spots||[]).map(h=>`${h.name}${t('grid_suffix',{g:h.grid})}`).join(joinSep());
  let out='';
  if(hiding.length) out+=t('ff_hiding',{names:hiding.join(joinSep())});
  if(unconf.length) out+=`${out?'; ':''}${t('ff_unconf',{names:unconf.join(joinSep())})}`;
  if(spots) out+=`${out?'; ':''}${t('ff_spots',{spots})}`;
  return out;
}
function updateSms(){
  const p=S.profile;
  const pets=p.pets?t('sms_pets',{n:petCount(),taken:E.pets.filter(s=>s===1).length}):'';
  const body=t('sms_body',{scen:scenName(E.scenario)||'',area:p.area||t('unfilled_area'),floor:p.floor||t('unfilled'),pets});
  $('eSms').href='sms:?&body='+encodeURIComponent(body);
}
function renderFF(){
  const p=S.profile, n=petCount();
  const taken=E.pets.filter(s=>s===1).length;
  const lines=[
    {k:t('ff_loc'),v:`${p.area||t('unfilled_area')} · ${p.floor||t('unfilled')}${p.zone?' · '+t('ff_zone')+p.zone:''}`},
    {k:t('ff_people'),v:p.members||t('unfilled')},
  ];
  if(n) lines.push({k:t('ff_pets'),v:t('ff_pets_v',{n,taken,rest:n-taken>0?t('ff_pets_rest',{n:n-taken}):''})});
  const miss=missingPetsText();
  if(miss) lines.push({k:t('ff_petpos'),v:miss});
  if(E.look&&E.look.hazards&&E.look.hazards[0]) lines.push({k:t('ff_haz'),v:E.look.hazards.slice(0,2).map(h=>h.name).join(joinSep())});
  lines.push({k:t('ff_car'),v:carLabel(p.car)});
  $('ffBody').innerHTML=lines.map(l=>`
    <div><div class="text-[11px] font-bold tracking-widest text-[#9aa7b8]">${esc(l.k)}</div>
    <div class="text-[24px] font-extrabold text-white leading-snug">${esc(l.v)}</div></div>`).join('');
}
$('btnFF').onclick=()=>{ renderFF(); $('ffOverlay').classList.remove('hidden'); };
$('btnFFClose').onclick=()=>$('ffOverlay').classList.add('hidden');
/* ══════════ TRAINING TAB ══════════ */
function setView(name){
  S.view=name; clearAdvance(); stopDrillCd(); DCD.paused=false;
  ['setup','look','drill','debrief'].forEach(v=>$('view-'+v).classList.toggle('hidden',v!==name));
  renderStepper();
  $('scroll').scrollTop=0;
}
function renderStepper(){
  const stages=[{v:'setup',i:'camera',k:'step_photo'},{v:'look',i:'eye',k:'step_look'},{v:'drill',i:'target',k:'step_drill'},{v:'debrief',i:'chart',k:'step_debrief'}];
  const cur=stages.findIndex(s=>s.v===S.view);
  $('stepper').innerHTML=stages.map((s,idx)=>{
    const done=idx<cur, now=idx===cur;
    const col=done?'var(--safe)':now?'#4ade80':'#5b6878';
    const link=idx?`<span class="flex-1 h-px mx-1" style="background:${idx<=cur?'rgba(74,222,128,.45)':'var(--line)'}"></span>`:'';
    return link+`<span class="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap" style="color:${col};${now?'background:rgba(74,222,128,.12);border:1px solid rgba(74,222,128,.45)':'border:1px solid transparent'}">${done?'✓':icon(s.i,13)}<span>${t(s.k)}</span></span>`;
  }).join('');
}
function selectScenario(sc){
  S.scenario=sc;
  document.querySelectorAll('#scenGrid [data-scenario]').forEach(b=>b.classList.toggle('active',b.dataset.scenario===sc));
}
function renderScenGrid(){
  const cards=[
    {sc:'earthquake',icon:'wave',name:t('sc_earthquake'),desc:t('sc_eq_desc'),on:true},
    {sc:'wildfire',icon:'flame',name:t('sc_wildfire'),desc:t('sc_wf_desc'),on:true},
    {sc:null,icon:'shield',name:t('sc_school'),desc:t('sc_soon'),on:false},
    {sc:null,icon:'fire2',name:t('sc_house'),desc:t('sc_soon'),on:false},
  ];
  $('scenGrid').innerHTML=cards.map(c=>`
    <button class="scen-btn p-3 text-left ${c.sc===S.scenario?'active':''}" data-scenario="${c.sc||''}" ${c.on?'':'disabled'}>
      ${c.sc===S.scenario?`<span class="absolute top-2 right-2 chip" style="background:rgba(34,197,94,.15);color:#4ade80;border:1px solid rgba(34,197,94,.4);font-size:10px">✓ ${t('sel_tag')}</span>`:''}
      <span class="${c.sc==='wildfire'?'text-[#ff7847]':'text-[#f5a623]'}">${icon(c.icon,22)}</span>
      <div class="font-bold text-base mt-1.5">${c.name}</div>
      <div class="text-[11px] text-[#9aa7b8]">${c.desc}</div></button>`).join('');
  document.querySelectorAll('#scenGrid [data-scenario]').forEach(b=>{ if(b.dataset.scenario) b.onclick=()=>selectScenario(b.dataset.scenario); });
}
$('btnPhoto').onclick=()=>$('photoInput').click();
$('btnRephoto').onclick=()=>$('photoInput').click();
$('photoInput').onchange=async e=>{
  const f=e.target.files[0]; if(!f)return;
  try{
    S.photo=await compressImage(f); S.photoPlaceholder=false;
    $('photoPreview').src=S.photo;
    $('photoPreviewWrap').classList.remove('hidden');
    $('btnPhoto').textContent=t('setup_photo_ready');
    $('setupHint').classList.add('hidden');
  }catch(err){ alert(t('alert_img_fail')); }
  e.target.value='';
};
$('btnStart').onclick=async ()=>{
  if(!S.photo){
    if(CONFIG.DEMO_MODE||!CONFIG.API_KEY){ S.photo=placeholderPhoto(); S.photoPlaceholder=true; }
    else { $('setupHint').classList.remove('hidden'); return; }
  }
  commitProfile(readProfile());
  logStep('train','profile','user','log_profile','log_profile_sub','done',S.profile,null,{summary:profileSummary(S.profile)});
  setView('look');
  $('lookLoading').classList.remove('hidden');
  $('lookWrap').innerHTML='';$('lookLists').innerHTML='';$('lookSummary').textContent='';
  $('lookSpaceType').textContent='';$('btnDrill').disabled=true;
  logStep('train','look','camera','log_look','log_look_run','run');
  const {data,demo,source}=await callAI(sysLook(),
    [{type:'text',text:`Scenario: ${scenName(S.scenario)}\nUser profile: ${JSON.stringify(S.profile)}`},
     {type:'image_url',image_url:{url:S.photo}}],
    ()=>demoLook(S.scenario), d=>Array.isArray(d.hazards)&&Array.isArray(d.safe_spots), 20000, 'demo');
  S.look=data; S.lookSource=source;
  const n=k=>(data[k]||[]).length;
  logStep('train','look','camera','log_look','log_look_found','done',data,source,
    {h:n('hazards'),s:n('safe_spots'),e:n('exits'),p:n('pet_hide_spots')});
  renderLook();
};
function gridOverlayHTML(photo,items,focusGrid){
  const cells=Array.from({length:9},()=>[]);
  (items||[]).forEach(it=>{ const g=Math.min(9,Math.max(1,it.grid||5)); cells[g-1].push(it); });
  const cellHTML=cells.map((arr,i)=>{
    const focus=focusGrid===i+1;
    const chips=arr.map(it=>`<span class="gridchip gc-${it.kind}">${esc(it.name)}</span>`).join('');
    return `<div class="gridcell" style="${focus?'background:rgba(245,166,35,.30);box-shadow:inset 0 0 0 2px var(--amber)':''}">
      <span class="gridnum">${i+1}</span>
      <div class="absolute bottom-0.5 left-0.5 right-0.5 flex flex-col gap-0.5 items-start">${chips}</div></div>`;
  }).join('');
  return `<img src="${photo}" class="w-full block" alt="${esc(t('alt_photo'))}"><div class="absolute inset-0 grid grid-cols-3 grid-rows-3">${cellHTML}</div>`;
}
function lookItems(){
  const L=S.look,out=[];
  (L.hazards||[]).forEach(h=>out.push({name:h.name,grid:h.grid,kind:'hazard'}));
  (L.safe_spots||[]).forEach(s=>out.push({name:s.name,grid:s.grid,kind:'safe'}));
  (L.exits||[]).forEach(e=>out.push({name:e.name,grid:e.grid,kind:'exit'}));
  (L.pet_hide_spots||[]).forEach(p=>out.push({name:p.name,grid:p.grid,kind:'pet'}));
  return out;
}
function renderLook(){
  $('lookLoading').classList.add('hidden');
  $('lookWrap').innerHTML=gridOverlayHTML(S.photo,lookItems());
  $('lookSpaceType').textContent=S.look.space_type||'';
  $('lookSummary').textContent=S.look.summary||'';
  $('lookDemoNote').classList.toggle('hidden', !(S.lookSource!=='ai' && S.photo && !S.photoPlaceholder));
  const L=S.look;
  const groups=[
    {title:t('look_haz'),color:'var(--danger)',ic:'alert',rows:(L.hazards||[]).map(h=>({name:h.name,grid:h.grid,note:`[${I18N[LANG]['risk_'+h.risk]||h.risk}] ${h.reason||''}`}))},
    {title:t('look_safe'),color:'var(--safe)',ic:'shield',rows:(L.safe_spots||[]).map(s=>({name:s.name,grid:s.grid,note:s.why||''}))},
    {title:t('look_exit'),color:'var(--exit)',ic:'door',rows:(L.exits||[]).map(e=>({name:e.name,grid:e.grid,note:''}))},
    {title:t('look_pet'),color:'var(--pet)',ic:'paw',rows:(L.pet_hide_spots||[]).map(p=>({name:p.name,grid:p.grid,note:''}))},
  ];
  $('lookLists').innerHTML=groups.filter(g=>g.rows.length).map(g=>`
    <div class="card p-4"><div class="font-bold mb-2 flex items-center gap-2" style="color:${g.color}">${icon(g.ic,16)}${g.title}</div>
      <ul class="space-y-2">${g.rows.map(r=>`<li class="text-sm flex gap-2">
        <span class="chip shrink-0" style="background:var(--surface2);border:1px solid var(--line)">${t('grid_n',{g:r.grid})}</span>
        <span><b>${esc(r.name)}</b>${r.note?`<span class="text-[#9aa7b8]"> — ${esc(r.note)}</span>`:''}</span></li>`).join('')}</ul></div>`).join('');
  $('btnDrill').disabled=false;$('btnDrill').textContent=t('look_btn_drill');
}
async function startDrill(){
  $('btnDrill').disabled=true;$('btnDrill').textContent=t('dir_writing');
  const weakIds=Object.keys(S.weak).filter(k=>S.weak[k]>0);
  logStep('train','director','target','log_dir','log_dir_run','run');
  const {data,source}=await callAI(sysDirector(),
    JSON.stringify({scenario:scenName(S.scenario),profile:S.profile,look:S.look,rubric:rubric(S.scenario),weak_rules:S.weak}),
    ()=>demoDrill(S.scenario),
    d=>Array.isArray(d.acts)&&d.acts.length>=3&&d.acts.every(a=>Array.isArray(a.options)&&a.options.length===3&&a.options.filter(o=>o&&o.correct===true).length===1),20000,'demo');
  S.drill=data; S.drillSource=source;
  logStep('train','director','target','log_dir','log_dir_done','done',data,source,
    {weak:weakIds.join(', '),n:data.acts.length,title:data.title||''});
  runDrill();
}
$('btnDrill').onclick=startDrill;
function runDrill(){
  S.actIndex=0;S.score=100;S.answers=[];
  setView('drill');
  logStep('train','exec','wave','log_exec','log_exec_sub','done',
    {acts:S.drill.acts.map(a=>({id:a.id,timer:a.timer,focus_grid:a.focus_grid}))});
  $('drillMain').classList.add('hidden');
  if(S.drill.prologue){ $('prologueText').textContent=S.drill.prologue; $('prologue').classList.remove('hidden'); }
  else { $('prologue').classList.add('hidden'); $('drillMain').classList.remove('hidden'); showAct(0); }
}
$('btnPrologue').onclick=()=>{ $('prologue').classList.add('hidden'); $('drillMain').classList.remove('hidden'); showAct(0); };
function updateScore(){
  $('scoreNum').textContent=S.score;
  const f=$('scoreFill');f.style.width=S.score+'%';
  f.style.background=S.score>60?'linear-gradient(90deg,#22c55e,#a3e635)':S.score>30?'linear-gradient(90deg,#f5a623,#ff7847)':'linear-gradient(90deg,#ef4444,#b91c1c)';
}
function renderActContent(i){
  const act=S.drill.acts[i];
  $('smoke').style.opacity=[0.1,0.2,0.35][i]??0.35;
  $('thumbWrap').innerHTML=gridOverlayHTML(S.photo,[],act.focus_grid);
  $('actLabel').textContent=t('act_label',{i:i+1,n:S.drill.acts.length,title:S.drill.title||''});
  updateScore();
  const prev=S.answers[S.answers.length-1];
  if(prev&&prev.result!=='correct'){
    const prevAct=S.drill.acts.find(a=>a.id===prev.act);
    const prevOpt=prevAct&&prev.choice!=='timeout'?prevAct.options.find(o=>o.id===prev.choice):null;
    $('banner').textContent=t('banner_pre')+(prev.result==='timeout'?t('banner_timeout'):((prevOpt&&prevOpt.consequence)||prev.consequence||t('banner_fallback')));
    $('banner').classList.remove('hidden');
  } else $('banner').classList.add('hidden');
  if(act.budget_text){ $('budgetText').textContent='⏳ '+act.budget_text; $('budgetWrap').classList.remove('hidden'); }
  else $('budgetWrap').classList.add('hidden');
  $('narration').textContent=act.narration;
  $('options').innerHTML=act.options.map(o=>
    `<button class="opt-btn p-3.5 text-base font-semibold" data-opt="${esc(o.id)}">
      <span class="chip mr-2" style="background:rgba(245,166,35,.15);color:var(--amber)">${esc(o.id)}</span>${esc(o.text)}</button>`).join('');
  document.querySelectorAll('#options .opt-btn').forEach(b=>b.onclick=()=>choose(b.dataset.opt));
}
function showAct(i){
  clearAdvance(); stopDrillCd();
  S.actIndex=i;S.answered=false;
  const act=S.drill.acts[i]; const tSec=Number(act.timer)||10;
  renderActContent(i);
  if(act.budget_text) animateBar($('budgetFill'),tSec);
  $('feedback').classList.add('hidden');
  DCD.left=tSec;DCD.total=tSec;DCD.paused=false;
  $('timerNum').textContent=tSec;$('timerNum').style.color='var(--amber)';
  if(activeTab==='train'){ animateBar($('timerFill'),tSec); startDrillCd(); }
  else { DCD.paused=true; $('timerFill').style.transition='none'; $('timerFill').style.width='100%'; }
}
function feedbackHTML(result,opt,correctOpt){
  if(result==='correct') return `<b style="color:var(--safe)">${t('fb_correct')}</b> ${esc(opt.feedback)}`;
  if(result==='wrong') return `<b style="color:var(--danger)">✗ ${esc(opt.consequence||t('fb_wrong_fallback'))}</b><br>${esc(opt.feedback)}<br><span class="text-xs text-[#9aa7b8]">${t('fb_rule',{id:opt.rule_id,text:rubric(S.scenario)[opt.rule_id]||''})}</span>`;
  return `<b style="color:var(--danger)">${t('fb_timeout')}</b><br><span class="text-xs text-[#9aa7b8]">${t('fb_timeout_right',{id:correctOpt.rule_id,text:correctOpt.text})}</span>`;
}
function refreshDrillFeedback(){
  const last=S.answers[S.answers.length-1];
  if(!last||last.act!==S.drill.acts[S.actIndex].id){ return; }
  const act=S.drill.acts[S.actIndex];
  const correctOpt=act.options.find(o=>o.correct);
  const opt=last.choice!=='timeout'?act.options.find(o=>o.id===last.choice):null;
  const fb=$('feedback');
  fb.style.borderColor=last.result==='correct'?'rgba(34,197,94,.6)':'rgba(239,68,68,.6)';
  fb.innerHTML=feedbackHTML(last.result,opt,correctOpt);
  fb.classList.remove('hidden');
  document.querySelectorAll('#options .opt-btn').forEach(b=>{
    b.disabled=true;
    if(b.dataset.opt===last.choice)b.classList.add(last.result==='correct'?'picked-good':'picked-bad');
    if(b.dataset.opt===correctOpt.id&&last.result!=='correct')b.classList.add('reveal-good');
  });
}
function flash(color,kind){ const f=$('flash');f.style.background=color;f.classList.remove('go');void f.offsetWidth;f.classList.add('go'); if(window.dbHaptic)window.dbHaptic(kind||(color.indexOf('239,68,68')>=0?'bad':'good')); }
function choose(optId){
  if(S.answered)return; S.answered=true;
  stopDrillCd(); DCD.paused=false; clearAdvance();
  const act=S.drill.acts[S.actIndex];
  const correctOpt=act.options.find(o=>o.correct);
  const opt=optId?act.options.find(o=>o.id===optId):null;
  const result=!opt?'timeout':(opt.correct?'correct':'wrong');
  let delay=2000,fbHTML='';
  document.querySelectorAll('#options .opt-btn').forEach(b=>{
    b.disabled=true;
    if(b.dataset.opt===optId)b.classList.add(result==='correct'?'picked-good':'picked-bad');
    if(b.dataset.opt===correctOpt.id&&result!=='correct')b.classList.add('reveal-good');
  });
  const fb=$('feedback');
  if(result==='correct'){
    flash('rgba(34,197,94,.8)');fb.style.borderColor='rgba(34,197,94,.6)';
  }else if(result==='wrong'){
    S.score=Math.max(0,S.score-30);delay=3000;
    flash('rgba(239,68,68,.8)');
    $('drillMain').classList.add('shake');setTimeout(()=>$('drillMain').classList.remove('shake'),500);
    fb.style.borderColor='rgba(239,68,68,.6)';
  }else{
    S.score=Math.max(0,S.score-40);delay=3000;
    flash('rgba(239,68,68,.8)');fb.style.borderColor='rgba(239,68,68,.6)';
  }
  fbHTML=feedbackHTML(result,opt,correctOpt);
  updateScore();fb.innerHTML=fbHTML;fb.classList.remove('hidden');
  S.answers.push({act:act.id,choice:optId||'timeout',result,rule_id:opt?opt.rule_id:correctOpt.rule_id,consequence:opt?(opt.consequence||''):''});
  advanceTimer=setTimeout(()=>{
    if(S.actIndex+1<S.drill.acts.length)showAct(S.actIndex+1); else finishDrill();
  },delay);
}
function coachFallback(){
  const headline=S.score>=90?t('coach_head_hi'):S.score>=60?t('coach_head_mid'):t('coach_head_low');
  const acts_review=S.answers.map(a=>{
    const act=S.drill.acts.find(x=>x.id===a.act);
    const correct=act.options.find(o=>o.correct);
    const chosen=a.choice!=='timeout'?act.options.find(o=>o.id===a.choice):null;
    return {act:a.act,result:a.result,rule_id:a.rule_id,
      why:a.result==='correct'?correct.feedback:a.result==='timeout'?t('coach_timeout_why'):(chosen?chosen.feedback:''),
      right_action:correct.text};
  });
  let weak=[...new Set(S.answers.filter(a=>a.result!=='correct').map(a=>a.rule_id))];
  if(S.scenario==='wildfire'&&S.profile.pets&&S.answers.some(a=>a.act===2&&a.result!=='correct'))
    weak=['WF1',...weak.filter(w=>w!=='WF1')];
  const out={headline,acts_review,weak_rules:weak,
    next_drill:weak.length?t('coach_next_weak',{weak:weak.join(joinSep())}):t('coach_next_all')};
  if(S.scenario==='wildfire'&&S.profile.pets)out.household_plan=demoPlan();
  return out;
}
async function finishDrill(){
  setView('debrief');
  $('debriefLoading').classList.remove('hidden');$('debriefWrap').innerHTML='';
  logStep('train','coach','cpu','log_coach','log_coach_run','run');
  const {data,source}=await callAI(sysCoach(),
    JSON.stringify({scenario:scenName(S.scenario),profile:S.profile,drill:S.drill,answers:S.answers,rubric:rubric(S.scenario)}),
    coachFallback,d=>Array.isArray(d.acts_review),20000,'demo');
  S.lastCoach=data; S.coachSource=source;
  (data.weak_rules||[]).forEach(r=>{S.weak[r]=(S.weak[r]||0)+1;});
  localStorage.setItem('weak_rules',JSON.stringify(S.weak));
  S.history.push({t:Date.now(),scenario:S.scenario,score:S.score,weak:data.weak_rules||[]});
  localStorage.setItem('history',JSON.stringify(S.history));
  // Only real AI output about THIS room goes into the offline card; demo data describes a different room.
  saveOfflineCard(S.scenario, S.lookSource==='ai'?S.look:null, source==='ai'?data.household_plan:null);
  logStep('train','coach','cpu','log_coach','log_coach_done','done',data,source,{weak:(data.weak_rules||[]).join(', ')});
  logStep('train','adapt','target','log_adapt','log_adapt_sub','done',S.weak,
    null,{weak:Object.keys(S.weak).filter(k=>S.weak[k]>0).join(', ')});
  renderDebrief(data);
}
function renderDebrief(d){
  $('debriefLoading').classList.add('hidden');
  const scoreColor=S.score>60?'var(--safe)':S.score>30?'var(--amber)':'var(--danger)';
  const icons={correct:'✓',wrong:'✗',timeout:'⏱'};
  const colors={correct:'var(--safe)',wrong:'var(--danger)',timeout:'var(--amber)'};
  const weakChips=(d.weak_rules||[]).map(r=>
    `<span class="chip" style="background:rgba(239,68,68,.14);color:#ff9d9d;border:1px solid rgba(239,68,68,.4)" title="${esc(rubric(S.scenario)[r]||'')}">${esc(r)} ×${S.weak[r]||1}</span>`).join(' ');
  const plan=d.household_plan?`<div class="share-card rounded-2xl p-4">
      <div class="flex items-center gap-2 mb-3"><span class="text-[#fb923c]">${icon('paw',20)}</span>
        <div class="font-extrabold text-lg" style="color:var(--amber)">${esc(d.household_plan.title)}</div></div>
      <ul class="space-y-2">${(d.household_plan.items||[]).map(i=>`<li class="flex gap-2 text-[15px]"><span style="color:var(--amber)">▸</span><span>${esc(i)}</span></li>`).join('')}</ul>
      <div class="mt-3 pt-2 border-t border-[#f5a623]/30 text-[11px] text-[#9aa7b8] flex justify-between"><span>${t('share_footer')}</span><span>${new Date().toLocaleDateString(LANG==='en'?'en-US':'zh-CN')}</span></div></div>`:'';
  $('debriefWrap').innerHTML=`
    <div class="card p-5 text-center">
      <div class="text-xs text-[#9aa7b8] mb-1">${t('debrief_score')}</div>
      <div class="text-6xl font-extrabold" style="color:${scoreColor}">${S.score}</div>
      <p class="mt-3 text-base leading-relaxed">${esc(d.headline||'')}</p></div>
    <div class="card p-4"><h3 class="font-bold text-base mb-3">${t('debrief_review')}</h3>
      <div class="space-y-3">${(d.acts_review||[]).map(r=>`
        <div class="rounded-xl p-3 border border-[#2a3546]" style="background:var(--surface2)">
          <div class="flex items-center gap-2 mb-1"><span class="text-lg font-bold" style="color:${colors[r.result]||'#fff'}">${icons[r.result]||'?'}</span>
            <b class="text-sm">${t('debrief_act',{n:r.act})}</b><span class="chip" style="background:rgba(245,166,35,.12);color:var(--amber)">${esc(r.rule_id)}</span></div>
          <p class="text-sm text-[#c8d2df]">${esc(r.why||'')}</p>
          ${r.result!=='correct'?`<p class="text-sm mt-1" style="color:var(--safe)">${t('debrief_right')}${esc(r.right_action||'')}</p>`:''}</div>`).join('')}</div></div>
    <div class="card p-4"><h3 class="font-bold text-base mb-2">${t('debrief_memory')}</h3>
      <div class="flex flex-wrap gap-2 mb-2">${weakChips||`<span class="text-sm text-[#9aa7b8]">${t('debrief_no_weak')}</span>`}</div>
      <p class="text-sm text-[#9aa7b8]">${esc(d.next_drill||'')}</p></div>
    ${plan}
    <button id="btnAgain" class="btn-primary w-full py-4 text-lg">${t('debrief_again')}</button>
    <button id="btnNewSpace" class="btn-ghost w-full py-3.5 text-base">${t('debrief_newspace')}</button>`;
  $('btnAgain').onclick=()=>{ setView('look'); startDrill(); };
  $('btnNewSpace').onclick=()=>{ setView('setup'); };
}

/* ══════════ INIT ══════════ */
(function init(){
  $('brandIcon').innerHTML=icon('paw',20);
  $('profileIcon').innerHTML=icon('user',14);
  $('sbIcons').innerHTML=icon('signal',14)+icon('wifi',14)+icon('battery',18);
  $('tabIconE').innerHTML=icon('alert',22);
  $('tabIconT').innerHTML=icon('target',22);
  $('askIcon').innerHTML=icon('wave',52);
  $('petIcon').innerHTML=icon('paw',16);
  $('smsIcon').innerHTML=icon('message',20);
  $('telIcon').innerHTML=icon('phone',20);
  $('ffIcon').innerHTML=icon('card',20);
  $('chipIcon').innerHTML=icon('user',14);
  $('logIconM').innerHTML=icon('cpu',15);
  $('logIconD').innerHTML=icon('cpu',16);
  $('langIcon').innerHTML=icon('globe',14);
  $('modeEmergIcon').innerHTML=icon('alert',13);
  $('modeTrainIcon').innerHTML=icon('target',13);
  $('btnLang').onclick=()=>setLang(LANG==='en'?'zh':'en');
  const tick=()=>{ const d=new Date(); $('clock').textContent=`${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`; };
  tick(); setInterval(tick,15000);
  $('logToggle').onclick=()=>{
    const b=$('logDrawerBody'); b.classList.toggle('hidden');
    $('logChevron').textContent=b.classList.contains('hidden')?'▴':'▾';
  };
  const saved=localStorage.getItem('profile');
  if(saved){ try{ S.profile=JSON.parse(saved);
    const ua=[I18N.zh.unfilled_area,I18N.en.unfilled_area], uf=[I18N.zh.unfilled,I18N.en.unfilled];
    if(ua.includes(S.profile.area)) S.profile.area='';
    if(uf.includes(S.profile.floor)) S.profile.floor='';
    if(uf.includes(S.profile.members)) S.profile.members='';
    fillProfile(S.profile); }catch(e){ S.profile=readProfile(); } }
  else S.profile=readProfile();
  $('trainProfileText').textContent=profileSummary(S.profile);
  if(CONFIG.DEMO_MODE||!CONFIG.API_KEY){ $('demoBadge').classList.remove('hidden'); }
  renderScenGrid(); renderEHome(); renderLog(); showE('eHome');
  applyLang();

if(window.DB_SHELL){
$('installIcon').innerHTML=icon('download',20);
let deferredPrompt=null;
const isIOS=/iphone|ipad|iPod/i.test(navigator.userAgent);
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if(!standalone&&(isIOS||'onbeforeinstallprompt' in window)){
  if(isIOS){ $('installWrap').classList.remove('hidden'); }
}
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferredPrompt=e; if(!standalone) $('installWrap').classList.remove('hidden'); });
window.addEventListener('appinstalled',()=>{ $('installWrap').classList.add('hidden'); showToast(t('install_done')); });
$('btnInstall').onclick=async()=>{
  if(deferredPrompt){ deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt=null; $('installWrap').classList.add('hidden'); }
  else showToast(t('install_ios'));
}
};
})();
