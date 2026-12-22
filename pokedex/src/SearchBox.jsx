import { useState, useEffect, useRef } from "react";
import { MAX_ID, spriteUrl, displayName } from "./pokemon.js";

export default function SearchBox({ onSearch }) {
  const [input, setInput] = useState("");         // updates on every keystroke
  const [debounced, setDebounced] = useState(""); // updates 200ms after typing stops
  const [allPokemon, setAllPokemon] = useState([]);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef(null);

  // EFFECT 1: load every Pokémon name ONCE, when the search box first appears.
  // The empty [] means "no dependencies", so this never runs again.
  useEffect(() => {
    let ignore = false;
    fetch(`https://pokeapi.co/api/v2/pokemon?limit=${MAX_ID}`)
      .then((res) => res.json())
      .then((data) => {
        // The list is in Pokédex order, so position + 1 is the Pokédex number
        if (!ignore) setAllPokemon(data.results.map((p, i) => ({ name: p.name, id: i + 1 })));
      })
      .catch(() => {}); // autocomplete is a bonus, so plain search still works without it
    return () => {
      ignore = true;
    };
  }, []);

  // EFFECT 2: debounce. Every keystroke starts a 200ms timer, and the cleanup
  // cancels the previous one, so only the last keystroke's timer ever finishes.
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(input.trim().toLowerCase()), 200);
    return () => clearTimeout(timer);
  }, [input]);

  // Names starting with the text come first, then names that just contain it
  const suggestions = debounced
    ? [
        ...allPokemon.filter((p) => p.name.startsWith(debounced)),
        ...allPokemon.filter((p) => !p.name.startsWith(debounced) && p.name.includes(debounced)),
      ].slice(0, 8)
    : [];

  function choose(value) {
    const cleaned = value.trim().toLowerCase();
    if (!cleaned) return;
    onSearch(cleaned);
    setInput("");
    setDebounced("");
    setOpen(false);
    setHighlight(-1);
    inputRef.current.blur(); // hand the arrow keys back to the page
  }

  function handleSubmit(e) {
    e.preventDefault();
    choose(highlight >= 0 ? suggestions[highlight].name : input);
  }

  function handleKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
      setHighlight(-1);
    }
  }

  const showList = open && suggestions.length > 0;

  return (
    <form className="search" onSubmit={handleSubmit}>
      <div className="search__field">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setOpen(true);
            setHighlight(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          placeholder="Name or number, e.g. pikachu or 25"
          aria-label="Pokémon name or number"
          autoComplete="off"
        />
        {showList && (
          <ul className="suggestions">
            {suggestions.map((p, i) => (
              <li
                key={p.id}
                className={i === highlight ? "is-active" : ""}
                // onMouseDown fires before the input's onBlur closes the list
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(p.name);
                }}
                onMouseEnter={() => setHighlight(i)}
              >
                <img src={spriteUrl(p.id)} alt="" />
                <span className="suggestions__name">{displayName(p.name)}</span>
                <span className="suggestions__id">#{p.id}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button type="submit">Search</button>
    </form>
  );
}
