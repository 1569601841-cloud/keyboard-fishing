// Vercel Serverless Function: /api/poem
// 安全读取云端环境变量 DEEPSEEK_API_KEY，带轻量防刷限流

const RATE_MAP = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_REQ_PER_MIN = 12;

function isRateLimited(ip) {
  const now = Date.now();
  const list = (RATE_MAP.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (list.length >= MAX_REQ_PER_MIN) return true;
  list.push(now);
  RATE_MAP.set(ip, list);
  return false;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const ip = (req.headers["x-forwarded-for"] || "anon").toString().split(",")[0].trim();
  if (isRateLimited(ip)) {
    return res.status(429).json({ error: "写诗太快啦，稍等片刻再试" });
  }

  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
  if (!apiKey) return res.status(500).json({ error: "Server missing DEEPSEEK_API_KEY" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const words = Array.isArray(body.words)
      ? body.words.map((w) => String(w).trim()).filter(Boolean).slice(0, 10)
      : [];
    if (!words.length) return res.status(400).json({ error: "words required" });

    const systemPrompt = [
      "你是一位当代中文现代诗诗人，擅长克制、干净、有日常触感与留白的短诗。",
      "用户刚在「摸鱼诗」里摸上来 3 到 5 个两字词，请你像诗歌骰子一样，把它们自然融进一首现代短诗里。",
      "要求：",
      "1. 必须自然用上用户给出的全部字词，但自由调换先后顺序，绝不要像单词表一样生硬堆砌或一行塞满多个词；",
      "2. 5 到 8 行，允许用 1–2 行纯粹的动作、光影或声音过渡，把这些字词轻轻托住，留出呼吸感与余味；",
      "3. 禁止鸡汤、说教、刻意押顺口溜韵脚、浮夸抒情；",
      "4. 严格只返回 JSON：{\"title\":\"2到4字极简诗题\",\"poem\":\"换行符分隔的正文\"}"
    ].join("\n");

    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        temperature: 0.85,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `请自由排布这些字词写一首短诗：${words.join("、")}` }
        ]
      })
    });

    if (!resp.ok) throw new Error(`DeepSeek HTTP ${resp.status}`);
    const data = await resp.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");

    return res.status(200).json({
      title: parsed.title || "摸鱼诗",
      poem: parsed.poem || words.join("\n"),
      source: "摸鱼诗"
    });
  } catch (err) {
    return res.status(502).json({ error: err.message || "Upstream error" });
  }
};
