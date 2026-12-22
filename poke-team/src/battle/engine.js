// The battle rules. Plain functions with no React in them, so they're easy to read and test.
import { effectiveness } from "./typeChart.js";

const API = "https://pokeapi.co/api/v2";

// ---------- Fetching (with a cache, so the same Pokémon or move is only downloaded once) ----------

const cache = new Map();

export function getJson(url) {
  if (!cache.has(url)) {
    const request = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`Couldn't load ${url}`);
      return response.json();
    });
    request.catch(() => cache.delete(url)); // don't keep failures, so a retry can work
    cache.set(url, request);
  }
  return cache.get(url);
}

export const getPokemon = (nameOrId) => getJson(`${API}/pokemon/${nameOrId}`);

// ---------- Building a battler ----------

// Moves that don't work in this simple battle system (two-turn, self-KO, or need special conditions)
const EXCLUDED_MOVES = new Set([
  "self-destruct", "explosion", "misty-explosion", "dream-eater", "snore", "focus-punch",
  "future-sight", "doom-desire", "fake-out", "last-resort", "belch", "synchronoise",
  "steel-beam", "mind-blown", "shell-trap", "solar-beam", "solar-blade", "sky-attack",
  "razor-wind", "skull-bash", "meteor-beam", "spit-up", "natural-gift", "fling",
  "first-impression", "burn-up", "hyper-beam", "giga-impact",
]);

const TACKLE = { name: "tackle", type: "normal", power: 40, accuracy: 100, category: "physical", priority: 0 };

// Real stat formula (leaving out IVs, EVs and natures to keep it simple)
function statAtLevel(base, level, isHp) {
  const value = Math.floor((2 * base * level) / 100);
  return isHp ? value + level + 10 : value + 5;
}

// Pick 4 attacks the Pokémon actually learns by levelling up, at or below its level.
// Prefers a strong same-type (STAB) move first, then covers as many types as possible.
async function pickMoves(pokemon, level, types) {
  const learnable = pokemon.moves
    .map((m) => {
      const byLevel = m.version_group_details.filter((d) => d.move_learn_method.name === "level-up");
      if (byLevel.length === 0) return null;
      // The last entry is the most recent game's learnset
      return { name: m.move.name, url: m.move.url, level: byLevel[byLevel.length - 1].level_learned_at };
    })
    .filter((m) => m && m.level <= level && !EXCLUDED_MOVES.has(m.name))
    .sort((a, b) => b.level - a.level) // most recently learned first, like the games
    .slice(0, 16);

  const details = await Promise.all(learnable.map((m) => getJson(m.url).catch(() => null)));

  const attacks = details
    .filter((d) => d && d.power && d.damage_class.name !== "status")
    .map((d) => ({
      name: d.name,
      type: d.type.name,
      power: d.power,
      accuracy: d.accuracy, // null means it never misses
      category: d.damage_class.name, // "physical" or "special"
      priority: d.priority,
    }));

  const score = (m) => m.power * (types.includes(m.type) ? 1.5 : 1) * ((m.accuracy ?? 100) / 100);
  const ranked = attacks.sort((a, b) => score(b) - score(a));

  const chosen = [];
  const stab = ranked.find((m) => types.includes(m.type));
  if (stab) chosen.push(stab);
  for (const m of ranked) {
    if (chosen.length < 4 && !chosen.some((c) => c.type === m.type)) chosen.push(m); // new type: coverage
  }
  for (const m of ranked) {
    if (chosen.length < 4 && !chosen.includes(m)) chosen.push(m); // fill the rest with the strongest
  }
  return chosen.length > 0 ? chosen : [TACKLE];
}

// Turn a Pokémon into everything the battle needs: stats, types, moves and HP.
// `form` decides stats, types and sprite (e.g. a Mega); `species` decides which moves it knows.
export async function buildBattler({ species, form, level, nickname, hpMultiplier = 1 }) {
  const formData = await getPokemon(form);
  const speciesData = form === species ? formData : await getPokemon(species);

  const base = Object.fromEntries(formData.stats.map((s) => [s.stat.name, s.base_stat]));
  const types = formData.types.map((t) => t.type.name);
  const maxHp = statAtLevel(base.hp, level, true) * hpMultiplier;

  return {
    name: formData.name,
    nickname: nickname ?? formData.name,
    level,
    types,
    spriteId: formData.id,
    maxHp,
    hp: maxHp,
    giant: hpMultiplier > 1, // Dynamax / Gigantamax
    stats: {
      attack: statAtLevel(base.attack, level),
      defense: statAtLevel(base.defense, level),
      specialAttack: statAtLevel(base["special-attack"], level),
      specialDefense: statAtLevel(base["special-defense"], level),
      speed: statAtLevel(base.speed, level),
    },
    moves: await pickMoves(speciesData, level, types),
  };
}

// ---------- The rules of a turn ----------

export function hits(move) {
  return move.accuracy === null || Math.random() * 100 < move.accuracy;
}

// The main-series damage formula
export function calculateDamage(attacker, defender, move) {
  const physical = move.category === "physical";
  const attack = physical ? attacker.stats.attack : attacker.stats.specialAttack;
  const defense = physical ? defender.stats.defense : defender.stats.specialDefense;

  const base = Math.floor(Math.floor((Math.floor((2 * attacker.level) / 5 + 2) * move.power * attack) / defense) / 50) + 2;
  const stab = attacker.types.includes(move.type) ? 1.5 : 1;
  const typeMultiplier = effectiveness(move.type, defender.types);
  const critical = Math.random() < 1 / 16;
  const random = 0.85 + Math.random() * 0.15;

  const damage = typeMultiplier === 0
    ? 0
    : Math.max(1, Math.floor(base * stab * typeMultiplier * (critical ? 1.5 : 1) * random));
  return { damage, typeMultiplier, critical };
}

// Higher priority goes first (e.g. Quick Attack), then the faster Pokémon. A tie is a coin flip.
export function playerGoesFirst(player, playerMove, foe, foeMove) {
  if (playerMove.priority !== foeMove.priority) return playerMove.priority > foeMove.priority;
  if (player.stats.speed !== foe.stats.speed) return player.stats.speed > foe.stats.speed;
  return Math.random() < 0.5;
}

// The leader's AI: usually the move that should hurt most, sometimes a random one to keep it fair
export function chooseFoeMove(foe, target) {
  if (Math.random() < 0.2) return foe.moves[Math.floor(Math.random() * foe.moves.length)];
  const expected = (m) =>
    m.power *
    (foe.types.includes(m.type) ? 1.5 : 1) *
    effectiveness(m.type, target.types) *
    ((m.accuracy ?? 100) / 100);
  return foe.moves.reduce((best, m) => (expected(m) > expected(best) ? m : best));
}

// "thunder-punch" -> "Thunder Punch"
export function prettyName(name) {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
