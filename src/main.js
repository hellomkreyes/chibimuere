import { initMotion } from "./js/motion.js";
import { initBrandsStrip } from "./js/brands-strip.js";
import { initTheme } from "./js/theme.js";
import { initNav } from "./js/nav.js";
import { initCursors } from "./js/cursors.js";
import { initEffects } from "./js/effects.js";
import { syncCurrentYear } from "./js/current-year.js";
import { initNudge } from "./js/nudge.js";
import { initTouch } from "./js/touch.js";
import { initGreeting } from "./js/greeting.js";
import { initSections } from "./js/sections.js";
import { initViewSource } from "./js/view-source.js";
import { initScrollTransitions } from "./js/scroll-transitions.js";
import { initFoldSwap } from "./js/fold-swap.js";
import { initPrintCv } from "./js/print-cv.js";
import { initCases } from "./js/cases.js";
import { initWindows } from "./js/windows.js";
import { initAnnouncement } from "./js/announcement.js";

syncCurrentYear();
initMotion();
initBrandsStrip();
initTheme();
initNav();
initCursors();
initEffects();
initNudge();
initTouch();
initGreeting();
initSections();
initViewSource();
initScrollTransitions();
initFoldSwap();
initPrintCv();
initCases();
initWindows();
initAnnouncement();

// Sections 6 onward of the stylesheet (below.css) load after first paint, so the header and hero are not held up.
// Pages that link full.css up front (resume, 404) already have every rule, so this skips them.
if (!document.querySelector('link[href*="full.css"]')) {
  const loadBelow = () =>
    import("./styles/below.css").then(() => {
      // Sections measured before the rules arrived (ScrollTrigger, SplitText) need a refresh.
      requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    });
  const afterLoad = () => (window.requestIdleCallback ? requestIdleCallback(loadBelow, { timeout: 1500 }) : setTimeout(loadBelow, 200));
  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });
}
