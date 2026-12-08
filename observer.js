'use strict';
/* ══════════ Drill Buddy v2 front end ══════════
   Loaded after app.js. Talks to the Python server (app/server.py) on the same origin:
     /api/health  /api/examples  /api/observe  /api/drill  /api/coach  /api/act  /api/relabel
   Without a server (static hosting) it still shows the verified examples from examples/<id>/*.json,
   and every other path is labelled honestly instead of showing sample data. */

const V2 = {
  server: null,          // {ok, ai, model} once /api/health answers; null = no server
  obs: null,             // Observer result (v2 shape)
  example: null,         // example meta when the current look comes from the homepage gallery
  cachedDrill: null,     // drill shipped with an example
  confirmed: new Set(), rejected: new Set(),
  photoB64: null, photoType: 'image/jpeg',
  photos: [],            // [{src, b64, obs}] — one space, up to 4 photos
  cur: 0,                // photo shown on the Look page
  busy: false,
  weak: (() => { try { return JSON.parse(localStorage.getItem('weak_v2') || 'null'); } catch (e) { return null; } })(),
};

Object.assign(I18N.zh, {
  v2_examples_h: '已验证案例', v2_examples_sub: '真实照片、真实识别结果，人工逐项核对过。点开看观察员怎么想。',
  v2_example_tag: '示例', v2_verified: '已核对', v2_unverified: '待核对',
  v2_observer_h: '① 观察员 Observer', v2_pipeline: '感知 {n} 个物体 → 规则判定 → {h} 个危险 · {e} 个出口',
  v2_protect_h: '此刻最好的保护动作', v2_level: '梯度 {l}', v2_exits_h: '出口', v2_no_exit: '照片里没看到出口——不编造。撤离时按建筑的疏散路线走楼梯。',
  v2_haz_h: '危险物（规则判定）', v2_pets_h: '宠物', v2_pets_seen: '照片里看到 {n} 只', v2_pets_expect: '档案里 {n} 只',
  v2_pets_mismatch: '和档案数量不一致，请核对', v2_hide: '可能的躲藏处：', v2_confirm_h: '请确认', v2_confirm_sub: '观察员不太确定的项目，确认后才会写进演练和离线卡。',
  v2_yes: '是', v2_no: '不是', v2_rejected: '已排除', v2_confirmed: '已确认',
  v2_not_recognized: '没能识别这张照片（{why}）。下面只给通用建议，不会用示例数据冒充你的空间。',
  v2_why_AI_UNAVAILABLE: '服务未接入 AI', v2_why_NO_SERVER: '没有连上服务器', v2_why_AI_AUTH: 'API key 无效',
  v2_why_AI_TIMEOUT: '网络超时', v2_why_PERCEPTION_INVALID: '模型输出两次没通过校验', v2_why_other: '调用失败',
  v2_need_server: '生成演练需要连接 Drill Buddy 服务（python run.py）。可以先看首页的已验证案例。',
  v2_src_example: '已验证案例', v2_src_ai: 'AI 实时识别', v2_src_offline: '未识别',
  v2_risk_high: '高', v2_risk_mid: '中', v2_risk_low: '低',
  v2_profile_space: '空间名称（消防员卡会用到）', v2_ph_space: '例如：客厅 / 卧室 / 101 教室',
  v2_profile_mobility: '行动方式', v2_mob_normal: '正常', v2_mob_cane: '拄拐', v2_mob_walker: '助行器', v2_mob_wheelchair: '轮椅',
  v2_sources: '依据：ShakeOut / FEMA 官方指引',
  v2_hint_h: '观察员还需要一张照片', v2_add_photo: '补拍一张', v2_photo_n: '第 {n} 张', v2_adding: '观察员正在看第 {n} 张…',
  v2_covered: '这个空间的关键信息已经齐了，可以开始演练。', v2_max_photos: '最多 4 张', v2_in_photo: '（第 {n} 张）',
  v2_lg_high: '高风险', v2_lg_mid: '中风险', v2_lg_exit: '出口', v2_lg_shelter: '躲避处', v2_lg_pet: '宠物', v2_lg_unsure: '虚线 = 待确认',
});
Object.assign(I18N.en, {
  v2_examples_h: 'Verified examples', v2_examples_sub: 'Real photos, real recognition, checked item by item. Open one to see how the Observer thinks.',
  v2_example_tag: 'Example', v2_verified: 'Checked', v2_unverified: 'Unchecked',
  v2_observer_h: '① Observer', v2_pipeline: 'Saw {n} objects → rules → {h} hazards · {e} exits',
  v2_protect_h: 'Best protective action right now', v2_level: 'Ladder {l}', v2_exits_h: 'Exits', v2_no_exit: 'No exit visible in the photo — not inventing one. Follow the building\'s exit route by the stairs.',
  v2_haz_h: 'Hazards (rule-based)', v2_pets_h: 'Pets', v2_pets_seen: '{n} seen in the photo', v2_pets_expect: '{n} in your profile',
  v2_pets_mismatch: 'does not match your profile — please check', v2_hide: 'Likely hiding spots: ', v2_confirm_h: 'Please confirm', v2_confirm_sub: 'The Observer is unsure about these. Only confirmed items go into the drill and the offline card.',
  v2_yes: 'Yes', v2_no: 'No', v2_rejected: 'Removed', v2_confirmed: 'Confirmed',
  v2_not_recognized: 'Could not recognize this photo ({why}). Showing general advice only — no sample data posing as your space.',
  v2_why_AI_UNAVAILABLE: 'AI is not configured on the server', v2_why_NO_SERVER: 'no server connection', v2_why_AI_AUTH: 'invalid API key',
  v2_why_AI_TIMEOUT: 'network timeout', v2_why_PERCEPTION_INVALID: 'model output failed validation twice', v2_why_other: 'call failed',
  v2_need_server: 'Generating a drill needs the Drill Buddy server (python run.py). Try a verified example meanwhile.',
  v2_src_example: 'Verified example', v2_src_ai: 'Live AI', v2_src_offline: 'Not recognized',
  v2_risk_high: 'High', v2_risk_mid: 'Mid', v2_risk_low: 'Low',
  v2_profile_space: 'Space name (used on the firefighter card)', v2_ph_space: 'e.g. living room / bedroom / room 101',
  v2_profile_mobility: 'Mobility', v2_mob_normal: 'No limits', v2_mob_cane: 'Cane', v2_mob_walker: 'Walker', v2_mob_wheelchair: 'Wheelchair',
  v2_sources: 'Based on ShakeOut / FEMA guidance',
  v2_hint_h: 'The Observer needs one more photo', v2_add_photo: 'Add a photo', v2_photo_n: 'Photo {n}', v2_adding: 'Observer is reading photo {n}…',
  v2_covered: 'The key facts about this space are covered — ready to drill.', v2_max_photos: 'up to 4', v2_in_photo: ' (photo {n})',
  v2_lg_high: 'High risk', v2_lg_mid: 'Mid risk', v2_lg_exit: 'Exit', v2_lg_shelter: 'Shelter', v2_lg_pet: 'Pet', v2_lg_unsure: 'dashed = to confirm',
});

/* ── server ── */
async function api(path, body, timeoutMs) {
  const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), timeoutMs || 120000);
  try {
    const res = await fetch(path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl.signal } : { signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status + ' ' + (await res.text()).slice(0, 200));
    return await res.json();
  } finally { clearTimeout(to); }
}
async function checkServer() {
  try { V2.server = await api('/api/health', null, 4000); } catch (e) { V2.server = null; }
  $('demoBadge').classList.toggle('hidden', !!(V2.server && V2.server.ai));
}

/* ── image: largest size the model will not resize again, so boxes map 1:1 ── */
function fitToTier(w, h) {
  const maxEdge = 2576, maxTok = 4784; let s = Math.min(1, maxEdge / Math.max(w, h));
  for (;;) { const nw = Math.max(1, Math.round(w * s)), nh = Math.max(1, Math.round(h * s));
    if (Math.ceil(nw / 28) * Math.ceil(nh / 28) <= maxTok && Math.max(nw, nh) <= maxEdge) return [nw, nh]; s *= 0.99; }
}
function prepareImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const [w, h] = fitToTier(img.width, img.height);
      const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url); const dataUrl = c.toDataURL('image/jpeg', 0.9);
      resolve({ dataUrl, b64: dataUrl.split(',')[1], w, h }); };
    img.onerror = reject; img.src = url;
  });
}
$('photoInput').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const p = await prepareImage(f);
    S.photo = p.dataUrl; S.photoPlaceholder = false; V2.photoB64 = p.b64; V2.example = null; V2.cachedDrill = null;
    $('photoPreview').src = S.photo; $('photoPreviewWrap').classList.remove('hidden');
    $('btnPhoto').textContent = t('setup_photo_ready'); $('setupHint').classList.add('hidden');
  } catch (err) { alert(t('alert_img_fail')); }
  e.target.value = '';
};
$('ePhotoInput').onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { const p = await prepareImage(f); E.photo = p.dataUrl; E.photoB64 = p.b64;
    $('ePhotoPreview').src = E.photo; $('ePhotoPreviewWrap').classList.remove('hidden');
    $('btnEPhotoGo').classList.remove('hidden'); $('btnEPhoto').textContent = t('ephoto_change');
  } catch (err) { alert(t('alert_img_fail')); }
  e.target.value = '';
};

/* ── profile: space name + mobility ── */
(function extendProfile() {
  const grid = $('fArea').closest('.grid');
  grid.insertAdjacentHTML('afterbegin', `
    <label class="block"><span class="text-xs text-[#9aa7b8]" data-i18n="v2_profile_space">${t('v2_profile_space')}</span>
      <input id="fSpace" class="field mt-1" data-i18n-ph="v2_ph_space" placeholder="${esc(t('v2_ph_space'))}"></label>
    <label class="block"><span class="text-xs text-[#9aa7b8]" data-i18n="v2_profile_mobility">${t('v2_profile_mobility')}</span>
      <select id="fMobility" class="field mt-1">${['normal', 'cane', 'walker', 'wheelchair'].map(m =>
        `<option value="${m}" data-i18n="v2_mob_${m}">${t('v2_mob_' + m)}</option>`).join('')}</select></label>`);
  const read0 = readProfile, fill0 = fillProfile;
  readProfile = function () { return Object.assign(read0(), { space_name: $('fSpace').value.trim(), mobility: $('fMobility').value }); };
  fillProfile = function (p) { fill0(p); $('fSpace').value = p.space_name || ''; $('fMobility').value = p.mobility || 'normal'; };
  if (S.profile) fillProfile(S.profile);
})();
function profileForApi() { const p = S.profile || readProfile();
  return { space_name: p.space_name || '', area: p.area || '', pets: p.pets || '', car: p.car === '有车', mobility: p.mobility || 'normal' }; }

/* ── examples gallery (homepage of the training tab) ── */
async function loadExamples() {
  let list = [];
  try { list = (await api('/api/examples', null, 4000)).examples; } catch (e) {
    try { list = (await api('examples/index.json', null, 4000)).examples; } catch (e2) { list = []; } }
  const box = $('v2Examples'); if (!box) return;
  box.classList.toggle('hidden', !list.length);
  $('v2ExampleGrid').innerHTML = list.map(m => `
    <button class="card overflow-hidden text-left" data-ex="${esc(m.id)}">
      <div class="relative"><img src="${esc(m.base)}photo.jpg" class="w-full block" style="height:96px;object-fit:cover" alt="">
        <span class="chip absolute top-1.5 left-1.5" style="background:rgba(0,0,0,.65);color:#fff;font-size:10px">${m.verified ? '✓ ' + t('v2_verified') : t('v2_unverified')}</span></div>
      <div class="p-2.5"><div class="text-[13px] font-bold leading-snug">${esc((m.title || {})[LANG] || m.id)}</div></div></button>`).join('');
  V2.examples = list;
  document.querySelectorAll('[data-ex]').forEach(b => b.onclick = () => openExample(b.dataset.ex));
}
(function mountGallery() {
  $('view-setup').insertAdjacentHTML('afterbegin', `
    <div id="v2Examples" class="card p-3 hidden">
      <div class="flex items-baseline justify-between"><h2 class="font-bold text-base" data-i18n="v2_examples_h">${t('v2_examples_h')}</h2></div>
      <p class="text-[11px] text-[#9aa7b8] mb-2" data-i18n="v2_examples_sub">${t('v2_examples_sub')}</p>
      <div id="v2ExampleGrid" class="grid grid-cols-2 gap-2.5"></div></div>`);
})();
async function openExample(id) {
  const m = (V2.examples || []).find(x => x.id === id); if (!m) return;
  V2.example = m; V2.confirmed = new Set(); V2.rejected = new Set();
  S.scenario = m.scenario; selectScenario(m.scenario);
  S.photo = m.base + 'photo.jpg'; S.photoPlaceholder = false; V2.photoB64 = null;
  setView('look'); $('lookLoading').classList.remove('hidden'); $('lookWrap').innerHTML = ''; $('lookLists').innerHTML = '';
  const [obs, dr] = await Promise.all([api(m.base + 'observe.' + LANG + '.json'), api(m.base + 'drill.' + LANG + '.json')]);
  V2.obs = obs; V2.cachedDrill = dr; S.lookSource = 'example'; S.look = obs.legacy;
  V2.photos = [{ src: S.photo, b64: null, obs }]; V2.cur = 0;
  logV2Observe(obs, 'example'); renderLook();
}

/* ── Observer ── */
$('btnStart').onclick = async () => {
  if (!S.photo || !V2.photoB64) { $('setupHint').classList.remove('hidden'); return; }
  commitProfile(readProfile()); V2.example = null; V2.cachedDrill = null; V2.confirmed = new Set(); V2.rejected = new Set();
  logStep('train', 'profile', 'user', 'log_profile', 'log_profile_sub', 'done', S.profile, null, { summary: profileSummary(S.profile) });
  setView('look'); $('lookLoading').classList.remove('hidden');
  $('lookWrap').innerHTML = ''; $('lookLists').innerHTML = ''; $('lookSummary').textContent = ''; $('lookSpaceType').textContent = '';
  $('btnDrill').disabled = true;
  logStep('train', 'look', 'camera', 'log_look', 'log_look_run', 'run');
  let obs;
  try { obs = await api('/api/observe', { image_b64: V2.photoB64, media_type: 'image/jpeg', scenario: S.scenario, profile: profileForApi(), lang: LANG }); }
  catch (e) { console.warn('[observe]', e); obs = { source: 'offline', warnings: ['NO_SERVER'], objects: [], hazards: [], exits: [], pets: { seen: [], hide_spots: [], expected: 0 },
    protect: null, needs_confirmation: [], legacy: { hazards: [], safe_spots: [], exits: [], pet_hide_spots: [] }, image: { w: 1, h: 1 }, scene: {} }; }
  V2.obs = obs; S.look = obs.legacy; S.lookSource = obs.source;
  V2.photos = [{ src: S.photo, b64: V2.photoB64, obs }]; V2.cur = 0;
  logV2Observe(obs, obs.source); renderLook();
};

/* ── add another photo of the same space ── */
$('view-look').insertAdjacentHTML('beforeend', '<input type="file" id="v2AddInput" accept="image/*" capture="environment" class="hidden">');
$('v2AddInput').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f || V2.busy) return;
  let p; try { p = await prepareImage(f); } catch (err) { alert(t('alert_img_fail')); return; }
  V2.busy = true; const n = V2.photos.length + 1;
  V2.photos.push({ src: p.dataUrl, b64: p.b64, obs: null }); V2.cur = V2.photos.length - 1; renderLook();
  try {
    const one = await api('/api/observe', { image_b64: p.b64, media_type: 'image/jpeg', scenario: S.scenario, profile: profileForApi(), lang: LANG });
    V2.photos[n - 1].obs = one;
    const merged = await api('/api/merge', { observations: V2.photos.map(x => x.obs), scenario: S.scenario, profile: profileForApi(), lang: LANG });
    V2.obs = merged; S.look = merged.legacy; S.lookSource = merged.source; V2.confirmed = new Set(); V2.rejected = new Set();
    logV2Observe(merged, merged.source);
  } catch (err) { console.warn('[add photo]', err); V2.photos.pop(); V2.cur = V2.photos.length - 1; }
  V2.busy = false; renderLook();
};
function logV2Observe(obs, source) {
  const n = k => (obs[k] || []).length;
  logStep('train', 'look', 'camera', 'log_look', 'log_look_found', 'done',
    { trace: obs.trace, protect: obs.protect, warnings: obs.warnings, scene: obs.scene }, source === 'ai' || source === 'example' ? 'ai' : 'default',
    { h: n('hazards'), s: obs.protect ? 1 : 0, e: n('exits'), p: (obs.pets && obs.pets.seen || []).length });
}
const ROLE_COLOR = { high: '#ef4444', mid: '#f5a623', low: '#9aa7b8', exit: '#22c55e', pet: '#fb923c', shelter: '#38bdf8', other: 'rgba(255,255,255,.35)' };
function objRole(o) {
  const ob = V2.obs; if (o.kind === 'pet') return 'pet';
  if ((ob.exits || []).some(e => e.object_id === o.id)) return 'exit';
  if (ob.protect && ob.protect.target_object_id === o.id) return 'shelter';
  const h = (ob.hazards || []).find(h => h.object_id === o.id); return h ? h.risk : 'other';
}
function lab(o) { return (LANG === 'en' && o.label_en) ? o.label_en : o.label; }
function photoOf(o) { return o.photo || 0; }
function boxesSVG(focusIds, idx) {
  const ob = V2.obs; idx = idx == null ? V2.cur : idx;
  const ph = (ob.photos && ob.photos[idx]) || ob.image; const W = ph.w, H = ph.h;
  const src = (V2.photos[idx] && V2.photos[idx].src) || S.photo;
  const rects = (ob.objects || []).filter(o => !V2.rejected.has(o.id) && photoOf(o) === idx).map(o => {
    const r = objRole(o); if (r === 'other' || r === 'low') return '';
    const [x1, y1, x2, y2] = o.bbox, c = ROLE_COLOR[r], unsure = (ob.needs_confirmation || []).includes(o.id) && !V2.confirmed.has(o.id);
    const dim = focusIds && !focusIds.includes(o.id);
    const fs = Math.max(14, Math.round(W / 55));
    return `<g opacity="${dim ? 0.25 : 1}"><rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="${c}" fill-opacity=".10" stroke="${c}" stroke-width="${Math.max(3, W / 300)}" ${unsure ? `stroke-dasharray="${W / 80} ${W / 120}"` : ''} rx="${W / 200}"/>
      <text x="${x1 + 6}" y="${y1 + fs + 4}" font-size="${fs}" font-weight="700" fill="#fff" stroke="#000" stroke-width="${fs / 6}" paint-order="stroke">${esc(lab(o))}${unsure ? ' ?' : ''}</text></g>`;
  }).join('');
  return `<div class="relative"><img src="${esc(src)}" class="w-full block" alt="${esc(t('alt_photo'))}">
    <svg viewBox="0 0 ${W} ${H}" class="absolute inset-0 w-full h-full" preserveAspectRatio="none">${rects}</svg></div>`;
}
function photoStrip(recognized) {
  if (!V2.photos.length || S.lookSource === 'example') return '';
  const thumbs = V2.photos.map((p, i) => `<button data-ph="${i}" class="relative shrink-0 rounded-lg overflow-hidden" style="width:64px;height:64px;border:2px solid ${i === V2.cur ? 'var(--amber)' : 'var(--line)'}">
      <img src="${esc(p.src)}" style="width:100%;height:100%;object-fit:cover" alt=""><span class="absolute bottom-0 left-0 right-0 text-[10px] font-bold text-center" style="background:rgba(0,0,0,.6)">${p.obs ? (i + 1) : '…'}</span></button>`).join('');
  const canAdd = recognized && V2.photos.length < 4 && !V2.busy && V2.server;
  return `<div class="flex gap-2 overflow-x-auto mt-3">${thumbs}${canAdd ? `<button data-add="1" class="shrink-0 rounded-lg flex flex-col items-center justify-center text-[11px] font-bold" style="width:64px;height:64px;border:2px dashed var(--amber);color:var(--amber)">＋<span>${t('v2_add_photo')}</span></button>` : ''}</div>`;
}
function hintHTML(recognized) {
  const ob = V2.obs;
  if (!(recognized && S.lookSource !== 'example' && V2.server)) return '';
  if (ob.hint && V2.photos.length < 4) return `<div class="rounded-xl p-3 mt-3" style="border:1px solid rgba(245,166,35,.6);background:rgba(245,166,35,.08)">
        <div class="flex items-center gap-2 mb-1"><span style="color:var(--amber)">${icon('camera', 16)}</span><b class="text-sm" style="color:var(--amber)">${t('v2_hint_h')}</b></div>
        <p class="text-[15px] font-semibold leading-relaxed mb-2.5">${esc(ob.hint.text)}</p>
        <button data-add="1" class="btn-primary w-full py-2.5 text-base" ${V2.busy ? 'disabled' : ''}>${t('v2_add_photo')} · ${V2.photos.length}/4</button></div>`;
  return V2.photos.length > 1 ? `<div class="text-[12px] mt-2" style="color:#86efac">✓ ${t('v2_covered')}</div>` : '';
}
function renderLook() {
  const ob = V2.obs; if (!ob) return;
  $('lookLoading').classList.add('hidden'); $('btnDrill').disabled = false; $('btnDrill').textContent = t('look_btn_drill');
  const recognized = ob.source === 'ai' || S.lookSource === 'example';
  const curPending = V2.photos[V2.cur] && !V2.photos[V2.cur].obs;
  $('lookWrap').innerHTML = (curPending ? `<div class="relative"><img src="${esc(V2.photos[V2.cur].src)}" class="w-full block" style="opacity:.45" alt="">
      <div class="absolute inset-0 flex items-center justify-center text-sm font-bold pulse">${t('v2_adding', { n: V2.cur + 1 })}</div></div>`
    : recognized ? boxesSVG() : `<img src="${esc(S.photo)}" class="w-full block" alt="">`) + photoStrip(recognized) + hintHTML(recognized);
  document.querySelectorAll('[data-ph]').forEach(b => b.onclick = () => { V2.cur = +b.dataset.ph; renderLook(); });
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => $('v2AddInput').click());
  $('btnDrill').disabled = V2.busy;
  const legend = $('lookLoading').nextElementSibling;
  if (legend) legend.innerHTML = recognized ? ['high', 'mid', 'exit', 'shelter', 'pet'].map(k =>
    `<span class="chip" style="background:transparent;border:1.5px solid ${ROLE_COLOR[k]};color:${ROLE_COLOR[k]}">${t('v2_lg_' + k)}</span>`).join('') +
    `<span class="chip" style="background:transparent;color:#9aa7b8">${t('v2_lg_unsure')}</span>` : '';
  $('lookSpaceType').textContent = t('v2_src_' + (S.lookSource === 'example' ? 'example' : recognized ? 'ai' : 'offline'));
  $('lookSummary').textContent = recognized ? ((LANG === 'en' && ob.scene.summary_en) || ob.scene.summary || '') : '';
  const why = (ob.warnings || [])[0] || 'other';
  const note = $('lookDemoNote');
  note.classList.toggle('hidden', recognized);
  if (!recognized) note.textContent = t('v2_not_recognized', { why: I18N[LANG]['v2_why_' + why] || t('v2_why_other') });
  const p = ob.protect, cards = [];
  if (recognized) cards.push(`<div class="text-[11px] text-[#9aa7b8] px-1">${icon('cpu', 12)} ${t('v2_pipeline', { n: (ob.objects || []).length, h: (ob.hazards || []).length, e: (ob.exits || []).length })}</div>`);
  if (p) cards.push(`<div class="card p-4" style="border-color:rgba(34,197,94,.55);background:rgba(34,197,94,.07)">
    <div class="flex items-center gap-2 mb-2"><span style="color:var(--safe)">${icon('shield', 18)}</span><b class="text-base" style="color:#86efac">${t('v2_protect_h')}</b>
      <span class="chip ml-auto" style="background:rgba(245,166,35,.12);color:var(--amber)">${esc(p.rule_id)} · ${t('v2_level', { l: p.level })}</span></div>
    <p class="text-[15px] leading-relaxed font-semibold">${esc(p.text)}</p>
    <p class="text-[11px] text-[#5b6878] mt-2">${t('v2_sources')}</p></div>`);
  const unsure = (ob.needs_confirmation || []).map(id => (ob.objects || []).find(o => o.id === id)).filter(Boolean);
  if (recognized && unsure.length) cards.push(`<div class="card p-4" style="border-color:rgba(245,166,35,.5)">
    <b class="text-base" style="color:var(--amber)">${t('v2_confirm_h')}</b><p class="text-xs text-[#9aa7b8] mb-2">${t('v2_confirm_sub')}</p>
    ${unsure.map(o => `<div class="flex items-center gap-2 py-1.5"><span class="flex-1 text-sm"><b>${esc(lab(o))}</b> <span class="text-[#9aa7b8]">${Math.round(o.confidence * 100)}%</span></span>
      ${V2.confirmed.has(o.id) ? `<span class="chip" style="color:#86efac">✓ ${t('v2_confirmed')}</span>` : V2.rejected.has(o.id) ? `<span class="chip" style="color:#9aa7b8">${t('v2_rejected')}</span>` :
        `<button class="btn-ghost px-3 py-1 text-sm" data-cf="${esc(o.id)}">${t('v2_yes')}</button><button class="btn-ghost px-3 py-1 text-sm" data-rj="${esc(o.id)}">${t('v2_no')}</button>`}</div>`).join('')}</div>`);
  if (recognized) cards.push(`<div class="card p-4"><div class="font-bold mb-2 flex items-center gap-2" style="color:var(--exit)">${icon('door', 16)}${t('v2_exits_h')}</div>
    ${(ob.exits || []).length ? `<ul class="space-y-1.5">${ob.exits.map(e => `<li class="text-sm"><b>${esc(lab((ob.objects || []).find(o => o.id === e.object_id) || e))}</b>${V2.photos.length > 1 ? `<span class="text-[#9aa7b8]">${t('v2_in_photo', { n: (e.photo || 0) + 1 })}</span>` : ''}</li>`).join('')}</ul>`
      : `<p class="text-sm text-[#c8d2df]">${t('v2_no_exit')}</p>`}</div>`);
  const hz = (ob.hazards || []).filter(h => h.risk !== 'low' && !V2.rejected.has(h.object_id));
  if (hz.length) cards.push(`<div class="card p-4"><div class="font-bold mb-2 flex items-center gap-2" style="color:var(--danger)">${icon('alert', 16)}${t('v2_haz_h')}</div>
    <ul class="space-y-2">${hz.map(h => { const lg = ((S.look && S.look.hazards) || []).find(x => x.object_id === h.object_id) || {};
      return `<li class="text-sm flex gap-2 items-start"><span class="chip shrink-0" style="background:${h.risk === 'high' ? 'rgba(239,68,68,.18)' : 'rgba(245,166,35,.15)'};color:${h.risk === 'high' ? '#ff9d9d' : 'var(--amber)'}">${t('v2_risk_' + h.risk)}</span>
        <span><b>${esc(LANG === 'en' ? (h.label_en || h.label) : h.label)}</b><span class="text-[#9aa7b8]"> — ${esc(lg.reason || '')}</span>
        ${(h.rule_ids || []).map(r => `<span class="chip ml-1" style="background:rgba(245,166,35,.10);color:var(--amber);font-size:10px">${esc(r)}</span>`).join('')}</span></li>`; }).join('')}</ul></div>`);
  const pets = ob.pets || { seen: [], hide_spots: [], expected: 0 }; pets.count = pets.count != null ? pets.count : pets.seen.length;
  if (recognized && (pets.seen.length || pets.expected)) cards.push(`<div class="card p-4"><div class="font-bold mb-2 flex items-center gap-2" style="color:var(--pet)">${icon('paw', 16)}${t('v2_pets_h')}</div>
    <p class="text-sm"><b>${t('v2_pets_seen', { n: pets.count })}</b>${pets.expected ? ' · ' + t('v2_pets_expect', { n: pets.expected }) : ''}
      ${pets.expected && pets.count && pets.expected !== pets.count ? `<span style="color:var(--amber)"> · ${t('v2_pets_mismatch')}</span>` : ''}</p>
    ${pets.hide_spots.length ? `<p class="text-sm text-[#9aa7b8] mt-1">${t('v2_hide')}${esc(pets.hide_spots.map(h => { const o = (ob.objects || []).find(x => x.id === h.object_id); return o ? lab(o) : h.label; }).join(LANG === 'en' ? ', ' : '、'))}</p>` : ''}</div>`);
  $('lookLists').innerHTML = cards.join('');
  document.querySelectorAll('[data-add]').forEach(b => b.onclick = () => $('v2AddInput').click());
  document.querySelectorAll('[data-cf]').forEach(b => b.onclick = () => { V2.confirmed.add(b.dataset.cf); V2.cachedDrill = null; renderLook(); });
  document.querySelectorAll('[data-rj]').forEach(b => b.onclick = () => { V2.rejected.add(b.dataset.rj); V2.cachedDrill = null; renderLook(); });
}

/* ── drill photo: highlight the objects the act refers to ── */
function renderActPhoto(i) {
  const act = S.drill.acts[i];
  if (V2.obs && (V2.obs.objects || []).length) $('thumbWrap').innerHTML = boxesSVG(act.ref_object_ids && act.ref_object_ids.length ? act.ref_object_ids : null, act.focus_photo || 0);
}
const _renderActContent = renderActContent;
renderActContent = function (i) { _renderActContent(i); renderActPhoto(i); };

/* ── Director ── */
async function startDrillV2() {
  $('btnDrill').disabled = true; $('btnDrill').textContent = t('dir_writing');
  logStep('train', 'director', 'target', 'log_dir', 'log_dir_run', 'run');
  let res = null;
  if (V2.cachedDrill) res = V2.cachedDrill;
  else if (V2.server) {
    try { res = await api('/api/drill', { observe: V2.obs, scenario: S.scenario, profile: profileForApi(), lang: LANG, weak: weakState(),
      confirmed_ids: [...V2.confirmed], rejected_ids: [...V2.rejected], now: Date.now() / 1000 }); } catch (e) { console.warn('[drill]', e); }
  }
  if (!res) { $('btnDrill').disabled = false; $('btnDrill').textContent = t('look_btn_drill'); alert(t('v2_need_server')); return; }
  S.drill = res.drill; S.drillSource = res.source === 'ai' ? 'ai' : 'default';
  logStep('train', 'director', 'target', 'log_dir', 'log_dir_done', 'done', res, S.drillSource,
    { weak: (res.weak_due || []).join(', '), n: S.drill.acts.length, title: S.drill.title || '' });
  runDrill();
}
startDrill = startDrillV2; $('btnDrill').onclick = startDrillV2;

/* ── Coach + weak schedule ── */
function weakState() {
  if (V2.weak) return V2.weak;
  const out = {}; Object.entries(S.weak || {}).forEach(([k, v]) => { if (v > 0) out[k] = { box: 0, due: 0, miss: v, hit: 0 }; }); return out;
}
finishDrill = async function () {
  setView('debrief'); $('debriefLoading').classList.remove('hidden'); $('debriefWrap').innerHTML = '';
  logStep('train', 'coach', 'cpu', 'log_coach', 'log_coach_run', 'run');
  let d = null, source = 'default';
  if (V2.server) {
    try { d = await api('/api/coach', { drill: S.drill, answers: S.answers.map(a => ({ act: a.act, choice: a.choice === 'timeout' ? null : a.choice })),
      scenario: S.scenario, profile: profileForApi(), lang: LANG, weak: weakState(), now: Date.now() / 1000 }); source = d.source === 'ai' ? 'ai' : 'default'; }
    catch (e) { console.warn('[coach]', e); }
  }
  if (!d) d = coachFallback();
  if (d.weak_state) { V2.weak = d.weak_state; localStorage.setItem('weak_v2', JSON.stringify(V2.weak)); }
  (d.weak_rules || []).forEach(r => { S.weak[r] = (S.weak[r] || 0) + 1; }); localStorage.setItem('weak_rules', JSON.stringify(S.weak));
  S.lastCoach = d; S.coachSource = source;
  S.history.push({ t: Date.now(), scenario: S.scenario, score: S.score, weak: d.weak_rules || [] }); localStorage.setItem('history', JSON.stringify(S.history));
  // Offline card: only facts about the user's OWN room, recognized live. Examples and failures never get written.
  if (S.lookSource === 'ai') saveOfflineCard(S.scenario, confirmedLegacy(), source === 'ai' ? d.household_plan : null);
  logStep('train', 'coach', 'cpu', 'log_coach', 'log_coach_done', 'done', d, source, { weak: (d.weak_rules || []).join(', ') });
  renderDebrief(d);
};
function confirmedLegacy() {
  const L = S.look || {}; const keep = x => !x.object_id || !V2.rejected.has(x.object_id);
  return Object.assign({}, L, { hazards: (L.hazards || []).filter(keep), exits: (L.exits || []).filter(keep) });
}

/* ── Commander: offline card at 0 s, AI card replaces it only if it comes back valid ── */
runCommander = async function () {
  showE('eSteps');
  // reset everything a previous run (e.g. a wildfire countdown) may have left on screen
  stopEmergCd(); ECD.left = 300; ECD.total = 300; ECD.done = false; ECD.paused = false;
  $('eCountdownWrap').classList.add('hidden'); $('eCountdownDone').classList.add('hidden');
  $('eAftershock').classList.add('hidden'); $('ePetNote').classList.add('hidden'); $('eOfflineWrap').classList.add('hidden');
  $('eScenChip').textContent = scenName(E.scenario);
  const off = offlineCardLang(E.scenario);
  E.card = off ? { headline: off.title.split(' · ')[0] + t('cmd_head_suffix'), steps: off.steps, aftershock_note: off.aftershock_note, pet_note: off.pet_note }
    : buildCard(E.scenario, S.profile, null);
  E.src = off ? 'offline' : 'default'; E.look = null; E.lookSrc = null;
  renderESteps();
  logStep('emerg', 'e-cmd', 'alert', 'log_cmd', 'log_cmd_done', 'done', E.card, E.src, { src: E.src });
  if (!V2.server) return;
  $('eSrcChip').textContent = t('cmd_thinking');
  try {
    const r = await api('/api/act', { scenario: E.scenario, profile: profileForApi(), lang: LANG, image_b64: E.photo ? E.photoB64 : null }, 9000);
    logStep('emerg', 'e-cmd', 'alert', 'log_cmd', 'log_cmd_done', 'done', r, r.source === 'ai' ? 'ai' : E.src, { src: r.source === 'ai' ? 'ai' : E.src });
    if (r.source === 'ai' && E.step === 'eSteps') { E.card = r.card; E.src = 'ai'; renderEStepsContent(); renderPetCheck(); updateSms(); }
  } catch (e) { console.warn('[act]', e); }
  $('eSrcChip').textContent = t('src_' + E.src) || '';
};
$('btnEPhotoGo').onclick = () => runCommander();
$('btnESkip').onclick = () => { E.photo = null; runCommander(); };

/* ── language switch: examples reload, live results relabel on the server ── */
const _applyLang = applyLang;
applyLang = function () {
  _applyLang();
  loadExamples();
  if (!V2.obs) return;
  if (S.lookSource === 'example' && V2.example) {
    const m = V2.example;
    Promise.all([api(m.base + 'observe.' + LANG + '.json'), api(m.base + 'drill.' + LANG + '.json')]).then(([o, d]) => {
      V2.obs = o; S.look = o.legacy; if (V2.cachedDrill) V2.cachedDrill = d; if (S.view === 'look') renderLook(); });
  } else if (S.lookSource === 'ai' && V2.server) {
    api('/api/relabel', { observe: V2.obs, scenario: V2.obs.scenario, lang: LANG }).then(o => { V2.obs = o; S.look = o.legacy; if (S.view === 'look') renderLook(); }).catch(() => {});
  }
};

checkServer(); loadExamples();
