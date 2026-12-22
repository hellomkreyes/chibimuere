/**
 * LFG: Looking For Group (or Let's F*cking Go, if you know the code).
 *
 * Every stage ships with a plain "Press start" link to #contact, so the section
 * works without JS. This turns that link into a button that opens player
 * select inside the stage (one button per open slot), then the co-op screen:
 * "P1 chibi.muere + P2 you", the hype line, a CONTINUE? countdown and the join
 * link. One stage is open at a time; Back puts the stage back as it was.
 *
 * Easter egg: tap the LFG title 7 times and the kicker and intro flip to the
 * other meaning. Tap it 7 more times to flip back.
 */
import { motionEnabled, onMotionChange } from "../motion.js";

const fill = (template = "", values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export default function initLfg(root) {
  const stages = [...root.querySelectorAll("[data-lfg-stage]")];
  if (!stages.length) return;

  let t = {};
  try {
    t = JSON.parse(root.querySelector("[data-lfg-strings]")?.textContent || "{}");
  } catch {
    // The plain links keep working.
  }

  initEgg(root, t);

  let open = null; // { stage, restore }
  let timer = null;
  const stopTimer = () => {
    clearInterval(timer);
    timer = null;
  };

  function goToContact(event) {
    event.preventDefault();
    close(false);
    const contact = document.getElementById("contact");
    if (!contact) return;
    if (location.hash === "#contact") contact.scrollIntoView();
    else location.hash = "contact";
    const heading = contact.querySelector("h2") ?? contact;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }

  function close(refocus = true) {
    stopTimer();
    if (!open) return;
    const { restore } = open;
    open = null;
    restore(refocus);
  }

  for (const stage of stages) {
    const play = stage.querySelector("[data-lfg-play]");
    const link = stage.querySelector("[data-lfg-start]");
    const name = stage.dataset.name;
    const slots = [...stage.querySelectorAll("[data-lfg-slot]")].map((slot) => ({
      p: slot.dataset.lfgSlot,
      role: slot.dataset.role,
    }));

    const start = el("button", link.className, link.textContent);
    start.type = "button";
    start.setAttribute("aria-expanded", "false");
    link.replaceWith(start);

    const restore = (refocus) => {
      play.classList.remove("is-open");
      play.replaceChildren(start);
      start.setAttribute("aria-expanded", "false");
      if (refocus) start.focus();
    };

    const backButton = () => {
      const back = el("button", "lfg-btn lfg-back", t.back || "Back");
      back.type = "button";
      back.addEventListener("click", () => close());
      return back;
    };

    function showVersus(slot) {
      stopTimer();
      const panel = el("div", "lfg-vs");
      panel.setAttribute("role", "status");
      panel.append(
        el("p", "lfg-vs-players", fill(t.vsPlayers, slot)),
        el("p", "lfg-vs-role", fill(t.vsRole, { ...slot, name })),
        el("p", "lfg-vs-hype", t.vs || "LFG")
      );
      const count = el("p", "lfg-vs-count");
      const label = t.continue || "Continue?";
      let left = 9;
      const paint = () => {
        count.textContent = `${label} ${left > 0 ? left : t.always || ""}`.trim();
      };
      paint();
      if (motionEnabled()) {
        timer = setInterval(() => {
          left -= 1;
          paint();
          if (left <= 0) stopTimer();
        }, 1000);
      }
      const actions = el("p", "lfg-actions");
      const join = el("a", "lfg-btn lfg-join", t.join || "Join my party");
      join.href = "#contact";
      join.addEventListener("click", goToContact);
      actions.append(join, backButton());
      panel.append(count, actions, el("p", "lfg-note", t.note || ""));
      play.replaceChildren(panel);
      join.focus();
    }

    start.addEventListener("click", () => {
      close(false);
      open = { stage, restore };
      start.setAttribute("aria-expanded", "true");
      play.classList.add("is-open");

      const group = el("div", "lfg-select");
      group.setAttribute("role", "group");
      const heading = el("p", "lfg-select-title", `${t.select || "Player select"} · ${name}`);
      heading.id = `lfg-select-${stage.dataset.name.replace(/\W+/g, "-").toLowerCase()}`;
      group.setAttribute("aria-labelledby", heading.id);
      group.append(heading);
      for (const slot of slots) {
        const pick = el("button", "lfg-btn lfg-pick", fill(t.slot || "{p} · {role}", slot));
        pick.type = "button";
        pick.addEventListener("click", () => showVersus(slot));
        group.append(pick);
      }
      group.append(backButton());
      play.replaceChildren(group);
      group.querySelector(".lfg-pick")?.focus();
    });
  }

  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && open) close();
  });

  // Pausing motion freezes the countdown where it is.
  onMotionChange(() => {
    if (!motionEnabled()) stopTimer();
  });
}

function initEgg(root, t) {
  const title = root.querySelector("[data-lfg-title]");
  const kicker = root.querySelector("[data-lfg-kicker]");
  const intro = root.querySelector("[data-lfg-intro]");
  if (!title || !t.kickerEgg) return;

  const plain = { kicker: kicker.textContent, intro: intro.textContent };
  const button = el("button", "lfg-tap", title.textContent);
  button.type = "button";
  button.setAttribute("aria-label", t.tapLabel || title.textContent);
  title.replaceChildren(button);
  intro.setAttribute("aria-live", "polite");

  let taps = 0;
  button.addEventListener("click", () => {
    taps += 1;
    if (taps % 7 !== 0) return;
    const egg = taps % 14 !== 0;
    root.classList.toggle("is-egg", egg);
    kicker.textContent = egg ? t.kickerEgg : plain.kicker;
    intro.textContent = egg ? t.introEgg : plain.intro;
  });
}
