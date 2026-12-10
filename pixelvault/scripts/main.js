const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const desktopQuery = window.matchMedia("(min-width: 48em)");

function setMenu(open) {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
}

toggle.addEventListener("click", () => {
  setMenu(!nav.classList.contains("is-open"));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    setMenu(false);
    toggle.focus();
  }
});

desktopQuery.addEventListener("change", (event) => {
  if (event.matches) {
    setMenu(false);
  }
});

document.querySelectorAll("[data-year]").forEach((element) => {
  element.textContent = new Date().getFullYear();
});
