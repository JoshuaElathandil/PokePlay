import { useState, useEffect } from "react";
import { getFormOptions, lookUpPokemon } from "./api.js";
import { TYPE_COLORS, animatedSpriteUrl, stillSpriteUrl, displayName, formName } from "./pokemon.js";

const TRANSFORM_ANIMATION_MS = 1800;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Can it evolve right now? Level evolutions need the level; stone/trade/friendship ones are always allowed.
const isReady = (option, level) => option.minLevel === null || level >= option.minLevel;

// Try each image in turn until one loads: animated form -> still form -> animated base -> still base
function spriteFallbacks(formId, baseId) {
  const urls = [animatedSpriteUrl(formId), stillSpriteUrl(formId)];
  if (formId !== baseId) urls.push(animatedSpriteUrl(baseId), stillSpriteUrl(baseId));
  return urls;
}

// The words shown while each transformation's animation plays
const TRANSFORM_TEXT = {
  evolve: (name) => `What? ${name} is evolving!`,
  mega: (name) => `${name} is reacting to the Key Stone!`,
  gmax: (name) => `${name} is Gigantamaxing!`,
  dynamax: (name) => `${name} is Dynamaxing!`,
};

// Zacian, Zamazenta and Eternatus can't Dynamax in the games
const CANNOT_DYNAMAX = [888, 889, 890];

// Shows one team member. Handles the "U" (edit, level up, evolve, Mega, Gigantamax, Dynamax)
// and the "D" (release) in CRUD.
export default function TeamCard({ member, onUpdate, onDelete, megaBlocked, dynamaxBlocked }) {
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState(member.nickname);
  const [level, setLevel] = useState(member.level);
  const [busy, setBusy] = useState(false);
  const [evolutions, setEvolutions] = useState([]); // what it can evolve into
  const [megas, setMegas] = useState([]);           // which Mega forms it has
  const [gmaxes, setGmaxes] = useState([]);         // which Gigantamax forms it has
  const [picking, setPicking] = useState(null);     // null, "evolve", "mega" or "gmax": which choice list is open
  const [transforming, setTransforming] = useState(null); // same values: which animation is playing
  const [message, setMessage] = useState(null);     // "Congratulations!" banner

  // While Mega Evolved or Gigantamaxed, show that form's sprite and types instead
  const specialForm = member.mega ?? member.gmax ?? null;
  const shown = specialForm ?? { pokemonId: member.pokemonId, types: member.types };
  // Dynamax keeps the same form (just giant), so it isn't a specialForm, but it still blocks the other buttons
  const transformed = specialForm !== null || Boolean(member.dynamax);
  const color = TYPE_COLORS[shown.types[0]] ?? "#888";
  const locked = busy || transforming !== null;

  // EFFECT: look up evolutions and special forms whenever the species changes.
  // After Cyndaquil evolves, pokemonId changes, so this runs again and finds Typhlosion next.
  // Levelling up, renaming, Mega or Gigantamax don't change pokemonId, so those don't refetch.
  useEffect(() => {
    let ignore = false;
    getFormOptions(member.pokemonId)
      .then((options) => {
        if (ignore) return;
        setEvolutions(options.evolutions);
        setMegas(options.megas);
        setGmaxes(options.gmaxes);
      })
      .catch(() => {
        if (ignore) return;
        setEvolutions([]);
        setMegas([]);
        setGmaxes([]);
      });
    return () => {
      ignore = true;
    };
  }, [member.pokemonId]);

  // EFFECT: hide the congratulations banner after 3 seconds.
  // The cleanup cancels the timer if the card disappears first (e.g. released).
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  // Every change goes to the server first. The card only updates once the server says OK.
  async function run(action) {
    setBusy(true);
    try {
      await action();
    } catch (err) {
      alert(`Something went wrong: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  function startEditing() {
    setNickname(member.nickname);
    setLevel(member.level);
    setEditing(true);
  }

  function save(e) {
    e.preventDefault();
    const cleanLevel = Math.min(100, Math.max(1, Number(level) || 1));
    run(async () => {
      await onUpdate(member.id, { nickname: nickname.trim() || member.species, level: cleanLevel });
      setEditing(false);
    });
  }

  function levelUp() {
    run(() => onUpdate(member.id, { level: Math.min(member.level + 1, 100) }));
  }

  function release() {
    if (window.confirm(`Release ${member.nickname}? Bye bye ${member.nickname}!`)) {
      run(() => onDelete(member.id));
    }
  }

  function togglePicker(kind) {
    setPicking((p) => (p === kind ? null : kind));
  }

  // Plays the animation while fetching the new form, then saves the change with one PATCH
  async function transform(kind, formId, buildChanges, buildMessage) {
    setPicking(null);
    setTransforming(kind);
    try {
      const [form] = await Promise.all([lookUpPokemon(String(formId)), wait(TRANSFORM_ANIMATION_MS)]);
      await onUpdate(member.id, buildChanges(form));
      setMessage(buildMessage(form));
    } catch (err) {
      alert(`That didn't work: ${err.message}`);
    } finally {
      setTransforming(null);
    }
  }

  // ---- Evolution: permanent. Swaps species, sprite and types. ----

  function handleEvolveClick() {
    const ready = evolutions.filter((o) => isReady(o, member.level));
    if (ready.length === 1 && evolutions.length === 1) evolveInto(ready[0]);
    else togglePicker("evolve"); // several choices (Eevee!)
  }

  function evolveInto(option) {
    const oldName = member.nickname;
    // Like the games: a Pokémon without a nickname takes its new species name
    const hasNickname = member.nickname.toLowerCase() !== member.species.toLowerCase();
    transform(
      "evolve",
      option.id,
      (evolved) => ({
        pokemonId: evolved.pokemonId,
        species: evolved.species,
        types: evolved.types,
        nickname: hasNickname ? member.nickname : evolved.species,
      }),
      (evolved) => `${oldName} evolved into ${displayName(evolved.species)}!`
    );
  }

  // ---- Mega & Gigantamax: temporary. Each is stored in its own field ("mega" or "gmax"),
  // so the original Pokémon is untouched and Revert just sets the field back to null. ----

  function handleSpecialClick(field, options) {
    if (options.length === 1) becomeSpecialForm(field, options[0]);
    else togglePicker(field); // e.g. Mega Charizard X or Y
  }

  function becomeSpecialForm(field, option) {
    const verb = field === "mega" ? "Mega Evolved" : "Gigantamaxed";
    transform(
      field,
      option.id,
      (form) => ({ [field]: { pokemonId: form.pokemonId, name: form.species, types: form.types } }),
      (form) => `${member.nickname} ${verb} into ${formName(form.species)}!`
    );
  }

  // ---- Dynamax: temporary, and the form doesn't change, so just a flag: dynamax: true ----

  async function dynamax() {
    setPicking(null);
    setTransforming("dynamax");
    try {
      // No new form to fetch, so just save while the animation plays
      await Promise.all([onUpdate(member.id, { dynamax: true }), wait(TRANSFORM_ANIMATION_MS)]);
      setMessage(`${member.nickname} Dynamaxed!`);
    } catch (err) {
      alert(`That didn't work: ${err.message}`);
    } finally {
      setTransforming(null);
    }
  }

  function revert() {
    const field = member.mega ? "mega" : member.gmax ? "gmax" : "dynamax";
    run(() => onUpdate(member.id, { [field]: null }));
  }

  const canEvolveNow = evolutions.some((o) => isReady(o, member.level));
  // e.g. "Evolves at Lv. 14", used on the locked button
  const nextLevel = Math.min(...evolutions.map((o) => o.minLevel ?? Infinity));
  const fallbacks = spriteFallbacks(shown.pokemonId, member.pokemonId);

  const classes = [
    "team-card",
    busy && "is-busy",
    transforming && `is-transforming-${transforming}`,
    member.mega && "is-mega",
    member.gmax && "is-gmax",
    member.dynamax && "is-dynamax",
  ].filter(Boolean).join(" ");

  const canDynamax = !CANNOT_DYNAMAX.includes(member.pokemonId);

  // The choice list, shared by evolutions, Megas and Gigantamax forms
  function renderPicker() {
    if (picking === "evolve") {
      return evolutions.map((option) => {
        const ready = isReady(option, member.level);
        return (
          <button
            key={option.id}
            className="evolve-option"
            onClick={() => evolveInto(option)}
            disabled={!ready}
            title={ready ? `Evolve into ${displayName(option.name)}` : `Needs ${option.requirement}`}
          >
            <img src={stillSpriteUrl(option.id)} alt="" />
            <span className="evolve-option__name">{displayName(option.name)}</span>
            <span className="evolve-option__req">{option.requirement}</span>
          </button>
        );
      });
    }
    const options = picking === "mega" ? megas : gmaxes;
    return options.map((option) => (
      <button
        key={option.id}
        className="evolve-option evolve-option--wide"
        onClick={() => becomeSpecialForm(picking, option)}
      >
        <img
          src={stillSpriteUrl(option.id)}
          alt=""
          onError={(e) => (e.currentTarget.style.visibility = "hidden")}
        />
        <span className="evolve-option__name">{formName(option.name)}</span>
      </button>
    ));
  }

  return (
    <article className={classes} style={{ "--type-color": color }}>
      {message && <div className="evolve-banner">🎉 {message}</div>}
      {member.mega && <span className="form-badge form-badge--mega">MEGA</span>}
      {member.gmax && <span className="form-badge form-badge--gmax">G-MAX</span>}
      {member.dynamax && <span className="form-badge form-badge--gmax">DYNAMAX</span>}

      <div className="team-card__stage">
        <img
          key={shown.pokemonId} // new form = new <img>, so the pop-in animation replays
          src={fallbacks[0]}
          alt={member.species}
          onError={(e) => {
            // move on to the next image in the list; stop when we run out
            const img = e.currentTarget;
            const next = Number(img.dataset.attempt ?? 0) + 1;
            if (next < fallbacks.length) {
              img.dataset.attempt = next;
              img.src = fallbacks[next];
            }
          }}
        />
      </div>

      {transforming ? (
        <p className="evolving-text">{TRANSFORM_TEXT[transforming](member.nickname)}</p>
      ) : editing ? (
        <form className="edit-form" onSubmit={save}>
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            maxLength={16}
            aria-label="Nickname"
            autoFocus
          />
          <label>
            Lv.
            <input
              type="number"
              min="1"
              max="100"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Level"
            />
          </label>
          <div className="team-card__buttons">
            <button type="submit" className="btn btn--primary" disabled={busy}>Save</button>
            <button type="button" className="btn" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <h3 className="team-card__nickname">{member.nickname}</h3>
          <p className="team-card__species">
            {specialForm
              ? formName(specialForm.name)
              : `${member.dynamax ? "Dynamax " : ""}${displayName(member.species)}`}
            {/* key={level} remounts the badge on each level change, so its bounce animation replays */}
            <span key={member.level} className="level">Lv. {member.level}</span>
          </p>

          <div className="types">
            {shown.types.map((type) => (
              <span key={type} className="type" style={{ background: TYPE_COLORS[type] }}>
                {type}
              </span>
            ))}
          </div>

          <div className="form-buttons">
            {transformed ? (
              // In a special form: the only option is to change back
              <button className="btn btn--mega" onClick={revert} disabled={locked}>
                ↩ Revert
              </button>
            ) : (
              <>
                {evolutions.length > 0 && (
                  <button
                    className={`btn btn--evolve ${canEvolveNow ? "is-ready" : ""}`}
                    onClick={handleEvolveClick}
                    disabled={locked || (!canEvolveNow && evolutions.length === 1)}
                  >
                    {canEvolveNow ? "✨ Evolve" : `🔒 Lv. ${nextLevel}`}
                  </button>
                )}
                {megas.length > 0 && (
                  <button
                    className="btn btn--mega"
                    onClick={() => handleSpecialClick("mega", megas)}
                    disabled={locked || megaBlocked}
                    title={megaBlocked ? "Only one Mega Evolution per team" : "Mega Evolve!"}
                  >
                    {megaBlocked ? "🔒 Mega in use" : "🧬 Mega"}
                  </button>
                )}
                {/* Dynamax and Gigantamax share one limit: one per team, like one per battle in the games */}
                {canDynamax && (
                  <button
                    className="btn btn--gmax"
                    onClick={dynamax}
                    disabled={locked || dynamaxBlocked}
                    title={dynamaxBlocked ? "Only one Dynamax or Gigantamax per team" : "Dynamax!"}
                  >
                    {dynamaxBlocked ? "🔒 Dynamax in use" : "🔴 Dynamax"}
                  </button>
                )}
                {gmaxes.length > 0 && !dynamaxBlocked && (
                  <button
                    className="btn btn--gmax"
                    onClick={() => handleSpecialClick("gmax", gmaxes)}
                    disabled={locked}
                    title="Gigantamax!"
                  >
                    ☁️ G-Max
                  </button>
                )}
              </>
            )}
          </div>

          {picking && <div className="evolve-picker">{renderPicker()}</div>}

          <div className="team-card__buttons">
            <button className="btn" onClick={levelUp} disabled={locked || member.level >= 100} title="Level up">
              ⬆️ Lv
            </button>
            <button className="btn" onClick={startEditing} disabled={locked} title="Edit">
              ✏️ Edit
            </button>
            <button className="btn btn--danger" onClick={release} disabled={locked} title="Release">
              👋
            </button>
          </div>
        </>
      )}
    </article>
  );
}
