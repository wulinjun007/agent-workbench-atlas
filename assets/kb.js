/* HMI 设计知识库 — 目录、滚动高亮、搜索、勾选进度 */
(function () {
  "use strict";
  var main = document.getElementById("kbMain");
  var nav = document.getElementById("kbNav");
  var chs = Array.prototype.slice.call(document.querySelectorAll(".kb-ch"));
  var bar = document.getElementById("kbProgress");
  var search = document.getElementById("kbSearch");
  var countEl = document.getElementById("kbSearchCount");

  /* ---------- 目录 ---------- */
  function slug(s) { return s.trim().replace(/\s+/g, "-"); }
  var links = [];
  chs.forEach(function (ch) {
    var h2 = ch.querySelector("h2");
    if (!h2) return;
    var a = document.createElement("a");
    a.href = "#" + ch.id; a.textContent = h2.textContent; a.className = "lv0";
    a.dataset.id = ch.id;
    nav.appendChild(a); links.push(a);
    ch.querySelectorAll("h3").forEach(function (h3) {
      var s = document.createElement("a");
      s.href = "#" + ch.id; s.textContent = h3.textContent; s.className = "lv1"; s.dataset.id = ch.id;
      nav.appendChild(s);
    });
  });
  nav.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a) return;
    // 让目录点击走平滑滚动并留出顶栏高度
    var el = document.getElementById(a.dataset.id); if (!el) return;
    e.preventDefault();
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 66, behavior: "smooth" });
    history.replaceState(null, "", "#" + a.dataset.id);
  });

  /* ---------- 滚动：进度条 + 目录高亮 ---------- */
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        links.forEach(function (a) { a.classList.toggle("on", a.dataset.id === id); });
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    chs.forEach(function (c) { io.observe(c); });
  }

  /* ---------- 搜索：过滤章节 ---------- */
  function applySearch() {
    var q = (search.value || "").trim().toLowerCase();
    var shown = 0;
    chs.forEach(function (ch) {
      var hit = !q || ch.innerText.toLowerCase().indexOf(q) !== -1;
      ch.classList.toggle("kb-hidden", !hit);
      if (hit) shown++;
    });
    countEl.textContent = q ? (shown === 0 ? "没有匹配的章节" : "匹配 " + shown + " 章") : "";
    links.forEach(function (a) {
      var chEl = document.getElementById(a.dataset.id);
      a.classList.toggle("hide", !!(q && chEl && chEl.classList.contains("kb-hidden")));
    });
  }
  if (search) search.addEventListener("input", applySearch);

  /* ---------- 勾选：学习进度 ---------- */
  var KEY = "hmi-kb-check-v1";
  var state = {};
  try { state = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { state = {}; }
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return "k" + (h >>> 0).toString(36); }
  var items = [];
  document.querySelectorAll("ul.kb-check li").forEach(function (li) {
    var k = hash(li.textContent.trim());
    li.dataset.k = k;
    if (state[k]) li.classList.add("done");
    li.addEventListener("click", function () {
      var on = !li.classList.contains("done");
      li.classList.toggle("done", on);
      if (on) state[k] = 1; else delete state[k];
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      updateCount();
    });
    items.push(li);
  });
  var doneEl = document.getElementById("kbDone");
  var totalEl = document.getElementById("kbTotal");
  var ringEl = document.getElementById("kbRing");
  function updateCount() {
    var total = items.length, done = items.filter(function (li) { return li.classList.contains("done"); }).length;
    if (totalEl) totalEl.textContent = total;
    if (doneEl) doneEl.textContent = done;
    if (ringEl) {
      var C = 2 * Math.PI * 18;
      ringEl.style.strokeDasharray = C.toFixed(1);
      ringEl.style.strokeDashoffset = (C * (1 - (total ? done / total : 0))).toFixed(1);
    }
  }
  updateCount();
  var reset = document.getElementById("kbReset");
  if (reset) reset.addEventListener("click", function () {
    items.forEach(function (li) { li.classList.remove("done"); });
    state = {};
    try { localStorage.removeItem(KEY); } catch (e) {}
    updateCount();
  });

  /* ---------- 顶栏按钮：打印 / PDF ---------- */
  var btn = document.getElementById("kbExpand");
  if (btn) {
    btn.textContent = "打印 / PDF";
    btn.addEventListener("click", function () { window.print(); });
  }
})();
