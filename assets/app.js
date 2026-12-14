/* 工作台解剖 — 交互层。无依赖，全部数据在本地计算。 */
(function () {
  "use strict";

  var P = (window.PROJECTS || []).slice();
  if (!P.length) {
    var warn = '<div style="border:1px solid rgba(224,163,74,.5);padding:18px;font-family:var(--mono);font-size:12px;color:#e0a34a">数据文件 assets/data.js 没有加载成功（长度 0）。请强制刷新（⌘⇧R）或稍后重试。</div>';
    var _t = document.querySelector("#rankTable"); if (_t) _t.insertAdjacentHTML("beforebegin", warn);
    var _a = document.getElementById("atlasList"); if (_a) _a.innerHTML = warn;
  }
  var total = function (p) { return +(p.scores.fit * 0.4 + p.scores.collab * 0.3 + p.scores.trace * 0.2 + p.scores.maint * 0.1).toFixed(1); };
  P.sort(function (a, b) { return total(b) - total(a) || b.stars - a.stars; });
  P.forEach(function (p, i) { p.rank = i + 1; p.total = total(p); });

  var CHIP = { "实测": "tag--lime", "演示": "tag--jade", "文档": "", "受限": "tag--amber", "待核验": "tag--rust" };
  function chip(v) { return '<span class="tag ' + (CHIP[v] || "") + '">' + v + "</span>"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }

  /* ---------- 排名表 ---------- */
  var tbody = document.querySelector("#rankTable tbody");
  if (tbody) {
    tbody.innerHTML = P.map(function (p) {
      return '<tr>' +
        '<td class="rank">' + String(p.rank).padStart(2, "0") + "</td>" +
        '<td><a class="repo-name" href="https://github.com/' + p.repo + '" target="_blank" rel="noopener">' + esc(p.name) + "</a>" +
        '<span class="repo-desc">' + esc(p.desc) + "</span></td>" +
        '<td class="sc">' + p.scores.fit + "</td>" +
        '<td class="sc">' + p.scores.collab + "</td>" +
        '<td class="sc">' + p.scores.trace + "</td>" +
        '<td class="sc">' + p.scores.maint + "</td>" +
        '<td class="total">' + p.total.toFixed(1) + "</td>" +
        '<td class="num">' + p.stars.toLocaleString("en-US") + "</td>" +
        '<td class="sc">' + esc(p.license) + "</td>" +
        "<td>" + chip(p.verdict) + "</td>" +
        "</tr>";
    }).join("");
  }

  /* ---------- 机制图生成 ---------- */
  function flowSvg(p) {
    var steps = p.flow, n = steps.length, gap = 12, pad = 12, H = 104;
    var W = 560, bw = (W - pad * 2 - gap * (n - 1)) / n;
    var boxes = steps.map(function (label, i) {
      var x = pad + i * (bw + gap), last = i === n - 1;
      return '<rect class="box' + (last ? " hot" : "") + '" x="' + x.toFixed(1) + '" y="26" width="' + bw.toFixed(1) + '" height="46"/>' +
        '<text class="lbl" x="' + (x + bw / 2).toFixed(1) + '" y="48" text-anchor="middle" style="font-size:' + (label.length > 7 ? 9 : 10.5) + 'px">' + esc(label) + "</text>" +
        '<text class="sub" x="' + (x + bw / 2).toFixed(1) + '" y="62" text-anchor="middle">' + (i === 0 ? "IN" : i === n - 1 ? "OUT" : "0" + (i + 1)) + "</text>";
    }).join("");
    var edges = "";
    for (var i = 0; i < n - 1; i++) {
      var x1 = pad + i * (bw + gap) + bw, x2 = x1 + gap;
      edges += '<path class="edge" d="M' + x1.toFixed(1) + ' 49 H' + (x2 - 3).toFixed(1) + '" marker-end="url(#fl-arrow)"/>';
    }
    return '<svg class="flow" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(p.name) + ' 机制示意">' +
      '<defs><marker id="fl-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="rgba(233,229,218,.4)"/></marker></defs>' +
      boxes + edges +
      '<text class="cap" x="12" y="94">机制示意 · 按源码与文档重绘，非官方架构图</text></svg>';
  }

  /* ---------- 逐项图解 ---------- */
  var list = document.getElementById("atlasList");
  if (list) {
    list.innerHTML = P.map(function (p) {
      return '<article class="proj" data-layer="' + p.layer + '" id="p-' + p.id + '">' +
        '<div class="proj-no">' + String(p.rank).padStart(2, "0") + "</div>" +
        "<div>" +
          '<div class="proj-head">' +
            '<div><h3 class="proj-title"><a href="https://github.com/' + p.repo + '" target="_blank" rel="noopener">' + esc(p.name) + "</a></h3>" +
            '<p class="proj-sub">' + p.repo + " · " + esc(p.layer) + " · " + p.stars.toLocaleString("en-US") + " stars · " + esc(p.license) + " · 最近提交 " + p.pushed + "</p></div>" +
            '<div class="proj-total"><b>' + p.total.toFixed(1) + "</b>" + chip(p.verdict) + "</div>" +
          "</div>" +
          '<div class="proj-body">' +
            "<div>" + flowSvg(p) +
              '<div class="facts">' +
                '<div class="fact"><div class="k">客户端在哪</div><div class="v">' + esc(p.facts.client) + "</div></div>" +
                '<div class="fact"><div class="k">推理在哪</div><div class="v">' + esc(p.facts.inference) + "</div></div>" +
                '<div class="fact"><div class="k">怎么交接</div><div class="v">' + esc(p.facts.handoff) + "</div></div>" +
                '<div class="fact"><div class="k">产物在哪</div><div class="v">' + esc(p.facts.artifact) + "</div></div>" +
              "</div>" +
            "</div>" +
            "<div>" +
              '<p class="borrow"><b>可借用：</b>' + esc(p.borrow) + "</p>" +
              '<div class="cmd"><span class="p">$ </span>' + esc(p.cmd) + '<button class="copy" data-cmd="' + esc(p.cmd) + '">复制</button></div>' +
              '<p class="pass"><b>通过条件</b>　' + esc(p.pass) + "</p>" +
              (p.shot ? '<figure class="shot">' +
                (p.shot.video
                  ? '<video src="' + p.shot.video + '" poster="' + p.shot.poster + '" autoplay muted loop playsinline preload="none" aria-label="' + esc(p.name) + ' 界面录屏"></video>'
                  : '<img loading="lazy" src="' + p.shot.src + '" alt="' + esc(p.name) + ' 界面" />') +
                "<figcaption>" + p.shot.cap + "</figcaption></figure>" : "") +
            "</div>" +
          "</div>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  /* ---------- 筛选 ---------- */
  var filters = document.getElementById("atlasFilters");
  if (filters) {
    filters.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-layer]"); if (!b) return;
      filters.querySelectorAll("button").forEach(function (x) { x.classList.toggle("is-on", x === b); });
      var layer = b.dataset.layer;
      document.querySelectorAll(".proj").forEach(function (c) {
        c.hidden = layer !== "all" && c.dataset.layer !== layer;
      });
    });
  }

  /* ---------- 复制 ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".copy"); if (!b) return;
    var text = b.dataset.cmd.replace(/\\n/g, "\n");
    var done = function () { b.textContent = "已复制"; setTimeout(function () { b.textContent = "复制"; }, 1400); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, done);
    } else {
      var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
      try { document.execCommand("copy"); } catch (err) {} document.body.removeChild(t); done();
    }
  });

  /* ---------- 分层 tab ---------- */
  document.querySelectorAll(".tier-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      document.querySelectorAll(".tier-tab").forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      document.querySelectorAll(".tier-panel").forEach(function (p) { p.classList.toggle("is-on", p.id === tab.dataset.tier); });
    });
  });

  /* ---------- 滚动进入 ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

    var secs = document.querySelectorAll("section[id]");
    var toc = document.querySelectorAll(".toc a");
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        toc.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { io2.observe(s); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- 分支播放器 ---------- */
  var player = document.getElementById("player");
  if (!player) return;

  var NODES = ["n-ingest", "n-allocate", "n-draft", "n-review", "n-gate", "n-final"];
  var SCENES = {
    normal: {
      mode: "实测 · run-normal3",
      hint: "正常路径：实测。耗时取自 run-normal3。",
      steps: [
        { t: 0, n: "n-ingest", m: "读取样本：12 页需求 + 3 张线框" },
        { t: 110, n: "n-allocate", m: "规则路由 → local:qwen2.5-coder:7b" },
        { t: 160, n: "n-draft", m: "draft 调用本地模型…" },
        { t: 4490, n: "n-review", m: "draft 完成：141 字 / 4399ms", k: "ok" },
        { t: 9180, n: "n-gate", m: "review 完成：4692ms / 四维已评分", k: "ok" },
        { t: 9250, n: "n-gate", m: "interrupt：等待人工放行", k: "warn" },
        { t: 9800, n: "n-final", m: "approve → finalize 落盘 → 9.1s", k: "ok" }
      ]
    },
    timeout: {
      mode: "实测 · run-timeout",
      hint: "超时路径：实测。draft 未重放，产物保留。",
      steps: [
        { t: 0, n: "n-ingest", m: "读取同一样本，条件不变" },
        { t: 90, n: "n-allocate", m: "路由 → local:qwen2.5-coder:7b" },
        { t: 140, n: "n-draft", m: "draft 调用…" },
        { t: 4460, n: "n-review", m: "draft 完成 143 字，已写入检查点", k: "ok" },
        { t: 4520, n: "n-review", m: "TimeoutError: injected（超时注入）", k: "err" },
        { t: 4900, n: "n-review", m: "恢复入口 → 从 review 续跑", k: "warn" },
        { t: 9600, n: "n-gate", m: "review 重跑完成，draft_runs 仍为 1", k: "ok" },
        { t: 9900, n: "n-final", m: "approve → 产物落盘，哈希不变", k: "ok" }
      ]
    },
    reject: {
      mode: "实测 · run-reject",
      hint: "退回路径：实测。补条件边后重跑，v1 已归档。",
      steps: [
        { t: 0, n: "n-ingest", m: "读取样本，进入第一轮" },
        { t: 80, n: "n-allocate", m: "路由 → 本地 7B" },
        { t: 120, n: "n-draft", m: "draft v1…" },
        { t: 4400, n: "n-review", m: "review v1 完成", k: "ok" },
        { t: 4700, n: "n-gate", m: "人工：退回（reject）", k: "warn" },
        { t: 4800, n: "n-draft", m: "revise：归档 v1 → 进入重做", k: "warn" },
        { t: 9100, n: "n-review", m: "draft v2 / review v2 完成", k: "ok" },
        { t: 9400, n: "n-gate", m: "人工：放行（approve）", k: "ok" },
        { t: 9700, n: "n-final", m: "finalize：revision=1，v1 保留", k: "ok" }
      ]
    }
  };

  var timers = [], cur = "normal", raf = null, userPicked = false;
  var logEl = document.getElementById("pLog");
  var clockEl = document.getElementById("pClock");
  var modeEl = document.getElementById("pMode");
  var hintEl = document.getElementById("pHint");
  var playBtn = document.getElementById("pPlay");

  function clearAll() {
    timers.forEach(clearTimeout); timers = [];
    if (raf) cancelAnimationFrame(raf); raf = null;
  }
  function resetNodes() {
    NODES.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { el.classList.remove("node-active"); el.setAttribute("stroke", ""); el.style.filter = ""; }
    });
  }
  function activate(id) {
    resetNodes();
    var el = document.getElementById(id);
    if (el) { el.classList.add("node-active"); el.style.filter = "drop-shadow(0 0 6px rgba(201,240,92,.55))"; el.setAttribute("stroke", "#c9f05c"); }
  }
  function fmt(ms) { return "T+" + (ms / 1000).toFixed(1) + "s"; }

  function run(key) {
    clearAll(); resetNodes(); cur = key;
    var scene = SCENES[key];
    logEl.innerHTML = "";
    clockEl.textContent = "T+0.0s";
    modeEl.textContent = scene.mode;
    hintEl.textContent = scene.hint;
    document.querySelectorAll(".player-tabs button").forEach(function (b) {
      var on = b.dataset.branch === key; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", String(on));
    });

    scene.steps.forEach(function (s) {
      timers.push(setTimeout(function () {
        activate(s.n);
        clockEl.textContent = fmt(s.t);
        var d = document.createElement("div");
        d.className = s.k || "";
        d.innerHTML = '<span style="opacity:.55">' + fmt(s.t).padEnd(8, " ") + "</span><b>" + esc(s.n.replace("n-", "")) + "</b> · " + esc(s.m);
        logEl.appendChild(d);
        logEl.scrollTop = logEl.scrollHeight;
      }, s.t * 0.55));
    });

    var last = scene.steps[scene.steps.length - 1].t * 0.55;
    timers.push(setTimeout(function () { playBtn.textContent = "重播"; }, last + 200));
    playBtn.textContent = "播放中";
  }

  playBtn.addEventListener("click", function () { userPicked = true; run(cur); });
  document.getElementById("pReset").addEventListener("click", function () {
    clearAll(); resetNodes(); logEl.innerHTML = "";
    clockEl.textContent = "T+0.0s"; playBtn.textContent = "播放";
    hintEl.textContent = SCENES[cur].hint;
  });
  document.querySelectorAll(".player-tabs button").forEach(function (b) {
    b.addEventListener("click", function () { userPicked = true; run(b.dataset.branch); });
  });

  /* ---------- 锚点：内容由 JS 注入，加载后再定位一次；用户一动就不再抢滚动 ---------- */
  var userMoved = false;
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
    window.addEventListener(ev, function () { userMoved = true; }, { passive: true, once: true });
  });
  function jumpToHash() {
    if (!location.hash || userMoved) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    var root = document.documentElement;
    var prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 8);
    root.style.scrollBehavior = prev;
  }
  requestAnimationFrame(jumpToHash);
  window.addEventListener("load", function () {
    jumpToHash();
    setTimeout(jumpToHash, 250);
  });

  // 进入视口自动播放一次
  if ("IntersectionObserver" in window) {
    var once = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { if (!userPicked) run("normal"); once.disconnect(); } });
    }, { threshold: 0.35 });
    once.observe(player);
  }
})();
