/*
 * What the window buttons do (loaded on the first click; see windows.js).
 */
import { ui } from "./copy.js";
import { label } from "./windows.js";

const ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="1.5" y="2.5" width="13" height="11" /><path d="M1.5 5.5h13" /></svg>';

let dock = null;
let joke = null;

const nameOf = (win) => win.dataset.winName || "";
const fill = (text, name) => text.replace("{name}", name);
const isDialog = (win) => win instanceof HTMLDialogElement;

function getDock() {
  if (dock) return dock;
  dock = document.createElement("ul");
  dock.className = "win-dock";
  dock.hidden = true;
  dock.setAttribute("aria-label", ui("winDock", "Minimized windows"));
  document.body.append(dock);
  return dock;
}

function syncDock() {
  getDock().hidden = !dock.children.length;
}

function focusControls(win) {
  win.querySelector("[data-win-controls] button")?.focus({ preventScroll: false });
}

function show(win) {
  const stub = win.previousElementSibling;
  if (stub?.matches("[data-win-stub]")) stub.remove();
  if (isDialog(win)) {
    if (!win.open) win.showModal();
  } else {
    win.classList.remove("is-win-hidden");
  }
  focusControls(win);
}

function removeTab(win) {
  [...getDock().children].find((li) => li._win === win)?.remove();
  syncDock();
}

function restore(win) {
  removeTab(win);
  show(win);
}

// A note left where a page window was, with a button to bring it back.
function leaveStub(win, text, buttonText, onClick) {
  const stub = document.createElement("p");
  stub.className = "win-stub";
  stub.dataset.winStub = "";
  stub.append(fill(text, nameOf(win)));
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = buttonText;
  button.addEventListener("click", onClick);
  stub.append(button);
  win.before(stub);
  return button;
}

function close(win) {
  if (isDialog(win)) {
    win.close();
    return;
  }
  win.classList.add("is-win-hidden");
  leaveStub(win, ui("winClosed", "You closed {name}."), ui("winReopen", "Reopen"), () => show(win)).focus();
}

function minimize(win) {
  const li = document.createElement("li");
  li._win = win;
  const tab = document.createElement("button");
  tab.type = "button";
  tab.innerHTML = ICON;
  const name = document.createElement("span");
  name.textContent = nameOf(win);
  tab.append(name);
  tab.setAttribute("aria-label", `${ui("winRestore", "Restore")} ${nameOf(win)}`);
  tab.addEventListener("click", () => restore(win));
  li.append(tab);
  getDock().append(li);
  syncDock();

  if (isDialog(win)) {
    win.close();
    tab.focus();
    return;
  }
  win.classList.add("is-win-hidden");
  leaveStub(win, ui("winMinimized", "Minimized: {name} is in the dock."), ui("winRestore", "Restore"), () => restore(win)).focus();
}

function maximize() {
  if (!joke) {
    joke = document.createElement("dialog");
    joke.className = "cw win-joke";
    joke.dataset.window = "";
    joke.dataset.winName = ui("winJokeTitle", "Maximize");
    joke.setAttribute("aria-labelledby", "win-joke-text");
    joke.innerHTML = `<div class="cw-bar"><span class="win-dots" role="group" data-win-controls><button type="button" data-win="close"><span aria-hidden="true">×</span></button></span><p class="cw-title"></p></div><p id="win-joke-text"></p>`;
    joke.querySelector(".cw-title").textContent = ui("winJokeTitle", "Maximize");
    joke.querySelector("#win-joke-text").textContent = ui("winJoke", "you like it big, eh? 🤫");
    label(joke);
    document.body.append(joke);
  }
  joke.showModal();
}


export function handle(event) {
  const control = event.target.closest("[data-win]");
  if (control) {
    const win = control.closest("[data-window]");
    if (!win) return;
    const action = control.dataset.win;
    if (action === "close") close(win);
    else if (action === "minimize") minimize(win);
    else if (action === "maximize") maximize();
    return;
  }

  const opener = event.target.closest("[data-case-open]");
  if (opener) {
    const dialog = document.getElementById(opener.dataset.caseOpen);
    if (dialog) {
      removeTab(dialog);
      dialog.showModal();
    }
    return;
  }

  // A click on a dialog's backdrop (the dialog element itself, outside its content) closes it.
  if (event.target instanceof HTMLDialogElement && event.target.matches("dialog.cw[open]")) {
    const box = event.target.getBoundingClientRect();
    const inside =
      event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) event.target.close();
  }
}
