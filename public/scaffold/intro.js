/*
 * The introduction window. It opens on every visit, and its dots work like the
 * windows on the current site (src/js/windows.js): close, minimize to a tab,
 * and maximize, which only makes a joke. Escape is built into <dialog>.
 */
const introWindow = document.getElementById("intro-win");
const introJoke = document.getElementById("intro-joke");
const introTab = document.getElementById("intro-tab");

const introActions = {
  close: (win) => win.close(),
  minimize: (win) => {
    win.close();
    introTab.hidden = false;
    introTab.focus();
  },
  maximize: () => introJoke.showModal(),
};

function isOutside(win, { clientX: x, clientY: y }) {
  const box = win.getBoundingClientRect();
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
}

[introWindow, introJoke].forEach((win) => {
  win.addEventListener("click", (event) => {
    const control = event.target.closest("[data-intro]");
    if (control) introActions[control.dataset.intro](win);
    else if (event.target === win && isOutside(win, event)) win.close(); // the backdrop
  });
});

introTab.addEventListener("click", () => {
  introTab.hidden = true;
  introWindow.showModal();
});

introWindow.showModal();
