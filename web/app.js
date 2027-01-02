/* 英语闯关 · 交互逻辑
 * - 双大类：客户沟通 / 技术培训，全部关卡开放自由学
 * - 学习模式：逐句朗读 / 慢速朗读
 * - 默写模式：看中文写英文，逐词比对判分，得星通关
 * - 进度存 localStorage（各大类独立）
 */
(function () {
  "use strict";

  const CATEGORIES = window.CATEGORIES;
  const STORE_KEY = "sword-english-progress-v1";
  const SETTINGS_KEY = "sword-english-settings-v1";
  const VOCAB_KEY = "sword-english-vocab-v1";
  const PASS_LINE = 0.6; // 60% 句子通过即通关

  // ---------- 状态 ----------
  // progress 结构：{ comm: {stars,best}, training: {stars,best} }；兼容旧版扁平结构
  let progressAll = loadJSON(STORE_KEY, {});
  if (progressAll.stars || progressAll.best) {
    progressAll = { comm: { stars: progressAll.stars || {}, best: progressAll.best || {} } };
  }
  CATEGORIES.forEach(c => { if (!progressAll[c.id]) progressAll[c.id] = { stars: {}, best: {} }; });
  let settings = loadJSON(SETTINGS_KEY, { voice: "", rate: 0.9, hideEn: false, cat: "" });
  let catId = CATEGORIES.some(c => c.id === settings.cat) ? settings.cat : CATEGORIES[0].id;
  let view = { page: "home" }; // home | map | level | result
  let dict = null; // 默写会话状态

  function loadJSON(key, fallback) {
    try { return Object.assign({}, fallback, JSON.parse(localStorage.getItem(key) || "{}")); }
    catch { return fallback; }
  }
  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(progressAll));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    localStorage.setItem(VOCAB_KEY, JSON.stringify(vocab));
  }

  // ---------- 生词本 ----------
  let vocab = loadJSON(VOCAB_KEY, { words: {} }); // words[normWord] = {word, zh, en, zhSent, cat, ts}
  if (!vocab.words) vocab.words = {};
  const DICT = window.DICT || {};
  function normWord(w) { return w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'-]/g, ""); }
  function vocabCount() { return Object.keys(vocab.words).length; }
  function hasWord(w) { return !!vocab.words[normWord(w)]; }
  function addWord(word, s) {
    const n = normWord(word);
    if (!n) return false;
    if (vocab.words[n]) return false;
    vocab.words[n] = {
      word: word,
      zh: DICT[n] || DICT[word.toLowerCase()] || "",
      en: s ? s.en : "",
      zhSent: s ? s.zh : "",
      cat: catId,
      ts: Date.now()
    };
    save();
    updateVocabBadge();
    return true;
  }
  function removeWord(n) { delete vocab.words[n]; save(); updateVocabBadge(); }
  function updateVocabBadge() {
    const el = document.getElementById("vocabCount");
    if (!el) return;
    const n = vocabCount();
    el.textContent = n;
    el.classList.toggle("hidden", n === 0);
  }

  // ---------- 当前大类数据 ----------
  function cat() { return CATEGORIES.find(c => c.id === catId); }
  function progress() { return progressAll[catId]; }
  let allLevels = [];
  let TOTAL = 0;
  function rebuildLevels() {
    allLevels = [];
    cat().phases.forEach(p => p.levels.forEach(l => allLevels.push({ phase: p, level: l, key: p.id + "-" + l.id })));
    TOTAL = allLevels.length;
  }
  rebuildLevels();

  function levelIndex(key) { return allLevels.findIndex(x => x.key === key); }
  function isUnlocked(i) { return !cat().locked || i === 0 || (progress().stars[allLevels[i - 1].key] || 0) >= 1; }
  function starsOf(key) { return progress().stars[key] || 0; }
  function clearedCount() { return allLevels.filter(x => starsOf(x.key) >= 1).length; }
  function totalStars() { return allLevels.reduce((s, x) => s + starsOf(x.key), 0); }
  function catStats(c) {
    const p = progressAll[c.id];
    const levels = c.phases.reduce((s, ph) => s + ph.levels.length, 0);
    const cleared = c.phases.reduce((s, ph) => s + ph.levels.filter(l => (p.stars[ph.id + "-" + l.id] || 0) >= 1).length, 0);
    const stars = c.phases.reduce((s, ph) => s + ph.levels.reduce((t, l) => t + (p.stars[ph.id + "-" + l.id] || 0), 0), 0);
    return { levels, cleared, stars, maxStars: levels * 3 };
  }
  function switchCat(id) {
    catId = id;
    settings.cat = id;
    save();
    rebuildLevels();
  }

  // ---------- 语音 ----------
  const synth = window.speechSynthesis;
  let voices = [];
  let currentBtn = null;

  function loadVoices() {
    voices = synth ? synth.getVoices().filter(v => v.lang.startsWith("en")) : [];
    const sel = document.getElementById("voiceSelect");
    if (!voices.length) {
      // 移动端语音列表异步加载，未就绪时保留占位，等 voiceschanged 再填充
      if (!sel.options.length) sel.innerHTML = '<option value="">默认</option>';
      return;
    }
    sel.innerHTML = "";
    // 优先展示常见优质发音人
    const prefer = ["Samantha", "Ava", "Daniel", "Karen", "Google US English", "Microsoft Aria"];
    voices.sort((a, b) => {
      const pa = prefer.findIndex(p => a.name.includes(p));
      const pb = prefer.findIndex(p => b.name.includes(p));
      return (pa === -1 ? 99 : pa) - (pb === -1 ? 99 : pb);
    });
    voices.forEach(v => {
      const o = document.createElement("option");
      o.value = v.name;
      o.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(o);
    });
    if (settings.voice && voices.some(v => v.name === settings.voice)) sel.value = settings.voice;
    else { settings.voice = voices[0].name; sel.value = settings.voice; }
  }

  function speak(text, rate, btn) {
    if (!synth) { toast("当前浏览器不支持语音合成，请使用 Chrome / Safari / Edge"); return; }
    // iOS Safari 首次加载 getVoices() 为空，播放时再懒加载一次
    if (!voices.length) loadVoices();
    synth.cancel();
    if (currentBtn) currentBtn.classList.remove("playing");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = rate != null ? rate : settings.rate;
    const v = voices.find(x => x.name === settings.voice);
    if (v) u.voice = v;
    if (btn) {
      currentBtn = btn;
      btn.classList.add("playing");
      u.onend = u.onerror = () => { btn.classList.remove("playing"); if (currentBtn === btn) currentBtn = null; };
    }
    synth.speak(u);
    // iOS 偶发 cancel 后进入 paused 状态导致无声，兜底恢复
    if (synth.paused) synth.resume();
  }
  function stopSpeak() { if (synth) synth.cancel(); if (currentBtn) { currentBtn.classList.remove("playing"); currentBtn = null; } }

  // ---------- 工具 ----------
  const $app = document.getElementById("app");
  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  let toastTimer = null;
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg;
    t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 2400);
  }
  function starStr(n) { return "★".repeat(n) + "☆".repeat(3 - n); }

  function updateTopStats() {
    document.getElementById("starTotal").textContent = `⭐ ${totalStars()} / ${TOTAL * 3}`;
    document.getElementById("progressText").textContent = `🏁 ${clearedCount()} / ${TOTAL} 关`;
  }

  // ---------- 大类选择页 ----------
  function renderHome() {
    stopSpeak();
    view = { page: "home" };
    let html = `
      <div class="hero">
        <h1>🗡️ 英语通关特训</h1>
        <p>两大学习线路：客户沟通实战 + 技术培训（前后端知识）。<br>
        每关先「学习听读」再「默写闯关」，进度自动保存在本浏览器。</p>
      </div>
      <div class="cat-grid">`;
    CATEGORIES.forEach(c => {
      const s = catStats(c);
      html += `
        <div class="cat-card" data-cat="${c.id}">
          <div class="cat-icon">${c.icon}</div>
          <div class="cat-title">${esc(c.title)}</div>
          <div class="cat-desc">${esc(c.desc)}</div>
          <div class="cat-meta">${c.phases.length} 期 · ${s.levels} 关 · ${s.levels * 10} 句</div>
          <div class="cat-progress">⭐ ${s.stars} / ${s.maxStars} · 🏁 ${s.cleared} / ${s.levels} 关</div>
          <div class="cat-rule">${c.locked ? "🔒 顺序解锁闯关" : "🔓 全部关卡自由学"}</div>
        </div>`;
    });
    html += `</div>`;
    $app.innerHTML = html;
    $app.querySelectorAll(".cat-card").forEach(card => {
      card.addEventListener("click", () => { switchCat(card.dataset.cat); renderMap(); });
    });
    document.getElementById("starTotal").textContent = "⭐ 选择线路";
    document.getElementById("progressText").textContent = `📚 ${CATEGORIES.length} 大类`;
    window.scrollTo(0, 0);
  }

  // ---------- 地图页 ----------
  function renderMap() {
    stopSpeak();
    view = { page: "map" };
    const c = cat();
    let html = `
      <div class="hero">
        <h1>${c.icon} ${esc(c.title)} · 通关特训</h1>
        <p>共 ${c.phases.length} 期 · ${TOTAL} 关 · ${TOTAL * 10} 句。每关先在「学习」中听读，再到「默写」中看中文写英文。<br>
        默写正确率 ≥60% 通关（⭐），≥80%（⭐⭐），100%（⭐⭐⭐）。${c.locked ? "通关解锁下一关。" : "全部关卡开放，自由选择学习。"}</p>
        <button class="ghost-btn home-btn" id="homeBtn">📚 切换大类</button>
      </div>`;
    c.phases.forEach(p => {
      const phaseStars = p.levels.reduce((s, l) => s + starsOf(p.id + "-" + l.id), 0);
      html += `
      <div class="phase-block">
        <div class="phase-head">
          <span class="badge">第 ${p.id} 期</span>
          <h2>${esc(p.title)}</h2>
          <span class="phase-stars">⭐ ${phaseStars} / ${p.levels.length * 3}</span>
        </div>
        <div class="level-grid">`;
      p.levels.forEach(l => {
        const key = p.id + "-" + l.id;
        const idx = levelIndex(key);
        const unlocked = isUnlocked(idx);
        const st = starsOf(key);
        const cls = !unlocked ? "locked" : st >= 1 ? "cleared" : "";
        const state = !unlocked ? "通过上一关解锁" : st >= 1 ? `最佳：${progress().best[key] || 0}/10 · 点击重刷` : "未通关 · 点击挑战";
        html += `
          <div class="level-card ${cls}" data-key="${key}" ${unlocked ? "" : 'data-locked="1"'}>
            <div class="lv-num">关卡 ${idx + 1} / ${TOTAL}</div>
            <div class="lv-title">${esc(l.title)}</div>
            <div class="lv-stars" style="color:${st ? "var(--star)" : "var(--muted)"}">${starStr(st)}</div>
            <div class="lv-state">${state}</div>
          </div>`;
      });
      html += `</div></div>`;
    });
    $app.innerHTML = html;
    document.getElementById("homeBtn").addEventListener("click", renderHome);
    $app.querySelectorAll(".level-card").forEach(card => {
      card.addEventListener("click", () => {
        if (card.dataset.locked) { toast("🔒 先通过上一关才能解锁哦"); return; }
        openLevel(card.dataset.key, "learn");
      });
    });
    updateTopStats();
    window.scrollTo(0, 0);
  }

  // ---------- 关卡页 ----------
  // 上一关/下一关导航（受解锁规则约束）
  function levelNavHtml(idx) {
    const prevOk = idx > 0 && isUnlocked(idx - 1);
    const nextOk = idx + 1 < TOTAL && isUnlocked(idx + 1);
    const prevTitle = idx > 0 ? allLevels[idx - 1].level.title : "";
    const nextTitle = idx + 1 < TOTAL ? allLevels[idx + 1].level.title : "";
    return `
      <div class="level-nav">
        <button class="ghost-btn nav-btn" id="prevLevel" ${prevOk ? "" : "disabled"} title="${prevOk ? esc(prevTitle) : idx === 0 ? "已是第一关" : "先通过上一关解锁"}">← 上一关</button>
        <span class="nav-pos">${idx + 1} / ${TOTAL}</span>
        <button class="ghost-btn nav-btn" id="nextLevel" ${nextOk ? "" : "disabled"} title="${nextOk ? esc(nextTitle) : idx + 1 >= TOTAL ? "已是最后一关" : "通过本关后解锁"}">下一关 →</button>
      </div>`;
  }
  function bindLevelNav(idx) {
    const prev = document.getElementById("prevLevel");
    const next = document.getElementById("nextLevel");
    if (prev && idx > 0) prev.addEventListener("click", () => { if (isUnlocked(idx - 1)) openLevel(allLevels[idx - 1].key, "learn"); });
    if (next && idx + 1 < TOTAL) next.addEventListener("click", () => {
      if (isUnlocked(idx + 1)) openLevel(allLevels[idx + 1].key, "learn");
      else toast("🔒 先通过本关才能解锁下一关哦");
    });
  }

  function openLevel(key, mode) {
    stopSpeak();
    const idx = levelIndex(key);
    const { phase, level } = allLevels[idx];
    view = { page: "level", key, mode };
    const st = starsOf(key);
    let html = `
      <div class="level-top">
        <button class="back-btn" id="backBtn">← 关卡地图</button>
        <div>
          <div class="level-title">第 ${phase.id} 期 · ${esc(level.title)}</div>
          <div class="level-sub">关卡 ${idx + 1} / ${TOTAL} · 当前 ${starStr(st)} · 本关 10 句</div>
        </div>
      </div>
      <div class="mode-tabs">
        <button class="mode-tab ${mode === "learn" ? "active" : ""}" id="tabLearn">📖 学习听读</button>
        <button class="mode-tab ${mode === "dict" ? "active" : ""}" id="tabDict">✍️ 默写闯关</button>
      </div>
      ${levelNavHtml(idx)}
      <div id="modeBody"></div>`;
    $app.innerHTML = html;
    document.getElementById("backBtn").addEventListener("click", renderMap);
    document.getElementById("tabLearn").addEventListener("click", () => openLevel(key, "learn"));
    document.getElementById("tabDict").addEventListener("click", () => openLevel(key, "dict"));
    bindLevelNav(idx);
    if (mode === "learn") renderLearn(key); else renderDictStart(key);
    updateTopStats();
    window.scrollTo(0, 0);
  }

  // ----- 学习模式 -----
  function renderLearn(key) {
    const { level } = allLevels[levelIndex(key)];
    const body = document.getElementById("modeBody");
    let html = `
      <div class="learn-toolbar">
        <button class="ghost-btn" id="toggleHideEn">${settings.hideEn ? "👁 显示英文" : "🙈 隐藏英文"}</button>
        <span class="learn-tip">${settings.hideEn ? "盲听盲背：看中文说英文，点英文区域可临时查看" : "点单词直接收藏 · ⭐ 选词收藏模式 · 🔊 朗读"}</span>
      </div>
      <div class="learn-list ${settings.hideEn ? "hide-en" : ""}">`;
    level.sentences.forEach((s, i) => {
      const enHtml = esc(s.en).split(/(\s+)/).map(part => {
        if (!part.trim()) return part;
        const core = part.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9'’-]+$/g, "");
        if (!core) return part;
        return `<span class="w${hasWord(core) ? " collected" : ""}" data-w="${esc(core)}" title="点击收藏到生词本">${part}</span>`;
      }).join("");
      html += `
      <div class="sentence-card" id="sc-${i}">
        <div class="idx">${i + 1}</div>
        <div class="texts">
          <div class="en" title="${settings.hideEn ? "点击显示 / 隐藏英文" : ""}">${enHtml}</div>
          <div class="zh">${esc(s.zh)}</div>
        </div>
        <div class="actions">
          <button class="icon-btn" data-act="play" data-i="${i}" title="朗读">🔊</button>
          <button class="icon-btn" data-act="slow" data-i="${i}" title="慢速朗读">🐢</button>
          <button class="icon-btn" data-act="collect" data-i="${i}" title="选词收藏：点选想要的词再确认">⭐</button>
        </div>
        <div class="collect-bar hidden" id="cb-${i}">
          <span class="collect-tip">👆 点选要收藏的词（可多选，再点取消）</span>
          <button class="ghost-btn collect-ok" data-i="${i}">✅ 收藏选中 <span class="collect-n" id="cn-${i}">0</span> 词</button>
          <button class="ghost-btn collect-cancel" data-i="${i}">取消</button>
        </div>
      </div>`;
    });
    html += `</div>
      <div class="learn-footer">
        <button class="ghost-btn" id="playAll" style="margin-right:12px">▶️ 连续播放本关</button>
        <button class="big-btn" id="goDict">学完了，去默写闯关 →</button>
      </div>`;
    body.innerHTML = html;
    const list = body.querySelector(".learn-list");
    document.getElementById("toggleHideEn").addEventListener("click", function () {
      settings.hideEn = !settings.hideEn;
      save();
      list.classList.toggle("hide-en", settings.hideEn);
      list.querySelectorAll(".en.revealed").forEach(el => el.classList.remove("revealed"));
      this.textContent = settings.hideEn ? "👁 显示英文" : "🙈 隐藏英文";
      body.querySelector(".learn-tip").textContent = settings.hideEn
        ? "盲听盲背：看中文说英文，点英文区域可临时查看"
        : "点单词直接收藏 · ⭐ 选词收藏模式 · 🔊 朗读";
      list.querySelectorAll(".sentence-card .en").forEach(el => {
        el.title = settings.hideEn ? "点击显示 / 隐藏英文" : "";
      });
    });
    list.querySelectorAll(".sentence-card .en").forEach(el => {
      el.addEventListener("click", e => {
        const w = e.target.closest(".w");
        const card = el.closest(".sentence-card");
        const i = +card.id.slice(3);
        if (w && !settings.hideEn) {
          // 选词收藏模式：点选/取消选中，不立即入库
          if (card.classList.contains("collecting")) {
            if (hasWord(w.dataset.w)) { toast("📓 已在生词本：" + w.dataset.w); return; }
            w.classList.toggle("picked");
            document.getElementById("cn-" + i).textContent = card.querySelectorAll(".w.picked").length;
            return;
          }
          const word = w.dataset.w;
          if (hasWord(word)) { toast("📓 已在生词本：" + word); return; }
          if (addWord(word, level.sentences[i])) {
            w.classList.add("collected");
            const zh = vocab.words[normWord(word)].zh;
            toast(`⭐ 已收藏 ${word}${zh ? "（" + zh + "）" : ""}`);
          }
          return;
        }
        if (settings.hideEn) el.classList.toggle("revealed");
      });
    });
    body.querySelectorAll(".icon-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const i = +btn.dataset.i;
        const s = level.sentences[i];
        if (btn.dataset.act === "collect") {
          const card = document.getElementById("sc-" + i);
          const bar = document.getElementById("cb-" + i);
          const on = card.classList.toggle("collecting");
          bar.classList.toggle("hidden", !on);
          btn.classList.toggle("active", on);
          if (!on) {
            card.querySelectorAll(".w.picked").forEach(w => w.classList.remove("picked"));
            document.getElementById("cn-" + i).textContent = "0";
          }
          return;
        }
        speak(s.en, btn.dataset.act === "slow" ? 0.6 : settings.rate, btn);
      });
    });
    // 选词收藏：确认 / 取消
    body.querySelectorAll(".collect-ok").forEach(btn => {
      btn.addEventListener("click", () => {
        const i = +btn.dataset.i;
        const card = document.getElementById("sc-" + i);
        const s = level.sentences[i];
        const picked = [...card.querySelectorAll(".w.picked")];
        if (!picked.length) { toast("先点选要收藏的词哦"); return; }
        let added = 0;
        picked.forEach(w => {
          if (addWord(w.dataset.w, s)) { added++; w.classList.add("collected"); }
          w.classList.remove("picked");
        });
        card.classList.remove("collecting");
        document.getElementById("cb-" + i).classList.add("hidden");
        card.querySelector('[data-act="collect"]').classList.remove("active");
        document.getElementById("cn-" + i).textContent = "0";
        toast(added ? `⭐ 已收藏选中的 ${added} 个词` : "📓 选中的词都已在生词本");
      });
    });
    body.querySelectorAll(".collect-cancel").forEach(btn => {
      btn.addEventListener("click", () => {
        const i = +btn.dataset.i;
        const card = document.getElementById("sc-" + i);
        card.classList.remove("collecting");
        card.querySelectorAll(".w.picked").forEach(w => w.classList.remove("picked"));
        document.getElementById("cb-" + i).classList.add("hidden");
        card.querySelector('[data-act="collect"]').classList.remove("active");
        document.getElementById("cn-" + i).textContent = "0";
      });
    });
    document.getElementById("goDict").addEventListener("click", () => openLevel(key, "dict"));
    document.getElementById("playAll").addEventListener("click", function () {
      if (this.dataset.playing) { stopSpeak(); delete this.dataset.playing; this.textContent = "▶️ 连续播放本关"; return; }
      this.dataset.playing = "1"; this.textContent = "⏹ 停止播放";
      const self = this;
      let i = 0;
      const next = () => {
        if (!self.dataset.playing || i >= level.sentences.length) { stopSpeak(); delete self.dataset.playing; self.textContent = "▶️ 连续播放本关"; return; }
        const card = document.getElementById("sc-" + i);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
        const u = new SpeechSynthesisUtterance(level.sentences[i].en);
        u.lang = "en-US"; u.rate = settings.rate;
        const v = voices.find(x => x.name === settings.voice); if (v) u.voice = v;
        u.onend = () => { i++; setTimeout(next, 1200); };
        u.onerror = () => { delete self.dataset.playing; self.textContent = "▶️ 连续播放本关"; };
        synth.cancel(); synth.speak(u);
      };
      next();
    });
  }

  // ---------- 生词本页 ----------
  function renderVocab() {
    stopSpeak();
    view = { page: "vocab" };
    const items = Object.entries(vocab.words).sort((a, b) => b[1].ts - a[1].ts);
    let html = `
      <div class="hero">
        <h1>📓 生词本</h1>
        <p>共 ${items.length} 个生词 · 点单词收藏、默写错词一键入库，这里集中复习。<br>
        🔊 朗读单词 · 🗑 移除 · 也可用生词所在原句做默写复习。</p>
        <div class="vocab-actions">
          <button class="ghost-btn home-btn" id="vBack">← 返回</button>
          ${items.length ? '<button class="ghost-btn home-btn" id="vPlayAll">▶️ 连续朗读</button>' : ""}
          ${items.length ? '<button class="big-btn home-btn" id="vDict">✍️ 生词默写复习</button>' : ""}
        </div>
      </div>`;
    if (!items.length) {
      html += `<div class="result-card"><div class="emoji">📭</div><h2>生词本还是空的</h2>
        <div class="detail">在学习页点击英文单词即可收藏；<br>默写判分后点「📓 错词入生词本」自动收集错词。</div></div>`;
    } else {
      html += '<div class="vocab-list">';
      items.forEach(([n, v]) => {
        const catTitle = (CATEGORIES.find(c => c.id === v.cat) || {}).title || "";
        html += `
        <div class="vocab-card" data-n="${esc(n)}">
          <div class="vocab-head">
            <span class="vocab-word">${esc(v.word)}</span>
            <span class="vocab-zh">${v.zh ? esc(v.zh) : '<i class="muted">（释义见原句）</i>'}</span>
            <span class="vocab-cat">${esc(catTitle)}</span>
            <button class="icon-btn vocab-play" title="朗读单词">🔊</button>
            <button class="icon-btn vocab-del" title="移出生词本">🗑</button>
          </div>
          ${v.en ? `<div class="vocab-sent"><span class="en">${esc(v.en)}</span><span class="zh">${esc(v.zhSent)}</span></div>` : ""}
        </div>`;
      });
      html += "</div>";
    }
    $app.innerHTML = html;
    document.getElementById("vBack").addEventListener("click", renderMap);
    $app.querySelectorAll(".vocab-card").forEach(card => {
      const n = card.dataset.n;
      const v = vocab.words[n];
      card.querySelector(".vocab-play").addEventListener("click", e => speak(v.word, 0.8, e.currentTarget));
      card.querySelector(".vocab-del").addEventListener("click", () => {
        removeWord(n);
        toast("🗑 已移除 " + v.word);
        renderVocab();
      });
    });
    const playAll = document.getElementById("vPlayAll");
    if (playAll) playAll.addEventListener("click", function () {
      if (this.dataset.playing) { stopSpeak(); delete this.dataset.playing; this.textContent = "▶️ 连续朗读"; return; }
      this.dataset.playing = "1"; this.textContent = "⏹ 停止朗读";
      const self = this;
      const list = Object.values(vocab.words).sort((a, b) => b.ts - a.ts);
      let i = 0;
      const next = () => {
        if (!self.dataset.playing || i >= list.length) { stopSpeak(); delete self.dataset.playing; self.textContent = "▶️ 连续朗读"; return; }
        const u = new SpeechSynthesisUtterance(list[i].word);
        u.lang = "en-US"; u.rate = 0.8;
        const vc = voices.find(x => x.name === settings.voice); if (vc) u.voice = vc;
        u.onend = () => { i++; setTimeout(next, 800); };
        u.onerror = () => { delete self.dataset.playing; self.textContent = "▶️ 连续朗读"; };
        synth.cancel(); synth.speak(u);
      };
      next();
    });
    const vDict = document.getElementById("vDict");
    if (vDict) vDict.addEventListener("click", startVocabDict);
    updateTopStats();
    window.scrollTo(0, 0);
  }

  // 生词默写：用生词所在原句做填空练习（不计星级）
  function startVocabDict() {
    const seen = {};
    const sentences = [];
    Object.values(vocab.words).sort((a, b) => b.ts - a.ts).forEach(v => {
      if (v.en && !seen[v.en]) { seen[v.en] = 1; sentences.push({ en: v.en, zh: v.zhSent }); }
    });
    if (!sentences.length) { toast("生词没有关联原句，无法默写"); return; }
    const picked = shuffle(sentences).slice(0, 10);
    dict = { vocab: true, sentences: picked, i: 0, results: [], hinted: false, answered: false, order: picked.map((_, i) => i) };
    view = { page: "level", key: "__vocab__", mode: "dict" };
    $app.innerHTML = `
      <div class="level-top">
        <button class="back-btn" id="backBtn">← 生词本</button>
        <div>
          <div class="level-title">📓 生词默写复习</div>
          <div class="level-sub">共 ${picked.length} 句 · 不计星级，练熟为止</div>
        </div>
      </div>
      <div id="modeBody"></div>`;
    document.getElementById("backBtn").addEventListener("click", renderVocab);
    renderDictQuestion();
    window.scrollTo(0, 0);
  }

  // ----- 默写模式 -----
  // 把句子拆成 [{pre, core, post}]：pre/post 为标点前后缀，core 为需默写的单词
  function tokenizeSentence(en) {
    return en.split(/\s+/).filter(Boolean).map(raw => {
      const m = raw.match(/^([^a-zA-Z0-9]*)([a-zA-Z0-9][a-zA-Z0-9'’-]*)(.*)$/);
      if (!m) return { pre: "", core: raw, post: "" };
      return { pre: m[1], core: m[2], post: m[3] };
    });
  }

  function renderDictStart(key) {
    const { level } = allLevels[levelIndex(key)];
    const body = document.getElementById("modeBody");
    body.innerHTML = `
      <div class="result-card">
        <div class="emoji">✍️</div>
        <h2>默写闯关规则</h2>
        <div class="detail">
          看中文提示，在横线上填出每个单词（横线长度暗示单词长度，标点已给出）。<br>
          大小写不扣分；Enter / 空格跳到下一空，末空按 Enter 提交。<br>
          每句可 🔊 听发音、💡 看首字母提示（提示后该句最高判 80%）。<br>
          填对 ≥90% 的单词算通过；10 句中通过 ≥6 句通关 ⭐ · ≥8 句 ⭐⭐ · 全部 ⭐⭐⭐
        </div>
        <div class="result-actions">
          <button class="big-btn" id="startDict">开始默写（10 句）</button>
        </div>
      </div>`;
    document.getElementById("startDict").addEventListener("click", () => {
      dict = { key, i: 0, results: [], hinted: false, answered: false, order: shuffle(level.sentences.map((_, i) => i)) };
      renderDictQuestion();
    });
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function renderDictQuestion() {
    const sentences = dict.vocab ? dict.sentences : allLevels[levelIndex(dict.key)].level.sentences;
    const s = sentences[dict.order[dict.i]];
    dict.hinted = false; dict.answered = false;
    dict.tokens = tokenizeSentence(s.en);
    const body = document.getElementById("modeBody");
    const dots = sentences.map((_, i) => {
      let cls = "";
      if (i < dict.i) cls = dict.results[i].pass ? "pass" : "fail";
      else if (i === dict.i) cls = "current";
      return `<div class="dict-dot ${cls}"></div>`;
    }).join("");
    const blanks = dict.tokens.map((t, i) => `
      <span class="word-slot">
        ${t.pre ? `<span class="punct">${esc(t.pre)}</span>` : ""}<input
          class="word-input" id="w-${i}" data-i="${i}" type="text"
          style="width:${Math.max(t.core.length, 2) + 1.5}ch"
          maxlength="${t.core.length + 4}"
          spellcheck="false" autocomplete="off" autocapitalize="off"
          autocorrect="off" enterkeyhint="${i < dict.tokens.length - 1 ? "next" : "done"}"
          aria-label="第 ${i + 1} 个单词，${t.core.length} 个字母"><span class="word-len">${t.core.length}</span>${t.post ? `<span class="punct">${esc(t.post)}</span>` : ""}
      </span>`).join("");
    body.innerHTML = `
      <div class="dict-wrap">
        <div class="dict-progress">${dots}</div>
        <div class="dict-card">
          <div class="dict-step">第 ${dict.i + 1} / ${sentences.length} 句 · 看中文，按单词填空（共 ${dict.tokens.length} 个单词）</div>
          <div class="dict-zh">${esc(s.zh)}</div>
          <div class="word-line" id="wordLine">${blanks}</div>
          <div class="dict-buttons">
            <button class="ghost-btn" id="listenBtn">🔊 听发音</button>
            <button class="ghost-btn" id="slowBtn">🐢 慢速</button>
            <button class="ghost-btn" id="hintBtn">💡 首字母提示</button>
            <button class="ghost-btn" id="skipBtn">🙈 不会，看答案</button>
            <button class="submit-btn" id="checkBtn">提交 ⏎</button>
          </div>
          <div class="dict-result hidden" id="dictResult"></div>
        </div>
      </div>`;
    const inputs = [...body.querySelectorAll(".word-input")];
    // 手机上不自动聚焦，避免一进题就弹键盘挡住中文提示；桌面端保持自动聚焦
    if (!window.matchMedia("(pointer: coarse)").matches) inputs[0].focus();
    inputs.forEach((inp, i) => {
      inp.addEventListener("keydown", e => {
        if (e.key === "Enter" || (e.key === " " && inp.value.trim())) {
          e.preventDefault();
          if (dict.answered) { nextQuestion(); return; }
          if (i < inputs.length - 1) inputs[i + 1].focus();
          else judge(s);
        } else if (e.key === "Backspace" && !inp.value && i > 0) {
          e.preventDefault();
          inputs[i - 1].focus();
        } else if (e.key === "ArrowLeft" && inp.selectionStart === 0 && i > 0) {
          e.preventDefault(); inputs[i - 1].focus();
        } else if (e.key === "ArrowRight" && inp.selectionStart === inp.value.length && i < inputs.length - 1) {
          e.preventDefault(); inputs[i + 1].focus();
        }
      });
      // 输满单词长度自动跳下一空
      inp.addEventListener("input", () => {
        const t = dict.tokens[i];
        if (inp.value.length >= t.core.length && i < inputs.length - 1 && /^[a-zA-Z0-9'’-]+$/.test(inp.value)) {
          inputs[i + 1].focus();
        }
      });
    });
    document.getElementById("listenBtn").addEventListener("click", e => speak(s.en, settings.rate, e.currentTarget));
    document.getElementById("slowBtn").addEventListener("click", e => speak(s.en, 0.6, e.currentTarget));
    document.getElementById("hintBtn").addEventListener("click", () => {
      dict.hinted = true;
      inputs.forEach((inp, i) => {
        inp.placeholder = dict.tokens[i].core[0];
        inp.classList.add("hinted");
      });
      toast("💡 已显示每个单词的首字母，本句最高判 80%");
    });
    document.getElementById("skipBtn").addEventListener("click", () => judge(s, true));
    document.getElementById("checkBtn").addEventListener("click", () => judge(s));
  }

  function judge(s, skipped) {
    if (dict.answered) return;
    dict.answered = true;
    const inputs = [...document.querySelectorAll(".word-input")];
    const norm = w => w.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9'-]/g, "");
    let okCount = 0;
    const marks = dict.tokens.map((t, i) => {
      const val = skipped ? "" : inputs[i].value.trim();
      const ok = !skipped && norm(val) === norm(t.core);
      if (ok) okCount++;
      inputs[i].disabled = true;
      inputs[i].classList.add(ok ? "w-ok" : "w-bad");
      return { t, val, ok };
    });
    let score = dict.tokens.length ? okCount / dict.tokens.length : 0;
    if (dict.hinted) score = Math.min(score, 0.8);
    const pass = score >= 0.9;
    dict.results.push({ pass, score, s });

    const result = document.getElementById("dictResult");
    let verdict, cls;
    if (pass) { verdict = dict.hinted ? "✅ 通过！（用了提示，继续加油）" : "✅ 完美通过！"; cls = "good"; }
    else if (score >= 0.6) { verdict = `🟡 接近了（${okCount}/${dict.tokens.length} 词正确），红线上是正确答案`; cls = "near"; }
    else { verdict = `❌ 未通过（${okCount}/${dict.tokens.length} 词正确），对照正确答案再记一遍`; cls = "bad"; }

    // 错词展示：你写的 → 正确单词
    const wrongHtml = marks.filter(m => !m.ok).map(m =>
      `<span class="fix-item"><span class="fix-wrong">${esc(m.val || "＿")}</span> → <span class="fix-right">${esc(m.t.core)}</span></span>`
    ).join("");
    const wrongWords = marks.filter(m => !m.ok);
    result.innerHTML = `
      <div class="verdict ${cls}">${verdict}</div>
      ${wrongHtml ? `<div class="fix-line">${wrongHtml}</div>` : ""}
      <div class="answer-line">正确答案：<b>${esc(s.en)}</b></div>
      <div class="dict-buttons">
        <button class="ghost-btn" id="replayBtn">🔊 再听一遍</button>
        ${wrongWords.length ? '<button class="ghost-btn" id="collectWrongBtn">📓 错词入生词本</button>' : ""}
        <button class="submit-btn" id="nextBtn">${dict.i + 1 >= (dict.vocab ? dict.sentences.length : 10) ? "查看战报 🏁" : "下一句 →"}（⏎）</button>
      </div>`;
    result.classList.remove("hidden");
    const cwBtn = document.getElementById("collectWrongBtn");
    if (cwBtn) cwBtn.addEventListener("click", () => {
      let added = 0;
      wrongWords.forEach(m => { if (addWord(m.t.core, s)) added++; });
      toast(added ? `📓 已收藏 ${added} 个错词` : "📓 这些错词都已在生词本");
      cwBtn.disabled = true;
    });
    if (!pass && !skipped) {
      const line = document.getElementById("wordLine");
      line.classList.add("shake"); setTimeout(() => line.classList.remove("shake"), 400);
    }
    document.getElementById("checkBtn").disabled = true;
    document.getElementById("skipBtn").disabled = true;
    document.getElementById("hintBtn").disabled = true;
    document.getElementById("replayBtn").addEventListener("click", e => speak(s.en, 0.75, e.currentTarget));
    document.getElementById("nextBtn").addEventListener("click", nextQuestion);
    // 手机不自动聚焦按钮（防止键盘弹出/页面跳动），桌面保持 Enter 快捷流转
    if (!window.matchMedia("(pointer: coarse)").matches) document.getElementById("nextBtn").focus();
    // 判定结果滚动到可视区域（手机键盘可能挡住下方）
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
    // 自动朗读正确答案，加深记忆
    speak(s.en, 0.85);
    // 更新进度点
    const dots = document.querySelectorAll(".dict-dot");
    if (dots[dict.i]) { dots[dict.i].classList.remove("current"); dots[dict.i].classList.add(pass ? "pass" : "fail"); }
  }

  function nextQuestion() {
    stopSpeak();
    dict.i++;
    const sentences = dict.vocab ? dict.sentences : allLevels[levelIndex(dict.key)].level.sentences;
    if (dict.i >= sentences.length) { if (dict.vocab) renderVocabResult(); else renderResult(); }
    else renderDictQuestion();
  }

  // ----- 结算 -----
  function renderResult() {
    const key = dict.key;
    const idx = levelIndex(key);
    const correct = dict.results.filter(r => r.pass).length;
    const stars = correct >= 10 ? 3 : correct >= 8 ? 2 : correct >= 6 ? 1 : 0;
    const prevStars = starsOf(key);
    const improved = stars > prevStars;
    progress().stars[key] = Math.max(prevStars, stars);
    progress().best[key] = Math.max(progress().best[key] || 0, correct);
    save();
    view = { page: "result" };

    const wrongs = dict.results.filter(r => !r.pass);
    const hasNext = idx + 1 < TOTAL;
    const emoji = stars === 3 ? "🏆" : stars >= 1 ? "🎉" : "💪";
    const title = stars === 3 ? "满分通关！" : stars >= 1 ? "通关成功！" : "差一点点，再来！";
    let detail = `本关通过 <b style="color:var(--text)">${correct} / 10</b> 句`;
    if (stars >= 1 && improved) detail += ` · 解锁新成就 ${starStr(stars)}`;
    if (stars >= 1 && hasNext) detail += `<br>${cat().locked ? "已解锁下一关" : "下一关"}：${esc(allLevels[idx + 1].level.title)}`;
    if (stars === 0) detail += `<br>通过 6 句即可通关，先回学习模式听读一遍吧`;
    if (clearedCount() === TOTAL) detail += `<br>🎓 恭喜！你已通关「${esc(cat().title)}」全部 ${TOTAL} 关！`;

    let wrongHtml = "";
    if (wrongs.length) {
      wrongHtml = '<div class="wrong-review">' + wrongs.map(r => `
        <div class="wr-item">
          <div class="zh">${esc(r.s.zh)}</div>
          <div class="en">${esc(r.s.en)}</div>
        </div>`).join("") + "</div>";
    }

    $app.innerHTML = `
      <div class="result-card">
        <div class="emoji">${emoji}</div>
        <h2>${title}</h2>
        <div class="result-stars" style="color:var(--star)">${starStr(stars)}</div>
        <div class="detail">${detail}</div>
        ${wrongHtml}
        <div class="result-actions">
          <button class="ghost-btn" id="rMap">🗺️ 关卡地图</button>
          <button class="ghost-btn" id="rLearn">📖 复习本关</button>
          <button class="ghost-btn" id="rRetry">🔁 再默写一次</button>
          ${hasNext && (stars >= 1 || !cat().locked) ? '<button class="big-btn" id="rNext">下一关 →</button>' : ""}
        </div>
      </div>`;
    document.getElementById("rMap").addEventListener("click", renderMap);
    document.getElementById("rLearn").addEventListener("click", () => openLevel(key, "learn"));
    document.getElementById("rRetry").addEventListener("click", () => openLevel(key, "dict"));
    const nb = document.getElementById("rNext");
    if (nb) nb.addEventListener("click", () => openLevel(allLevels[idx + 1].key, "learn"));
    updateTopStats();
    window.scrollTo(0, 0);
  }

  // 生词默写结算（不计星级）
  function renderVocabResult() {
    const total = dict.results.length;
    const correct = dict.results.filter(r => r.pass).length;
    view = { page: "result" };
    const wrongs = dict.results.filter(r => !r.pass);
    const emoji = correct === total ? "🏆" : correct >= total * 0.6 ? "🎉" : "💪";
    let wrongHtml = "";
    if (wrongs.length) {
      wrongHtml = '<div class="wrong-review">' + wrongs.map(r => `
        <div class="wr-item">
          <div class="zh">${esc(r.s.zh)}</div>
          <div class="en">${esc(r.s.en)}</div>
        </div>`).join("") + "</div>";
    }
    $app.innerHTML = `
      <div class="result-card">
        <div class="emoji">${emoji}</div>
        <h2>生词复习完成！</h2>
        <div class="detail">本次通过 <b style="color:var(--text)">${correct} / ${total}</b> 句${correct === total ? " · 全部掌握，太棒了！" : " · 错句仍在生词本，继续加油"}</div>
        ${wrongHtml}
        <div class="result-actions">
          <button class="ghost-btn" id="rvBack">📓 回生词本</button>
          <button class="big-btn" id="rvRetry">🔁 再练一次</button>
        </div>
      </div>`;
    document.getElementById("rvBack").addEventListener("click", renderVocab);
    document.getElementById("rvRetry").addEventListener("click", startVocabDict);
    window.scrollTo(0, 0);
  }

  // 键盘 ←/→ 在关卡页切换上一关/下一关（输入时不触发）
  document.addEventListener("keydown", e => {
    if (view.page !== "level" || view.key === "__vocab__") return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const idx = levelIndex(view.key);
    if (idx < 0) return;
    if (e.key === "ArrowRight" && idx + 1 < TOTAL && isUnlocked(idx + 1)) {
      openLevel(allLevels[idx + 1].key, "learn");
    } else if (e.key === "ArrowLeft" && idx > 0 && isUnlocked(idx - 1)) {
      openLevel(allLevels[idx - 1].key, "learn");
    }
  });

  // ---------- 初始化 ----------
  document.getElementById("brand").addEventListener("click", renderHome);
  document.getElementById("vocabBtn").addEventListener("click", renderVocab);
  updateVocabBadge();
  document.getElementById("rateSelect").value = String(settings.rate);
  document.getElementById("rateSelect").addEventListener("change", e => { settings.rate = parseFloat(e.target.value); save(); });
  document.getElementById("voiceSelect").addEventListener("change", e => { settings.voice = e.target.value; save(); speak("Hello! Let's practice English together.", settings.rate); });
  if (synth) {
    loadVoices();
    if (typeof synth.onvoiceschanged !== "undefined") synth.onvoiceschanged = loadVoices;
  }
  renderHome();
})();