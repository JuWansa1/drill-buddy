# Drill Buddy · 应急与训练

**在线演示 Live demo → https://juwansa1.github.io/drill-buddy/**

**拍一张房间照片 → AI 找出隐患 → 生成个性化应急演练 → 复盘并把经验变成离线应急卡。**

A photo-in, AI-powered emergency drill app: snap your room, get a hazard scan, play a scored personalized drill (earthquake / wildfire), and keep an offline emergency card built from your own practice. Built for a 40-minute hackathon with Qoder.

## 功能 Features

- 📱 **手机 App 原型**：桌面端 390×844 手机框 + 外置 Agent 工作流日志；移动端全屏
- 🚨 **应急 tab**：地震「还在摇晃吗？」→ 趴下掩护抓牢全屏指令 → 此刻 3 步；山火 5:00 撤离倒计时、宠物清点、预填 SMS、消防员全屏信息卡、911 直拨
- 🎯 **训练 tab**：拍照 → ① 观察员 Look → ② 导演 Director（按 RUBRIC EQ1–6 / WF1–10 出题）→ 计分演练（答错 -30 / 超时 -40，烟雾逐幕加浓）→ ③ 教练 Coach 复盘
- 🧠 **弱项记忆**：答错的规则写入 localStorage，下次演练优先出；离线应急卡存本机，断网可用
- 🌐 **中英一键切换**：全部界面、预设档案、日志即时切换；AI 生成内容自动翻译
- 🛟 **诚实降级**：无 API key / 超时 / 失败 → 内置示例数据或离线卡，明确标注来源，演练全程零 AI 延迟

## 运行 Run

无需构建、无后端、单文件：

```bash
# 方式一：直接用浏览器打开
open index.html

# 方式二：本地服务（推荐）
python3 -m http.server 8642
# 访问 http://localhost:8642
```

不填 key 也能完整体验（自动使用内置示例数据，标注「示例数据」）。

## 接入真实 AI（可选）

编辑 `index.html` 顶部的 `CONFIG`：

```js
const CONFIG = {
  API_BASE: "https://api.anthropic.com/v1",
  API_KEY: "",   // 填入你的 key（仅存于本页内存，不上传任何第三方）
  MODEL: "claude-sonnet-4-5",
  DEMO_MODE: false,
};
```

兼容任何 OpenAI 格式的 `/chat/completions` 端点（改 `API_BASE` / `MODEL` 即可）。
⚠️ 浏览器直连意味着 key 暴露在前端，仅适合本地演示，勿部署带 key 的公开版本。

## 技术栈

单文件 vanilla JS + Tailwind CDN · Canvas 图片压缩 · `response_format: json_object` · AbortController 超时 + 重试 · localStorage 档案/弱项/历史/离线卡

## Hackathon

40 分钟限时构建，全程由 Qoder 完成：PRD → 四个 AI 角色设计（Look / Director / Coach / Commander）→ 实现 → 浏览器实测迭代。右侧 Agent 日志实时展示每一步的输入输出与原始 JSON。