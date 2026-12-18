// Panel del profe: crear la clase, enseñar el código y el QR, compartir pantalla y pasar la voz a texto.
(function () {
  var C = window.PROJO || {};
  var T = window.PROJO_T || function (s, v) { if (v) Object.keys(v).forEach(function (k) { s = s.split("{" + k + "}").join(v[k]); }); return s; };
  var API = (C.apiUrl || "").replace(/\/$/, "");
  var $ = function (s) { return document.querySelector(s); };
  var KEY = "projo-clases";

  // ---------- Clases guardadas en este navegador ----------
  var mem = null, storeFailed = false; // si el navegador no deja guardar, las llaves siguen al menos en esta pestaña
  function load() {
    if (mem) return mem;
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }
  function store(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); if (localStorage.getItem(KEY) == null) throw 0; mem = null; storeFailed = false; }
    catch (e) { mem = list; storeFailed = true; }
  }
  function find(code) { return load().filter(function (c) { return c.code === code; })[0]; }
  function upsert(c) { var l = load().filter(function (x) { return x.code !== c.code; }); l.unshift(c); store(l); }
  function forget(code) { store(load().filter(function (x) { return x.code !== code; })); }

  function call(method, path, body, token, type) {
    var h = {};
    if (token) h.Authorization = "Bearer " + token;
    if (body && !type) { h["Content-Type"] = "application/json"; body = JSON.stringify(body); }
    if (type) h["Content-Type"] = type;
    return fetch(API + path, { method: method, headers: h, body: body, cache: "no-store" }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) { var e = new Error(d.error || "HTTP " + r.status); e.status = r.status; throw e; }
        return d;
      });
    });
  }

  var views = { start: $('[data-view="start"]'), cls: $('[data-view="class"]') };

  // ---------- 1. Empezar ----------
  var startMsg = $("[data-start-msg]");
  function renderList() {
    var list = load();
    $("[data-mine]").hidden = !list.length;
    var ul = $("[data-list]");
    ul.innerHTML = "";
    list.forEach(function (c) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.className = "class-item";
      a.href = "#" + c.code;
      a.innerHTML = '<span class="class-name"></span><span class="class-code code"></span>';
      a.querySelector(".class-name").textContent = c.nombre;
      a.querySelector(".class-code").textContent = c.code;
      li.appendChild(a);
      ul.appendChild(li);
    });
  }

  $("[data-new]").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = $("#nombre");
    var btn = e.target.querySelector("button");
    var nombre = input.value.trim();
    if (!nombre) { input.focus(); return; }
    btn.disabled = true;
    startMsg.hidden = true;
    call("POST", "/api/clases", { nombre: nombre }).then(function (d) {
      upsert({ code: d.code, token: d.token, nombre: d.nombre, creada: Date.now() });
      input.value = "";
      location.hash = d.code;
    }).catch(function (e) {
      startMsg.textContent = e && e.status === 429 ? T("Se han creado muchas clases seguidas desde esta red. Espera un rato y vuelve a probar.")
        : e && e.status === 507 ? T("El servidor no ha podido guardar la clase. Revisa que quede espacio en el disco.")
        : T("No hemos podido crear la clase: el servidor no responde. ¿Está en marcha «node servidor.js»?");
      startMsg.hidden = false;
    }).then(function () { btn.disabled = false; });
  });

  // ---------- 2. Panel de la clase ----------
  var cls = null;          // {code, token, nombre}
  var poll = 0;
  var el = {
    title: $("[data-title]"), live: $(".console .live-pill"), liveText: $(".console [data-live-text]"),
    code: $("[data-code]"), qr: $("[data-qr]"), url: $("[data-url]"), pick: $("[data-pick]"), hint: $("[data-hint]"),
    screenBtn: $("[data-screen]"), screenStatus: $("[data-screen-status]"), preview: $("[data-preview]"), video: $("[data-video]"),
    snap: $("[data-snap]"), auto: $("[data-auto]"),
    micBtn: $("[data-mic]"), micStatus: $("[data-mic-status]"), micLang: $("[data-mic-lang]"), meter: $("[data-meter]"), micLive: $("[data-mic-live]"),
    viewers: $("[data-viewers]"), viewersLabel: $("[data-viewers-label]"), nslides: $("[data-nslides]"), nlines: $("[data-nlines]"),
    student: $("[data-student]"), msg: $("[data-msg]"),
  };
  var joinBase = location.origin;

  function msg(text, tone) {
    el.msg.hidden = !text;
    el.msg.textContent = text || "";
    el.msg.dataset.tone = tone || "info";
  }
  function setLive(on) {
    el.live.dataset.live = on ? "true" : "false";
    el.liveText.textContent = on ? T("En directo") : T("Sin emitir");
    $("[data-end]").hidden = !on;
  }
  function joinUrl() { return joinBase.replace(/\/$/, "") + "/c/" + cls.code; }

  function qrSvg(text) {
    var q = qrcode(0, "M");
    q.addData(text);
    q.make();
    var n = q.getModuleCount(), pad = 2, d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + (c + pad) + " " + (r + pad) + "h1v1h-1z";
    var size = n + pad * 2;
    return '<svg viewBox="0 0 ' + size + " " + size + '" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#0e1b33"/></svg>';
  }
  function drawShare() {
    var url = joinUrl();
    el.code.textContent = cls.code;
    el.qr.innerHTML = qrSvg(url);
    el.url.textContent = url.replace(/^https?:\/\//, "");
    el.url.href = url;
    el.student.href = "/c/" + cls.code;
    $("[data-code-big]").textContent = cls.code;
    $("[data-qr-big]").innerHTML = qrSvg(url);
    $("[data-url-big]").textContent = url.replace(/^https?:\/\//, "");
  }

  var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  function setupJoinBase() {
    joinBase = location.origin;
    el.pick.hidden = true;
    el.hint.hidden = true;
    if (!isLocal) return Promise.resolve();
    // En «localhost» los móviles no llegan: usamos la dirección del ordenador en la red.
    return call("GET", "/api/info").then(function (d) {
      var lan = d.lan || [];
      if (!lan.length) {
        el.hint.textContent = T("Este ordenador no está conectado a ninguna red. Los móviles no podrán entrar hasta que lo conectes a la misma wifi que ellos.");
        el.hint.hidden = false;
        return;
      }
      var saved = null;
      try { saved = localStorage.getItem("projo-red"); } catch (e) {}
      joinBase = lan.indexOf(saved) >= 0 ? saved : lan[0];
      el.hint.textContent = T("Los móviles tienen que estar en la misma wifi que este ordenador.");
      el.hint.hidden = false;
      if (lan.length > 1) {
        el.pick.innerHTML = "";
        lan.forEach(function (u) { var o = document.createElement("option"); o.value = u; o.textContent = u.replace(/^https?:\/\//, ""); el.pick.appendChild(o); });
        el.pick.value = joinBase;
        el.pick.hidden = false;
      }
    }).catch(function () {});
  }
  el.pick.addEventListener("change", function () {
    joinBase = el.pick.value;
    try { localStorage.setItem("projo-red", joinBase); } catch (e) {}
    drawShare();
  });

  function refresh() {
    if (!cls) return;
    var mine = cls;
    call("GET", "/api/clases/" + mine.code + "/comprobar", null, mine.token).then(function (d) {
      if (cls !== mine) return;
      setLive(d.live);
      el.viewers.textContent = d.viewers;
      el.viewersLabel.textContent = d.viewers === 1 ? T("alumno conectado") : T("alumnos conectados");
      el.nslides.textContent = d.diapositivas;
      drawSent(d.slides || []);
      el.nlines.textContent = d.frases;
      if (d.nombre !== cls.nombre) { cls.nombre = d.nombre; el.title.textContent = d.nombre; upsert(cls); }
    }).catch(function (e) {
      if (cls !== mine) return;
      if (e.status === 404) { forget(mine.code); stopAll(); location.hash = ""; startMsg.textContent = T("Esa clase ya no existe en el servidor."); startMsg.hidden = false; }
      else if (e.status === 401) msg(T("La llave de esta clase no es válida en este navegador."), "error");
    });
  }

  var sentKey = "";
  function drawSent(list) {
    var key = list.map(function (x) { return x.n; }).join(",");
    if (key === sentKey) return;
    sentKey = key;
    var box = $("[data-sent]"), row = $("[data-sent-list]"), mine = cls;
    box.hidden = !list.length;
    row.innerHTML = "";
    list.forEach(function (sl, i) {
      var item = document.createElement("div");
      item.className = "sent-item";
      var im = document.createElement("img");
      im.loading = "lazy"; im.alt = T("Diapositiva {n}", { n: i + 1 }); im.src = API + sl.url;
      var num = document.createElement("span");
      num.className = "thumb-n tnum"; num.textContent = i + 1;
      var del = document.createElement("button");
      del.type = "button"; del.className = "sent-del";
      del.setAttribute("aria-label", T("Borrar la diapositiva {n}", { n: i + 1 }));
      del.innerHTML = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      del.addEventListener("click", function () {
        del.disabled = true;
        call("DELETE", "/api/clases/" + mine.code + "/diapositiva/" + sl.n, null, mine.token)
          .catch(function () { del.disabled = false; if (cls === mine) msg(T("No se ha podido borrar la diapositiva."), "warn"); })
          .then(function () { if (cls === mine) refresh(); });
      });
      item.appendChild(im); item.appendChild(num); item.appendChild(del);
      row.appendChild(item);
    });
    row.scrollLeft = row.scrollWidth;
  }

  function openClass(c) {
    sentKey = ""; $("[data-sent]").hidden = true;
    msg(storeFailed ? T("Este navegador no deja guardar la llave de la clase. No cierres esta pestaña hasta terminar: después no podrás volver a este panel.") : "", "warn");
    if (cls && cls.code !== c.code) stopAll(); // nunca seguir enviando pantalla o voz a otra clase
    cls = c;
    views.start.hidden = true;
    views.cls.hidden = false;
    el.title.textContent = c.nombre;
    document.title = c.nombre + " · projo";
    $("#renombrar").value = c.nombre;
    drawShare();
    setupJoinBase().then(drawShare);
    refresh();
    clearInterval(poll);
    poll = setInterval(refresh, 4000);
    var lang = (window.PROJO_LANG || "es");
    var saved = null;
    try { saved = localStorage.getItem("projo-voz"); } catch (e) {}
    el.micLang.value = saved || { es: "es-ES", en: "en-US", fr: "fr-FR", ca: "ca-ES" }[lang] || "es-ES";
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      el.screenBtn.disabled = true;
      el.screenStatus.textContent = T("Para compartir la pantalla, abre projo en este ordenador como http://localhost:{p}.", { p: location.port || "4317" });
    }
    if (!SR) {
      el.micBtn.disabled = true;
      el.micLang.disabled = true;
      el.micStatus.textContent = T("Este navegador no pasa la voz a texto. Usa Chrome o Edge, o escribe las frases abajo.");
    }
  }

  function route() {
    var code = location.hash.replace("#", "").toUpperCase();
    var c = code && find(code);
    if (c) return openClass(c);
    stopAll();
    cls = null;
    clearInterval(poll);
    views.cls.hidden = true;
    views.start.hidden = false;
    document.title = T("Dar clase · projo");
    renderList();
    if (code) { startMsg.textContent = T("Esta clase no está guardada en este navegador."); startMsg.hidden = false; }
  }
  addEventListener("hashchange", route);

  // ---------- Pantalla y diapositivas ----------
  var screen = null, sampler = 0, uploading = false, shareSession = 0;
  var SW = 160, SH = 90;
  var small = document.createElement("canvas"); small.width = SW; small.height = SH;
  var sctx = small.getContext("2d", { willReadFrequently: true });
  var big = document.createElement("canvas");
  var prevSig = null, sentSig = null, pendingSince = 0, lastSentAt = 0, smallSince = 0;

  function signature() {
    sctx.drawImage(el.video, 0, 0, SW, SH);
    var px = sctx.getImageData(0, 0, SW, SH).data, out = new Uint8Array(SW * SH);
    for (var i = 0, j = 0; i < px.length; i += 4, j++) out[j] = (px[i] * 3 + px[i + 1] * 6 + px[i + 2]) / 10;
    return out;
  }
  // Qué parte de la imagen es distinta (0 = igual, 1 = todo). Así un punto nuevo en la misma
  // diapositiva cuenta como cambio, pero el ratón o el reloj de la barra de tareas no.
  function diff(a, b) {
    if (!a || !b) return 1;
    var c = 0;
    for (var i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 22) c++;
    return c / a.length;
  }
  function sendFrame(sig) {
    if (uploading || !el.video.videoWidth || !cls) return;
    uploading = true;
    var mine = cls, mySession = shareSession;
    sig = sig || signature(); // la firma de lo que se captura ahora, no de lo que haya al terminar de subir
    var w = el.video.videoWidth, h = el.video.videoHeight, k = Math.min(1, 1600 / w);
    big.width = Math.round(w * k); big.height = Math.round(h * k);
    big.getContext("2d").drawImage(el.video, 0, 0, big.width, big.height);
    big.toBlob(function (blob) {
      if (!blob) { uploading = false; return; }
      call("POST", "/api/clases/" + mine.code + "/diapositiva", blob, mine.token, "image/jpeg").then(function () {
        if (cls !== mine || mySession !== shareSession) return;
        sentSig = sig;
        lastSentAt = Date.now();
        pendingSince = 0;
        flash();
        refresh();
      }).catch(function () { if (cls !== mine) return; msg(T("No se ha podido enviar la diapositiva. Lo volvemos a intentar."), "warn"); })
        .then(function () { uploading = false; });
    }, "image/jpeg", 0.85);
  }
  function flash() {
    el.preview.classList.remove("sent"); void el.preview.offsetWidth; el.preview.classList.add("sent");
  }
  function tick() {
    if (!screen || !el.video.videoWidth) return;
    var cur = signature();
    var steady = diff(cur, prevSig) < 0.0012;   // la imagen ya no se mueve (no estamos a media animación)
    var changed = diff(cur, sentSig) > 0.0025;  // y es distinta de la última diapositiva enviada
    prevSig = cur;
    var now = Date.now();
    // Un cambio pequeño (una fórmula corta, una corrección) también cuenta si lleva 8 s quieto en pantalla.
    var small = !changed && diff(cur, sentSig) > 0.0012;
    if (small && steady) { if (!smallSince) smallSince = now; } else smallSince = 0;
    if (small && smallSince && now - smallSince > 8000 && el.auto.checked && now - lastSentAt > 2000) { smallSince = 0; sendFrame(cur); return; }
    if (!changed) { pendingSince = 0; return; }
    if (!pendingSince) pendingSince = now;
    if (!el.auto.checked || now - lastSentAt < 2000) return;
    // Si algo no para de moverse (un vídeo, la cámara del profe), no esperamos para siempre.
    if (steady || now - pendingSince > 6000) sendFrame(cur);
  }

  function startScreen() {
    navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false }).then(function (s) {
      screen = s;
      el.video.srcObject = s;
      el.video.play().catch(function () {});
      el.preview.hidden = false;
      el.screenBtn.textContent = T("Dejar de compartir");
      el.screenBtn.classList.remove("btn-primary");
      el.screenStatus.textContent = T("Compartiendo. Cada diapositiva nueva se envía sola.");
      prevSig = null; sentSig = null; pendingSince = 0; lastSentAt = 0;
      s.getVideoTracks()[0].addEventListener("ended", stopScreen);
      sampler = setInterval(tick, 1000);
      goLive();
    }).catch(function (e) {
      if (e && e.name === "NotAllowedError") return; // ha cancelado el diálogo
      el.screenStatus.textContent = T("No se ha podido compartir la pantalla.");
    });
  }
  function stopScreen() {
    shareSession++;
    clearInterval(sampler);
    if (screen) screen.getTracks().forEach(function (t) { t.stop(); });
    screen = null;
    el.video.srcObject = null;
    el.preview.hidden = true;
    el.screenBtn.textContent = T("Compartir pantalla");
    el.screenBtn.classList.add("btn-primary");
    el.screenStatus.textContent = T("Comparte la ventana de tus diapositivas. Cuando cambies de diapositiva, se envía sola.");
  }
  el.screenBtn.addEventListener("click", function () { screen ? stopScreen() : startScreen(); });
  el.snap.addEventListener("click", function () { sendFrame(null); });

  // ---------- Micro: voz a texto ----------
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, wantMic = false, interimTimer = 0, lastInterim = "", meterStream = null, meterRaf = 0, meterCtx = null;

  function sendLine(text, target) {
    text = text.trim();
    if (!text || !(target || cls)) return Promise.resolve();
    text = text.charAt(0).toUpperCase() + text.slice(1);
    if (!/[.!?…:;,)»"]$/.test(text)) text += "."; // el dictado del navegador no pone puntos
    var mine = target || cls;
    return call("POST", "/api/clases/" + mine.code + "/texto", { text: text, final: true }, mine.token).then(function () {
      if (cls === mine) el.nlines.textContent = Number(el.nlines.textContent) + 1;
    }).catch(function () { if (cls !== mine) return; msg(T("No se ha podido enviar la frase."), "warn"); });
  }
  function sendInterim(text) {
    if (text === lastInterim) return;
    lastInterim = text;
    clearTimeout(interimTimer);
    interimTimer = setTimeout(function () {
      if (cls && wantMic) call("POST", "/api/clases/" + cls.code + "/texto", { text: lastInterim, final: false }, cls.token).catch(function () {});
    }, 250);
  }

  function startMic() {
    if (!SR) return;
    wantMic = true;
    var mine = cls, myRec = rec = new SR();
    rec.lang = el.micLang.value;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = function (e) {
      if (cls !== mine || rec !== myRec) return; // resultado tardío de otra clase o de un micro ya apagado
      var interim = "";
      for (var i = e.resultIndex; i < e.results.length; i++) {
        var r = e.results[i];
        if (r.isFinal) { sendLine(r[0].transcript, mine); lastInterim = ""; }
        else interim += r[0].transcript;
      }
      el.micLive.hidden = false;
      el.micLive.textContent = interim.trim() || el.micLive.textContent;
      sendInterim(interim.trim());
    };
    rec.onerror = function (e) {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        wantMic = false;
        el.micStatus.textContent = T("El navegador no deja usar el micro. Dale permiso en la barra de direcciones.");
      } else if (e.error === "network") {
        el.micStatus.textContent = T("El servicio de voz a texto no responde. Revisa la conexión a internet.");
      } else if (e.error === "audio-capture") {
        wantMic = false;
        el.micStatus.textContent = T("No encontramos ningún micro en este ordenador.");
      }
    };
    rec.onend = function () {
      // Chrome para solo tras un silencio: si el profe no lo ha apagado, volvemos a escuchar.
      if (wantMic && rec === myRec) setTimeout(function () { if (wantMic && rec === myRec) try { myRec.start(); } catch (x) {} }, 250);
      else if (rec === myRec || !rec) micOff();
    };
    try { rec.start(); } catch (x) {}
    el.micBtn.textContent = T("Apagar el micro");
    el.micBtn.classList.remove("btn-primary");
    el.micStatus.textContent = T("Escuchando. Habla con normalidad.");
    el.micLang.disabled = true;
    startMeter();
    goLive();
  }
  function micOff() {
    el.micBtn.textContent = T("Activar el micro");
    el.micBtn.classList.add("btn-primary");
    el.micLang.disabled = !SR;
    el.micLive.hidden = true;
    stopMeter();
    if (cls) call("POST", "/api/clases/" + cls.code + "/texto", { text: "", final: false }, cls.token).catch(function () {});
  }
  function stopMic() {
    wantMic = false;
    if (rec) try { rec.stop(); } catch (x) {}
    rec = null;
    el.micStatus.textContent = T("Lo que digas aparece escrito en los móviles.");
    micOff();
  }
  el.micBtn.addEventListener("click", function () { wantMic ? stopMic() : startMic(); });
  el.micLang.addEventListener("change", function () { try { localStorage.setItem("projo-voz", el.micLang.value); } catch (e) {} });

  // Barrita de volumen para saber que el micro te oye
  function startMeter() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      if (!wantMic) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
      meterStream = s;
      var ctx = meterCtx = new (window.AudioContext || window.webkitAudioContext)();
      var an = ctx.createAnalyser();
      an.fftSize = 512;
      ctx.createMediaStreamSource(s).connect(an);
      var buf = new Uint8Array(an.fftSize), bar = el.meter.firstElementChild;
      el.meter.hidden = false;
      (function draw() {
        if (!meterStream) return;
        an.getByteTimeDomainData(buf);
        var peak = 0;
        for (var i = 0; i < buf.length; i++) peak = Math.max(peak, Math.abs(buf[i] - 128));
        bar.style.transform = "scaleX(" + Math.min(1, peak / 64).toFixed(3) + ")";
        meterRaf = requestAnimationFrame(draw);
      })();
    }).catch(function () {});
  }
  function stopMeter() {
    cancelAnimationFrame(meterRaf);
    if (meterStream) meterStream.getTracks().forEach(function (t) { t.stop(); });
    meterStream = null;
    if (meterCtx) { meterCtx.close().catch(function () {}); meterCtx = null; }
    el.meter.hidden = true;
  }

  // Escribir frases a mano
  $("[data-note]").addEventListener("submit", function (e) {
    e.preventDefault();
    var input = $("#nota");
    var v = input.value;
    if (!v.trim()) return;
    input.value = "";
    goLive();
    sendLine(v);
  });

  // ---------- Directo, proyector y opciones ----------
  function goLive() {
    if (cls) call("POST", "/api/clases/" + cls.code + "/directo", { live: true }, cls.token).then(function () { setLive(true); }).catch(function () {});
  }
  function stopAll() { stopScreen(); if (wantMic) stopMic(); }

  $("[data-end]").addEventListener("click", function () {
    stopAll();
    clearTimeout(interimTimer);
    var mine = cls;
    call("POST", "/api/clases/" + mine.code + "/directo", { live: false }, mine.token).then(function () {
      if (cls !== mine) return;
      setLive(false);
      msg(T("Clase terminada. Tus alumnos pueden repasarla con el mismo código."), "info");
    }).catch(function () {});
  });

  var projector = $("[data-projector]");
  function openProjector() {
    projector.hidden = false;
    if (projector.requestFullscreen) projector.requestFullscreen().catch(function () {});
    $("[data-project-close]").focus();
  }
  function closeProjector() {
    projector.hidden = true;
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    $("[data-project]").focus();
  }
  $("[data-project]").addEventListener("click", openProjector);
  $("[data-project-close]").addEventListener("click", closeProjector);
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement && !projector.hidden) closeProjector(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !projector.hidden) closeProjector(); });

  $("[data-copy]").addEventListener("click", function (e) {
    var b = e.currentTarget, url = joinUrl();
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () {
      b.textContent = T("¡Copiado!");
      setTimeout(function () { b.textContent = T("Copiar enlace"); }, 1600);
    }).catch(function () { prompt(T("Copia este enlace:"), url); });
  });

  $("[data-rename]").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = $("#renombrar").value.trim();
    if (!v) return;
    var mine = cls;
    call("POST", "/api/clases/" + mine.code + "/nombre", { nombre: v }, mine.token).then(function (d) {
      mine.nombre = d.nombre; upsert(mine);
      if (cls !== mine) return;
      el.title.textContent = d.nombre;
      document.title = d.nombre + " · projo";
      msg(T("Nombre cambiado."), "info");
    }).catch(function () { msg(T("No se ha podido cambiar el nombre."), "warn"); });
  });

  $("[data-delete]").addEventListener("click", function () {
    if (!confirm(T("¿Borrar «{n}» con todas sus diapositivas y frases? No se puede deshacer.", { n: cls.nombre }))) return;
    var mine = cls;
    stopAll();
    call("POST", "/api/clases/" + mine.code + "/borrar", {}, mine.token).then(function () {
      forget(mine.code);
      if (cls === mine) location.hash = "";
    }).catch(function () { msg(T("No se ha podido borrar la clase."), "error"); });
  });

  addEventListener("beforeunload", function (e) {
    if (screen || wantMic) { e.preventDefault(); e.returnValue = ""; }
  });

  route();
})();
