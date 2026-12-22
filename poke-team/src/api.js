// Every call to OUR backend (JSON Server) lives in this file.
// The components never build URLs themselves; they just call these functions.

const SERVER = "http://localhost:3000";
const API_URL = `${SERVER}/team`;
const BADGES_URL = `${SERVER}/badges`;

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`The server replied ${response.status}`);
  return response;
}

const jsonHeaders = { "Content-Type": "application/json" };

// READ: GET /team returns the whole team
export async function getTeam() {
  const response = await request(API_URL);
  return response.json();
}

// CREATE: POST /team. JSON Server gives the new member an id and sends it back.
export async function addMember(member) {
  const response = await request(API_URL, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(member),
  });
  return response.json();
}

// UPDATE: PATCH /team/:id changes only the fields you send
export async function updateMember(id, changes) {
  const response = await request(`${API_URL}/${id}`, {
    method: "PATCH",
    headers: jsonHeaders,
    body: JSON.stringify(changes),
  });
  return response.json();
}

// DELETE: DELETE /team/:id
export async function deleteMember(id) {
  await request(`${API_URL}/${id}`, { method: "DELETE" });
}

// --- Badges: a second collection in db.json, same CRUD pattern ---

// READ: every badge won so far
export async function getBadges() {
  const response = await request(BADGES_URL);
  return response.json();
}

// CREATE: save a badge after beating a gym
export async function addBadge(badge) {
  const response = await request(BADGES_URL, {
    method: "POST",
    headers: jsonHeaders,
    body: JSON.stringify(badge),
  });
  return response.json();
}

// DELETE: used by "Reset badges"
export async function deleteBadge(id) {
  await request(`${BADGES_URL}/${id}`, { method: "DELETE" });
}

// --- PokéAPI (someone else's backend, read-only) ---

const idFromUrl = (url) => Number(url.split("/").filter(Boolean).pop());

// What can this Pokémon turn into? Returns { evolutions, megas, gmaxes }.
// Takes 2 fetches: species (which lists the special forms) -> evolution chain.
export async function getFormOptions(pokemonId) {
  const none = { evolutions: [], megas: [], gmaxes: [] };
  const speciesResponse = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${pokemonId}`);
  if (!speciesResponse.ok) return none; // e.g. special forms with no species entry
  const species = await speciesResponse.json();

  // Special forms are listed as "varieties" of the species,
  // e.g. charizard-mega-x, charizard-mega-y and charizard-gmax
  const varietiesMatching = (pattern) =>
    species.varieties
      .filter((v) => pattern.test(v.pokemon.name))
      .map((v) => ({ id: idFromUrl(v.pokemon.url), name: v.pokemon.name }));

  return {
    evolutions: await getEvolutions(species),
    megas: varietiesMatching(/-(mega|primal)\b/),
    gmaxes: varietiesMatching(/-gmax\b/),
  };
}

async function getEvolutions(species) {
  if (!species.evolution_chain) return [];
  const chainResponse = await fetch(species.evolution_chain.url);
  if (!chainResponse.ok) return [];
  const chain = (await chainResponse.json()).chain;

  // The chain is a tree, so search it for the node that is THIS Pokémon
  function findNode(node) {
    if (node.species.name === species.name) return node;
    for (const next of node.evolves_to) {
      const found = findNode(next);
      if (found) return found;
    }
    return null;
  }

  const current = findNode(chain);
  if (!current) return [];

  return current.evolves_to.map((next) => {
    const details = next.evolution_details[0] ?? {};
    return {
      id: idFromUrl(next.species.url),
      name: next.species.name,
      minLevel: details.min_level ?? null, // null means it isn't a level-based evolution
      requirement: describeRequirement(details),
    };
  });
}

function describeRequirement(details) {
  if (details.min_level) return `Lv. ${details.min_level}`;
  if (details.item) return details.item.name.replace(/-/g, " ");
  if (details.min_happiness) return "friendship";
  if (details.trigger?.name === "trade") return "trade";
  return "special";
}

export async function lookUpPokemon(name) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.trim().toLowerCase()}`);
  if (!response.ok) throw new Error(`No Pokémon called "${name}"`);
  const pokemon = await response.json();
  return {
    pokemonId: pokemon.id,
    species: pokemon.name,
    types: pokemon.types.map((t) => t.type.name),
  };
}
