// Shared helpers and constants used by several components

export const MAX_ID = 1025; // number of Pokémon in the National Dex

// One colour per Pokémon type, used for badges, the card tint and the page background
export const TYPE_COLORS = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C",
  grass: "#7AC74C", ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1",
  ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746",
  steel: "#B7B7CE", fairy: "#D685AD",
};

// Small pixel sprite, handy for thumbnails (evolution row, favourites, suggestions)
export function spriteUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

// Animated GIF (from Pokémon Showdown). A few Pokémon don't have one, so callers need a fallback.
export function animatedSpriteUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/showdown/${id}.gif`;
}

// Past 1025 goes back to 1, before 1 goes to 1025
export function wrapId(id) {
  return ((id - 1 + MAX_ID) % MAX_ID) + 1;
}

export function randomId() {
  return Math.floor(Math.random() * MAX_ID) + 1;
}

// "mr-mime" -> "mr mime" (CSS capitalises it)
export function displayName(name) {
  return name.replace(/-/g, " ");
}
