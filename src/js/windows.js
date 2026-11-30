/*
 * Retro windows: every [data-window] (Conversation, My Pictures, Webring and
 * the case study Properties dialogs) gets working controls top left.
 *
 *   close     page window → swaps for a "You closed it" note with Reopen
 *             dialog      → closes it
 *   minimize  page window → swaps for a "Minimized" note, adds a dock tab
 *             dialog      → closes it, adds a dock tab
 *             the tab (or the note's Restore) brings the window back
 *   maximize  opens a tiny joke window instead
 *
 * The control buttons ship hidden, so without JS there are no dead buttons.
 * "Read the case study" buttons open their case's <dialog>; without JS each
 * card shows a plain link to the live site instead.
 *
 * Copy comes from content.json site.ui (win*).
 */
import { ui } from "./copy.js";

const nameOf = (win) => win.dataset.winName || "";

export function label(win) {
  const controls = win.querySelector("[data-win-controls]");
  if (!controls) return;
  controls.setAttribute("aria-label", ui("winControls", "Window controls"));
  const words = { close: ui("winClose", "Close"), minimize: ui("winMinimize", "Minimize"), maximize: ui("winMaximize", "Maximize") };
  controls.querySelectorAll("[data-win]").forEach((button) => {
    button.setAttribute("aria-label", `${words[button.dataset.win]} ${nameOf(win)}`);
  });
  controls.hidden = false;
}

export function initWindows() {
  document.querySelectorAll("[data-window]").forEach(label);

  // The behaviour loads on the first click that needs it.
  let actions = null;
  document.addEventListener("click", async (event) => {
    if (!event.target.closest?.("[data-win], [data-case-open], dialog.cw")) return;
    actions ??= import("./windows-actions.js");
    (await actions).handle(event);
  });

  // Swap the no-JS live-site links for the buttons that open the windows.
  document.querySelectorAll("[data-case-open]").forEach((button) => {
    const dialog = document.getElementById(button.dataset.caseOpen);
    if (!dialog) return;
    button.hidden = false;
    button.parentElement.querySelector("[data-case-fallback]")?.remove();
    // If the dialog was reopened from the dock, the browser has nowhere to send
    // focus when it closes, so send it back to the card's button.
    dialog.addEventListener("close", () => {
      requestAnimationFrame(() => {
        if (!document.activeElement || document.activeElement === document.body) button.focus();
      });
    });
  });
}
