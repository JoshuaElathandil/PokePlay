import { useState, useEffect } from "react";
import PokemonCard from "./PokemonCard.jsx";
import SearchBox from "./SearchBox.jsx";
import { spriteUrl, wrapId, randomId, displayName } from "./pokemon.js";
import "./App.css";

function loadFavourites() {
  try {
    return JSON.parse(localStorage.getItem("favourites")) ?? [];
  } catch {
    return [];
  }
}

export default function App() {
  const [search, setSearch] = useState("cyndaquil"); // what the card fetches
  const [current, setCurrent] = useState(null);      // the Pokémon currently shown
  // Passing a function reads localStorage only on the first render, not every render
  const [favourites, setFavourites] = useState(loadFavourites);

  // EFFECT: save favourites whenever they change, so they survive a page refresh
  useEffect(() => {
    localStorage.setItem("favourites", JSON.stringify(favourites));
  }, [favourites]);

  // EFFECT: tint the whole page with the current Pokémon's type colour.
  // <html> is outside React's control, so an effect is how React reaches it.
  useEffect(() => {
    if (current) document.documentElement.style.setProperty("--bg-type", current.color);
  }, [current]);

  // EFFECT: keyboard shortcuts. Subscribe to the window, and unsubscribe in the
  // cleanup, otherwise every re-run would stack up another listener.
  useEffect(() => {
    function handleKey(e) {
      if (e.target.closest("input, textarea")) return; // typing in the search box
      if (e.ctrlKey || e.metaKey || e.altKey) return;   // leave Ctrl+R etc. alone

      if (e.key === "ArrowLeft" && current) setSearch(String(wrapId(current.id - 1)));
      else if (e.key === "ArrowRight" && current) setSearch(String(wrapId(current.id + 1)));
      else if (e.key === "r" || e.key === "R") setSearch(String(randomId()));
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [current]); // re-subscribe when `current` changes, so the handler sees the new id

  const isFavourite = current !== null && favourites.some((f) => f.id === current.id);

  function toggleFavourite(pokemon) {
    setFavourites((favs) =>
      favs.some((f) => f.id === pokemon.id)
        ? favs.filter((f) => f.id !== pokemon.id)
        : [...favs, { id: pokemon.id, name: pokemon.name }]
    );
  }

  return (
    <main className="app">
      <h1 className="title">Pokédex</h1>

      <SearchBox onSearch={setSearch} />

      <div className="controls">
        <button onClick={() => setSearch(String(wrapId(current.id - 1)))} disabled={!current}>
          ← Prev
        </button>
        <button onClick={() => setSearch(String(randomId()))}>🎲 Random</button>
        <button onClick={() => setSearch(String(wrapId(current.id + 1)))} disabled={!current}>
          Next →
        </button>
      </div>
      <p className="keys-hint">
        <kbd>←</kbd> <kbd>→</kbd> to browse · <kbd>R</kbd> for random
      </p>

      {favourites.length > 0 && (
        <section className="favourites">
          <h3>Favourites</h3>
          <div className="favourites__list">
            {favourites.map((f) => (
              <button
                key={f.id}
                className={`fav-chip ${current?.id === f.id ? "fav-chip--current" : ""}`}
                onClick={() => setSearch(String(f.id))}
                title={displayName(f.name)}
              >
                <img src={spriteUrl(f.id)} alt={f.name} />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Changing `search` changes the `name` prop, which re-runs the card's useEffect */}
      <PokemonCard
        name={search}
        onLoaded={setCurrent}
        onSelect={setSearch}
        isFavourite={isFavourite}
        onToggleFavourite={toggleFavourite}
      />

      <p className="credit">Data from PokéAPI</p>
    </main>
  );
}
