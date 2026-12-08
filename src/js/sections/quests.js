/**
 * Side-Quest Archive: the folder filter and the "Save changes?" window.
 *
 * The files are native <details> sharing name="side-quests", so the browser
 * keeps one open at a time and the whole list works without JS. This adds the
 * folder chips (with counts), the file count, the Saved folder's empty state,
 * and turns each file's plain #contact link into a button that opens one shared
 * <dialog>. "Join my party" closes the dialog and moves focus to the contact
 * band, so keyboard and screen-reader users land where the link points.
 */
const fill = (template = "", values) => template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

export default function initQuests(root) {
  const files = [...root.querySelectorAll(".quest")];
  if (!files.length) return;

  let strings = {};
  try {
    strings = JSON.parse(root.querySelector("[data-quests-strings]")?.textContent || "{}");
  } catch {
    // The dialog falls back to its plain heading.
  }

  const nav = root.querySelector("[data-quests-folders]");
  const chips = [...nav.querySelectorAll("[data-quests-pick]")];
  const count = root.querySelector("[data-quests-count]");
  const empty = root.querySelector("[data-quests-empty]");
  const dialog = document.querySelector("[data-quests-dialog]");
  const dialogTitle = dialog.querySelector("[data-quests-dialog-title]");
  const dialogBody = dialog.querySelector("[data-quests-dialog-body]");

  const inFolder = (id) => (id === "all" ? files : files.filter((file) => file.dataset.folder === id));

  for (const chip of chips) {
    const tally = document.createElement("span");
    tally.className = "quests-tally";
    tally.textContent = ` ${inFolder(chip.dataset.questsPick).length}`;
    chip.append(tally);
  }

  function pick(id) {
    const shown = new Set(inFolder(id));
    for (const file of files) {
      const visible = shown.has(file);
      if (!visible) file.open = false;
      file.hidden = !visible;
    }
    for (const chip of chips) chip.setAttribute("aria-pressed", String(chip.dataset.questsPick === id));
    empty.hidden = shown.size > 0;
    count.textContent = fill(count.dataset.template, { shown: shown.size, total: files.length });
  }

  nav.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-quests-pick]");
    if (chip) pick(chip.dataset.questsPick);
  });

  root.querySelector("[data-quests-all]")?.addEventListener("click", () => {
    pick("all");
    chips.find((chip) => chip.dataset.questsPick === "all")?.focus();
  });

  pick("all");
  nav.hidden = false;
  count.hidden = false;

  // Swap each file's plain #contact link for the button that opens the dialog.
  const askLabel = root.querySelector(".quests-list").dataset.ask;
  for (const file of files) {
    const link = file.querySelector("[data-quest-ask]");
    const ask = document.createElement("button");
    ask.type = "button";
    ask.className = link.className;
    ask.setAttribute("aria-haspopup", "dialog");
    ask.textContent = askLabel || link.textContent;
    link.replaceWith(ask);
    ask.addEventListener("click", () => {
      dialogTitle.textContent = fill(strings.title, { file: file.querySelector(".quest-file").textContent });
      dialogBody.textContent = fill(strings.body, { name: file.querySelector(".quest-name").textContent });
      dialog.showModal();
    });
  }

  dialog.querySelector("[data-quests-later]").addEventListener("click", () => dialog.close());

  dialog.querySelector("[data-quests-join]").addEventListener("click", (event) => {
    event.preventDefault();
    dialog.close();
    const contact = document.getElementById("contact");
    if (!contact) return;
    if (location.hash === "#contact") contact.scrollIntoView();
    else location.hash = "contact";
    const heading = contact.querySelector("h2") ?? contact;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  });
}
