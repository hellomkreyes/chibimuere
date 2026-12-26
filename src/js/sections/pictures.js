/**
 * My Pictures: a folder of thumbnails that open in a viewer, like the old
 * desktop picture folders.
 *
 * Each thumbnail is a link to the full picture, so the folder works without
 * JS. With it: a click selects a picture (its caption stays up), and a
 * double-click, a second click or tap, or Enter opens it. Keyboard and
 * screen-reader activation (a click with no pointer) opens straight away.
 * The viewer has Back to all, Previous, Next, Rotate and a Slideshow toggle;
 * focus moves into it on open and back to the thumbnail on close (Escape
 * closes too). The item count leaves out Thumbs.db.
 *
 * The folder list on the left filters the grid (All pictures, the trips, the
 * Recycle Bin). The Recycle Bin button is always there; what is in the bin
 * (and Thumbs.db) only shows up when the bin is open, never under All pictures.
 * Without JS the list stays hidden and every shown picture is a plain link.
 *
 * On phones the grid is a swipe carousel instead (scroll-snap in main.css).
 * Each picture is already shown whole with its caption, so the viewer isn't
 * used there: the links are switched off, and Previous / Next, the arrow keys
 * and a "3 / 13" position drive the strip.
 */
import { motionEnabled } from "../motion.js";

const SLIDE_MS = 3000;
const PHONE = "(max-width: 700px)"; // same as the carousel styles in main.css

// Previous, position, Next. Built here, not in the HTML, because it needs JS and
// the page is close to its first-visit budget. The labels are the viewer's.
const buildFlip = (viewer) => {
  const button = (from) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "pics-btn";
    el.textContent = viewer.querySelector(from).textContent;
    return el;
  };
  const bar = document.createElement("div");
  bar.className = "pics-flip";
  const status = document.createElement("p");
  status.className = "pics-flip-at";
  status.setAttribute("aria-live", "polite");
  const file = document.createElement("span");
  file.className = "visually-hidden";
  const at = document.createElement("span");
  status.append(file, " ", at);
  const previous = button("[data-pics-prev]");
  const next = button("[data-pics-next]");
  bar.append(previous, status, next);
  return { bar, file, at, previous, next };
};

export default function initPictures(win) {
  const body = win.querySelector(".pics-body");
  const folderNav = win.querySelector("[data-pics-folders]");
  const picks = [...win.querySelectorAll("[data-folder-pick]")];
  const grid = win.querySelector("[data-pics-grid]");
  const viewer = win.querySelector("[data-pics-viewer]");
  const thumbs = [...win.querySelectorAll("[data-pic]")];
  if (!body || !grid || !viewer || !thumbs.length) return;

  const stage = viewer.querySelector(".pics-stage");
  const source = viewer.querySelector("[data-pics-picture] source");
  const img = viewer.querySelector("[data-pics-picture] img");
  const caption = viewer.querySelector("[data-pics-caption]");
  const play = viewer.querySelector("[data-pics-play]");
  const hint = win.querySelector("[data-pics-hint]");
  const hintMarkup = hint?.innerHTML;

  const flip = buildFlip(viewer);
  body.append(flip.bar);
  const phone = window.matchMedia(PHONE);

  const count = win.querySelector("[data-pics-count]");
  const shown = (thumb) => !thumb.parentElement.hidden;

  let folder = "all";
  let selected = -1;
  let current = 0;
  let turns = 0;
  let timer = null;

  const select = (index) => {
    selected = index;
    thumbs.forEach((thumb, i) => {
      thumb.classList.toggle("is-selected", i === index);
      if (i === index) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
    });
  };

  // Rotated a quarter turn, the picture is scaled down to stay inside the stage.
  const applyTurns = () => {
    let scale = 1;
    if (turns % 2) {
      scale = Math.min(1, stage.clientWidth / img.offsetHeight, stage.clientHeight / img.offsetWidth);
    }
    img.style.transform = turns ? `rotate(${turns * 90}deg) scale(${scale})` : "";
  };

  // The open folder decides which thumbnails are on the grid; bin items only live in the bin.
  const filter = () => {
    picks.forEach((pick) => {
      const id = pick.dataset.folderPick;
      pick.setAttribute("aria-pressed", String(id === folder));
    });
    thumbs.forEach((thumb) => {
      const isBin = thumb.parentElement.hasAttribute("data-bin");
      const inFolder = folder === "bin" ? isBin : folder === "all" ? !isBin : thumb.dataset.folder === folder;
      thumb.parentElement.hidden = !inFolder;
    });
    if (selected >= 0 && !shown(thumbs[selected])) select(-1);
    if (count) {
      count.querySelector("[data-pics-count-num]").textContent = thumbs.filter((t) => shown(t) && !t.hasAttribute("data-cursed")).length;
      count.hidden = false;
    }
    grid.scrollLeft = 0;
    showPosition();
  };

  /* The phone carousel */
  const slides = () => thumbs.filter(shown).map((thumb) => thumb.parentElement);
  const slideLeft = (slide) => slide.offsetLeft - grid.offsetLeft - (grid.clientWidth - slide.offsetWidth) / 2;
  const slideAt = (list) => {
    const gaps = list.map((slide) => Math.abs(slideLeft(slide) - grid.scrollLeft));
    return gaps.indexOf(Math.min(...gaps));
  };

  function showPosition() {
    if (!phone.matches) return;
    const list = slides();
    const at = slideAt(list);
    if (at < 0) return;
    const file = list[at].querySelector(".pics-name").textContent;
    const text = `${at + 1} / ${list.length}`;
    if (flip.file.textContent !== file) flip.file.textContent = file; // read out, not shown: it's under the picture
    if (flip.at.textContent !== text) flip.at.textContent = text;
  }

  // Past either end it wraps, with a cut rather than a long scroll back.
  const flipBy = (by) => {
    const list = slides();
    const to = slideAt(list) + by;
    const wraps = to < 0 || to >= list.length;
    grid.scrollTo({
      left: slideLeft(list[(to + list.length) % list.length]),
      behavior: wraps || !motionEnabled() ? "instant" : "smooth",
    });
  };

  const setLayout = () => {
    if (phone.matches && !viewer.hidden) close();
    flip.bar.hidden = !phone.matches;
    thumbs.forEach((thumb) => {
      if (phone.matches) thumb.removeAttribute("href");
      else thumb.setAttribute("href", `/art/${thumb.dataset.pic}@2x.webp`);
    });
    if (phone.matches) {
      select(-1);
      grid.tabIndex = 0;
      grid.setAttribute("aria-labelledby", "pics-title");
    } else {
      grid.removeAttribute("tabindex");
      grid.removeAttribute("aria-labelledby");
    }
    showPosition();
  };

  const render = () => {
    const thumb = thumbs[current];
    const slug = thumb.dataset.pic;
    const file = thumb.querySelector(".pics-name")?.textContent ?? "";
    source.srcset = `/art/${slug}.avif 1x, /art/${slug}@2x.avif 2x`;
    img.src = `/art/${slug}.webp`;
    img.srcset = `/art/${slug}@2x.webp 2x`;
    img.width = Number(thumb.dataset.width);
    img.height = Number(thumb.dataset.height);
    img.alt = thumb.querySelector("img")?.alt ?? "";
    const strong = document.createElement("strong");
    strong.textContent = file;
    const where = thumb.dataset.where;
    const rest = document.createElement("span");
    rest.textContent = where ? ` · ${where}` : "";
    const line = document.createElement("span");
    line.className = "pics-caption-line";
    line.textContent = thumb.querySelector(".pics-cap")?.textContent ?? "";
    caption.replaceChildren(strong, rest, line);
    viewer.setAttribute("aria-label", `${play.dataset.viewing ?? "Viewing"} ${file}`);
    if (hint) hint.textContent = file;
    turns = 0;
    applyTurns();
  };

  const stopSlideshow = () => {
    clearInterval(timer);
    timer = null;
    play.setAttribute("aria-pressed", "false");
    play.textContent = play.dataset.play ?? "Slideshow";
  };

  // Previous and Next skip whatever the folder (or a hidden item) has filtered out.
  const step = (by) => {
    let next = current;
    do next = (next + by + thumbs.length) % thumbs.length;
    while (!shown(thumbs[next]) && next !== current);
    current = next;
    render();
  };

  const open = (index) => {
    current = index;
    select(index);
    render();
    body.hidden = true;
    viewer.hidden = false;
    viewer.focus();
  };

  const close = () => {
    stopSlideshow();
    viewer.hidden = true;
    body.hidden = false;
    if (hint) hint.innerHTML = hintMarkup;
    select(current);
    thumbs[current].focus();
  };

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener("click", (event) => {
      event.preventDefault();
      if (phone.matches) return;
      // detail is 0 for keyboard and assistive-tech activation: open right away.
      if (event.detail === 0 || selected === index) open(index);
      else select(index);
    });
    thumb.addEventListener("dblclick", (event) => {
      event.preventDefault();
      if (viewer.hidden && !phone.matches) open(index);
    });
  });

  picks.forEach((pick) =>
    pick.addEventListener("click", () => {
      folder = pick.dataset.folderPick;
      filter();
    }),
  );
  if (folderNav) folderNav.hidden = false;
  setLayout();
  filter();
  phone.addEventListener("change", setLayout);
  grid.addEventListener("scroll", () => requestAnimationFrame(showPosition), { passive: true });
  grid.addEventListener("keydown", (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!by || !phone.matches) return;
    event.preventDefault();
    flipBy(by);
  });
  flip.previous.addEventListener("click", () => flipBy(-1));
  flip.next.addEventListener("click", () => flipBy(1));

  viewer.querySelector("[data-pics-back]").addEventListener("click", close);
  viewer.querySelector("[data-pics-prev]").addEventListener("click", () => step(-1));
  viewer.querySelector("[data-pics-next]").addEventListener("click", () => step(1));
  viewer.querySelector("[data-pics-rotate]").addEventListener("click", () => {
    turns = (turns + 1) % 4;
    applyTurns();
  });
  play.addEventListener("click", () => {
    if (timer) return stopSlideshow();
    timer = setInterval(() => step(1), SLIDE_MS);
    play.setAttribute("aria-pressed", "true");
    play.textContent = play.dataset.pause ?? "Pause slideshow";
  });
  img.addEventListener("load", applyTurns);
  viewer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}
