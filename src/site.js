// AMR portal: тема, язык, ссылки на превью. Без зависимостей.
(function () {
  var root = document.documentElement;
  var LANGS = ["ru", "en", "ar", "uz", "tg"];

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  // Тема: auto / light / dark
  function applyTheme(t) {
    if (t === "light" || t === "dark") root.setAttribute("data-theme", t); else root.removeAttribute("data-theme");
    var dark = t === "dark" || (t !== "light" && window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
    root.setAttribute("data-mode", dark ? "dark" : "light");
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", root.classList.contains("home") ? (dark ? "#050A10" : "#F3F6F9") : dark ? "#0D1713" : "#F4F7F3");
    document.querySelectorAll("[data-theme-set]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-theme-set") === (t || "auto"))); });
  }
  applyTheme(store("amr-theme") || "auto");
  // «Авто»: телефон сменил тему (например, вечером) - сайт меняет следом
  if (window.matchMedia) { var mq = matchMedia("(prefers-color-scheme: dark)"); var on = function () { if (!store("amr-theme") || store("amr-theme") === "auto") applyTheme("auto"); }; if (mq.addEventListener) mq.addEventListener("change", on); else if (mq.addListener) mq.addListener(on); }
  document.querySelectorAll("[data-theme-set]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.getAttribute("data-theme-set"); store("amr-theme", t); applyTheme(t);
      var d = b.closest("details"); if (d) d.open = false;
    });
  });

  // Запомнить выбранный язык
  document.querySelectorAll("[data-lang-set]").forEach(function (a) {
    a.addEventListener("click", function () { store("amr-lang", a.getAttribute("data-lang-set")); });
  });

  // Закрыть меню по клику вне
  document.addEventListener("click", function (e) {
    document.querySelectorAll("details.dd[open]").forEach(function (d) { if (!d.contains(e.target)) d.open = false; });
  });

  // Язык как тема: «Авто» - язык телефона (все языки телефона по порядку), иначе выбранный вручную.
  // Незнакомый язык: для языков СНГ - русский, для остальных - английский.
  function systemLang() {
    var CIS = ["ru", "uk", "be", "kk", "ky", "az", "hy", "ka", "tk", "mo", "ro"];
    var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "ru"]);
    var codes = [];
    for (var i = 0; i < list.length; i++) { var c = String(list[i] || "").toLowerCase().split(/[-_]/)[0]; codes.push(c === "tj" ? "tg" : c); }
    for (var j = 0; j < codes.length; j++) if (LANGS.indexOf(codes[j]) >= 0) return codes[j];
    return CIS.indexOf(codes[0]) >= 0 ? "ru" : "en";
  }
  var lang = root.getAttribute("lang");
  if (root.hasAttribute("data-root") && lang === "ru") {
    var saved = store("amr-lang");
    var want = LANGS.indexOf(saved) >= 0 ? saved : systemLang();
    if (want !== "ru") location.replace("/" + want + location.pathname);
  }
})();

// Showcase: swipe by finger, tabs underneath, auto-advance that stops when you touch it.
(function () {
  var sc = document.querySelector("[data-sc]");
  if (!sc) return;
  var track = sc.querySelector(".sc-track");
  var tabs = [].slice.call(sc.querySelectorAll(".sc-tabs button"));
  var n = tabs.length, cur = 0, timer = null, idleUntil = 0;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rtl = document.documentElement.dir === "rtl";
  function go(i, smooth) {
    cur = (i + n) % n;
    var w = track.clientWidth;
    track.scrollTo({ left: (rtl ? -1 : 1) * cur * w, behavior: smooth === false ? "auto" : "smooth" });
    mark();
  }
  function mark() { tabs.forEach(function (b, k) { b.setAttribute("aria-selected", String(k === cur)); }); }
  function hold() { idleUntil = Date.now() + 9000; }
  tabs.forEach(function (b, k) { b.addEventListener("click", function () { hold(); go(k); }); });
  var t;
  track.addEventListener("scroll", function () {
    clearTimeout(t);
    t = setTimeout(function () { var i = Math.round(Math.abs(track.scrollLeft) / track.clientWidth); if (i !== cur) { cur = i; mark(); } }, 80);
  }, { passive: true });
  ["pointerdown", "touchstart", "wheel", "mouseenter"].forEach(function (e) { sc.addEventListener(e, hold, { passive: true }); });
  if (!reduce) timer = setInterval(function () { if (Date.now() > idleUntil && !document.hidden) go(cur + 1); }, 5000);
})();

// 07.12.2026: живое появление главной (GSAP + ScrollTrigger, свои файлы на нашем сайте).
// Только главная, только если в телефоне не включено «меньше движения». Двигаем лишь прозрачность и сдвиг - это быстро на любом телефоне.
(function () {
  var g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST || !document.querySelector(".h-hero")) return;
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  g.registerPlugin(ST);
  g.defaults({ ease: "power3.out" });

  // Первый экран: подзаголовок, заголовок, текст, кнопки - по очереди; схема экосистемы - мягко из глубины
  g.from(".h-hero .eyebrow, .h-hero h1, .h-hero .h-lead, .h-hero .h-acts, .h-hero .h-pf", { y: 22, opacity: 0, duration: 0.8, stagger: 0.09 });
  g.from(".h-hero .eco", { scale: 0.94, opacity: 0, duration: 1.1, delay: 0.15 });

  // Остальное - появляется при прокрутке, группами
  function reveal(sel, y) {
    var els = document.querySelectorAll(sel);
    if (!els.length) return;
    g.set(els, { y: y || 26, opacity: 0 });
    ST.batch(els, {
      start: "top 88%",
      once: true,
      onEnter: function (b) { g.to(b, { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, overwrite: true }); },
    });
  }
  reveal(".h-ben .hbn", 18);
  reveal(".h-sh");
  reveal(".h-id-in > div:first-child h2, .h-id-sub, .h-id-list li", 20);
  reveal(".h-grid .pc", 30);
  reveal(".h-soon .sn", 18);
  reveal(".h-band", 24);

  // Телефон AMR ID - лёгкий параллакс за прокруткой
  var ph = document.querySelector(".h-id-ph .phn");
  if (ph) g.fromTo(ph, { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: ".h-id", start: "top bottom", end: "bottom top", scrub: 0.6 } });
})();
