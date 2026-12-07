import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'index.html'), 'utf8');

const META = `<title>Drill Buddy</title>
<meta name="description" content="Snap your room, scan hazards with AI, play a scored emergency drill, and keep an offline emergency card built from your own practice.">
<meta name="theme-color" content="#0b0e13">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Drill Buddy">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">`;

const SHELL_CSS = `
/* ── app shell: native-feel fullscreen, no prototype frame ── */
html,body{height:100%;overflow:hidden;overscroll-behavior:none}
*{-webkit-tap-highlight-color:transparent}
button,a{touch-action:manipulation}
#stage{display:block;padding:0;gap:0;min-height:100dvh}
#phone{width:100%;max-width:480px;height:100dvh;margin:0 auto;border:none;border-radius:0;box-shadow:none;background:var(--screen)}
#phone::before,#phone::after{display:none}
#screen{border-radius:0}
#statusbar{display:none}
#topbar{height:calc(52px + env(safe-area-inset-top));padding-top:env(safe-area-inset-top)}
#tabbar{height:calc(64px + env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom)}
#logPanel{display:none}
@media (min-width:1024px){#logDrawer{display:block}}
@media (min-width:520px){#phone{border-left:1px solid var(--line);border-right:1px solid var(--line);box-shadow:0 0 90px rgba(0,0,0,.55)}}
`;

const INSTALL_CARD = `<div id="installWrap" class="hidden card p-3 flex items-center gap-3">
              <span class="text-[#f5a623]" id="installIcon"></span>
              <span class="flex-1"><span class="font-bold text-sm block" data-i18n="install_t">安装 Drill Buddy</span>
              <span class="text-[11px] text-[#9aa7b8]" data-i18n="install_s">添加到主屏幕，像原生 App 一样打开</span></span>
              <button id="btnInstall" class="btn-primary px-3 py-2 text-xs shrink-0" data-i18n="install_btn">安装</button>
            </div>`;

const APP_LINK = `<p class="text-center" id="appLinkWrap"><a href="app.html" class="text-[11px] font-bold underline" style="color:var(--amber)" data-i18n="home_app_link">安装 App 版 →</a></p>`;

let out = src;
for (const [from, to] of [
  ['<title>Drill Buddy · 应急与训练</title>', META],
  ['</style>', SHELL_CSS + '</style>'],
  [APP_LINK, INSTALL_CARD],
  ['<script src="app.js"></script>', '<script>window.DB_SHELL=true;</script>\n<script src="app.js"></script>'],
]) {
  if (!out.includes(from)) throw new Error('build-app: anchor not found: ' + from.slice(0, 60));
  out = out.replace(from, to);
}
writeFileSync(join(root, 'app.html'), out);
console.log('app.html regenerated from index.html + app.js');