import { loadGames } from "./data.js";
import { getStored, setStored, STORAGE_KEYS } from "./storage.js";
import { catalogCard, dialogContent } from "./cards.js";
import { escapeHtml } from "./utils.js";

const form = document.querySelector("#filter-form");
const genreSelect = document.querySelector("#genre-filter");
const wishlistOnly = document.querySelector("#wishlist-only");
const grid = document.querySelector("#game-grid");
const resultCount = document.querySelector("#result-count");
const wishlistSummary = document.querySelector("#wishlist-summary");
const clearButton = document.querySelector("#clear-wishlist");
const dialog = document.querySelector("#game-dialog");
const dialogTitle = document.querySelector("#dialog-title");
const dialogBody = document.querySelector("#dialog-content");
const dialogClose = document.querySelector("#dialog-close");

const storedWishlist = getStored(STORAGE_KEYS.wishlist, []);
const wishlist = new Set(Array.isArray(storedWishlist) ? storedWishlist : []);
let games = [];

function saveWishlist() {
  setStored(STORAGE_KEYS.wishlist, [...wishlist]);
}

function visibleGames() {
  const genre = genreSelect.value;
  return games.filter(
    (game) =>
      (genre === "all" || game.genre === genre) &&
      (!wishlistOnly.checked || wishlist.has(game.id))
  );
}

function updateWishlistSummary() {
  const saved = games.filter((game) => wishlist.has(game.id));
  if (saved.length === 0) {
    wishlistSummary.textContent =
      "No games saved yet. Use Save to Wishlist on any card to start your list.";
  } else {
    const names = saved.map((game) => game.title).join(", ");
    wishlistSummary.textContent = `${saved.length} saved: ${names}.`;
  }
  clearButton.disabled = saved.length === 0;
}

function render() {
  const list = visibleGames();
  resultCount.textContent = `Showing ${list.length} of ${games.length} games`;

  if (list.length === 0) {
    const reason = wishlistOnly.checked
      ? "Nothing in your wishlist matches this genre yet. Save a game or choose a different genre."
      : "No games match this filter.";
    grid.innerHTML = `<li class="empty-state">${reason}</li>`;
    return;
  }

  grid.innerHTML = list
    .map((game, index) =>
      catalogCard(game, { saved: wishlist.has(game.id), lazy: index >= 4 })
    )
    .join("");
}

function syncWishlistButtons(id) {
  const saved = wishlist.has(id);
  document
    .querySelectorAll(`[data-action="wishlist"][data-id="${id}"]`)
    .forEach((button) => {
      button.setAttribute("aria-pressed", String(saved));
      button.firstElementChild.textContent = saved ? "★" : "☆";
    });
}

function toggleWishlist(id) {
  if (wishlist.has(id)) {
    wishlist.delete(id);
  } else {
    wishlist.add(id);
  }
  saveWishlist();
  syncWishlistButtons(id);
  updateWishlistSummary();

  if (wishlistOnly.checked) {
    render();
    if (!dialog.open) {
      resultCount.focus();
    }
  }
}

function openDialog(id) {
  const game = games.find((item) => item.id === id);
  if (!game) {
    return;
  }
  dialogTitle.textContent = game.title;
  dialogBody.innerHTML = dialogContent(game, wishlist.has(game.id));
  dialog.showModal();
  dialog.scrollTop = 0;
}

function setupGenreFilter() {
  const counts = games.reduce((totals, game) => {
    totals[game.genre] = (totals[game.genre] || 0) + 1;
    return totals;
  }, {});
  const genres = Object.keys(counts).sort((a, b) => a.localeCompare(b));

  genreSelect.innerHTML = [
    `<option value="all">All genres (${games.length})</option>`,
    ...genres.map(
      (genre) =>
        `<option value="${escapeHtml(genre)}">${escapeHtml(genre)} (${counts[genre]})</option>`
    )
  ].join("");

  const storedGenre = getStored(STORAGE_KEYS.genre, "all");
  genreSelect.value = genres.includes(storedGenre) ? storedGenre : "all";
  wishlistOnly.checked = getStored(STORAGE_KEYS.wishlistOnly, false) === true;
}

function bindEvents() {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  genreSelect.addEventListener("change", () => {
    setStored(STORAGE_KEYS.genre, genreSelect.value);
    render();
  });

  wishlistOnly.addEventListener("change", () => {
    setStored(STORAGE_KEYS.wishlistOnly, wishlistOnly.checked);
    render();
  });

  clearButton.addEventListener("click", () => {
    const ids = [...wishlist];
    wishlist.clear();
    saveWishlist();
    ids.forEach(syncWishlistButtons);
    updateWishlistSummary();
    render();
  });

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button) {
      return;
    }
    if (button.dataset.action === "details") {
      openDialog(button.dataset.id);
    } else if (button.dataset.action === "wishlist") {
      toggleWishlist(button.dataset.id);
    }
  });

  dialogClose.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

async function init() {
  try {
    games = await loadGames();
    setupGenreFilter();
    bindEvents();
    updateWishlistSummary();
    render();

    const requested = new URLSearchParams(window.location.search).get("game");
    if (requested) {
      openDialog(requested);
    }
  } catch {
    genreSelect.disabled = true;
    wishlistOnly.disabled = true;
    resultCount.textContent = "The game catalog could not be loaded.";
    grid.innerHTML = `
      <li class="error-message" role="alert">
        Sorry, the game catalog could not be loaded. Check your connection and
        refresh the page. If you opened this file directly from your computer,
        serve the folder with a local web server so the data file can be read.
      </li>`;
  }
}

init();
