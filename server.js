const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 8786);
const ROOT = __dirname;

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(path.join(ROOT, ".env"));
loadEnvFile("/Users/linkelei/Desktop/AI领地/point项目/净话器/.env");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".wav": "audio/wav",
  ".mp3": "audio/mpeg"
};

async function askDeepSeekPoem(words) {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/+$/, "");
  if (!apiKey) throw new Error("Missing DEEPSEEK_API_KEY");

  const systemPrompt = [
    "你是一位当代中文现代诗诗人，擅长克制、干净、有日常触感与留白的短诗。",
    "用户刚在「摸鱼诗」里摸上来 3 到 5 个两字词，请你像诗歌骰子一样，把它们自然融进一首现代短诗里。",
    "要求：",
    "1. 必须自然用上用户给出的全部字词，但自由调换先后顺序，绝不要像单词表一样生硬堆砌或一行塞满多个词；",
    "2. 5 到 8 行，允许用 1–2 行纯粹的动作、光影或声音过渡，把这些字词轻轻托住，留出呼吸感与余味；",
    "3. 禁止鸡汤、说教、刻意押顺口溜韵脚、浮夸抒情；",
    "4. 严格只返回 JSON：{\"title\":\"2到4字极简诗题\",\"poem\":\"换行符分隔的正文\"}"
  ].join("\n");

  const res = await fetch(`${baseUrl}/chat/completions`, {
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
        { role: "user", content: `请用这些摸上来的字词写一首短诗：${words.join("、")}` }
      ]
    })
  });

  if (!res.ok) throw new Error(`DeepSeek HTTP ${res.status}`);
  const data = await res.json();
  const content = data?.choices?.[0]?.message?.content || "";
  const parsed = JSON.parse(content);
  return {
    title: parsed.title || "摸鱼诗",
    poem: parsed.poem || words.join("\n"),
    source: "摸鱼诗"
  };
}

const wordsHandler = require("./api/words");

const server = http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/words") {
    let raw = "";
    req.on("data", (chunk) => { raw += chunk; });
    req.on("end", async () => {
      req.body = raw;
      res.status = (code) => { res.statusCode = code; return res; };
      res.json = (obj) => {
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.end(JSON.stringify(obj));
      };
      await wordsHandler(req, res);
    });
    return;
  }

  if (req.method === "POST" && req.url === "/api/poem") {
    let raw = "";
    req.on("data", (chunk) => { raw += chunk; });
    req.on("end", async () => {
      try {
        const body = JSON.parse(raw || "{}");
        const words = Array.isArray(body.words) ? body.words.slice(0, 16) : [];
        if (!words.length) {
          res.writeHead(400, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ error: "words required" }));
          return;
        }
        const result = await askDeepSeekPoem(words);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(result));
      } catch (err) {
        res.writeHead(502, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: err.message }));
      }
    });
    return;
  }

  const reqPath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const filePath = path.normalize(path.join(ROOT, reqPath));
  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`在键盘里钓鱼已启动：http://127.0.0.1:${PORT}`);
});
