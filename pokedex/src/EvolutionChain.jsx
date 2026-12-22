import { useState, useEffect, Fragment } from "react";
import { spriteUrl, animatedSpriteUrl, displayName } from "./pokemon.js";

// If the animated GIF is missing, swap to the still sprite (once, so it can't loop)
function showStillSprite(e, id) {
  const img = e.currentTarget;
  if (img.dataset.fellBack) return;
  img.dataset.fellBack = "true";
  img.src = spriteUrl(id);
}

// The API gives a nested tree (each Pokémon has an `evolves_to` list).
// Flatten it into stages: [[cyndaquil], [quilava], [typhlosion]].
// Branching families like Eevee end up with several Pokémon in one stage.
function flattenChain(chain) {
  const stages = [];
  function walk(node, depth) {
    const id = Number(node.species.url.split("/").filter(Boolean).pop());
    if (!stages[depth]) stages[depth] = [];
    stages[depth].push({ id, name: node.species.name });
    node.evolves_to.forEach((next) => walk(next, depth + 1));
  }
  walk(chain, 0);
  return stages;
}

export default function EvolutionChain({ url, currentId, onSelect }) {
  const [stages, setStages] = useState([]);

  // Depends on `url`, not on the Pokémon. Clicking Cyndaquil -> Quilava keeps
  // the same chain URL, so this effect does NOT run again: no wasted fetch.
  useEffect(() => {
    let ignore = false;

    async function loadChain() {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Couldn't load evolutions");
        const data = await response.json();
        if (!ignore) setStages(flattenChain(data.chain));
      } catch {
        if (!ignore) setStages([]);
      }
    }

    loadChain();
    return () => {
      ignore = true;
    };
  }, [url]);

  if (stages.length < 2) return null; // doesn't evolve, so show nothing

  return (
    <div className="evolutions">
      <h3>Evolution</h3>
      <div className="evolutions__row">
        {stages.map((stage, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="evolutions__arrow">→</span>}
            <div className="evolutions__stage">
              {stage.map((p) => (
                <button
                  key={p.id}
                  className={`evo ${p.id === currentId ? "evo--current" : ""}`}
                  onClick={() => onSelect(String(p.id))}
                  title={displayName(p.name)}
                >
                  <img
                    src={animatedSpriteUrl(p.id)}
                    alt={p.name}
                    onError={(e) => showStillSprite(e, p.id)}
                  />
                  <span>{displayName(p.name)}</span>
                </button>
              ))}
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
