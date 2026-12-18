// Entrar en una clase con el código de 6 caracteres o escaneando el QR.
(function () {
  var C = window.PROJO;
  var T = window.PROJO_T || function (s, v) { return v ? s.replace("{c}", v.c) : s; };
  var motion = window.PROJO_MOTION !== false;
  var boxes = Array.prototype.slice.call(document.querySelectorAll(".Hx0lNG_box"));
  var fieldset = document.querySelector(".Hx0lNG_boxes");
  var status = document.querySelector(".Hx0lNG_status");
  var VALID = /[A-Z0-9]/;
  var busy = false;
  var resetTimer = 0;
  var seq = 0; // cada consulta lleva un número; si el código cambia, la respuesta vieja se ignora

  function cancelPending() {
    if (resetTimer) { clearTimeout(resetTimer); resetTimer = 0; }
    if (busy) { seq++; busy = false; say(""); }
    if (fieldset.dataset.state) setState("");
  }

  boxes.forEach(function (b) { b.placeholder = "·"; });

  function say(text, tone) {
    status.innerHTML = "";
    if (!text) return;
    var p = document.createElement("p");
    p.className = "join-msg";
    p.dataset.tone = tone || "info";
    if (tone === "info") {
      var dot = document.createElement("span");
      dot.className = "spinner";
      dot.setAttribute("aria-hidden", "true");
      p.appendChild(dot);
    }
    p.appendChild(document.createTextNode(text));
    status.appendChild(p);
  }

  function setState(s) { fieldset.dataset.state = s || ""; }
  function code() { return boxes.map(function (b) { return b.value; }).join(""); }
  function firstEmpty() { for (var i = 0; i < boxes.length; i++) if (!boxes[i].value) return i; return boxes.length - 1; }

  // Marca las casillas con letra y hace un pequeño «pop» en la que se acaba de rellenar.
  function mark(popIndex) {
    boxes.forEach(function (b, j) {
      b.dataset.filled = b.value ? "true" : "false";
      if (j === popIndex && b.value && motion) {
        b.classList.remove("pop");
        void b.offsetWidth;
        b.classList.add("pop");
      }
    });
  }

  function focusBox(i) {
    i = Math.max(0, Math.min(boxes.length - 1, i));
    boxes.forEach(function (b, j) { b.dataset.active = j === i ? "true" : "false"; });
    boxes[i].focus();
    boxes[i].select();
  }

  function clearAll() {
    boxes.forEach(function (b) { b.value = ""; });
    mark(-1);
  }

  function fill(text, from) {
    cancelPending();
    var chars = text.toUpperCase().split("").filter(function (c) { return VALID.test(c); });
    // Si lo pegado es un código entero, ocupa las seis casillas aunque pegues en la del medio.
    if (chars.length >= boxes.length) { clearAll(); from = 0; }
    var i = from;
    chars.forEach(function (c) { if (i < boxes.length) { boxes[i].value = c; mark(i); i++; } });
    if (code().length === boxes.length) join(code());
    else focusBox(i);
  }

  async function classExists(c) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 8000);
    var res = await fetch((C.apiUrl || "") + "/api/clases/" + c, { signal: ctrl.signal, cache: "no-store" });
    clearTimeout(timer);
    if (res.status === 404) return false;
    if (!res.ok) throw new Error("HTTP " + res.status);
    return true;
  }

  async function join(c) {
    if (busy) return;
    busy = true;
    var my = ++seq;
    boxes.forEach(function (b) { b.blur(); });
    setState("checking");
    say(T("Buscando la clase {c}…", { c: c }), "info");
    var exists;
    try {
      exists = await classExists(c);
    } catch (e) {
      if (my !== seq) return;
      busy = false;
      setState("");
      say(navigator.onLine === false
        ? T("Parece que no tienes conexión. Revísala y pulsa Intro para volver a intentarlo.")
        : T("El servidor no responde ahora mismo y no podemos abrir la clase {c}. Pulsa Intro para volver a intentarlo en un momento.", { c: c }), "warn");
      focusBox(boxes.length - 1);
      return;
    }
    if (my !== seq) return;
    busy = false;
    if (!exists) {
      setState("error");
      say(T("Ninguna clase usa el código {c}. Mira el código en la pantalla del profe y vuelve a escribirlo.", { c: c }), "error");
      resetTimer = setTimeout(function () { resetTimer = 0; setState(""); clearAll(); focusBox(0); }, 520);
      return;
    }
    setState("found");
    say(T("¡Encontrada! Abriendo la clase {c}…", { c: c }), "info");
    document.documentElement.classList.add("leaving");
    setTimeout(function () { location.href = (C.classUrl || "").replace(/\/$/, "") + "/c/" + c; }, motion ? 260 : 0);
  }

  boxes.forEach(function (box, i) {
    box.addEventListener("focus", function () {
      boxes.forEach(function (b, j) { b.dataset.active = j === i ? "true" : "false"; });
      if (fieldset.dataset.state === "found") setState("");
    });
    // Si tocas una casilla vacía más adelante, te lleva a la primera que falta.
    box.addEventListener("mousedown", function (e) {
      var f = firstEmpty();
      if (!box.value && i > f) { e.preventDefault(); focusBox(f); }
    });
    box.addEventListener("input", function () {
      var v = box.value;
      box.value = "";
      mark(-1);
      if (status.firstChild && !busy) say("");
      if (v) fill(v, i);
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace") cancelPending();
      if (e.key === "Backspace" && !box.value) { e.preventDefault(); var p = Math.max(0, i - 1); boxes[p].value = ""; mark(-1); focusBox(p); }
      else if (e.key === "Backspace") { box.value = ""; mark(-1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); focusBox(i - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); focusBox(i + 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (code().length === boxes.length) join(code()); else focusBox(firstEmpty()); }
    });
    box.addEventListener("paste", function (e) {
      e.preventDefault();
      fill((e.clipboardData || window.clipboardData).getData("text"), i);
    });
  });

  // En ordenador: escribir en cualquier parte de la página va directo a las casillas,
  // y pegar un código en cualquier sitio también lo rellena.
  function typingElsewhere(e) {
    var t = e.target;
    return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  }
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || typingElsewhere(e)) return;
    if (document.activeElement && document.activeElement !== document.body) return;
    if (e.key.length === 1 && VALID.test(e.key.toUpperCase())) {
      e.preventDefault();
      if (code().length === boxes.length) clearAll();
      fill(e.key, firstEmpty());
    }
  });
  document.addEventListener("paste", function (e) {
    if (typingElsewhere(e)) return;
    var text = (e.clipboardData || window.clipboardData).getData("text") || "";
    var clean = text.replace(/[\s-]/g, "");
    if (/^[A-Za-z0-9]{6}$/.test(clean)) { e.preventDefault(); fill(clean, 0); }
  });

  // Una vibración corta en el móvil al acertar o fallar el código.
  function buzz(pattern) { var ua = navigator.userActivation; if (ua && !ua.hasBeenActive) return; if (navigator.vibrate) try { navigator.vibrate(pattern); } catch (e) {} }
  var _setState = setState;
  setState = function (s) {
    _setState(s);
    if (s === "error") buzz([40, 60, 40]);
    if (s === "found") buzz(30);
  };

  // Escáner QR con la cámara (si el navegador lo permite)
  var scanBtn = document.querySelector("[data-scan]");
  var scanner = document.querySelector(".scanner");
  var video = scanner.querySelector("video");
  var stream = null;
  var scanSession = 0; // cada apertura tiene su número: al cerrar, lo que llegue tarde se ignora
  var opening = false;
  var closeBtn = scanner.querySelector("[data-close]");

  function stopScan() {
    scanSession++;
    opening = false;
    var wasOpen = scanner.dataset.open === "true";
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
    stream = null;
    video.srcObject = null;
    scanner.dataset.open = "false";
    scanBtn.hidden = false;
    if (wasOpen) scanBtn.focus();
  }

  scanBtn.addEventListener("click", async function () {
    if (opening || stream) return;
    if (!("BarcodeDetector" in window) || !navigator.mediaDevices) {
      say(T("Este navegador no puede escanear aquí. Abre la cámara del móvil y apunta al código QR."), "warn");
      return;
    }
    opening = true;
    var mine = ++scanSession;
    var s;
    try {
      s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    } catch (e) {
      opening = false;
      if (mine === scanSession) say(T("No hemos podido usar la cámara. Dale permiso o escribe el código abajo."), "warn");
      return;
    }
    opening = false;
    if (mine !== scanSession) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
    stream = s;
    scanner.dataset.open = "true";
    scanBtn.hidden = true;
    video.srcObject = stream;
    try { await video.play(); } catch (e) { stopScan(); say(T("No se ha podido encender la cámara. Escribe el código abajo."), "warn"); return; }
    if (mine !== scanSession) return;
    if (closeBtn) closeBtn.focus();
    var detector = new BarcodeDetector({ formats: ["qr_code"] });
    (async function tick() {
      if (!stream || mine !== scanSession) return;
      try {
        var found = await detector.detect(video);
        if (mine !== scanSession) return;
        if (found.length) {
          var raw = found[0].rawValue;
          var m = raw.match(/\/c\/([A-Za-z0-9]{6})/) || raw.match(/^([A-Za-z0-9]{6})$/);
          stopScan();
          if (m) { clearAll(); fill(m[1], 0); }
          else say(T("Ese QR no es de una clase de projo. Prueba con el código de la pantalla del profe."), "error");
          return;
        }
      } catch (e) {}
      requestAnimationFrame(tick);
    })();
  });
  closeBtn.addEventListener("click", stopScan);
  addEventListener("keydown", function (e) { if (e.key === "Escape" && stream) stopScan(); });

  // Clases en las que ya has entrado desde este móvil: un toque y dentro.
  (function () {
    var box = document.querySelector("[data-recent]"), row = document.querySelector("[data-recent-list]");
    if (!box) return;
    var list = [];
    try { list = JSON.parse(localStorage.getItem("projo-recientes")) || []; } catch (e) {}
    list.slice(0, 3).forEach(function (r) {
      if (!r || !/^[A-Z0-9]{6}$/.test(r.code)) return;
      var a = document.createElement("a");
      a.className = "recent-item";
      a.href = (C.classUrl || "").replace(/\/$/, "") + "/c/" + r.code;
      var name = document.createElement("span"); name.className = "recent-name"; name.textContent = r.nombre || r.code;
      var cd = document.createElement("span"); cd.className = "recent-code code"; cd.textContent = r.code;
      a.appendChild(name); a.appendChild(cd);
      row.appendChild(a);
    });
    box.hidden = !row.children.length;
  })();

  // Título de ejemplo de la diapositiva, que va cambiando; las líneas se «escriben» de nuevo cada vez.
  var title = document.querySelector(".Hx0lNG_frontTitle");
  var slide = document.querySelector(".slide-front");
  var topics = ["Biología celular", "La pila de llamadas", "La Gran Guerra", "Oferta y demanda", "Química orgánica", "Álgebra lineal"].map(function (s) { return T(s); });
  var t = 0;
  if (title) title.textContent = topics[0];
  // El título se borra y se vuelve a escribir letra a letra, como subtítulos en directo.
  function typeTitle(text, done) {
    var i = 0;
    title.classList.add("typing");
    (function next() {
      title.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(next, 38 + Math.random() * 45);
      else { title.classList.remove("typing"); if (done) done(); }
    })();
  }
  function eraseTitle(done) {
    (function next() {
      var s = title.textContent;
      if (!s.length) return done();
      title.textContent = s.slice(0, -1);
      setTimeout(next, 18);
    })();
  }
  if (title && motion) {
    (function cycle() {
      setTimeout(function () {
        if (document.hidden) return cycle();
        eraseTitle(function () {
          t = (t + 1) % topics.length;
          if (slide) { slide.classList.remove("writing"); void slide.offsetWidth; slide.classList.add("writing"); }
          typeTitle(topics[t], cycle);
        });
      }, 2600);
    })();
  }
})();
