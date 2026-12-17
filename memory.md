# Project Memory — 小堅果地鳴文案生成器（yunlin-chat）

## 基本資訊
- **應用名稱**：小堅果地鳴文案生成器
- **線上網址**：https://yunlin-chat.pages.dev
- **GitHub Repo**：https://github.com/Vincent626/yunlin-chat （預設分支：`main`）
- **技術棧**：React 19 + Vite 6（前端靜態建置至 `dist/`）+ Cloudflare Pages Functions（`functions/api/generate.js`）

---

## LLM 與 API 設定
- **目前線上主力**：**Groq API**，模型預設為 `qwen/qwen3.8-27b`（註：實測該帳號 Groq 可用模型清單中無 `llama-3.3-70b-versatile`，故選用 `qwen/qwen3.8-27b`）。
- **備援／擴充**：支援 `GEMINI_API_KEY`（`gemini-2.5-flash`），但先前測試的 Gemini Key 所屬 GCP 專案未開通免費額度（需設定 Billing）。
- **金鑰管理**：
  - 正式環境：`GROQ_API_KEY`、`GEMINI_API_KEY` 存於 Cloudflare Pages Secrets（更新 Secret 後需重新 deploy 才會生效）。
  - 本地開發：存於 `.dev.vars`（已列入 `.gitignore`，**嚴禁提交至 Git**）。

---

## 文案生成核心規則（不可退讓）
1. **三大技巧來源**：依據 [AGENT.md](./AGENT.md)（共鳴式開頭、生活經驗畫面感政見、真實現場照與標註）。
2. **篇幅限制**：`fullPost` 控制在 **5～8 行（排）字內**，`story` 控制在 3～4 句話內。
3. **純文字無 Emoji**：`fullPost` 不可包含任何 Emoji，後端亦會在回傳前透過正則移除殘留表情符號。
4. **台灣在地口語與簡體／中英夾雜防護**：
   - 實測曾出現 `side溝`、`哪里`、`吗`、`积` 等中英夾雜與簡體字。
   - 後端採用三層防護：Prompt 規範 → `SIMPLIFIED_OR_MAINLAND_RE` / `MIXED_ENGLISH_RE` 偵測觸發 **2 次編修重寫** → `MAINLAND_TO_TW_TERMS` 確定性替換。

---

## 開發與部署指令
- 前端建置：`npm run build`
- 部署至 Cloudflare Pages：`npx wrangler pages deploy dist --project-name=yunlin-chat --branch=main`
- 更新 Secret：`npx wrangler pages secret put GROQ_API_KEY --project-name=yunlin-chat`
