import { useState } from "react";
import { lookUpPokemon } from "./api.js";

// The "C" in CRUD. It checks the name with PokéAPI, then hands the new member to App.
export default function AddForm({ onAdd, teamIsFull }) {
  const [species, setSpecies] = useState("");
  const [nickname, setNickname] = useState("");
  const [level, setLevel] = useState(5);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!species.trim()) return;

    setBusy(true);
    setError(null);
    try {
      const found = await lookUpPokemon(species);
      await onAdd({
        ...found,
        nickname: nickname.trim() || found.species,
        level: Number(level),
      });
      // Clear the form for the next one
      setSpecies("");
      setNickname("");
      setLevel(5);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <h2>Catch a Pokémon</h2>

      <div className="add-form__fields">
        <label>
          Pokémon
          <input
            value={species}
            onChange={(e) => setSpecies(e.target.value)}
            placeholder="e.g. eevee"
            disabled={teamIsFull}
          />
        </label>
        <label>
          Nickname
          <input
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="optional"
            maxLength={16}
            disabled={teamIsFull}
          />
        </label>
        <label className="add-form__level">
          Level
          <input
            type="number"
            min="1"
            max="100"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            disabled={teamIsFull}
          />
        </label>
      </div>

      <button type="submit" className="btn btn--primary" disabled={busy || teamIsFull}>
        {teamIsFull ? "Team is full (6/6)" : busy ? "Throwing Poké Ball…" : "Add to team"}
      </button>

      {error && <p className="form-error">{error}</p>}
    </form>
  );
}
