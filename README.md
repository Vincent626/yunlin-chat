# 雲林選舉社群文案生成器（Yunlin Chat）

依據 [AGENT.md](./AGENT.md) 三大選舉社群文案技巧打造的 WebApp，採用 **React + Vite** 前端與 **Cloudflare Pages Functions** (`/api/generate`) 串接 **Google Gemini API**。

## 本地開發

1. 安裝套件：
   ```bash
   npm install
   ```
2. 複製環境變數範本並填入你的 Gemini API Key：
   ```bash
   copy .dev.vars.example .dev.vars
   ```
3. 建置並啟動 Cloudflare Pages 本地預覽：
   ```bash
   npm run build
   npm run pages:dev
   ```

## 部署至 Cloudflare Pages

```bash
npm run build
npx wrangler pages deploy dist --project-name yunlin-chat
```

並在 Cloudflare Pages 後台 **Settings → Environment variables** 新增 `GEMINI_API_KEY`（建議設為 Secret）。
