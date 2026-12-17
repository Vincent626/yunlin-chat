const AGENT_SKILL_INSTRUCTION = `你是一位專精於台灣地方選舉與社區溝通的社群文案編輯。
請務必全程使用自然、親切、道地的「台灣繁體中文」（嚴禁使用簡體字或中國大陸用語），嚴格依據以下《選舉社群文案寫作規範》的三大技巧進行造句與貼文生成：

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

【篇幅與排版限制（重要）】
- 完整社群貼文（fullPost）總長度請嚴格控制在 **5～8 行（排）字內**，簡潔有力、好讀不囉嗦，不要寫成長篇大論，保持像原始範例那樣精煉好滑的閱讀節奏。
- 完整社群貼文（fullPost）**嚴禁使用任何 Emoji 或表情符號**（例如 📍、📸、👇、💡 等一律不可出現），請用純文字與換行呈現。
- 生活經驗論述（story）也請精簡在 **3～4 句話內**，直接講出畫面與差別。

請嚴格以純 JSON 格式回覆，不要包含多餘的 Markdown 標記，包含以下欄位：
{
  "hooks": ["3 個不同的共鳴式開頭問句（技巧一）"],
  "story": "3～4 句精簡且有畫面感的生活經驗政見論述，包含哪一段路/場景、誰會走/受影響、改善後有什麼差別（技巧二）",
  "photoGuide": {
    "whatToShoot": "建議拍攝的現場畫面與取景重點（若使用者有上傳照片，請結合照片內容具體描述現況）",
    "captionMeta": "建議附上的地點、拍攝日期、資料來源標註範本（技巧三）"
  },
  "fullPost": "將技巧一、技巧二、技巧三自然串聯成一篇 **5～8 行（排）字內**、可直接發佈於 Facebook / Threads / IG 的精簡社群貼文"
}`;

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}

async function callGroq({ apiKey, model, userPrompt, imageBase64, imageMimeType }) {
  const hasImage = Boolean(imageBase64 && imageMimeType);
  const selectedModel = model || 'qwen/qwen3.8-27b';

  const userContent = hasImage
    ? `${userPrompt}\n\n（註：使用者有上傳現場照片，目前此模型僅支援文字，請依據上述地點與議題描述撰寫。）`
    : userPrompt;

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: selectedModel,
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: AGENT_SKILL_INSTRUCTION },
        { role: 'user', content: userContent },
      ],
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw { status: res.status, message: data?.error?.message || `Groq API 錯誤 (${res.status})` };
  }

  const rawText = data?.choices?.[0]?.message?.content;
  if (!rawText) {
    throw { status: 502, message: 'Groq 未回傳有效內容，請稍後再試。' };
  }

  const cleaned = rawText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  return { result: JSON.parse(cleaned), model: `Groq · ${selectedModel}` };
}

async function callGemini({ apiKey, model, userPrompt, imageBase64, imageMimeType }) {
  const selectedModel = model || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(selectedModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const parts = [{ text: userPrompt }];
  if (imageBase64 && imageMimeType) {
    parts.push({
      inlineData: {
        mimeType: imageMimeType,
        data: imageBase64,
      },
    });
  }

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: AGENT_SKILL_INSTRUCTION }],
      },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.75,
        responseMimeType: 'application/json',
      },
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw { status: res.status, message: data?.error?.message || `Gemini API 錯誤 (${res.status})` };
  }

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw { status: 502, message: 'Gemini 未回傳有效內容，請稍後再試。' };
  }

  return { result: JSON.parse(rawText), model: `Gemini · ${selectedModel}` };
}

export async function onRequestPost(context) {
  try {
    const groqKey = context.env.GROQ_API_KEY;
    const geminiKey = context.env.GEMINI_API_KEY;

    const hasGroq = Boolean(groqKey && groqKey !== 'your_groq_api_key_here');
    const hasGemini = Boolean(geminiKey && geminiKey !== 'your_gemini_api_key_here');

    if (!hasGroq && !hasGemini) {
      return jsonResponse(
        {
          error:
            '後端尚未設定 GROQ_API_KEY 或 GEMINI_API_KEY。請在 Cloudflare Pages 設定 Environment Variables (Secret)。',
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

    const output = hasGroq
      ? await callGroq({
          apiKey: groqKey,
          model: context.env.GROQ_MODEL,
          userPrompt,
          imageBase64,
          imageMimeType,
        })
      : await callGemini({
          apiKey: geminiKey,
          model: context.env.GEMINI_MODEL,
          userPrompt,
          imageBase64,
          imageMimeType,
        });

    if (typeof output?.result?.fullPost === 'string') {
      output.result.fullPost = output.result.fullPost
        .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu, '')
        .replace(/[^\S\r\n]{2,}/g, ' ')
        .trim();
    }

    return jsonResponse(output);
  } catch (err) {
    return jsonResponse(
      { error: err?.message || '伺服器發生未預期錯誤' },
      err?.status && Number.isInteger(err.status) ? err.status : 500
    );
  }
}
