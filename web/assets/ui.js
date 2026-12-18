// Detalles de interfaz de projo: letras que entran, respuesta al clic, transiciones y diapositivas que siguen al ratón.
(function () {
  // ¿Hay movimiento? Se respeta «reducir movimiento» del sistema, salvo que la URL lleve ?motion=1.
  var forced = new URLSearchParams(location.search).get("motion") === "1";
  var motion = forced || !matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.PROJO_MOTION = motion;
  if (forced) document.documentElement.classList.add("force-motion");
  if (motion) document.documentElement.classList.add("has-motion");

  // Mantener ?motion=1 al pasar de una página a otra (solo para probar).
  if (forced) {
    document.querySelectorAll("a[href]").forEach(function (a) {
      var u = new URL(a.getAttribute("href"), location.href);
      if (u.origin === location.origin && !u.hash) { u.searchParams.set("motion", "1"); a.setAttribute("href", u.pathname + u.search); }
    });
  }

  // 1. Titulares: cada palabra entra por separado, un poco escalonada.
  function splitWords(el) {
    var index = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = document.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            var w = document.createElement("span");
            w.className = "w";
            var inner = document.createElement("span");
            inner.className = "w-in";
            inner.style.setProperty("--i", index++);
            inner.textContent = p;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          child.replaceWith(frag);
        } else if (child.nodeType === 1 && child.tagName !== "BR") {
          walk(child);
        }
      });
    })(el);
    el.setAttribute("aria-label", (el.innerText || el.textContent).replace(/\s+/g, " ").trim());
    el.classList.add("split");
    return index;
  }
  if (motion) {
    document.querySelectorAll(".hero h1, .doc h1").forEach(function (h) {
      var n = splitWords(h);
      // El subrayado de rotulador se pinta justo después de la última palabra.
      h.style.setProperty("--after-words", (n * 70 + 250) + "ms");
    });
  }

  // 2. Botones: se hunden un poco al pulsar y sale una onda desde el punto donde tocas.
  document.addEventListener("pointerdown", function (e) {
    var btn = e.target.closest(".btn");
    if (!btn || !motion) return;
    var r = btn.getBoundingClientRect();
    var size = Math.max(r.width, r.height) * 2.2;
    var dot = document.createElement("span");
    dot.className = "ripple";
    dot.style.width = dot.style.height = size + "px";
    dot.style.left = (e.clientX - r.left - size / 2) + "px";
    dot.style.top = (e.clientY - r.top - size / 2) + "px";
    btn.appendChild(dot);
    setTimeout(function () { dot.remove(); }, 650);
  });

  // 3. Al ir a otra página de projo, la actual se desvanece un momento en vez de cortar de golpe.
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href]");
    if (!a || !motion || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === "_blank") return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname) return;
    e.preventDefault();
    document.documentElement.classList.add("leaving");
    setTimeout(function () { location.href = url.href; }, 180);
  });
  addEventListener("pageshow", function () { document.documentElement.classList.remove("leaving"); });

  // 4. Las diapositivas de ejemplo se inclinan un poco hacia el ratón.
  var slides = document.querySelector(".slides");
  if (slides && motion && matchMedia("(hover: hover)").matches) {
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    addEventListener("pointermove", function (e) {
      tx = (e.clientX / innerWidth - 0.5) * 2;
      ty = (e.clientY / innerHeight - 0.5) * 2;
      if (!running) { running = true; requestAnimationFrame(step); }
    }, { passive: true });
    function step() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      slides.style.setProperty("--rx", (-cy * 4).toFixed(2) + "deg");
      slides.style.setProperty("--ry", (cx * 6).toFixed(2) + "deg");
      slides.style.setProperty("--mx", (cx * 8).toFixed(1) + "px");
      slides.style.setProperty("--my", (cy * 6).toFixed(1) + "px");
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) requestAnimationFrame(step);
      else running = false;
    }
  }
})();
