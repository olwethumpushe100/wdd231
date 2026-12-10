import { coverUri } from "./covers.js";
import { escapeHtml } from "./utils.js";

/** Builds the label and value list shared by catalog cards and the dialog. */
function metaList(game) {
  return `
    <dl class="meta">
      <div><dt>Genre</dt><dd>${escapeHtml(game.genre)}</dd></div>
      <div><dt>Released</dt><dd>${game.year}</dd></div>
      <div><dt>Developer</dt><dd>${escapeHtml(game.developer)}</dd></div>
      <div><dt>Platforms</dt><dd>${game.platforms.map(escapeHtml).join(", ")}</dd></div>
      <div><dt>Rating</dt><dd>${game.rating.toFixed(1)} / 10</dd></div>
    </dl>`;
}

/** Builds the cover image with intrinsic dimensions to avoid layout shift. */
function coverImage(game, className, lazy) {
  return `<img class="${className}" src="${coverUri(game)}" alt="Generated pixel-art cover for ${escapeHtml(game.title)}" width="300" height="400"${lazy ? ' loading="lazy"' : ""}>`;
}

/** Builds the wishlist toggle button for a game. */
export function wishlistButton(game, saved, extraClass = "") {
  return `<button type="button" class="button button-outline button-small${extraClass}" data-action="wishlist" data-id="${game.id}" aria-pressed="${saved}"><span aria-hidden="true">${saved ? "★" : "☆"}</span> Save to Wishlist<span class="visually-hidden">: ${escapeHtml(game.title)}</span></button>`;
}

/**
 * Full catalog card with five data points, a details button and a wishlist toggle.
 */
export function catalogCard(game, { saved, lazy }) {
  const title = escapeHtml(game.title);
  return `
    <li>
      <article class="game-card" aria-labelledby="title-${game.id}">
        ${coverImage(game, "game-cover", lazy)}
        <div class="game-body">
          <h3 class="game-title" id="title-${game.id}">${title}</h3>
          ${metaList(game)}
          <div class="card-actions">
            <button type="button" class="button button-small" data-action="details" data-id="${game.id}">View details<span class="visually-hidden">: ${title}</span></button>
            ${wishlistButton(game, saved)}
          </div>
        </div>
      </article>
    </li>`;
}

/**
 * Shorter card for the home page preview, linking into the catalog dialog.
 */
export function featuredCard(game) {
  const title = escapeHtml(game.title);
  return `
    <li>
      <article class="game-card">
        ${coverImage(game, "game-cover", true)}
        <div class="game-body">
          <h3 class="game-title">${title}</h3>
          <p class="game-line">${escapeHtml(game.genre)} &middot; ${game.year} &middot; ${escapeHtml(game.developer)}</p>
          <p class="rating"><span aria-hidden="true">★</span> ${game.rating.toFixed(1)} / 10<span class="visually-hidden"> rating</span></p>
          <a class="text-link" href="games.html?game=${game.id}">Read gameplay notes<span class="visually-hidden"> for ${title}</span></a>
        </div>
      </article>
    </li>`;
}

/**
 * Detailed dialog body: summary, metadata, gameplay notes, trivia and wishlist toggle.
 */
export function dialogContent(game, saved) {
  return `
    <div class="dialog-layout">
      ${coverImage(game, "dialog-cover", false)}
      <div class="dialog-details">
        <p>${escapeHtml(game.summary)}</p>
        ${metaList(game)}
        <h3>Gameplay notes</h3>
        <p>${escapeHtml(game.notes)}</p>
        <h3>Did you know?</h3>
        <p>${escapeHtml(game.trivia)}</p>
        ${wishlistButton(game, saved)}
      </div>
    </div>`;
}
