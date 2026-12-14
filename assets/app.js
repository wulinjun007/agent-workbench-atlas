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
        '<td><div class="total-cell"><div class="total-bar"><i style="width:' + Math.min(100, p.total) + '%"></i></div><b>' + p.total.toFixed(1) + "</b></div></td>" +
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

  /* ============================================================
     v2 数据可视化
     ============================================================ */
  function layerColor(layer, paper) {
    if (layer === "工作台") return "#c9f05c";
    if (layer === "编排" || layer === "自动化") return "#ff9f0a";
    if (layer === "运行时" || layer === "客户端") return "#30d158";
    return "#8e8e93";
  }
  function pointOf(p) {
    return { x: p.scores.fit, y: (p.scores.collab * 0.6 + p.scores.trace * 0.4) };
  }

  /* ---------- 封面星图 ---------- */
  (function heroViz() {
    var canvas = document.getElementById("heroViz");
    if (!canvas || !P.length) return;
    var box = canvas.parentElement;
    var tip = document.getElementById("vizTip");
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var prog = 0, started = false, hover = null, raf = null;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var pts = P.map(function (p) {
      var c = pointOf(p);
      return { p: p, x: c.x, y: c.y, r: 2.4 + Math.min(9, Math.sqrt(p.stars) / 62), col: layerColor(p.layer, false),
        tx: 0, ty: 0, ix: 0, iy: 0, delay: (p.rank || 1) * 26 };
    });

    function layout() {
      var r = box.getBoundingClientRect();
      if (!r.width || !r.height) return;
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      var padL = 26, padR = 18, padT = 18, padB = 30;
      var x0 = 48, x1 = 100, y0 = 44, y1 = 102;
      pts.forEach(function (d) {
        d.tx = padL + (d.x - x0) / (x1 - x0) * (W - padL - padR);
        d.ty = H - padB - (d.y - y0) / (y1 - y0) * (H - padT - padB);
      });
      if (!started) { pts.forEach(function (d) { d.ix = d.tx; d.iy = d.ty; }); }
    }
    function ease(t) { return 1 - Math.pow(1 - t, 3); }

    function draw() {
      if (!W) layout();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var padL = 26, padR = 18, padB = 30, padT = 18;
      var x0 = 48, x1 = 100, y0 = 44, y1 = 102;
      // 网格
      ctx.lineWidth = 1;
      ctx.font = "9px 'SF Mono', Menlo, monospace";
      ctx.textBaseline = "middle";
      for (var gx = 50; gx <= 100; gx += 10) {
        var px = padL + (gx - x0) / (x1 - x0) * (W - padL - padR);
        ctx.strokeStyle = "rgba(233,229,218,0.07)";
        ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, H - padB); ctx.stroke();
        ctx.fillStyle = "rgba(233,229,218,0.32)";
        ctx.textAlign = "center"; ctx.fillText(gx, px, H - padB + 12);
      }
      for (var gy = 50; gy <= 100; gy += 10) {
        var py = H - padB - (gy - y0) / (y1 - y0) * (H - padT - padB);
        ctx.strokeStyle = "rgba(233,229,218,0.07)";
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(W - padR, py); ctx.stroke();
        ctx.fillStyle = "rgba(233,229,218,0.32)";
        ctx.textAlign = "right"; ctx.fillText(gy, padL - 6, py);
      }
      ctx.fillStyle = "rgba(233,229,218,0.4)";
      ctx.textAlign = "right"; ctx.fillText("业务适配 →", W - padR, H - 12);
      ctx.textAlign = "left"; ctx.fillStyle = "rgba(233,229,218,0.4)";
      ctx.fillText("协同 · 追踪 ↑", padL, 9);

      // 点
      pts.forEach(function (d) {
        var t = Math.max(0, Math.min(1, (prog * 1.0 - 0) ));
        d.ix = d.ix + (d.tx - d.ix) * Math.min(1, 0.12 + t * 0.2);
        d.iy = d.iy + (d.ty - d.iy) * Math.min(1, 0.12 + t * 0.2);
        var a = ease(Math.max(0, Math.min(1, (prog * 900 - d.delay) / 420)));
        if (a <= 0) return;
        var ho = hover === d;
        ctx.beginPath();
        ctx.arc(d.ix, d.iy, d.r * (0.4 + 0.6 * a) * (ho ? 1.35 : 1), 0, Math.PI * 2);
        ctx.fillStyle = d.col;
        ctx.globalAlpha = 0.18 + 0.82 * a;
        ctx.fill();
        ctx.globalAlpha = 1;
        if (p_rank_of(d) <= 3) {
          ctx.beginPath();
          ctx.arc(d.ix, d.iy, d.r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = d.col; ctx.globalAlpha = 0.45 + 0.25 * Math.sin(Date.now() / 600);
          ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
        }
        if (ho) {
          ctx.beginPath(); ctx.arc(d.ix, d.iy, d.r + 6, 0, Math.PI * 2);
          ctx.strokeStyle = "#e9e5da"; ctx.lineWidth = 1; ctx.globalAlpha = 0.9; ctx.stroke(); ctx.globalAlpha = 1;
        }
      });
      // 标注前 3：右侧堆叠 + 引线，避免重叠
      try {
      if (prog > 0.72) {
        ctx.font = "10px 'PingFang SC', sans-serif";
        var tops = pts.filter(function (d) { return p_rank_of(d) <= 3; }).sort(function (a, b) { return a.iy - b.iy; });
        if (tops.length) {
          var leftEdge = Math.min.apply(null, tops.map(function (d) { return d.ix - d.r; }));
          var midY = (tops[0].iy + tops[tops.length - 1].iy) / 2;
          var lx = Math.max(64, leftEdge - 16);
          ctx.textAlign = "right"; ctx.textBaseline = "middle";
          tops.forEach(function (d, i) {
            var ly = midY + (i - (tops.length - 1) / 2) * 17;
            ctx.strokeStyle = "rgba(233,229,218,0.28)"; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(d.ix - d.r - 2, d.iy); ctx.lineTo(lx + 5, ly); ctx.stroke();
            ctx.fillStyle = "rgba(233,229,218,0.92)";
            ctx.fillText(d.p.name, lx, ly);
          });
        }
      }
      } catch (err) { window.__vizErr = String(err && err.stack || err); }
    }
    function p_rank_of(d) { return d.p.rank || 99; }

    function tick() {
      prog = Math.min(1, prog + 0.018);
      draw();
      if (prog < 1 || hover) { raf = requestAnimationFrame(tick); }
      else { raf = null; }
    }
    function startAnim() {
      if (started) return; started = true;
      if (reduce) { prog = 1; draw(); return; }
      raf = requestAnimationFrame(tick);
    }

    function hit(e) {
      var r = canvas.getBoundingClientRect();
      var mx = e.clientX - r.left, my = e.clientY - r.top, best = null, bd = 18 * 18;
      pts.forEach(function (d) {
        var dx = d.ix - mx, dy = d.iy - my, dd = dx * dx + dy * dy;
        if (dd < bd) { bd = dd; best = d; }
      });
      if (best !== hover) {
        hover = best;
        if (best) {
          tip.innerHTML = "<b>" + esc(best.p.name) + "</b> · " + best.p.total.toFixed(1) + "<br />适配 " + best.p.scores.fit + " · 协同 " + best.p.scores.collab + " · 追踪 " + best.p.scores.trace + " · 维护 " + best.p.scores.maint;
          tip.style.left = best.ix + "px"; tip.style.top = best.iy + "px";
          tip.classList.add("on");
          canvas.style.cursor = "pointer";
        } else { tip.classList.remove("on"); canvas.style.cursor = "crosshair"; }
        if (!raf) raf = requestAnimationFrame(tick);
      }
    }
    canvas.addEventListener("mousemove", hit);
    canvas.addEventListener("mouseleave", function () { hover = null; tip.classList.remove("on"); if (!raf) raf = requestAnimationFrame(tick); });
    canvas.addEventListener("click", function () {
      if (hover) document.getElementById("p-" + hover.p.id).scrollIntoView({ behavior: "smooth", block: "start" });
    });
    window.addEventListener("resize", function () { layout(); draw(); });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { startAnim(); io.disconnect(); } });
      }, { threshold: 0.2 });
      io.observe(box);
    } else startAnim();
    layout(); draw();
  })();

  /* ---------- 排名位置图（SVG 散点） ---------- */
  (function scatter() {
    var host = document.getElementById("scatter");
    if (!host || !P.length) return;
    var W = 920, H = 330, mL = 54, mR = 26, mT = 18, mB = 44;
    var x0 = 50, x1 = 100, y0 = 50, y1 = 100;
    var xs = function (v) { return mL + (v - x0) / (x1 - x0) * (W - mL - mR); };
    var ys = function (v) { return H - mB - (v - y0) / (y1 - y0) * (H - mT - mB); };
    var medX = 80, medY = 82;
    var out = [];
    out.push('<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="20 个工作台的适配与协同/追踪位置图">');
    // 象限底色
    out.push('<rect x="' + xs(medX) + '" y="' + ys(y1) + '" width="' + (xs(x1) - xs(medX)) + '" height="' + (ys(medY) - ys(y1)) + '" fill="rgba(63,90,18,.05)"/>');
    // 网格与刻度
    for (var gx = 50; gx <= 100; gx += 10) {
      out.push('<line class="sc-grid" x1="' + xs(gx) + '" y1="' + ys(y0) + '" x2="' + xs(gx) + '" y2="' + ys(y1) + '"/>');
      out.push('<text class="sc-axis" x="' + xs(gx) + '" y="' + (H - mB + 16) + '" text-anchor="middle">' + gx + "</text>");
    }
    for (var gy = 50; gy <= 100; gy += 10) {
      out.push('<line class="sc-grid" x1="' + xs(x0) + '" y1="' + ys(gy) + '" x2="' + xs(x1) + '" y2="' + ys(gy) + '"/>');
      out.push('<text class="sc-axis" x="' + (mL - 8) + '" y="' + (ys(gy) + 3) + '" text-anchor="end">' + gy + "</text>");
    }
    // 中位线
    out.push('<line x1="' + xs(medX) + '" y1="' + ys(y0) + '" x2="' + xs(medX) + '" y2="' + ys(y1) + '" stroke="rgba(22,23,19,.28)" stroke-dasharray="3 3"/>');
    out.push('<line x1="' + xs(x0) + '" y1="' + ys(medY) + '" x2="' + xs(x1) + '" y2="' + ys(medY) + '" stroke="rgba(22,23,19,.28)" stroke-dasharray="3 3"/>');
    out.push('<text class="sc-quad" x="' + (xs(90)) + '" y="' + (ys(96)) + '" text-anchor="middle">高适配 · 高可恢复</text>');
    out.push('<text class="sc-quad" x="' + (xs(54)) + '" y="' + (ys(96)) + '" text-anchor="middle">低适配 · 可恢复</text>');
    out.push('<text class="sc-quad" x="' + (xs(54)) + '" y="' + (ys(52)) + '" text-anchor="middle">低适配 · 低可恢复</text>');
    out.push('<text class="sc-quad" x="' + (xs(90)) + '" y="' + (ys(52)) + '" text-anchor="middle">高适配 · 低可恢复</text>');
    // 点
    P.forEach(function (p) {
      var c = pointOf(p), r = 3.4 + Math.min(8.5, Math.sqrt(p.stars) / 95);
      var col = layerColor(p.layer);
      out.push('<g class="sc-pt" data-id="' + p.id + '" transform="translate(' + xs(c.x).toFixed(1) + "," + ys(c.y).toFixed(1) + ')">' +
        "<title>" + esc(p.name) + " · 总分 " + p.total.toFixed(1) + "（适配 " + p.scores.fit + " / 协同 " + p.scores.collab + " / 追踪 " + p.scores.trace + "）</title>" +
        '<circle r="' + r.toFixed(1) + '" fill="' + col + '" fill-opacity=".82" stroke="#f1ece1" stroke-width="1.5"/>' +
        (p.rank <= 3 ? '<text class="sc-lbl" x="' + (r + 6).toFixed(1) + '" y="3">' + esc(p.name) + "</text>" : "") + "</g>");
    });
    // 图例
    var lg = [["工作台", "#c9f05c"], ["编排/自动化", "#ff9f0a"], ["运行时/客户端", "#30d158"], ["模型/观测/耐久", "#8e8e93"]];
    lg.forEach(function (it, i) {
      var lx = mL + 8 + i * 140, ly = H - 12;
      out.push('<rect x="' + lx + '" y="' + (ly - 7) + '" width="8" height="8" fill="' + it[1] + '"/>');
      out.push('<text class="sc-axis" x="' + (lx + 13) + '" y="' + (ly + 1) + '">' + it[0] + "</text>");
    });
    out.push("</svg>");
    host.innerHTML = out.join("");
    host.addEventListener("click", function (e) {
      var g = e.target.closest(".sc-pt"); if (!g) return;
      var el = document.getElementById("p-" + g.dataset.id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  })();

  /* ---------- 四档 100% 堆叠对照 ---------- */
  (function tierStack() {
    var host = document.getElementById("tierStack");
    if (!host) return;
    var rows = [
      { k: "30–80 万", s: "效率放大器", v: [82, 26, 22] },
      { k: "100–300 万", s: "自动实验台", v: [62, 54, 44] },
      { k: "500 万–千万", s: "假设生成器", v: [34, 84, 76] },
      { k: "上亿", s: "决策沙盘", v: [16, 92, 96] }
    ];
    var html = rows.map(function (r) {
      var sum = r.v[0] + r.v[1] + r.v[2];
      var ps = r.v.map(function (x) { return Math.round(x / sum * 100); });
      return '<div class="stack-row"><div class="k">' + r.k + "<small>" + r.s + "</small></div>" +
        '<div class="stack-bar">' +
        '<span class="exec" style="width:' + ps[0] + '%"><em>执行 ' + ps[0] + "%</em></span>" +
        '<span class="chal" style="width:' + ps[1] + '%"><em>反证 ' + ps[1] + "%</em></span>" +
        '<span class="dec" style="width:' + ps[2] + '%"><em>决策 ' + ps[2] + "%</em></span>" +
        "</div></div>";
    }).join("");
    host.insertAdjacentHTML("beforeend", html +
      '<div class="stack-legend"><span><i style="background:var(--lime)"></i>AI 执行（生成 / 跑实验 / 整理）</span>' +
      '<span><i style="background:var(--amber)"></i>反证（红队 / 失效推演 / 交叉验证）</span>' +
      '<span><i style="background:#64d2ff"></i>决策（目标函数 / 下注 / 承担后果）</span></div>' +
      '<p class="note">每个档位的三项强度按行归一化为 100%。原始强度取自 02 章的示意值，只用来看结构变化，不是薪酬统计。</p>');
  })();

  /* ---------- 100× 杠杆阶梯 ---------- */
  (function waterfall() {
    var svg = document.getElementById("wfSvg");
    if (!svg) return;
    var W = 920, H = 300, L = 22, R = 24, T = 26, B = 46;
    var steps = [
      { v: 1, label: "基线", sub: "串行 9.1s", note: "1×" },
      { v: 1.34, label: "机器加速", sub: "人工仍串行", note: "1.34×" },
      { v: 2.2, label: "人工异步 + 抽检 20%", sub: "吞吐口径", note: "2.2×" },
      { v: 3.4, label: "叠加并行生成 L1", sub: "端到端 5.0s", note: "3.4×" },
      { v: 10, label: "批次审批（每 10 任务）", sub: "吞吐上限 8–12×", note: "8–12×" },
      { v: 100, label: "单任务延迟 100×", sub: "物理不可达", note: "100×", dead: true }
    ];
    var x = function (v) { return L + Math.log10(v) / 2 * (W - L - R); };
    var y = function (i) { return T + i * ((H - T - B) / (steps.length - 1)); };
    var out = [];
    out.push('<line x1="' + L + '" y1="' + (H - B + 4) + '" x2="' + (W - R) + '" y2="' + (H - B + 4) + '" stroke="rgba(233,229,218,.2)"/>');
    [1, 2, 5, 10, 20, 50, 100].forEach(function (t) {
      out.push('<line x1="' + x(t) + '" y1="' + T + '" x2="' + x(t) + '" y2="' + (H - B + 4) + '" stroke="rgba(233,229,218,.06)"/>');
      out.push('<text class="wf-cap" x="' + x(t) + '" y="' + (H - B + 20) + '" text-anchor="middle">' + t + "×</text>");
    });
    steps.forEach(function (s, i) {
      var yy = y(i), prev = i ? steps[i - 1].v : 1;
      var x1 = x(1), x2 = x(s.v);
      var mid = (x(prev) + x2) / 2;
      var w = Math.max(3, x2 - x(1));
      var fill = s.dead ? "none" : (i === 0 ? "rgba(233,229,218,.2)" : "rgba(201,240,92," + (0.22 + i * 0.13) + ")");
      out.push('<rect class="wf-bar" x="' + x1 + '" y="' + (yy - 9) + '" width="' + w + '" height="18" fill="' + fill + '"' + (s.dead ? ' stroke="#c96a4b" stroke-dasharray="4 3"' : "") + "/>");
      if (i > 0 && !s.dead) {
        out.push('<line x1="' + x(prev) + '" y1="' + (y(i - 1) + 9) + '" x2="' + x(prev) + '" y2="' + (yy - 9) + '" stroke="rgba(201,240,92,.45)" stroke-dasharray="2 3"/>');
      }
      out.push('<text class="wf-lbl" x="' + (L + 2) + '" y="' + (yy - 15) + '">' + esc(s.label) + "　" + esc(s.sub) + "</text>");
      out.push('<text class="wf-val" x="' + Math.min(x2 + 10, W - R - 42) + '" y="' + (yy + 4) + '"' + (s.dead ? ' fill="#c96a4b"' : "") + ">" + esc(s.note) + "</text>");
    });
    // 100× 天花板线与注释
    out.push('<line class="wf-ceil" x1="' + x(100) + '" y1="' + (T - 8) + '" x2="' + x(100) + '" y2="' + (H - B + 4) + '"/>');
    out.push('<text class="wf-ceil-t" x="' + (x(100) - 6) + '" y="' + (T - 12) + '" text-anchor="end">单任务 100× 天花板 · 物理不可达（token 生成速度下限）</text>');
    svg.innerHTML = out.join("");
  })();

})();
