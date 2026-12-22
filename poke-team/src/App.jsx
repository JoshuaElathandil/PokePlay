import { useState, useEffect } from "react";
import { getTeam, addMember, updateMember, deleteMember } from "./api.js";
import { MAX_TEAM_SIZE } from "./pokemon.js";
import AddForm from "./AddForm.jsx";
import TeamCard from "./TeamCard.jsx";
import "./App.css";

export default function App() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // READ: load the team from the backend once, when the app first appears
  useEffect(() => {
    let ignore = false;

    async function loadTeam() {
      try {
        const data = await getTeam();
        if (!ignore) setTeam(data);
      } catch {
        if (!ignore) setError("Can't reach the backend. Is JSON Server running? (npm run server)");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadTeam();
    return () => {
      ignore = true;
    };
  }, []);

  // CREATE, UPDATE and DELETE happen when the user clicks something, so they live in
  // event handlers, not in useEffect. Each one tells the server first, then updates
  // React state to match what the server sent back.

  async function handleAdd(newMember) {
    const saved = await addMember(newMember); // includes the id JSON Server made up
    setTeam((t) => [...t, saved]);
  }

  async function handleUpdate(id, changes) {
    const updated = await updateMember(id, changes);
    setTeam((t) => t.map((m) => (m.id === id ? updated : m)));
  }

  async function handleDelete(id) {
    await deleteMember(id);
    setTeam((t) => t.filter((m) => m.id !== id));
  }

  const emptySlots = Math.max(0, MAX_TEAM_SIZE - team.length);
  // Game rules: one Mega Evolution at a time, and one Dynamax at a time
  // (Gigantamax is a special kind of Dynamax, so it shares that limit)
  const megaHolder = team.find((m) => m.mega);
  const dynamaxHolder = team.find((m) => m.gmax || m.dynamax);

  return (
    <main className="app">
      <header>
        <h1>Team Builder</h1>
        <p className="subtitle">
          {team.length}/{MAX_TEAM_SIZE} Pokémon · saved in <code>db.json</code> through JSON Server
        </p>
      </header>

      <AddForm onAdd={handleAdd} teamIsFull={team.length >= MAX_TEAM_SIZE || !!error} />

      {loading && <p className="status">Loading your team…</p>}
      {error && <p className="status status--error">{error}</p>}

      {!loading && !error && (
        <section className="team-grid">
          {team.map((member) => (
            <TeamCard
              key={member.id}
              member={member}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              megaBlocked={megaHolder !== undefined && megaHolder.id !== member.id}
              dynamaxBlocked={dynamaxHolder !== undefined && dynamaxHolder.id !== member.id}
            />
          ))}
          {Array.from({ length: emptySlots }, (_, i) => (
            <div key={`empty-${i}`} className="empty-slot">
              <div className="empty-slot__ball" />
              <span>Empty slot</span>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
