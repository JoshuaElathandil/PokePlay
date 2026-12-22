import { useState, useEffect, useRef } from "react";
import {
  buildBattler, calculateDamage, hits, playerGoesFirst, chooseFoeMove, prettyName,
} from "./battle/engine.js";
import { effectiveness } from "./battle/typeChart.js";
import { TYPE_COLORS, battleSprites, stillSpriteUrl, formName } from "./pokemon.js";
import "./Battle.css";

const STEP_MS = 1000; // how long each message stays before the next one
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const titleCase = (text) => text.replace(/\b\w/g, (c) => c.toUpperCase());

// Turn a Team Builder member into what buildBattler needs.
// Mega/G-Max forms change stats and sprite; Dynamax and Gigantamax double HP, like the games.
function memberToBattler(member) {
  const special = member.mega ?? member.gmax ?? null;
  const unnamed = member.nickname.toLowerCase() === member.species.toLowerCase();
  return {
    species: String(member.pokemonId),
    form: String(special?.pokemonId ?? member.pokemonId),
    level: member.level,
    nickname: unnamed ? titleCase(formName(special?.name ?? member.species)) : member.nickname,
    hpMultiplier: member.gmax || member.dynamax ? 2 : 1,
  };
}

// ---------- Small display pieces ----------

function BattleSprite({ battler, back, anim }) {
  const sources = battleSprites(battler.spriteId, back);
  const classes = [
    "battler__sprite",
    battler.hp === 0 && "is-fainted",
    anim && `is-${anim}`,
  ].filter(Boolean).join(" ");

  return (
    <div className={`battler ${back ? "battler--player" : "battler--foe"} ${battler.giant ? "is-giant" : ""}`}>
      <img
        key={battler.spriteId} // a new Pokémon gets a fresh <img>, which replays the send-out animation
        className={classes}
        src={sources[0]}
        alt={battler.nickname}
        onError={(e) => {
          const img = e.currentTarget;
          const next = Number(img.dataset.attempt ?? 0) + 1;
          if (next < sources.length) {
            img.dataset.attempt = next;
            img.src = sources[next];
          }
        }}
      />
    </div>
  );
}

function InfoBox({ battler, team, side }) {
  const percent = (battler.hp / battler.maxHp) * 100;
  const color = percent > 50 ? "green" : percent > 20 ? "yellow" : "red";
  return (
    <div className={`info-box info-box--${side}`}>
      <div className="info-box__top">
        <strong>{battler.nickname}</strong>
        <span>Lv. {battler.level}</span>
      </div>
      <div className="hp">
        <span className="hp__label">HP</span>
        <div className="hp__bar">
          <div className={`hp__fill hp__fill--${color}`} style={{ width: `${percent}%` }} />
        </div>
      </div>
      <div className="info-box__bottom">
        <div className="balls" aria-label="Team status">
          {team.map((member, i) => (
            <span key={i} className={`ball ${member.hp === 0 ? "is-fainted" : ""}`} />
          ))}
        </div>
        {side === "player" && <span className="hp__numbers">{battler.hp}/{battler.maxHp}</span>}
      </div>
    </div>
  );
}

// ---------- The battle ----------

export default function Battle({ gym, team, alreadyEarned, onVictory, onExit }) {
  const [phase, setPhase] = useState("loading"); // loading | choose | busy | switch | won | lost | error
  const [battle, setBattle] = useState(null);    // { player: [...], foe: [...], p: active index, f: active index }
  const [log, setLog] = useState([]);
  const [anim, setAnim] = useState({});           // e.g. { player: "attack", foe: "hit" }
  const [showSwitch, setShowSwitch] = useState(false);
  const [attempt, setAttempt] = useState(0);      // bumped by "Try again" to rebuild the battle
  const [error, setError] = useState(null);
  const mounted = useRef(true);                   // so a turn that finishes after "Run" doesn't save a badge

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  // EFFECT: set up the battle. Builds both teams (stats + moves from PokéAPI) when the
  // battle opens, and again when "Try again" bumps `attempt`.
  useEffect(() => {
    let ignore = false;
    setPhase("loading");
    setLog([]);
    setAnim({});
    setShowSwitch(false);

    async function setup() {
      try {
        const [player, foe] = await Promise.all([
          Promise.all(team.map((member) => buildBattler(memberToBattler(member)))),
          Promise.all(gym.team.map((p) => buildBattler({ ...p, nickname: titleCase(formName(p.form)) }))),
        ]);
        if (ignore) return;
        setBattle({ player, foe, p: 0, f: 0 });
        setLog([
          `${gym.leader} wants to battle!`,
          `${gym.leader} sent out ${foe[0].nickname}!`,
          `Go! ${player[0].nickname}!`,
        ]);
        setPhase("choose");
      } catch (err) {
        if (!ignore) {
          setError(err.message);
          setPhase("error");
        }
      }
    }

    setup();
    return () => {
      ignore = true;
    };
  }, [gym, team, attempt]);

  // ---------- Playing out a turn ----------
  // A turn is a sequence of steps. We work on a copy of the battle (`b`), and after
  // each step show() puts a snapshot of it into state so React draws it, then pauses.

  async function show(b, message, animation = {}) {
    setBattle(structuredClone(b));
    if (message) setLog((lines) => [...lines, message]);
    setAnim(animation);
    await sleep(STEP_MS);
  }

  const active = (b, side) => (side === "player" ? b.player[b.p] : b.foe[b.f]);
  const label = (b, side) =>
    side === "player" ? active(b, "player").nickname : `${gym.leader}'s ${active(b, "foe").nickname}`;

  // One Pokémon attacks the other. Returns what happened, so the turn knows whether to carry on.
  async function attack(b, side, move) {
    const other = side === "player" ? "foe" : "player";
    const attacker = active(b, side);
    const defender = active(b, other);

    await show(b, `${label(b, side)} used ${prettyName(move.name)}!`, { [side]: "attack" });

    if (!hits(move)) {
      await show(b, "The attack missed!");
      return "continue";
    }

    const { damage, typeMultiplier, critical } = calculateDamage(attacker, defender, move);
    if (typeMultiplier === 0) {
      await show(b, `It doesn't affect ${label(b, other)}...`);
      return "continue";
    }

    defender.hp = Math.max(0, defender.hp - damage);
    const notes = [
      critical && "A critical hit!",
      typeMultiplier > 1 && "It's super effective!",
      typeMultiplier < 1 && "It's not very effective...",
    ].filter(Boolean);
    await show(b, notes.join(" ") || null, { [other]: "hit" });

    if (defender.hp > 0) return "continue";

    await show(b, `${label(b, other)} fainted!`, { [other]: "faint" });

    if (other === "foe") {
      const next = b.foe.findIndex((p) => p.hp > 0);
      if (next === -1) return "won";
      b.f = next;
      await show(b, `${gym.leader} sent out ${active(b, "foe").nickname}!`);
      return "foe-replaced"; // the new Pokémon doesn't get to move this turn
    }
    return b.player.some((p) => p.hp > 0) ? "player-fainted" : "lost";
  }

  // action is { type: "move", move } or { type: "switch", index }
  async function takeTurn(action) {
    setShowSwitch(false);
    setPhase("busy");
    const b = structuredClone(battle);
    let outcome = "continue";

    if (action.type === "switch") {
      // Switching uses up your turn, and the leader still attacks the Pokémon coming in
      await show(b, `Come back, ${active(b, "player").nickname}!`);
      b.p = action.index;
      await show(b, `Go! ${active(b, "player").nickname}!`);
      outcome = await attack(b, "foe", chooseFoeMove(active(b, "foe"), active(b, "player")));
    } else {
      const foeMove = chooseFoeMove(active(b, "foe"), active(b, "player"));
      const playerFirst = playerGoesFirst(active(b, "player"), action.move, active(b, "foe"), foeMove);
      const order = playerFirst
        ? [["player", action.move], ["foe", foeMove]]
        : [["foe", foeMove], ["player", action.move]];
      for (const [side, move] of order) {
        outcome = await attack(b, side, move);
        if (outcome !== "continue") break; // someone fainted, so the turn ends here
      }
    }

    if (!mounted.current) return; // the player ran away mid-turn

    if (outcome === "won") {
      await show(b, `You defeated ${gym.leader}!`);
      if (!alreadyEarned && mounted.current) {
        try {
          await onVictory(gym); // CREATE: POST the badge to JSON Server
        } catch {
          setLog((lines) => [...lines, "(Couldn't save the badge. Is JSON Server running?)"]);
        }
      }
      setPhase("won");
    } else if (outcome === "lost") {
      await show(b, "You have no Pokémon left that can fight... You blacked out!");
      setPhase("lost");
    } else if (outcome === "player-fainted") {
      setPhase("switch"); // you must pick who goes in next
    } else {
      setPhase("choose");
    }
  }

  // After one of yours faints: send in the next one (this doesn't use a turn)
  async function sendOut(index) {
    setPhase("busy");
    const b = structuredClone(battle);
    b.p = index;
    await show(b, `Go! ${active(b, "player").nickname}!`);
    setPhase("choose");
  }

  function tryAgain() {
    setBattle(null);
    setAttempt((a) => a + 1);
  }

  // ---------- Drawing it ----------

  if (phase === "error") {
    return (
      <section className="battle battle--message">
        <p className="status status--error">Couldn&apos;t start the battle: {error}</p>
        <button className="btn" onClick={tryAgain}>Try again</button>
        <button className="btn" onClick={onExit}>Back to gyms</button>
      </section>
    );
  }

  if (!battle) {
    return (
      <section className="battle battle--message">
        <div className="battle-loading" aria-hidden="true" />
        <p>Heading to the {gym.city} Gym… looking up everyone&apos;s moves</p>
      </section>
    );
  }

  const player = battle.player[battle.p];
  const foe = battle.foe[battle.f];
  const visibleLog = log.slice(-3);
  const canSwitch = battle.player.some((p, i) => i !== battle.p && p.hp > 0);
  const picking = phase === "switch" || (phase === "choose" && showSwitch);

  return (
    <section className="battle" style={{ "--gym-color": TYPE_COLORS[gym.type] }}>
      <header className="battle__header">
        <button className="btn" onClick={onExit} disabled={phase === "busy"}>
          {phase === "won" || phase === "lost" ? "← Back to gyms" : "🏃 Run"}
        </button>
        <h2>
          {gym.leader}
          <small>{gym.city} Gym · {gym.badge} Badge</small>
        </h2>
      </header>

      <div className="arena">
        <div className="arena__foe">
          <InfoBox battler={foe} team={battle.foe} side="foe" />
          <BattleSprite battler={foe} anim={anim.foe} />
        </div>
        <div className="arena__player">
          <BattleSprite battler={player} back anim={anim.player} />
          <InfoBox battler={player} team={battle.player} side="player" />
        </div>
      </div>

      <div className="battle__log" aria-live="polite">
        {visibleLog.map((line, i) => (
          <p key={log.length - visibleLog.length + i}>{line}</p>
        ))}
      </div>

      <div className="battle__controls">
        {phase === "won" && (
          <div className="result result--won">
            <p className="result__title">🏆 {alreadyEarned ? "Rematch won!" : `You earned the ${gym.badge} Badge!`}</p>
            <button className="btn btn--primary" onClick={onExit}>Back to gyms</button>
          </div>
        )}

        {phase === "lost" && (
          <div className="result">
            <p className="result__title">💫 {gym.leader} wins this time.</p>
            <button className="btn btn--primary" onClick={tryAgain}>Try again</button>
            <button className="btn" onClick={onExit}>Back to gyms</button>
          </div>
        )}

        {phase === "choose" && !showSwitch && (
          <>
            <div className="moves">
              {player.moves.map((move) => {
                const multiplier = effectiveness(move.type, foe.types);
                const hint = multiplier === 0 ? "No effect" : multiplier > 1 ? "Super effective" : multiplier < 1 ? "Not very effective" : "";
                return (
                  <button
                    key={move.name}
                    className="move"
                    style={{ "--move-color": TYPE_COLORS[move.type] }}
                    onClick={() => takeTurn({ type: "move", move })}
                  >
                    <span className="move__name">{prettyName(move.name)}</span>
                    <span className="move__info">
                      {move.type} · {move.power} power{move.accuracy ? ` · ${move.accuracy}%` : ""}
                    </span>
                    {hint && <span className="move__hint">{hint}</span>}
                  </button>
                );
              })}
            </div>
            <button className="btn switch-btn" onClick={() => setShowSwitch(true)} disabled={!canSwitch}>
              🔄 Switch Pokémon
            </button>
          </>
        )}

        {picking && (
          <div className="switch-panel">
            <p className="switch-panel__title">
              {phase === "switch" ? "Who will you send out next?" : "Switch to which Pokémon?"}
            </p>
            <div className="switch-panel__list">
              {battle.player.map((p, i) => (
                <button
                  key={i}
                  className="switch-option"
                  disabled={p.hp === 0 || i === battle.p}
                  onClick={() => (phase === "switch" ? sendOut(i) : takeTurn({ type: "switch", index: i }))}
                >
                  <img src={stillSpriteUrl(p.spriteId)} alt="" />
                  <span className="switch-option__name">{p.nickname}</span>
                  <span className="switch-option__hp">
                    {p.hp === 0 ? "Fainted" : `${p.hp}/${p.maxHp} HP`}
                  </span>
                </button>
              ))}
            </div>
            {phase === "choose" && (
              <button className="btn" onClick={() => setShowSwitch(false)}>Cancel</button>
            )}
          </div>
        )}

        {phase === "busy" && <p className="waiting">…</p>}
      </div>
    </section>
  );
}
