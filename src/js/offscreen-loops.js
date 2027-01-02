/**
 * Looping CSS in these sections sleeps while it is far from the screen.
 * main.css freezes anything inside a section marked .is-offscreen.
 */
export function pauseOffscreenLoops() {
  if (!("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting)), { rootMargin: "200px 0px" });
  document.querySelectorAll(".intro-band,.brands-section,.grimoire-section,.artsy-section,.fartsy-section,.contact-band").forEach((s) => io.observe(s));
}
