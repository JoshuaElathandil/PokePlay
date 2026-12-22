async function getPokemon(name) {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
    if (!response.ok) throw new Error("Pokémon not found");

    const pokemon = await response.json();

    // Generation is in a separate API response
    const speciesResponse = await fetch(pokemon.species.url);
    if (!speciesResponse.ok) throw new Error("Couldn't load species data");

    const species = await speciesResponse.json();

    const info = {
      name: pokemon.name,
      id: pokemon.id,
      generation: species.generation.name,
      image: pokemon.sprites.other["official-artwork"].front_default
    };

    console.log(info);
  } catch (error) {
    console.error(error.message);
  }
}

getPokemon("cyndaquil");