const themeToggle = document.querySelector(".theme-toggle");
const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navigationLinks = document.querySelectorAll(".site-nav a");
const brands = document.querySelector(".brands");
const contentPage = document.body.dataset.contentPage;
// The current site saves "day" / "night"; this page only knows "light" / "dark".
const themeNames = { day: "light", night: "dark" };
const storedTheme = localStorage.getItem("chibi-theme");
const savedTheme = themeNames[storedTheme] ?? storedTheme;
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

function getContentValue(content, key) {
  return key.split(".").reduce((value, part) => value?.[part], content);
}

async function loadContent() {
  if (!contentPage) return;
  try {
    const response = await fetch("assets/content.json");
    if (!response.ok) throw new Error(`Content request failed: ${response.status}`);
    const content = await response.json();
    document.querySelectorAll("[data-copy]").forEach((element) => {
      const value = getContentValue(content[contentPage], element.dataset.copy);
      if (typeof value === "string") element.innerHTML = value;
    });
  } catch (error) {
    console.error("Could not load site content.", error);
  }
}

loadContent();

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", isDark);
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "Switch to day mode" : "Switch to night mode"
    );
  }
}

setTheme(savedTheme || (prefersDark ? "dark" : "light"));
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme =
      document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("chibi-theme", nextTheme);
    setTheme(nextTheme);
  });
}

function setMenuOpen(isOpen) {
  siteHeader.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation menu" : "Open navigation menu"
  );
}

if (menuToggle && siteHeader) {
  menuToggle.addEventListener("click", () => {
    setMenuOpen(!siteHeader.classList.contains("menu-open"));
  });
  navigationLinks.forEach((link) =>
    link.addEventListener("click", () => setMenuOpen(false))
  );
}
if (brands) {
  brands.addEventListener("mouseover", () => brands.classList.add("is-paused"));
  brands.addEventListener("mouseout", () => brands.classList.remove("is-paused"));
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && siteHeader && menuToggle) setMenuOpen(false);
});
