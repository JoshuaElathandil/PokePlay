export const MAX_TEAM_SIZE = 6;

export const TYPE_COLORS = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C",
  grass: "#7AC74C", ice: "#96D9D6", fighting: "#C22E28", poison: "#A33EA1",
  ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", dark: "#705746",
  steel: "#B7B7CE", fairy: "#D685AD",
};

const SPRITES = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon";

export const animatedSpriteUrl = (id) => `${SPRITES}/other/showdown/${id}.gif`;
export const stillSpriteUrl = (id) => `${SPRITES}/${id}.png`;

// Images to try in order for a battle sprite: your Pokémon is seen from behind, the leader's from the front
export function battleSprites(id, back) {
  return back
    ? [`${SPRITES}/other/showdown/back/${id}.gif`, `${SPRITES}/back/${id}.png`, animatedSpriteUrl(id), stillSpriteUrl(id)]
    : [animatedSpriteUrl(id), stillSpriteUrl(id)];
}

export const displayName = (name) => name.replace(/-/g, " ");

const FORM_PREFIXES = { mega: "Mega", primal: "Primal", gmax: "Gigantamax" };

// "charizard-mega-x" -> "Mega charizard X", "kyogre-primal" -> "Primal kyogre",
// "pikachu-gmax" -> "Gigantamax pikachu" (CSS capitalises the rest)
export function formName(name) {
  const parts = name.split("-");
  const i = parts.findIndex((p) => p in FORM_PREFIXES);
  if (i === -1) return displayName(name);
  const prefix = FORM_PREFIXES[parts[i]];
  const base = parts.slice(0, i).join(" ");
  const suffix = parts.slice(i + 1).map((p) => (p.length === 1 ? p.toUpperCase() : p)).join(" ");
  return `${prefix} ${base} ${suffix}`.trim();
}
