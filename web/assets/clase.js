// Vista del alumno: la diapositiva que proyecta el profe y lo que va diciendo, en directo.
(function () {
  var C = window.PROJO || {};
  var T = window.PROJO_T || function (s, v) { if (v) Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(v[k]); }); return s; };
  var API = (C.apiUrl || "").replace(/\/$/, "");
  var motion = window.PROJO_MOTION !== false;
  var $ = function (s) { return document.querySelector(s); };

  var m = location.pathname.match(/\/c\/([A-Za-z0-9]{6})/);
  var code = m ? m[1].toUpperCase() : "";
  var room = $(".room");
  var el = {
    code: $("[data-code]"), title: $("[data-title]"), live: $(".live-pill"), liveText: $("[data-live-text]"),
    alert: $("[data-alert]"), stage: $("[data-stage]"), empty: $("[data-empty]"), img: $("[data-img]"), full: $("[data-full]"),
    prev: $("[data-prev]"), next: $("[data-next]"), count: $("[data-count]"), golive: $("[data-golive]"), strip: $("[data-strip]"),
    list: $("[data-list]"), talkEmpty: $("[data-talk-empty]"), interim: $("[data-interim]"), toend: $("[data-toend]"), size: $("[data-size]"),
  };

  var slides = [];      // [{n, t, url}]
  var seen = {};        // ids de frases ya pintadas
  var nLines = 0;
  var view = -1;        // índice de la diapositiva que miras; -1 = la última (en directo)
  var live = false;
  var es = null;
  var first = true;     // primera vez que llega el estado de la clase
  var autoView = false; // te hemos puesto nosotros en la primera diapositiva (clase ya terminada)
  var lastDay = "";

  el.code.textContent = code;

  function alertMsg(text, tone) {
    el.alert.hidden = !text;
    el.alert.textContent = text || "";
    if (tone) el.alert.dataset.tone = tone;
  }
  function indexOfSlide(n) { for (var i = 0; i < slides.length; i++) if (slides[i].n === n) return i; return -1; }

  // ---------- Diapositivas ----------
  function current() { return view < 0 ? slides.length - 1 : view; }
  function following() { return view < 0; }

  function showSlide(animate) {
    var i = current();
    var has = slides.length > 0;
    el.empty.hidden = has;
    el.img.hidden = !has;
    el.full.hidden = !has;
    if (has) {
      var s = slides[i];
      if (el.img.getAttribute("src") !== API + s.url) {
        if (animate && motion) { el.img.classList.remove("in"); void el.img.offsetWidth; el.img.classList.add("in"); }
        el.img.src = API + s.url;
        el.img.alt = T("Diapositiva {n}", { n: i + 1 });
      }
      el.count.textContent = T("{a} de {b}", { a: i + 1, b: slides.length });
    } else el.count.textContent = "";
    el.prev.disabled = !has || i <= 0;
    el.next.disabled = !has || i >= slides.length - 1;
    el.golive.hidden = following() || !has;
    el.golive.lastChild.nodeValue = live ? T("Volver al directo") : T("Ir a la última");
    el.golive.dataset.live = live ? "true" : "false";
    Array.prototype.forEach.call(el.strip.children, function (b, j) {
      b.setAttribute("aria-current", j === i ? "true" : "false");
    });
    var on = el.strip.children[i];
    if (on) {
      var left = on.offsetLeft - el.strip.clientWidth / 2 + on.clientWidth / 2;
      el.strip.scrollTo({ left: left, behavior: motion ? "smooth" : "auto" });
    }
    markSection();
  }

  function addThumb(s, idx) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "thumb";
    b.dataset.n = s.n;
    b.setAttribute("aria-label", T("Diapositiva {n}", { n: idx + 1 }));
    var im = document.createElement("img");
    im.loading = "lazy";
    im.decoding = "async";
    im.alt = "";
    im.src = API + s.url;
    var num = document.createElement("span");
    num.className = "thumb-n tnum";
    num.textContent = idx + 1;
    b.appendChild(im);
    b.appendChild(num);
    b.addEventListener("click", function () { go(indexOfSlide(s.n), true); });
    el.strip.appendChild(b);
  }
  function rebuildStrip() {
    el.strip.innerHTML = "";
    slides.forEach(addThumb);
  }

  // user = lo ha pedido el alumno (y entonces le enseñamos también lo que se dijo en esa diapositiva)
  function go(i, user) {
    if (!slides.length || i < 0) return;
    i = Math.max(0, Math.min(slides.length - 1, i));
    view = i === slides.length - 1 ? -1 : i;
    autoView = false;
    showSlide(true);
    if (user && (!following() || !live)) scrollToSection(slides[i].n);
  }

  el.prev.addEventListener("click", function () { go(current() - 1, true); });
  el.next.addEventListener("click", function () { go(current() + 1, true); });
  el.golive.addEventListener("click", function () { view = -1; autoView = false; showSlide(true); toEnd(true); });
  el.full.addEventListener("click", function () {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (el.stage.requestFullscreen) el.stage.requestFullscreen().catch(function () {});
    else if (el.img.webkitEnterFullscreen) el.img.webkitEnterFullscreen();
  });
  el.img.addEventListener("dblclick", function () { el.full.click(); });

  // Deslizar con el dedo sobre la diapositiva para pasar de una a otra
  var touchX = null, touchY = null;
  el.stage.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; touchY = e.touches[0].clientY; }, { passive: true });
  el.stage.addEventListener("touchend", function (e) {
    if (touchX == null) return;
    var dx = e.changedTouches[0].clientX - touchX, dy = e.changedTouches[0].clientY - touchY;
    touchX = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(current() + (dx < 0 ? 1 : -1), true);
  });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (e.key === "ArrowLeft") go(current() - 1, true);
    else if (e.key === "ArrowRight") go(current() + 1, true);
  });

  // ---------- Lo que dice el profe: apuntes ordenados por diapositiva ----------
  var stick = true; // seguir bajando solo si estás al final
  function nearEnd() { return el.list.scrollHeight - el.list.scrollTop - el.list.clientHeight < 60; }
  el.list.addEventListener("scroll", function () {
    stick = nearEnd();
    el.toend.hidden = stick || !live;
  });
  // Si el alumno ya está leyendo por su cuenta, no le movemos cuando empiece el directo.
  ["wheel", "touchstart", "keydown"].forEach(function (ev) { el.list.addEventListener(ev, function () { autoView = false; }, { passive: true }); });
  function toEnd(smooth) {
    el.list.scrollTo({ top: el.list.scrollHeight, behavior: smooth && motion ? "smooth" : "auto" });
    stick = true;
    el.toend.hidden = true;
  }
  el.toend.addEventListener("click", function () { toEnd(true); });

  function hhmm(t) {
    var d = new Date(t);
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  var sec = null;       // bloque abierto: {slide, node, par, lastT}
  var PAUSE = 25000;    // un silencio largo empieza párrafo nuevo

  function markLabel(node) {
    var n = Number(node.dataset.slide);
    var k = indexOfSlide(n);
    var label = node.querySelector(".talk-mark-n");
    var btn = node.querySelector(".talk-mark");
    if (k >= 0) { label.textContent = T("Diapositiva {n}", { n: k + 1 }); btn.disabled = false; }
    else { label.textContent = n ? T("Diapositiva borrada") : T("Antes de la primera diapositiva"); btn.disabled = true; }
  }
  function newSection(l) {
    var node = document.createElement("section");
    node.className = "talk-sec";
    node.dataset.slide = l.slide || 0;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "talk-mark";
    btn.innerHTML = '<span class="talk-mark-n"></span><time class="tnum"></time>';
    btn.querySelector("time").textContent = hhmm(l.t);
    btn.querySelector("time").dateTime = new Date(l.t).toISOString();
    btn.addEventListener("click", function () { go(indexOfSlide(Number(node.dataset.slide)), false); });
    node.appendChild(btn);
    el.list.appendChild(node);
    markLabel(node);
    sec = { slide: l.slide || 0, node: node, par: null, lastT: 0 };
  }
  function addLine(l, fresh) {
    if (seen[l.id]) return;
    seen[l.id] = true;
    nLines++;
    el.talkEmpty.hidden = true;
    var day = new Date(l.t).toDateString();
    if (day !== lastDay) {
      if (lastDay || day !== new Date().toDateString()) {
        var dn = document.createElement("p");
        dn.className = "talk-day";
        dn.textContent = new Date(l.t).toLocaleDateString(window.PROJO_LANG || "es", { weekday: "long", day: "numeric", month: "long" });
        el.list.appendChild(dn);
      }
      lastDay = day;
      sec = null;
    }
    if (!sec || sec.slide !== (l.slide || 0)) newSection(l);
    if (!sec.par || l.t - sec.lastT > PAUSE) {
      sec.par = document.createElement("p");
      sec.par.className = "talk-par";
      sec.node.appendChild(sec.par);
    }
    var s = document.createElement("span");
    s.className = "talk-s" + (fresh && motion ? " new" : "");
    s.textContent = l.text + " ";
    sec.par.appendChild(s);
    sec.lastT = l.t;
  }
  function relabel() { el.list.querySelectorAll(".talk-sec").forEach(markLabel); }

  // Resalta en los apuntes lo que se dijo con la diapositiva que estás mirando
  function markSection() {
    // En directo no se marca nada (vas con la clase); al repasar, se marca lo de la diapositiva que miras.
    var n = slides.length && (!following() || !live) ? slides[current()].n : null;
    el.list.querySelectorAll(".talk-sec").forEach(function (node) {
      node.classList.toggle("on", n != null && Number(node.dataset.slide) === n);
    });
  }
  function scrollToSection(n) {
    var node = el.list.querySelector('.talk-sec[data-slide="' + n + '"]');
    if (!node) return;
    el.list.scrollTo({ top: node.offsetTop - el.list.offsetTop - 8, behavior: motion ? "smooth" : "auto" });
  }

  function setInterim(text) {
    el.interim.textContent = text || "";
    el.interim.classList.toggle("on", !!text);
    if (stick) toEnd(false);
  }

  var sizes = ["m", "l", "xl"];
  var size = 0;
  try { size = Math.max(0, sizes.indexOf(localStorage.getItem("projo-texto") || "m")); } catch (e) {}
  function applySize() { room.dataset.text = sizes[size]; }
  applySize();
  el.size.addEventListener("click", function () {
    size = (size + 1) % sizes.length;
    applySize();
    try { localStorage.setItem("projo-texto", sizes[size]); } catch (e) {}
    if (stick) toEnd(false);
  });

  // ---------- Estado general ----------
  function paintLive() {
    el.live.dataset.live = live ? "true" : "false";
    el.liveText.textContent = live ? T("En directo")
      : (slides.length || nLines) ? T("Clase terminada") : T("Aún no ha empezado");
    el.talkEmpty.textContent = live || !(slides.length || nLines)
      ? T("Cuando el profe hable, sus palabras irán apareciendo aquí.")
      : T("En esta clase no se guardó texto.");
    wake();
  }
  function setLive(v) {
    var was = live;
    live = !!v;
    if (live && !was) {
      // Si no habías tocado nada (te pusimos nosotros al principio) o ya estabas al final, sigues el directo.
      if (autoView || nearEnd()) { toEnd(false); }
      if (autoView) { view = -1; autoView = false; }
    }
    paintLive();
    if (!live) setInterim("");
    showSlide(false);
  }
  function setTitle(nombre) {
    el.title.textContent = nombre;
    document.title = nombre + " · projo";
    remember(nombre);
  }

  // El móvil recuerda las últimas clases para volver a entrar desde la portada sin escribir el código
  function recents() { try { return JSON.parse(localStorage.getItem("projo-recientes")) || []; } catch (e) { return []; } }
  function remember(nombre) {
    try {
      var l = recents().filter(function (r) { return r.code !== code; });
      l.unshift({ code: code, nombre: nombre, t: Date.now() });
      localStorage.setItem("projo-recientes", JSON.stringify(l.slice(0, 4)));
    } catch (e) {}
  }
  function forgetRecent() {
    try { localStorage.setItem("projo-recientes", JSON.stringify(recents().filter(function (r) { return r.code !== code; }))); } catch (e) {}
  }

  // Mientras hay directo, la pantalla del móvil no se apaga sola
  var lock = null;
  function wake() {
    if (!navigator.wakeLock) return;
    if (live && document.visibilityState === "visible") {
      if (!lock) navigator.wakeLock.request("screen").then(function (l) {
        lock = l;
        l.addEventListener("release", function () { lock = null; });
        if (!live) l.release();
      }).catch(function () {});
    } else if (lock) { lock.release().catch(function () {}); lock = null; }
  }
  document.addEventListener("visibilitychange", wake);

  function applySnapshot(d) {
    room.dataset.state = "ready";
    slides = d.slides || [];
    if (first && !d.live && slides.length > 1) { view = 0; autoView = true; }
    first = false;
    if (view >= slides.length - 1) view = -1;
    rebuildStrip();
    el.list.querySelectorAll(".talk-sec").forEach(function (n) { n.remove(); });
    seen = {};
    nLines = 0;
    sec = null;
    lastDay = "";
    el.list.querySelectorAll(".talk-day").forEach(function (n) { n.remove(); });
    (d.lines || []).forEach(function (l) { addLine(l, false); });
    el.talkEmpty.hidden = nLines > 0;
    live = !!d.live;
    setTitle(d.nombre);
    paintLive();
    showSlide(false);
    setInterim(d.live ? d.interim : "");
    // En directo vas a lo último; si la clase ya acabó, se abre por el principio para repasarla.
    if (live) toEnd(false);
    else { el.list.scrollTop = 0; stick = false; el.toend.hidden = true; }
  }

  function connect() {
    if (es) es.close();
    es = new EventSource(API + "/api/clases/" + code + "/eventos");
    es.addEventListener("estado", function (e) { alertMsg(""); applySnapshot(JSON.parse(e.data)); });
    es.addEventListener("diapositiva", function (e) {
      var s = JSON.parse(e.data);
      if (indexOfSlide(s.n) >= 0) return;
      slides.push(s);
      addThumb(s, slides.length - 1);
      if (following()) showSlide(true);
      else {
        showSlide(false);
        el.golive.classList.remove("nudge"); void el.golive.offsetWidth; el.golive.classList.add("nudge");
      }
      relabel();
      paintLive();
    });
    es.addEventListener("borrada", function (e) {
      var n = JSON.parse(e.data).n;
      var i = indexOfSlide(n);
      if (i < 0) return;
      var cur = current(), was = following();
      slides.splice(i, 1);
      if (!was) { view = i < cur ? cur - 1 : Math.min(cur, slides.length - 1); if (view >= slides.length - 1) view = -1; }
      rebuildStrip();
      showSlide(false);
      relabel();
      paintLive();
    });
    es.addEventListener("frase", function (e) {
      var l = JSON.parse(e.data);
      setInterim("");
      addLine(l, true);
      markSection();
      if (stick) toEnd(true);
      else el.toend.hidden = false;
    });
    es.addEventListener("borrador", function (e) { setInterim(JSON.parse(e.data).text); });
    es.addEventListener("directo", function (e) { setLive(JSON.parse(e.data).live); });
    es.addEventListener("nombre", function (e) { setTitle(JSON.parse(e.data).nombre); });
    es.addEventListener("cerrada", function () {
      es.close();
      forgetRecent();
      room.dataset.state = "gone";
      live = false;
      paintLive();
      el.liveText.textContent = T("Clase borrada");
      alertMsg(T("El profe ha borrado esta clase."), "error");
      homeButton();
    });
    es.onerror = function () {
      if (room.dataset.state === "gone") return;
      if (es.readyState === EventSource.CLOSED) { setTimeout(start, 3000); }
      alertMsg(navigator.onLine === false ? T("Sin conexión. Volveremos a conectar en cuanto vuelva.") : T("Se ha cortado la conexión. Reconectando…"), "warn");
    };
  }

  function start() {
    if (!code) return notFound();
    fetch(API + "/api/clases/" + code, { cache: "no-store" }).then(function (r) {
      if (r.status === 404 || r.status === 400) return notFound();
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json().then(function (d) { el.title.textContent = d.nombre; connect(); });
    }).catch(function () {
      alertMsg(T("El servidor no responde. Lo volvemos a intentar…"), "warn");
      setTimeout(start, 4000);
    });
  }

  function homeButton() {
    if (room.querySelector(".room-home")) return;
    var a = document.createElement("a");
    a.className = "btn btn-primary room-home";
    a.href = "/";
    a.textContent = T("Escribir otro código");
    el.alert.after(a);
  }
  function notFound() {
    forgetRecent();
    room.dataset.state = "gone";
    el.title.textContent = T("Esta clase no existe");
    el.liveText.textContent = T("Sin clase");
    alertMsg(T("Ninguna clase usa el código {c}. Revisa el código en la pantalla del profe.", { c: code || "—" }), "error");
    homeButton();
  }

  window.addEventListener("online", function () { if (!es || es.readyState === EventSource.CLOSED) start(); });
  start();
})();
