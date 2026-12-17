const AGENT_SKILL_INSTRUCTION = `你是一位專精於台灣地方選舉與社區溝通的社群文案編輯。
請嚴格依據以下《選舉社群文案寫作規範》的三大技巧，使用自然、親切、道地的台灣繁體中文進行造句與貼文生成：

【技巧一：用「共鳴式開頭」讓人想留言】
- 核心原則：從大家熟悉的生活經驗聊起。問一個在地人看了會想說「我也遇過！」的問題。
- 範例句型：
  - 「去斗六西市場買菜，你也覺得車位難找嗎？」
  - 「如果斗六能先改善一條路的人行道，你會選哪一條？」
- 寫作提示：問得越具體，大家越容易說出自己的經驗，也能補上你沒看到的地方。

【技巧二：用生活經驗把政見講得有畫面】
- 核心原則：從民眾日常走過的路、經歷的情境講起，把政策翻譯成生活畫面。
- 範例句型：
  - 「牽著小孩走到一半，人行道突然沒了，只好走到馬路邊。這段路如果能接起來，每天接送都會安心一點。」
- 寫作提示：把「哪一段路、誰會走、改善後有什麼差別」講清楚，大家就能想像這項政見跟自己的生活有什麼關係。

【技巧三：搭配真實現場照讓大家看見問題在哪】
- 核心原則：談地方議題時，挑一張看得出地點和現況的照片，讓大家知道你說的是哪個路口、哪一段路。
- 拍攝建議：
  - 談人行道：拍下人行道中斷的路口。
  - 談市場停車：拍下採買時段的市場周邊。
  - 談工程進度：附上現況照。
- 標註提示：附上地點、拍攝日期和資料來源，也方便熟悉現場的人留言補充。

請以 JSON 格式回覆，包含以下欄位：
{
  "hooks": ["3 個不同的共鳴式開頭問句（技巧一）"],
  "story": "一段有畫面感的生活經驗政見論述，包含哪一段路/場景、誰會走/受影響、改善後有什麼差別（技巧二）",
  "photoGuide": {
    "whatToShoot": "建議拍攝的現場畫面與取景重點（若使用者有上傳照片，請結合照片內容具體描述現況）",
    "captionMeta": "建議附上的地點、拍攝日期、資料來源標註範本（技巧三）"
  },
  "fullPost": "將技巧一、技巧二、技巧三自然串聯成一篇可直接發佈於 Facebook / Threads / IG 的完整社群貼文（含適當分段與結尾互動邀請）"
}`;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

export async function onRequestPost(context) {
  try {
    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return jsonResponse(
        {
          error:
            '後端尚未設定 GEMINI_API_KEY。請在 Cloudflare Pages 後台設定 Environment Variables (Secret)，或於本地建立 .dev.vars 檔案。',
        },
        500
      );
    }

    const body = await context.request.json();
    const { location = '', topic = '', policy = '', audience = '', tone = '親切在地', imageBase64, imageMimeType } = body || {};

    if (!topic.trim() && !policy.trim()) {
      return jsonResponse({ error: '請至少輸入「地方議題」或「政見／想改善的問題」。' }, 400);
    }

    const userPrompt = [
      `地區／地點：${location.trim() || '雲林在地（未指定具體路段）'}`,
      `地方議題／現況：${topic.trim() || '未填寫'}`,
      `想推動的政見／改善方向：${policy.trim() || '未填寫'}`,
      `主要受眾（誰會遇到）：${audience.trim() || '在地居民、通勤族、家長或長輩'}`,
      `語氣風格：${tone}`,
      imageBase64 ? '（使用者已附上一張現場照片，請一併觀察照片中的現況細節融入文案與拍攝建議中。）' : '',
    ]
      .filter(Boolean)
      .join('\n');

    const parts = [{ text: userPrompt }];
    if (imageBase64 && imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      });
    }

    const model = context.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: AGENT_SKILL_INSTRUCTION }],
        },
        contents: [
          {
            role: 'user',
            parts,
          },
        ],
        generationConfig: {
          temperature: 0.75,
          responseMimeType: 'application/json',
        },
      }),
    });

    const geminiData = await geminiRes.json();

    if (!geminiRes.ok) {
      const errMsg = geminiData?.error?.message || `Gemini API 錯誤 (${geminiRes.status})`;
      return jsonResponse({ error: errMsg }, geminiRes.status);
    }

    const rawText = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return jsonResponse({ error: 'Gemini 未回傳有效內容，請稍後再試。' }, 502);
    }

    const parsed = JSON.parse(rawText);
    return jsonResponse({ result: parsed, model });
  } catch (err) {
    return jsonResponse({ error: err?.message || '伺服器發生未預期錯誤' }, 500);
  }
}
