// Muestra los pasos con una pequeña animación cuando entran en pantalla.
(() => {
  const lists = document.querySelectorAll(".steps");
  if (!("IntersectionObserver" in window)) { lists.forEach((l) => l.classList.add("is-visible")); return; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  lists.forEach((l) => io.observe(l));
})();
