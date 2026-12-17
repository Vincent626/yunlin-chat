import { useState } from 'react';

const PRESETS = [
  {
    label: '斗六西市場停車',
    location: '雲林縣斗六市西市場周邊',
    topic: '早市採買時段汽機車車位難找、臨停容易回堵',
    policy: '盤點周邊閒置空地與公有空間增設機車格與短時臨停區，並優化動線',
    audience: '清晨買菜的長輩、上班前採買的家庭與市場攤商',
  },
  {
    label: '通學人行道中斷',
    location: '斗六市區國小周邊路段',
    topic: '人行道走到一半突然中斷、變電箱或機車佔用，家長牽小孩被迫走到馬路邊',
    policy: '優先打通通學路斷點、整平騎樓與人行道並加設安全護欄',
    audience: '每天騎車或步行接送小孩上下學的家長',
  },
  {
    label: '工程進度與積水',
    location: '虎尾鎮市區主要路口',
    topic: '路面施工圍籬拉太久影響通行，豪雨過後側溝排水速度慢',
    policy: '公開工程分段完工時程表，並同步清淤與改善易積水側溝',
    audience: '每日經過的通勤騎士與周邊店家',
  },
];

function CopyButton({ text, id, copiedId, onCopy }) {
  const isCopied = copiedId === id;
  return (
    <button
      type="button"
      className={`copy-btn ${isCopied ? 'copied' : ''}`}
      onClick={() => onCopy(text, id)}
    >
      {isCopied ? '已複製' : '複製'}
    </button>
  );
}

export default function App() {
  const [location, setLocation] = useState('');
  const [topic, setTopic] = useState('');
  const [policy, setPolicy] = useState('');
  const [audience, setAudience] = useState('');
  const [tone, setTone] = useState('親切在地');
  const [imageData, setImageData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [usedModel, setUsedModel] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const applyPreset = (preset) => {
    setLocation(preset.location);
    setTopic(preset.topic);
    setPolicy(preset.policy);
    setAudience(preset.audience);
    setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError('圖片大小請小於 4MB，以確保生成速度。');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.split(',')[1] || '';
      setImageData({
        preview: dataUrl,
        base64,
        mimeType: file.type || 'image/jpeg',
        name: file.name,
      });
      setError('');
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 1800);
    } catch {
      setError('無法存取剪貼簿，請手動選取複製。');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location,
          topic,
          policy,
          audience,
          tone,
          imageBase64: imageData?.base64,
          imageMimeType: imageData?.mimeType,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || '生成失敗，請稍後再試');
      }

      setResult(data.result);
      setUsedModel(data.model || '');
    } catch (err) {
      setError(err.message || '連線失敗');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="hero">
        <div className="hero-inner">
          <span className="hero-badge">AGENT.md 選舉社群文案 SKILL</span>
          <h1>在地共鳴社群文案生成器</h1>
          <p>
            結合「共鳴式開頭」、「生活經驗畫面感」與「真實現場照」三大技巧，透過 Gemini AI
            快速產出貼近雲林在地生活的社群貼文。
          </p>
        </div>
      </header>

      <main className="container">
        <section className="panel">
          <h2 className="panel-title">輸入地方議題與素材</h2>

          <div className="presets">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className="preset-btn"
                onClick={() => applyPreset(p)}
              >
                範例：{p.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="location">地點／路段</label>
              <input
                id="location"
                type="text"
                placeholder="例如：斗六西市場、虎尾圓環、某國小前"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="topic">地方議題／現場問題 *</label>
              <textarea
                id="topic"
                placeholder="描述大家日常會遇到的困擾，例如：人行道走一半沒了、採買找不到車位..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="policy">想推動的政見／改善方向</label>
              <textarea
                id="policy"
                placeholder="說明改善後有什麼差別，例如：把這段人行道接起來，接送小孩更安心..."
                value={policy}
                onChange={(e) => setPolicy(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="audience">主要受眾（誰會遇到）</label>
              <input
                id="audience"
                type="text"
                placeholder="例如：接送小孩的家長、早起買菜的長輩、機車通勤族"
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="tone">語氣風格</label>
              <select id="tone" value={tone} onChange={(e) => setTone(e.target.value)}>
                <option value="親切在地">親切在地（像鄰居聊天）</option>
                <option value="溫暖關懷">溫暖關懷（重視家庭與安全）</option>
                <option value="理性務實">理性務實（條理清楚講進度）</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="photo">現場照片（選填，AI 可看圖寫文案）</label>
              <div className="upload-box">
                <input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />
                {imageData && (
                  <div className="upload-preview">
                    <img src={imageData.preview} alt="現場照片預覽" />
                    <button
                      type="button"
                      className="remove-img"
                      onClick={() => setImageData(null)}
                    >
                      移除照片
                    </button>
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? 'AI 撰寫中，請稍候...' : '套用三大技巧生成文案'}
            </button>
          </form>
        </section>

        <section>
          {error && <div className="error-box">{error}</div>}

          {!result && !loading && (
            <div className="panel empty-state">
              <h3>準備好產出下一篇在地貼文了嗎？</h3>
              <p>
                在左側點選範例或輸入你想討論的地方議題，系統會依照 AGENT.md
                的三大技巧，一次產出共鳴開頭、生活化政見與現場照建議。
              </p>
            </div>
          )}

          {result && (
            <div className="result-stack">
              <div className="result-card featured">
                <div className="card-header">
                  <span className="tag">完整社群貼文 {usedModel ? `· ${usedModel}` : ''}</span>
                  <CopyButton
                    text={result.fullPost}
                    id="fullPost"
                    copiedId={copiedId}
                    onCopy={handleCopy}
                  />
                </div>
                <p className="pre-text">{result.fullPost}</p>
              </div>

              <div className="result-card">
                <div className="card-header">
                  <span className="tag">技巧一：共鳴式開頭（選一句做第一行）</span>
                </div>
                <div className="hook-list">
                  {(result.hooks || []).map((hook, idx) => (
                    <div key={idx} className="hook-item">
                      <p>{hook}</p>
                      <CopyButton
                        text={hook}
                        id={`hook-${idx}`}
                        copiedId={copiedId}
                        onCopy={handleCopy}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="result-card">
                <div className="card-header">
                  <span className="tag">技巧二：用生活經驗把政見講得有畫面</span>
                  <CopyButton
                    text={result.story}
                    id="story"
                    copiedId={copiedId}
                    onCopy={handleCopy}
                  />
                </div>
                <p className="pre-text">{result.story}</p>
              </div>

              <div className="result-card">
                <div className="card-header">
                  <span className="tag">技巧三：真實現場照與標註建議</span>
                  <CopyButton
                    text={`${result.photoGuide?.whatToShoot || ''}\n\n${result.photoGuide?.captionMeta || ''}`}
                    id="photoGuide"
                    copiedId={copiedId}
                    onCopy={handleCopy}
                  />
                </div>
                <p className="pre-text">{result.photoGuide?.whatToShoot}</p>
                {result.photoGuide?.captionMeta && (
                  <div className="meta-block">
                    <strong>建議標註格式：</strong>
                    <div className="pre-text">{result.photoGuide.captionMeta}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
