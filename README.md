# PokePlay

Two React apps built on the [PokéAPI](https://pokeapi.co/) as course practice. The **Pokédex** practises `useEffect`. The **Team Builder** is a full CRUD app with React as the frontend and [JSON Server](https://github.com/typicode/json-server) as the backend.

## What's inside

| Folder | What it is |
| --- | --- |
| [`pokedex/`](pokedex/) | A searchable, animated Pokédex |
| [`poke-team/`](poke-team/) | A Pokémon team builder with gym battles, backed by JSON Server |
| [`JS Practice/`](JS%20Practice/) | Earlier plain-JavaScript PokéAPI exercises |

### Pokédex

- Search with autocomplete. The input is debounced, so the app only fetches once you stop typing.
- Animated sprites, a shiny toggle and the Pokémon's cry.
- Evolution chains you can click through.
- A holographic tilt effect on the card.
- Favourites saved in `localStorage`.
- Keyboard navigation (← / →) and a background colour that follows the Pokémon's type.

### Team Builder (CRUD)

- **Create:** add up to 6 Pokémon to your team.
- **Read:** the team loads from JSON Server when the page opens.
- **Update:** rename, level up, evolve (including branching evolutions like Eevee), Mega Evolve, Gigantamax or Dynamax.
- **Delete:** release a Pokémon from the team.
- **Gym battles:** fight the gym leaders from the anime, region by region. Their teams follow Bulbapedia. Battles use real stats, moves, type matchups, STAB and critical hits, and each win saves a badge to the server.

## How `useEffect` is used

The Pokédex is where most of the `useEffect` practice is. It uses effects to:

- **Fetch data when a value changes:** load a Pokémon whenever `name` changes, with an `ignore` flag so a slow, out-of-date response can't overwrite a newer one.
- **Debounce input:** start a `setTimeout` on each keystroke and clear it in the cleanup function.
- **Subscribe to events:** add a `keydown` listener and remove it in the cleanup.
- **Sync with the outside world:** write favourites to `localStorage` and update the page's background colour.

In the Team Builder, reads happen in `useEffect`. Create, update and delete happen in event handlers, and state is updated from the server's response.

## Getting started

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
git clone https://github.com/JoshuaElathandil/PokePlay.git
cd PokePlay
npm install            # installs JSON Server (used by poke-team)
```

### Run the Pokédex

```bash
cd pokedex
npm install
npm run dev
```

Then open http://localhost:5173.

### Run the Team Builder

The Team Builder needs two terminals, one for the backend and one for the frontend:

```bash
# Terminal 1: backend (JSON Server on port 3000)
cd poke-team
npm install
npm run server
```

```bash
# Terminal 2: frontend
cd poke-team
npm run dev
```

Then open the URL Vite prints. It's usually http://localhost:5173, or 5174 if the Pokédex is already running.

The data lives in [`poke-team/db.json`](poke-team/db.json), in two collections, `team` and `badges`. While the backend is running you can also browse it directly at http://localhost:3000/team and http://localhost:3000/badges.

## Built with

- [React](https://react.dev/) 18 and [Vite](https://vitejs.dev/) 5
- [PokéAPI](https://pokeapi.co/) for Pokémon data, sprites and cries
- [JSON Server](https://github.com/typicode/json-server) as a mock REST backend
- Gym teams sourced from [Bulbapedia](https://bulbapedia.bulbagarden.net/)

Pokémon and all related names are trademarks of Nintendo, Game Freak and Creatures. This is a non-commercial learning project.
