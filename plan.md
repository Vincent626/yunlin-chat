# Project Plan — 小堅果地鳴文案生成器（yunlin-chat）

## 專案目標
打造結合 [AGENT.md](./AGENT.md) 三大選舉社群文案技巧的 WebApp，協助產出貼近雲林在地生活、5～8 行精簡有力、無 Emoji 且純淨台灣在地口語的社群貼文。

---

## 已完成階段

### Phase 1：文案規範整理（Skill / Prompt 基礎）
- [x] 讀取並轉錄三張選舉社群文案參考圖（`S__210985052_0.jpg`、`S__210985053_0.jpg`、`S__210985054_0.jpg`）
- [x] 整理為 [AGENT.md](./AGENT.md)，涵蓋「共鳴式開頭」、「生活經驗畫面感」、「真實現場照」三大技巧

### Phase 2：全端 WebApp 架構與部署
- [x] 建立 **React + Vite** 前端（[index.html](./index.html)、[src/App.jsx](./src/App.jsx)、[src/index.css](./src/index.css)、[src/components/Icons.jsx](./src/components/Icons.jsx)）
- [x] 建立 **Cloudflare Pages Functions** 後端 `/api/generate`（[functions/api/generate.js](./functions/api/generate.js)）
- [x] 透過 CLI 建立 GitHub Repo（`Vincent626/yunlin-chat`）與 Cloudflare Pages 專案（`yunlin-chat`）

### Phase 3：LLM 串接與文案品質強化
- [x] 串接 **Groq API**（預設 `qwen/qwen3.8-27b`）並保留 **Gemini API**（`gemini-2.5-flash`）支援
- [x] 設定 Cloudflare Pages Secret（`GROQ_API_KEY`、`GEMINI_API_KEY`）與本地 `.dev.vars`
- [x] 強制輸出 **5～8 行**精簡貼文與**禁止 Emoji**
- [x] 加入三層台灣在地口語防護：Prompt 約束 + 簡體字／中英夾雜（如 `side溝`、`哪里`、`吗`、`积`）自動 2 次編修 + 保底詞彙替換

### Phase 4：品牌、OG 縮圖與 UI/UX/DX 優化
- [x] 更名為「小堅果地鳴文案生成器」
- [x] 新增 1200×630 OG 縮圖（`public/og-image.png`）與 Open Graph / Twitter Card Metadata
- [x] 新增小堅果 SVG App Icon（`public/favicon.svg`）
- [x] 完成 RWD 手機版排版優化、表單欄位 SVG 圖示、一鍵複製與行數／無 Emoji 標示

---

## 後續可選擴充（Backlog）
- [ ] 視需求串接 **Cloudflare Workers AI**（原生免費額度支援 Llama 視覺／文字模型）
- [ ] 若啟用 Gemini 付費專案，可直接支援「上傳現場照片由 AI 看圖寫文案」多模態分析
- [ ] 綁定自訂網域與加入團隊常用的雲林各鄉鎮市區快速標籤
