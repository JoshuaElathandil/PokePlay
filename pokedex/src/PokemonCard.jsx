import { useState, useEffect, useRef } from "react";
import EvolutionChain from "./EvolutionChain.jsx";
import { TYPE_COLORS, displayName } from "./pokemon.js";

const STAT_LABELS = {
  hp: "HP", attack: "Atk", defense: "Def",
  "special-attack": "Sp. Atk", "special-defense": "Sp. Def", speed: "Speed",
};

export default function PokemonCard({ name, onLoaded, onSelect, isFavourite, onToggleFavourite }) {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [shiny, setShiny] = useState(false);
  const [animated, setAnimated] = useState(true);       // animated sprite vs official artwork
  const [animFailed, setAnimFailed] = useState(false);  // the GIF didn't load, so show artwork
  const cardRef = useRef(null);

  // Runs after the first render, then again every time `name` changes.
  useEffect(() => {
    let ignore = false; // set to true if `name` changes before this fetch finishes

    async function getPokemon() {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
        if (!response.ok) throw new Error(`No Pokémon called "${name}"`);
        const pokemon = await response.json();

        // Generation, Pokédex text and evolutions live in a separate "species" response
        const speciesResponse = await fetch(pokemon.species.url);
        if (!speciesResponse.ok) throw new Error("Couldn't load species data");
        const species = await speciesResponse.json();

        if (ignore) return; // a newer search has started, so drop this result

        const artwork = pokemon.sprites.other["official-artwork"];
        const showdown = pokemon.sprites.other.showdown ?? {};
        const blackWhite = pokemon.sprites.versions?.["generation-v"]?.["black-white"]?.animated ?? {};
        const types = pokemon.types.map((t) => t.type.name);
        // Newest English Pokédex entry. The raw text contains odd line-break characters.
        const entry = species.flavor_text_entries.findLast((e) => e.language.name === "en");

        const newInfo = {
          name: pokemon.name,
          id: pokemon.id,
          generation: species.generation.name.replace("generation-", "Gen ").toUpperCase(),
          image: artwork.front_default ?? pokemon.sprites.front_default,
          shinyImage: artwork.front_shiny ?? pokemon.sprites.front_shiny,
          // Animated GIFs: try Showdown first, then the Black/White pixel set
          animatedImage: showdown.front_default ?? blackWhite.front_default ?? null,
          animatedShinyImage: showdown.front_shiny ?? blackWhite.front_shiny ?? null,
          cry: pokemon.cries?.latest ?? null,
          flavorText: entry ? entry.flavor_text.replace(/[\f\n\r]+/g, " ") : null,
          evolutionUrl: species.evolution_chain?.url ?? null,
          types,
          color: TYPE_COLORS[types[0]] ?? "#888888",
          height: pokemon.height / 10, // API gives decimetres
          weight: pokemon.weight / 10, // API gives hectograms
          stats: pokemon.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
        };

        setInfo(newInfo);
        setShiny(false);
        setAnimFailed(false);
        onLoaded?.(newInfo);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    getPokemon();

    // Cleanup: runs before the effect runs again (or when the card disappears)
    return () => {
      ignore = true;
    };
  }, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  // Holographic tilt. These write CSS variables straight onto the card element
  // through a ref instead of using state, so moving the mouse doesn't re-render React.
  function handleMouseMove(e) {
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width; // 0 (left) to 1 (right)
    const y = (e.clientY - rect.top) / rect.height; // 0 (top) to 1 (bottom)
    card.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
  }

  function handleMouseLeave() {
    cardRef.current.style.setProperty("--rx", "0deg");
    cardRef.current.style.setProperty("--ry", "0deg");
  }

  // GIFs come in very different sizes (Caterpie is tiny, Wailord is huge).
  // Once one has loaded, scale it up to fit the stage without ever going past 3x.
  function fitSprite(e) {
    const img = e.currentTarget;
    const scale = Math.min(3, 190 / Math.max(img.naturalWidth, img.naturalHeight));
    img.style.width = `${img.naturalWidth * scale}px`;
    img.classList.add("is-loaded");
  }

  function playCry() {
    const audio = new Audio(info.cry);
    audio.volume = 0.4;
    audio.play().catch(() => {}); // ignore if the browser blocks it
  }

  if (error) {
    return (
      <div className="card card--status">
        <p className="error">{error}</p>
        <p className="hint">Check the spelling, or try a number like 25.</p>
      </div>
    );
  }

  // First load only. After that we keep showing the old card (dimmed) while the next one loads.
  if (!info) {
    return (
      <div className="card card--status">
        <div className="pokeball-spinner" aria-hidden="true" />
        <p>Loading…</p>
      </div>
    );
  }

  const showAnimated = animated && !animFailed && info.animatedImage;
  const imageSrc = showAnimated
    ? (shiny && info.animatedShinyImage) || info.animatedImage
    : (shiny && info.shinyImage) || info.image;
  const classes = ["card", shiny && "card--shiny", loading && "card--loading"]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={cardRef}
      className={classes}
      style={{ "--type-color": info.color }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="card__header">
        <span className="card__id">#{String(info.id).padStart(4, "0")}</span>
        <div className="card__header-right">
          <span className="card__gen">{info.generation}</span>
          <button
            className={`fav-btn ${isFavourite ? "fav-btn--on" : ""}`}
            onClick={() => onToggleFavourite(info)}
            aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
            title={isFavourite ? "Remove from favourites" : "Add to favourites"}
          >
            {isFavourite ? "★" : "☆"}
          </button>
        </div>
      </div>

      {/* key={imageSrc} makes React swap in a fresh <img>, which replays its pop-in animation */}
      <div className="card__stage">
        {showAnimated ? (
          <>
            <img
              key={imageSrc}
              className="card__sprite"
              src={imageSrc}
              alt={info.name}
              onLoad={fitSprite}
              onError={() => setAnimFailed(true)} // no GIF? fall back to the artwork
            />
            <div className="card__shadow" aria-hidden="true" />
          </>
        ) : (
          <img key={imageSrc} className="card__image" src={imageSrc} alt={info.name} />
        )}
      </div>

      <h2 className="card__name">
        {displayName(info.name)}
        {shiny && <span className="sparkle"> ✨</span>}
      </h2>

      <div className="types">
        {info.types.map((type) => (
          <span key={type} className="type" style={{ background: TYPE_COLORS[type] }}>
            {type}
          </span>
        ))}
      </div>

      <div className="card__actions">
        <button
          className={`pill ${shiny ? "pill--on" : ""}`}
          onClick={() => setShiny((s) => !s)}
          disabled={!info.shinyImage}
        >
          ✨ Shiny
        </button>
        <button
          className={`pill ${showAnimated ? "pill--on" : ""}`}
          onClick={() => setAnimated((a) => !a)}
          disabled={!info.animatedImage || animFailed}
        >
          🎞️ Animated
        </button>
        <button className="pill" onClick={playCry} disabled={!info.cry}>
          🔊 Cry
        </button>
      </div>

      {info.flavorText && <p className="flavor">“{info.flavorText}”</p>}

      <div className="measures">
        <div><strong>{info.height} m</strong><span>Height</span></div>
        <div><strong>{info.weight} kg</strong><span>Weight</span></div>
      </div>

      {/* key={info.id} rebuilds the list for each Pokémon, so the bars animate again */}
      <ul className="stats" key={info.id}>
        {info.stats.map((stat, i) => (
          <li key={stat.name}>
            <span className="stats__label">{STAT_LABELS[stat.name] ?? stat.name}</span>
            <span className="stats__value">{stat.value}</span>
            <div className="stats__bar">
              <div
                style={{
                  width: `${Math.min(stat.value / 2, 100)}%`,
                  animationDelay: `${i * 70}ms`,
                }}
              />
            </div>
          </li>
        ))}
      </ul>

      {info.evolutionUrl && (
        <EvolutionChain url={info.evolutionUrl} currentId={info.id} onSelect={onSelect} />
      )}
    </div>
  );
}
