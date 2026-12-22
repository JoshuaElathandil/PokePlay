const { writeFile } = require("node:fs/promises");

let name = "MIBOMBO";
const age = 91;
console.log("Hello, " + name + "!");
console.log("GawdDayuum you're " + age + " years old!")
console.log(`Hola ${name} como estas?`)
console.log(`I can only imagine what you were like when you were ${Math.floor(age/2)}`)
const adder= (a,b)=>(a+b)
console.log(`Adder for 5 and 6 gives us ${adder(5,6)}`)
const a=[1,2];
const b=[3,4];
const c=[...a,...b];
console.log(c)

async function createPokemonReport(pokemonName) {
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${pokemonName}`);
    if (!response.ok) {
      throw new Error(`Pokémon "${pokemonName}" was not found`);
    }

    const pokemon = await response.json();

    const speciesResponse = await fetch(pokemon.species.url);
    if (!speciesResponse.ok) {
      throw new Error("Could not load the Pokémon's species data");
    }

    const species = await speciesResponse.json();
    const image =
      pokemon.sprites.other["official-artwork"].front_default ??
      pokemon.sprites.front_default;
    const generation = species.generation.name.split("-")[1].toUpperCase();

    const report = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${pokemon.name} - Pokémon Report</title>
  <style>
    body { font-family: sans-serif; margin: 3rem auto; max-width: 32rem; padding: 0 1rem; }
    main { border: 1px solid #ddd; border-radius: 1rem; padding: 2rem; text-align: center; }
    img { height: 220px; object-fit: contain; width: 220px; }
  </style>
</head>
<body>
  <main>
    <h1>${pokemon.name}</h1>
    <p><strong>ID:</strong> ${pokemon.id}</p>
    <p><strong>Generation:</strong> ${generation}</p>
    <img src="${image}" alt="${pokemon.name}">
  </main>
</body>
</html>`;

    await writeFile("pokemon-report.html", report, "utf8");
    console.log("Created pokemon-report.html");
  } catch (error) {
    console.error("Could not create the report:", error.message);
  }
}

createPokemonReport("cyndaquil");

