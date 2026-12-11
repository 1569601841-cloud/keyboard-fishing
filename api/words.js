// Vercel Serverless Function: /api/words
// 后台异步补充全新的 2 字中文意象词，让摸鱼词塘源源不断、不重样

const RATE_MAP = new Map();
const WINDOW_MS = 60 * 1000;
const MAX_REQ_PER_MIN = 10;

function isRateLimited(ip) {
  const now = Date.now();
  const list = (RATE_MAP.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (list.length >= MAX_REQ_PER_MIN) return true;
  list.push(now);
  RATE_MAP.set(ip, list);
  return false;
}

function cleanTwoChar(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((s) => String(s || "").trim().replace(/[，。！？、\s"“”'‘’《》【】]/g, ""))
    .filter((w) => w.length === 2);
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method Not Allowed" });

  const ip = (req.headers["x-forwarded-for"] || "anon").toString().split(",")[0].trim();
  if (isRateLimited(ip)) return res.status(429).json({ error: "Too many requests" });

  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
  if (!apiKey) return res.status(500).json({ error: "Server missing DEEPSEEK_API_KEY" });

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const exclude = Array.isArray(body.exclude) ? body.exclude.slice(-40) : [];

    const systemPrompt = [
      "你是「摸鱼诗」词塘的灵感生成器。请生成一批新鲜、克制、有画面感的【纯两字中文词】，用于后续编织成高质量现代短诗。",
      "严格要求：",
      "1. 每个词必须严格等于 2 个汉字，绝不能是 1 字或 3 字以上，不带标点；",
      "2. 比例严格控制在「一半现代诗常用经典意象词 + 一半生活日常/轻巧发散词」，避免生硬网络梗或堆砌抽象大词：",
      "   - silver（10个）：5个日常具象器物/街景（如纸杯、窗台、旧伞、台阶、冷茶）+ 5个现代诗经典自然意象（如暮色、细雨、灯火、雾气、风声）；",
      "   - koi（8个）：4个现代诗常用感官/抒情词（如余温、微凉、潮声、星屑、归途）+ 4个轻巧有画面感的动作/瞬间（如听雨、折角、打盹、漂浮）；",
      "   - ink（6个）：3个现代诗留白/时间词（如长夜、回声、空巷、黄昏）+ 3个克制的日常/打工人隐喻（如未读、留白、撤回、算了）；",
      "3. 尽量不要和已排除词重复；",
      "4. 严格只返回 JSON：{\"silver\":[...],\"koi\":[...],\"ink\":[...]}"
    ].join("\n");

    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        temperature: 1.15,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: exclude.length ? `请生成一组新的两字词，避开这些词：${exclude.join("、")}` : "请随机生成一组新鲜发散的两字词。" }
        ]
      })
    });

    if (!resp.ok) throw new Error(`DeepSeek HTTP ${resp.status}`);
    const data = await resp.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");

    return res.status(200).json({
      silver: cleanTwoChar(parsed.silver),
      koi: cleanTwoChar(parsed.koi),
      ink: cleanTwoChar(parsed.ink)
    });
  } catch (err) {
    return res.status(502).json({ error: err.message || "Upstream error" });
  }
};
