/* app.js — логик. Агуулгыг ЗАСАХГҮЙ, config.js-ийг засна. */
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var $ = function (id) { return document.getElementById(id); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML; };
  var pad = function (n) { return String(n).padStart(2, "0"); };

  function queryParam(key) {
    try {
      var raw = new URLSearchParams(window.location.search).get(key);
      if (!raw) return "";
      return String(raw).replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim();
    } catch (e) { return ""; }
  }
  function guestName() {
    var raw = queryParam("name");
    if (raw.length > 80) raw = raw.slice(0, 80).trim();
    return raw;
  }
  function lookupRecipient() {
    var slug = queryParam("to").toLowerCase();
    if (!slug || !/^[a-z0-9-]{1,40}$/.test(slug)) return null;
    var map = C.recipients || {};
    var keys = Object.keys(map);
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i]).toLowerCase() === slug) return map[keys[i]] || null;
    }
    return null;
  }
  var RECIPIENT = lookupRecipient();
  var NAME = RECIPIENT ? "" : guestName();
  function fillName(tpl, fallback) {
    if (NAME && tpl) return String(tpl).split("{name}").join(NAME);
    return fallback || "";
  }
  function setSalutation(el, recipient) {
    while (el.firstChild) el.removeChild(el.firstChild);
    el.classList.toggle("salute-full", !!recipient);
    if (recipient) {
      var lead = document.createElement("span");
      lead.className = "salute-lead";
      lead.textContent = "Эрхэм хүндэт";
      var role = document.createElement("span");
      role.className = "salute-role";
      role.textContent = recipient.orgRole || "";
      var who = document.createElement("span");
      who.className = "salute-name";
      who.textContent = (recipient.name || "") + " танаа";
      el.appendChild(lead);
      el.appendChild(role);
      el.appendChild(who);
      el.setAttribute("aria-label", recipient.salutation || "");
      return;
    }
    el.removeAttribute("aria-label");
    el.textContent = fillName(G.saluteNamed, G.salute || "");
  }

  if (RECIPIENT && RECIPIENT.name) {
    document.title = RECIPIENT.name + " танаа — 2027 оны баярын мэндчилгээ";
  } else {
    document.title = C.pageTitle || "Шинэ оны баярын мэндчилгээ — 2027";
  }
  var desc = document.querySelector('meta[name="description"]');
  if (desc && C.pageDescription) desc.setAttribute("content", C.pageDescription);

  /* ---- Toast ---- */
  var toastT;
  function toast(msg) {
    var t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* ---- Hero ---- */
  var H = C.hero || {};
  $("heroKicker").textContent = H.kicker || "";
  $("heroTitle").textContent = H.title || "";
  $("heroSub").textContent = H.subtitle || "";
  $("orgName").textContent = C.organization || "";
  $("cdLabel").textContent = H.countdownLabel || "";
  $("cdDone").textContent = H.countdownDone || "";
  $("scrollHint").setAttribute("aria-label", H.scrollHint || "");
  $("scrollLabel").textContent = H.scrollHint || "";

  // Гэрлэн цуваа (улаан, алт, хөх, цагаан)
  var lights = $("lights"), colors = ["#ff3b3b", "#f5c542", "#4f8cff", "#ffffff", "#ffb347"];
  var n = Math.max(8, Math.min(24, Math.floor(window.innerWidth / 38)));
  for (var i = 0; i < n; i++) {
    var b = document.createElement("i");
    b.style.color = colors[i % colors.length];
    b.style.animationDelay = (i * 0.17) + "s";
    lights.appendChild(b);
  }

  /* ---- Countdown ---- */
  var start = new Date(C.eventStart).getTime();
  function tick() {
    if (isNaN(start)) { $("countdown").hidden = true; return; }
    var d = start - Date.now();
    if (d <= 0) { $("countdown").hidden = true; $("cdLabel").hidden = true; $("cdDone").hidden = false; return; }
    var s = Math.floor(d / 1000);
    $("cdD").textContent = pad(Math.floor(s / 86400));
    $("cdH").textContent = pad(Math.floor(s % 86400 / 3600));
    $("cdM").textContent = pad(Math.floor(s % 3600 / 60));
    $("cdS").textContent = pad(s % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---- Мэндчилгээний захидал ---- */
  var G = C.greeting || {};
  $("greetHeading").textContent = G.heading || "";
  setSalutation($("greetSalute"), RECIPIENT);
  $("greetBody").innerHTML = (G.paragraphs || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  $("greetWish").textContent = G.wish || "";
  $("signClose").textContent = G.signClose || "";
  $("signBy").textContent = G.signedBy || "";
  $("signDate").textContent = G.signDate || "";

  /* ---- Онцлох үйл явдлууд ---- */
  var HL = C.highlights || {};
  $("hlHeading").textContent = HL.heading || "";
  $("hlList").innerHTML = (HL.items || []).map(function (item) {
    return "<div><dt>" + esc(item.title) + "</dt><dd>" + esc(item.text) + "</dd></div>";
  }).join("");

  /* ---- Цомог + Lightbox ---- */
  var A = C.album || {};
  var lb = $("lb"), lastFocus = null;
  function openLb(from) {
    $("lbImg").src = A.photo || ""; $("lbImg").alt = A.alt || "";
    $("lbCap").textContent = A.caption || "";
    lastFocus = from || null; lb.hidden = false; document.body.style.overflow = "hidden"; $("lbClose").focus();
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); }
  $("lbClose").onclick = closeLb;
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) { if (!lb.hidden && e.key === "Escape") closeLb(); });

  $("albumHeading").textContent = A.heading || "";
  $("albumCap").textContent = A.caption || "";
  $("albumName").textContent = A.name || "";
  $("albumWhen").textContent = A.when || "";
  var aimg = $("albumImg"), az = $("albumZoom");
  aimg.src = A.photo || ""; aimg.alt = A.alt || "";
  az.setAttribute("aria-label", "Томруулах: " + (A.alt || ""));
  az.addEventListener("click", function () { openLb(az); });
  var himg = $("heroImg"), hz = $("heroZoom");
  himg.src = A.photo || ""; himg.alt = A.alt || "";
  hz.setAttribute("aria-label", "Томруулах: " + (A.alt || ""));
  hz.addEventListener("click", function () { openLb(hz); });

  $("footText").textContent = C.footer || "";

  /* ---- Scroll reveal ---- */
  var rev = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) { rev.forEach(function (e) { e.classList.add("in"); }); }
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rev.forEach(function (e) { io.observe(e); });
  }

  /* ---- Гүйлгэх явц ---- */
  var prog = $("progress");
  window.addEventListener("scroll", function () {
    var h = document.documentElement; var m = h.scrollHeight - h.clientHeight;
    prog.style.width = (m > 0 ? h.scrollTop / m * 100 : 0) + "%";
  }, { passive: true });

  /* ---- Хөгжим ---- */
  var mb = $("musicBtn"), M = C.music || {}, audio = null, playing = false, userStopped = false;
  $("musicCredit").textContent = M.credit || "";
  function setMusicUI(on) {
    playing = on; mb.classList.toggle("on", on); mb.setAttribute("aria-pressed", on ? "true" : "false");
    var t = on ? M.offLabel : M.onLabel; mb.querySelector(".music-txt").textContent = t || ""; mb.setAttribute("aria-label", t || "");
  }
  setMusicUI(false);
  function startMusic(explicit) {
    if (!M.src) { if (explicit) toast(M.missingMessage || ""); return; }
    if (!audio) {
      audio = new Audio(); audio.loop = true; audio.preload = "auto"; audio.src = M.src;
      audio.volume = (typeof M.volume === "number") ? Math.max(0, Math.min(1, M.volume)) : 0.4;
      audio.addEventListener("error", function () { setMusicUI(false); if (explicit) toast(M.missingMessage || ""); });
    }
    var pr = audio.play();
    if (pr && pr.then) pr.then(function () { setMusicUI(true); }).catch(function () { setMusicUI(false); if (explicit) toast(M.missingMessage || ""); });
    else setMusicUI(true);
  }
  mb.addEventListener("click", function () {
    if (playing) { if (audio) audio.pause(); setMusicUI(false); userStopped = true; return; }
    userStopped = false; startMusic(true);
  });
  var firstBound = false;
  function bindFirstInteraction() {
    if (firstBound) return; firstBound = true;
    var evs = ["click", "touchend", "keydown"];
    function onFirst(e) {
      evs.forEach(function (n) { document.removeEventListener(n, onFirst, true); });
      if (e.target && e.target.closest && e.target.closest("#musicBtn")) return;
      if (!userStopped && !playing) startMusic(false);
    }
    evs.forEach(function (n) { document.addEventListener(n, onFirst, true); });
  }

  /* ---- Нээлтийн дэлгэц ---- */
  var K = C.cover || {}, cover = $("cover");
  function finishCover() {
    cover.hidden = true; document.body.classList.remove("locked");
    window.scrollTo(0, 0);
  }
  function closeCover(withMusic) {
    if (cover.classList.contains("gone") || cover.classList.contains("opening")) return;
    if (withMusic) startMusic(false);
    cover.classList.add("opening");
    $("envelope").disabled = true;
    $("openBtn").disabled = true;
    if (!withMusic || reduce) {
      cover.classList.add("gone");
      setTimeout(finishCover, reduce ? 0 : 420);
      if (!withMusic) setTimeout(bindFirstInteraction, 0);
      return;
    }
    cover.classList.add("lift");
    setTimeout(function () { cover.classList.add("flap"); }, 320);
    setTimeout(function () { cover.classList.add("card-out"); }, 1180);
    setTimeout(function () { cover.classList.add("recede"); }, 1980);
    setTimeout(function () {
      cover.classList.add("gone");
      // Бүрхүүл бүрэн алга болсны ДАРАА үндсэн агуулгыг харуулна
      setTimeout(finishCover, 900);
    }, 2500);
  }
  if (K.enabled === false) { cover.hidden = true; document.body.classList.remove("locked"); bindFirstInteraction(); }
  else {
    document.body.classList.add("locked");
    $("coverKicker").textContent = K.kicker || "";
    if (RECIPIENT) {
      $("coverRole").hidden = false;
      $("coverRole").textContent = RECIPIENT.orgRole || "";
      $("coverTitle").textContent = RECIPIENT.coverTitle || fillName(K.titleNamed, K.title || "");
    } else {
      $("coverRole").hidden = true;
      $("coverRole").textContent = "";
      $("coverTitle").textContent = fillName(K.titleNamed, K.title || "");
    }
    $("coverSub").textContent = K.subtitle || "";
    $("coverCardText").textContent = K.cardText || "";
    $("coverNote").textContent = K.note || "";
    $("skipBtn").textContent = K.skip || "";
    $("openBtn").querySelector("span").textContent = K.button || "Мэндчилгээ нээх";
    $("envelope").setAttribute("aria-label", K.button || "Мэндчилгээ нээх");
    $("envelope").addEventListener("click", function () { closeCover(true); });
    $("openBtn").addEventListener("click", function () { closeCover(true); });
    $("skipBtn").addEventListener("click", function () { closeCover(false); });
    $("openBtn").focus({ preventScroll: true });
  }

  /* ---- Цас ---- */
  var cv = $("snow"), cx = cv.getContext("2d"), flakes = [], W, Hh, raf;
  function mk(top) {
    return { x: Math.random() * W, y: top ? Math.random() * Hh : -10, r: 1 + Math.random() * 2.6,
      v: 0.4 + Math.random() * 1.1, a: Math.random() * 6.28, s: 0.01 + Math.random() * 0.03, o: 0.35 + Math.random() * 0.5,
      c: Math.random() < 0.2 ? "245,197,66" : "255,255,255" };
  }
  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth; Hh = window.innerHeight;
    cv.width = W * dpr; cv.height = Hh * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var count = Math.round(Math.min(120, W / 7));
    while (flakes.length < count) flakes.push(mk(true));
    flakes.length = count;
  }
  function draw() {
    cx.clearRect(0, 0, W, Hh);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i]; f.y += f.v; f.a += f.s; f.x += Math.sin(f.a) * 0.6;
      if (f.y > Hh + 10) { flakes[i] = mk(false); continue; }
      cx.beginPath(); cx.fillStyle = "rgba(" + f.c + "," + f.o + ")"; cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill();
    }
    raf = requestAnimationFrame(draw);
  }
  function staticSnow() {
    cx.clearRect(0, 0, W, Hh);
    flakes.forEach(function (f) { cx.beginPath(); cx.fillStyle = "rgba(" + f.c + "," + (f.o * 0.7) + ")"; cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); });
  }
  resize();
  window.addEventListener("resize", function () { resize(); if (reduce) staticSnow(); });
  if (reduce) staticSnow(); else draw();
  document.addEventListener("visibilitychange", function () {
    if (reduce) return;
    if (document.hidden) cancelAnimationFrame(raf); else { cancelAnimationFrame(raf); draw(); }
  });
})();
