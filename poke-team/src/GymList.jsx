import { useState, useEffect } from "react";
import { REGIONS } from "./data/gyms.js";
import { getPokemon } from "./battle/engine.js";
import { TYPE_COLORS, stillSpriteUrl } from "./pokemon.js";
import "./Battle.css";

// One gym card. It needs Pokédex numbers to show sprites, but gyms.js only has names,
// so it looks them up when the card appears (PokéAPI calls are cached, so revisits are instant).
function GymCard({ gym, earned, canChallenge, onChallenge }) {
  const [spriteIds, setSpriteIds] = useState([]);

  useEffect(() => {
    let ignore = false;
    Promise.all(gym.team.map((p) => getPokemon(p.form).then((data) => data.id)))
      .then((ids) => {
        if (!ignore) setSpriteIds(ids);
      })
      .catch(() => {}); // sprites are decoration; the gym still works without them
    return () => {
      ignore = true;
    };
  }, [gym]);

  return (
    <article className={`gym-card ${earned ? "gym-card--earned" : ""}`} style={{ "--type-color": TYPE_COLORS[gym.type] }}>
      <div className="gym-card__badge" title={`${gym.badge} Badge`}>
        {earned ? "✔" : gym.number}
      </div>
      <h3>{gym.leader}</h3>
      <p className="gym-card__city">
        {gym.city} Gym · <span className="gym-card__type">{gym.type}</span>
      </p>
      <div className="gym-card__team">
        {spriteIds.map((id, i) => (
          <img key={i} src={stillSpriteUrl(id)} alt={gym.team[i].species} title={`${gym.team[i].species} Lv. ${gym.team[i].level}`} />
        ))}
      </div>
      <p className="gym-card__badge-name">{gym.badge} Badge</p>
      <button className="btn btn--primary" onClick={() => onChallenge(gym)} disabled={!canChallenge}>
        {earned ? "Rematch" : "Challenge"}
      </button>
    </article>
  );
}

export default function GymList({ badges, teamSize, onChallenge, onResetBadges }) {
  const [regionName, setRegionName] = useState(REGIONS[0].name);
  const region = REGIONS.find((r) => r.name === regionName);
  const earnedIds = new Set(badges.map((b) => b.gymId));
  const earnedHere = region.gyms.filter((g) => earnedIds.has(g.id)).length;

  return (
    <section className="gyms">
      <div className="region-tabs">
        {REGIONS.map((r) => {
          const won = r.gyms.filter((g) => earnedIds.has(g.id)).length;
          return (
            <button
              key={r.name}
              className={`region-tab ${r.name === regionName ? "is-active" : ""}`}
              onClick={() => setRegionName(r.name)}
            >
              {r.name} <span className="region-tab__count">{won}/8</span>
            </button>
          );
        })}
      </div>

      <div className="gyms__header">
        <p>
          <strong>{region.name}</strong> · {earnedHere}/8 badges · {badges.length} badges in total
        </p>
        {badges.length > 0 && (
          <button
            className="btn btn--danger"
            onClick={() => window.confirm("Throw away every badge?") && onResetBadges()}
          >
            Reset badges
          </button>
        )}
      </div>

      {teamSize === 0 && <p className="status status--error">Add at least one Pokémon to your team before challenging a gym.</p>}

      <div className="gym-grid">
        {region.gyms.map((gym) => (
          <GymCard
            key={gym.id}
            gym={gym}
            earned={earnedIds.has(gym.id)}
            canChallenge={teamSize > 0}
            onChallenge={onChallenge}
          />
        ))}
      </div>
    </section>
  );
}
