import { escapeHtml } from "./utils.js";

const LABELS = new Map([
  ["name", "Name"],
  ["email", "Email address"],
  ["genre", "Favorite genre"],
  ["title", "Game title suggestion"],
  ["platform", "Platform"],
  ["notes", "Notes"],
  ["updates", "Club updates"]
]);

const heading = document.querySelector("#thanks-heading");
const intro = document.querySelector("#thanks-intro");
const message = document.querySelector("#entries-message");
const list = document.querySelector("#entries");

function formatValue(key, value) {
  const trimmed = value.trim();
  if (key === "updates" && trimmed === "yes") {
    return "Yes, send me club news and review announcements";
  }
  return trimmed === "" ? "Not provided" : trimmed;
}

function showEntries(params) {
  const entries = [...params.entries()];

  if (entries.length === 0) {
    heading.textContent = "No request found";
    intro.textContent =
      "We could not find a submitted request on this page. Fill in the form and your details will appear here.";
    message.textContent = "There are no submitted details to show.";
    return;
  }

  const name = (params.get("name") ?? "").trim();
  heading.textContent = name ? `Thank you, ${name}!` : "Thank you!";
  intro.textContent =
    "Your game review request and club signup have been received. Here is exactly what you sent us.";
  message.hidden = true;
  list.innerHTML = entries
    .map(
      ([key, value]) =>
        `<div><dt>${escapeHtml(LABELS.get(key) ?? key)}</dt><dd>${escapeHtml(formatValue(key, value))}</dd></div>`
    )
    .join("");
}

showEntries(new URLSearchParams(window.location.search));
