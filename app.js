(() => {
  const { layout, wordPools } = window.FISHING_DATA;
  const audio = window.FISHING_AUDIO;

  const pondCanvas = document.getElementById("pondCanvas");
  const rigCanvas = document.getElementById("rigCanvas");
  const keyboardRows = document.getElementById("keyboardRows");
  const basketEl = document.getElementById("basket");
  const countText = document.getElementById("countText");
  const statusText = document.getElementById("statusText");
  const popLayer = document.getElementById("popLayer");
  const poemBtn = document.getElementById("poemBtn");
  const releaseBtn = document.getElementById("releaseBtn");
  const aiSettingBtn = document.getElementById("aiSettingBtn");
  const muteBtn = document.getElementById("muteBtn");
  const cardModal = document.getElementById("cardModal");
  const poemTitle = document.getElementById("poemTitle");
  const poemSource = document.getElementById("poemSource");
  const poemText = document.getElementById("poemText");
  const poemWords = document.getElementById("poemWords");
  const copyPoemBtn = document.getElementById("copyPoemBtn");
  const releaseAfterPoemBtn = document.getElementById("releaseAfterPoemBtn");
  const aiModal = document.getElementById("aiModal");
  const apiKeyInput = document.getElementById("apiKeyInput");
  const saveKeyBtn = document.getElementById("saveKeyBtn");
  const clearKeyBtn = document.getElementById("clearKeyBtn");
  const closeAiBtn = document.getElementById("closeAiBtn");

  const KEY_STORAGE = "keyboard_fishing_deepseek_key";
  const MAX_WORDS = 8;
  const keyMap = new Map();
  let catches = [];
  let keyRectsCache = [];

  layout.forEach((row) => {
    const rowEl = document.createElement("div");
    rowEl.className = "row";
    row.forEach((k) => {
      const el = document.createElement("div");
      el.className = "key" + (k.isEnter ? " enter-key" : "");
      el.style.setProperty("--u", k.u || 1);
      el.textContent = k.label;
      el.dataset.code = k.code;
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        handleStrike(k.code, el);
      });
      rowEl.appendChild(el);
      keyMap.set(k.code, el);
    });
    keyboardRows.appendChild(rowEl);
  });

  function refreshKeyRects() {
    keyRectsCache = [];
    keyMap.forEach((el, code) => {
      const r = el.getBoundingClientRect();
      keyRectsCache.push({ code, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height });
    });
  }

  refreshKeyRects();
  window.addEventListener("resize", refreshKeyRects);

  const water = window.createWaterScene(pondCanvas, rigCanvas, () => keyRectsCache);
  water.start((activeCodes) => {
    keyMap.forEach((el, code) => el.classList.toggle("has-fish", activeCodes.has(code)));
  });

  function pickWord(kind) {
    const pool = wordPools[kind] || wordPools.silver;
    const used = new Set(catches.map((c) => c.text));
    const fresh = pool.filter((w) => !used.has(w));
    const list = fresh.length ? fresh : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function handleStrike(code, el) {
    if (!el) return;
    audio.playKeyTap();
    el.classList.add("pressed");
    setTimeout(() => el.classList.remove("pressed"), 120);

    const r = el.getBoundingClientRect();
    const keyInfo = { code, cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
    const result = water.tryCatchAtKey(keyInfo);

    if (result.hit) {
      const word = pickWord(result.kind);
      audio.playCatch(result.kind !== "silver");
      const pop = document.createElement("div");
      pop.className = "pop-word";
      pop.textContent = word;
      pop.style.left = `${keyInfo.cx}px`;
      pop.style.top = `${Math.max(46, keyInfo.cy - 14)}px`;
      popLayer.appendChild(pop);
      setTimeout(() => pop.remove(), 1450);

      let releasedWord = null;
      if (catches.length >= MAX_WORDS) {
        const dropIdx = Math.floor(Math.random() * catches.length);
        releasedWord = catches.splice(dropIdx, 1)[0].text;
        water.releaseFishes(1);
      }

      catches.push({ text: word, kind: result.kind });
      renderBasket();
      if (releasedWord) {
        statusText.textContent = `词篓已满，「${releasedWord}」溜回水里，摸到了「${word}」`;
      } else {
        statusText.textContent = catches.length >= 3
          ? `摸到了「${word}」——可以点底部「把鱼写成诗」了`
          : `摸到了「${word}」，继续看准水底的鱼敲下去`;
      }
    } else {
      audio.playSpook();
      statusText.textContent = "差一点，敲空了，水底的鱼被吓跑了";
    }
  }

  function renderBasket() {
    countText.textContent = `已摸到 ${catches.length} / ${MAX_WORDS} 个词`;
    poemBtn.style.display = catches.length >= 3 ? "inline-block" : "none";
    releaseBtn.style.display = catches.length > 0 ? "inline-block" : "none";
    basketEl.innerHTML = "";

    if (!catches.length) {
      const empty = document.createElement("span");
      empty.className = "basket-empty";
      empty.textContent = "装模作样敲键盘，其实在把水底游过的鱼摸成词";
      basketEl.appendChild(empty);
      return;
    }

    catches.forEach((item, idx) => {
      const chip = document.createElement("span");
      chip.className = `catch-chip ${item.kind}`;
      chip.textContent = item.text;
      chip.title = "点击把这条鱼放回水里";
      chip.addEventListener("click", () => {
        catches.splice(idx, 1);
        audio.playPlop(360);
        water.releaseFishes(1);
        renderBasket();
      });
      basketEl.appendChild(chip);
    });
  }

  function releaseAllFishes(msg) {
    const n = catches.length;
    catches = [];
    if (n > 0) {
      audio.playPlop(320);
      water.releaseFishes(n);
    }
    renderBasket();
    if (msg) statusText.textContent = msg;
  }

  async function askDirectDeepSeek(words, apiKey) {
    const systemPrompt = [
      "你是一位当代中文现代诗诗人，擅长克制、干净、有日常质感与留白的短诗。",
      "用户刚在「在键盘里钓鱼」里摸上来几个零散的字词，请你像诗歌骰子一样，把这些字词自然编织成一首现代诗。",
      "要求：1. 必须自然用上用户给出的全部字词，可以自由调换先后顺序，不必按原顺序死板拼接；",
      "2. 4 到 8 行，节奏舒缓，有画面和余味；3. 禁止鸡汤、说教、顺口溜押韵；",
      "4. 严格只返回 JSON：{\"title\":\"2到6字极简诗题\",\"poem\":\"换行符分隔的正文\"}"
    ].join("\n");

    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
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
    if (!res.ok) throw new Error("DeepSeek HTTP " + res.status);
    const data = await res.json();
    const parsed = JSON.parse(data?.choices?.[0]?.message?.content || "{}");
    return { title: parsed.title || "水面片刻", poem: parsed.poem || words.join("\n"), source: "DeepSeek 现代诗" };
  }

  function fallbackPoem(words) {
    const s = [...words].sort(() => Math.random() - 0.5);
    const lines = [];
    for (let i = 0; i < s.length; i += 2) {
      lines.push(s[i + 1] ? `${s[i]}，落在${s[i + 1]}旁边` : `只剩${s[i]}在水面轻晃`);
    }
    return { title: "水面片刻", poem: lines.join("\n"), source: "诗歌骰子（点底部「AI 写诗设置」可接 DeepSeek）" };
  }

  async function generatePoem() {
    const words = catches.map((c) => c.text);
    cardModal.classList.add("open");
    poemTitle.textContent = "正在把鱼写成诗…";
    poemSource.textContent = "";
    poemText.textContent = "水面安静下来，字词正在重新落位……";
    poemWords.textContent = `所用字词：${words.join(" · ")}`;

    try {
      const resp = await fetch("/api/poem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ words })
      });
      if (resp.ok) {
        const data = await resp.json();
        poemTitle.textContent = data.title || "水里捞上来的诗";
        poemText.textContent = data.poem;
        poemSource.textContent = data.source || "DeepSeek 现代诗";
        return;
      }
    } catch {}

    const savedKey = localStorage.getItem(KEY_STORAGE) || "";
    if (savedKey) {
      try {
        const data = await askDirectDeepSeek(words, savedKey);
        poemTitle.textContent = data.title;
        poemText.textContent = data.poem;
        poemSource.textContent = data.source;
        return;
      } catch {}
    }

    const fb = fallbackPoem(words);
    poemTitle.textContent = fb.title;
    poemText.textContent = fb.poem;
    poemSource.textContent = fb.source;
  }

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    if (aiModal.classList.contains("open")) {
      if (e.key === "Escape") aiModal.classList.remove("open");
      return;
    }
    if (cardModal.classList.contains("open")) {
      if (e.key === "Escape") cardModal.classList.remove("open");
      return;
    }
    if (e.code === "Space" || e.code === "Tab") e.preventDefault();
    const el = keyMap.get(e.code);
    if (el) handleStrike(e.code, el);
  });

  poemBtn.addEventListener("click", generatePoem);
  releaseBtn.addEventListener("click", () => releaseAllFishes("鱼都放回水里游走了"));
  releaseAfterPoemBtn.addEventListener("click", () => {
    cardModal.classList.remove("open");
    releaseAllFishes("诗留下来了，鱼已经放回水里");
  });
  cardModal.addEventListener("click", (e) => { if (e.target === cardModal) cardModal.classList.remove("open"); });

  copyPoemBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(`${poemTitle.textContent}\n\n${poemText.textContent}`).then(() => {
      copyPoemBtn.textContent = "已复制";
      setTimeout(() => (copyPoemBtn.textContent = "复制诗句"), 1200);
    });
  });

  aiSettingBtn.addEventListener("click", () => {
    apiKeyInput.value = localStorage.getItem(KEY_STORAGE) || "";
    aiModal.classList.add("open");
  });
  closeAiBtn.addEventListener("click", () => aiModal.classList.remove("open"));
  aiModal.addEventListener("click", (e) => { if (e.target === aiModal) aiModal.classList.remove("open"); });
  saveKeyBtn.addEventListener("click", () => {
    const v = apiKeyInput.value.trim();
    if (v) localStorage.setItem(KEY_STORAGE, v);
    aiModal.classList.remove("open");
    statusText.textContent = v ? "已保存 DeepSeek Key，摸够 3 个词即可直接 AI 写诗" : "未填写 Key";
  });
  clearKeyBtn.addEventListener("click", () => {
    localStorage.removeItem(KEY_STORAGE);
    apiKeyInput.value = "";
    aiModal.classList.remove("open");
  });

  muteBtn.addEventListener("click", () => {
    muteBtn.textContent = audio.toggleMute() ? "声音：关" : "声音：开";
  });

  renderBasket();
})();
