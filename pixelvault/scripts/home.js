import { loadGames } from "./data.js";
import { featuredCard } from "./cards.js";

const grid = document.querySelector("#featured-grid");
const statGames = document.querySelector("#stat-games");
const statGenres = document.querySelector("#stat-genres");
const statYears = document.querySelector("#stat-years");
const statRating = document.querySelector("#stat-rating");

function showStats(games) {
  const years = games.map((game) => game.year);
  const genres = new Set(games.map((game) => game.genre));
  const averageRating =
    games.reduce((total, game) => total + game.rating, 0) / games.length;

  statGames.textContent = games.length;
  statGenres.textContent = genres.size;
  statYears.textContent = `${Math.min(...years)}–${Math.max(...years)}`;
  statRating.textContent = averageRating.toFixed(1);
}

async function init() {
  try {
    const games = await loadGames();
    const featured = [...games].sort((a, b) => b.rating - a.rating).slice(0, 4);
    grid.innerHTML = featured.map(featuredCard).join("");
    showStats(games);
  } catch {
    grid.innerHTML = `
      <li class="error-message" role="alert">
        The featured games could not be loaded right now. You can still
        <a href="games.html">browse the full catalog</a> or try refreshing the page.
      </li>`;
  }
}

init();
