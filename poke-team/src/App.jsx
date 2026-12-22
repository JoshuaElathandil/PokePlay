import { useState, useEffect } from "react";
import {
  getTeam, addMember, updateMember, deleteMember, getBadges, addBadge, deleteBadge,
} from "./api.js";
import { MAX_TEAM_SIZE } from "./pokemon.js";
import AddForm from "./AddForm.jsx";
import TeamCard from "./TeamCard.jsx";
import GymList from "./GymList.jsx";
import Battle from "./Battle.jsx";
import "./App.css";

export default function App() {
  const [team, setTeam] = useState([]);
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [view, setView] = useState("team");          // "team" or "gyms"
  const [battleGym, setBattleGym] = useState(null);  // the gym being battled, or null

  // READ: load the team and badges from the backend once, when the app first appears.
  // Promise.all sends both requests at the same time instead of one after the other.
  useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [teamData, badgeData] = await Promise.all([getTeam(), getBadges()]);
        if (ignore) return;
        setTeam(teamData);
        setBadges(badgeData);
      } catch {
        if (!ignore) setError("Can't reach the backend. Is JSON Server running? (npm run server)");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadData();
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

  // CREATE a badge when a gym is beaten for the first time
  async function handleVictory(gym) {
    const saved = await addBadge({
      gymId: gym.id,
      badge: gym.badge,
      leader: gym.leader,
      region: gym.region,
      earnedAt: new Date().toISOString(),
    });
    setBadges((b) => [...b, saved]);
  }

  // DELETE every badge (one request per badge, all sent at once)
  async function handleResetBadges() {
    await Promise.all(badges.map((b) => deleteBadge(b.id)));
    setBadges([]);
  }

  const emptySlots = Math.max(0, MAX_TEAM_SIZE - team.length);
  // Game rules: one Mega Evolution at a time, and one Dynamax at a time
  // (Gigantamax is a special kind of Dynamax, so it shares that limit)
  const megaHolder = team.find((m) => m.mega);
  const dynamaxHolder = team.find((m) => m.gmax || m.dynamax);

  // During a battle, the battle takes over the whole page
  if (battleGym) {
    return (
      <main className="app">
        <Battle
          gym={battleGym}
          team={team}
          alreadyEarned={badges.some((b) => b.gymId === battleGym.id)}
          onVictory={handleVictory}
          onExit={() => setBattleGym(null)}
        />
      </main>
    );
  }

  return (
    <main className="app">
      <header>
        <h1>Team Builder</h1>
        <p className="subtitle">
          {team.length}/{MAX_TEAM_SIZE} Pokémon · {badges.length} badges · saved in <code>db.json</code> through JSON Server
        </p>
      </header>

      <nav className="tabs">
        <button className={`tab ${view === "team" ? "is-active" : ""}`} onClick={() => setView("team")}>
          🎒 Team
        </button>
        <button className={`tab ${view === "gyms" ? "is-active" : ""}`} onClick={() => setView("gyms")}>
          🏟️ Gyms
        </button>
      </nav>

      {loading && <p className="status">Loading your team…</p>}
      {error && <p className="status status--error">{error}</p>}

      {!loading && !error && view === "team" && (
        <>
          <AddForm onAdd={handleAdd} teamIsFull={team.length >= MAX_TEAM_SIZE} />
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
        </>
      )}

      {!loading && !error && view === "gyms" && (
        <GymList
          badges={badges}
          teamSize={team.length}
          onChallenge={setBattleGym}
          onResetBadges={handleResetBadges}
        />
      )}
    </main>
  );
}
