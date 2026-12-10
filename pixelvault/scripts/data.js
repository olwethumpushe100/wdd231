const GAMES_URL = "data/games.json";

/**
 * Fetches the game catalog. Throws a descriptive Error on network or parsing
 * problems so callers can show a friendly message.
 * @returns {Promise<Array<Object>>}
 */
export async function loadGames() {
  try {
    const response = await fetch(GAMES_URL);
    if (!response.ok) {
      throw new Error(`The catalog request failed with status ${response.status}.`);
    }
    const games = await response.json();
    if (!Array.isArray(games) || games.length === 0) {
      throw new Error("The catalog file did not contain any games.");
    }
    return games;
  } catch (error) {
    console.error("Unable to load games:", error);
    throw error;
  }
}
