// Cosas compartidas: enlace al código fuente y correo de soporte.
(function () {
  var C = window.PROJO;
  document.querySelectorAll("[data-repo]").forEach(function (a) {
    if (C.repoUrl) a.href = C.repoUrl;
    else a.remove();
  });
  document.querySelectorAll("[data-support]").forEach(function (el) {
    if (!C.supportEmail) return;
    var link = '<a href="mailto:' + C.supportEmail + '">' + C.supportEmail + '</a>';
    el.innerHTML = (window.PROJO_T || function (s, v) { return s.replace('{mail}', v.mail); })('escribe a {mail} y la borramos.', { mail: link });
  });
})();
