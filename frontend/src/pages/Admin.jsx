import { useState } from "react";
import {
  getAdminKey,
  setAdminKey,
  adminCreatePlayer,
  adminDeletePlayer,
  adminUpdatePlayer,
  adminCreateGame,
  adminDeleteGame,
adminUpsertBoxScore,
  adminDeleteBoxScore,
  adminUpdateGame,

} from "../api";


export default function Admin() {
  const [keyInput, setKeyInput] = useState(getAdminKey());
  const [msg, setMsg] = useState("");

  // CREATE PLAYER
  const [createForm, setCreateForm] = useState({
    p_id: "",
    f_name: "",
    l_name: "",
    p_number: "",
    p_position: "",
    p_status: "Active",
    team_id: "",
  });

  // UPDATE PLAYER
  const [updateId, setUpdateId] = useState("");
  const [updateForm, setUpdateForm] = useState({
    f_name: "",
    l_name: "",
    p_number: "",
    p_position: "",
    p_status: "Active",
    team_id: "",
  });

  // DELETE PLAYER
  const [deleteId, setDeleteId] = useState("");

  // CREATE GAME
const [gameForm, setGameForm] = useState({
  game_id: "",
  game_date: "",
  home_team_id: "",
  away_team_id: "",
  home_score: "",
  away_score: "",
});

// DELETE GAME
const [deleteGameId, setDeleteGameId] = useState("");

// UPSERT BOXSCORE
const [boxGameId, setBoxGameId] = useState("");
const [boxPlayerId, setBoxPlayerId] = useState("");

const [boxForm, setBoxForm] = useState({
  minutes_played: "",
  points: "",
  rebounds: "",
  assists: "",
  steals: "",
  turnovers: "",
  fouls: "",
  fg_made: "",
  fg_attempted: "",
  fg_pct: "",
  three_pt_made: "",
  three_pt_attempted: "",
  three_pt_pct: "",
  ft_made: "",
  ft_attempted: "",
  ft_pct: "",
});

// DELETE BOXSCORE
const [delBoxGameId, setDelBoxGameId] = useState("");
const [delBoxPlayerId, setDelBoxPlayerId] = useState("");

const [updateGameId, setUpdateGameId] = useState("");
const [updateGameForm, setUpdateGameForm] = useState({
  game_date: "",
  home_team_id: "",
  away_team_id: "",
  home_score: "",
  away_score: "",
});


  /* ------------------ HELPERS ------------------ */
  function saveKey() {
    setAdminKey(keyInput.trim());
    setMsg("✅ Admin key saved");
    setTimeout(() => setMsg(""), 1500);
  }

  /* ------------------ CREATE ------------------ */
  async function onCreatePlayer(e) {
    e.preventDefault();
    setMsg("");

    const payload = {
      p_id: Number(createForm.p_id),
      f_name: createForm.f_name.trim(),
      l_name: createForm.l_name.trim(),
      p_number: createForm.p_number === "" ? null : Number(createForm.p_number),
      p_position: createForm.p_position.trim() || null,
      p_status: createForm.p_status,
      team_id: Number(createForm.team_id),
    };

    try {
      await adminCreatePlayer(payload);
      setMsg("✅ Player created");
      setCreateForm({
        p_id: "",
        f_name: "",
        l_name: "",
        p_number: "",
        p_position: "",
        p_status: "Active",
        team_id: "",
      });
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  }

  /* ------------------ UPDATE ------------------ */
  async function onUpdatePlayer(e) {
    e.preventDefault();
    setMsg("");

    const payload = {
      f_name: updateForm.f_name.trim(),
      l_name: updateForm.l_name.trim(),
      p_number: updateForm.p_number === "" ? null : Number(updateForm.p_number),
      p_position: updateForm.p_position.trim() || null,
      p_status: updateForm.p_status,
      team_id: Number(updateForm.team_id),
    };

    try {
      await adminUpdatePlayer(Number(updateId), payload);
      setMsg("✅ Player updated");
      setUpdateId("");
      setUpdateForm({
        f_name: "",
        l_name: "",
        p_number: "",
        p_position: "",
        p_status: "Active",
        team_id: "",
      });
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  }

  /* ------------------ DELETE ------------------ */
  async function onDeletePlayer(e) {
    e.preventDefault();
    setMsg("");

    try {
      await adminDeletePlayer(Number(deleteId));
      setMsg("✅ Player deleted");
      setDeleteId("");
    } catch (err) {
      setMsg(`❌ ${err.message}`);
    }
  }

  async function onCreateGame(e) {
  e.preventDefault();
  setMsg("");

  const payload = {
    game_id: Number(gameForm.game_id),
    game_date: gameForm.game_date, // "YYYY-MM-DD"
    home_team_id: Number(gameForm.home_team_id),
    away_team_id: Number(gameForm.away_team_id),
    home_score: gameForm.home_score === "" ? null : Number(gameForm.home_score),
    away_score: gameForm.away_score === "" ? null : Number(gameForm.away_score),
  };

  try {
    await adminCreateGame(payload);
    setMsg("✅ Game created");
    setGameForm({
      game_id: "",
      game_date: "",
      home_team_id: "",
      away_team_id: "",
      home_score: "",
      away_score: "",
    });
  } catch (err) {
    setMsg(`❌ ${err.message}`);
  }
}

async function onDeleteGame(e) {
  e.preventDefault();
  setMsg("");

  try {
    await adminDeleteGame(Number(deleteGameId));
    setMsg("✅ Game deleted");
    setDeleteGameId("");
  } catch (err) {
    setMsg(`❌ ${err.message}`);
  }
}

async function onUpsertBoxScore(e) {
  e.preventDefault();
  setMsg("");

  const payload = {
    minutes_played: boxForm.minutes_played === "" ? null : Number(boxForm.minutes_played),
    points: boxForm.points === "" ? null : Number(boxForm.points),
    rebounds: boxForm.rebounds === "" ? null : Number(boxForm.rebounds),
    assists: boxForm.assists === "" ? null : Number(boxForm.assists),
    steals: boxForm.steals === "" ? null : Number(boxForm.steals),
    turnovers: boxForm.turnovers === "" ? null : Number(boxForm.turnovers),
    fouls: boxForm.fouls === "" ? null : Number(boxForm.fouls),

    fg_made: boxForm.fg_made === "" ? null : Number(boxForm.fg_made),
    fg_attempted: boxForm.fg_attempted === "" ? null : Number(boxForm.fg_attempted),
    fg_pct: boxForm.fg_pct === "" ? null : Number(boxForm.fg_pct),

    three_pt_made: boxForm.three_pt_made === "" ? null : Number(boxForm.three_pt_made),
    three_pt_attempted: boxForm.three_pt_attempted === "" ? null : Number(boxForm.three_pt_attempted),
    three_pt_pct: boxForm.three_pt_pct === "" ? null : Number(boxForm.three_pt_pct),

    ft_made: boxForm.ft_made === "" ? null : Number(boxForm.ft_made),
    ft_attempted: boxForm.ft_attempted === "" ? null : Number(boxForm.ft_attempted),
    ft_pct: boxForm.ft_pct === "" ? null : Number(boxForm.ft_pct),
  };

  try {
    await adminUpsertBoxScore(Number(boxGameId), Number(boxPlayerId), payload);
    setMsg("✅ BoxScore saved (insert/update)");
    setBoxForm({
      minutes_played: "",
      points: "",
      rebounds: "",
      assists: "",
      steals: "",
      turnovers: "",
      fouls: "",
      fg_made: "",
      fg_attempted: "",
      fg_pct: "",
      three_pt_made: "",
      three_pt_attempted: "",
      three_pt_pct: "",
      ft_made: "",
      ft_attempted: "",
      ft_pct: "",
    });
  } catch (err) {
    setMsg(`❌ ${err.message}`);
  }
}

async function onDeleteBoxScore(e) {
  e.preventDefault();
  setMsg("");

  try {
    await adminDeleteBoxScore(Number(delBoxGameId), Number(delBoxPlayerId));
    setMsg("✅ BoxScore row deleted");
    setDelBoxGameId("");
    setDelBoxPlayerId("");
  } catch (err) {
    setMsg(`❌ ${err.message}`);
  }
}

async function onUpdateGame(e) {
  e.preventDefault();
  setMsg("");

  const payload = {
    game_date: updateGameForm.game_date,
    home_team_id: Number(updateGameForm.home_team_id),
    away_team_id: Number(updateGameForm.away_team_id),
    home_score: updateGameForm.home_score === "" ? null : Number(updateGameForm.home_score),
    away_score: updateGameForm.away_score === "" ? null : Number(updateGameForm.away_score),
  };

  try {
    await adminUpdateGame(Number(updateGameId), payload);
    setMsg("✅ Game updated");
    setUpdateGameId("");
    setUpdateGameForm({
      game_date: "",
      home_team_id: "",
      away_team_id: "",
      home_score: "",
      away_score: "",
    });
  } catch (err) {
    setMsg(`❌ ${err.message}`);
  }
}




  /* ------------------ UI ------------------ */
  return (
    <div style={{ padding: 20 }}>
      <h2>Admin</h2>
      <h3 style={{ color: "red" }}>ADMIN PAGE LOADED</h3>

      {msg && <p>{msg}</p>}

      {/* ADMIN KEY */}
      <section style={{ marginBottom: 24, padding: 12, border: "1px solid #ddd" }}>
        <h3>Admin Key</h3>
        <input
          value={keyInput}
          onChange={(e) => setKeyInput(e.target.value)}
          placeholder="Enter admin key"
          style={{ width: 260, marginRight: 8 }}
        />
        <button onClick={saveKey}>Save Key</button>
      </section>

      {/* CREATE PLAYER */}
      <section style={{ marginBottom: 24, padding: 12, border: "1px solid #ddd" }}>
        <h3>Create Player</h3>
        <form onSubmit={onCreatePlayer} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
          <input placeholder="p_id" value={createForm.p_id}
            onChange={(e) => setCreateForm({ ...createForm, p_id: e.target.value })} required />
          <input placeholder="First name" value={createForm.f_name}
            onChange={(e) => setCreateForm({ ...createForm, f_name: e.target.value })} required />
          <input placeholder="Last name" value={createForm.l_name}
            onChange={(e) => setCreateForm({ ...createForm, l_name: e.target.value })} required />
          <input placeholder="team_id" value={createForm.team_id}
            onChange={(e) => setCreateForm({ ...createForm, team_id: e.target.value })} required />
          <input placeholder="Jersey #" value={createForm.p_number}
            onChange={(e) => setCreateForm({ ...createForm, p_number: e.target.value })} />
          <input placeholder="Position" value={createForm.p_position}
            onChange={(e) => setCreateForm({ ...createForm, p_position: e.target.value })} />
          <select value={createForm.p_status}
            onChange={(e) => setCreateForm({ ...createForm, p_status: e.target.value })}>
            <option>Active</option>
            <option>Inactive</option>
            <option>Injured</option>
          </select>
          <button type="submit">Create</button>
        </form>
      </section>

      {/* UPDATE PLAYER */}
      <section style={{ marginBottom: 24, padding: 12, border: "3px solid red" }}>
        <h3>Update Player</h3>
        <form onSubmit={onUpdatePlayer} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
          <input placeholder="p_id to update" value={updateId}
            onChange={(e) => setUpdateId(e.target.value)} required />
          <input placeholder="First name" value={updateForm.f_name}
            onChange={(e) => setUpdateForm({ ...updateForm, f_name: e.target.value })} required />
          <input placeholder="Last name" value={updateForm.l_name}
            onChange={(e) => setUpdateForm({ ...updateForm, l_name: e.target.value })} required />
          <input placeholder="team_id" value={updateForm.team_id}
            onChange={(e) => setUpdateForm({ ...updateForm, team_id: e.target.value })} required />
          <input placeholder="Jersey #" value={updateForm.p_number}
            onChange={(e) => setUpdateForm({ ...updateForm, p_number: e.target.value })} />
          <input placeholder="Position" value={updateForm.p_position}
            onChange={(e) => setUpdateForm({ ...updateForm, p_position: e.target.value })} />
          <select value={updateForm.p_status}
            onChange={(e) => setUpdateForm({ ...updateForm, p_status: e.target.value })}>
            <option>Active</option>
            <option>Inactive</option>
            <option>Injured</option>
          </select>
          <button type="submit">Update</button>
        </form>
      </section>

      {/* DELETE PLAYER */}
      <section style={{ padding: 12, border: "1px solid #ddd" }}>
        <h3>Delete Player</h3>
        <form onSubmit={onDeletePlayer} style={{ display: "flex", gap: 8 }}>
          <input placeholder="p_id" value={deleteId}
            onChange={(e) => setDeleteId(e.target.value)} required />
          <button type="submit">Delete</button>
        </form>
      </section>

    {/* Create Game */}
<section style={{ marginTop: 24, marginBottom: 24, padding: 12, border: "1px solid #ddd" }}>
  <h3>Create Game</h3>
  <form onSubmit={onCreateGame} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
    <input
      value={gameForm.game_id}
      onChange={(e) => setGameForm({ ...gameForm, game_id: e.target.value })}
      placeholder="game_id (int)"
      required
    />
    <input
      value={gameForm.game_date}
      onChange={(e) => setGameForm({ ...gameForm, game_date: e.target.value })}
      placeholder="game_date (YYYY-MM-DD)"
      required
    />
    <input
      value={gameForm.home_team_id}
      onChange={(e) => setGameForm({ ...gameForm, home_team_id: e.target.value })}
      placeholder="home_team_id (int)"
      required
    />
    <input
      value={gameForm.away_team_id}
      onChange={(e) => setGameForm({ ...gameForm, away_team_id: e.target.value })}
      placeholder="away_team_id (int)"
      required
    />
    <input
      value={gameForm.home_score}
      onChange={(e) => setGameForm({ ...gameForm, home_score: e.target.value })}
      placeholder="home_score (optional)"
    />
    <input
      value={gameForm.away_score}
      onChange={(e) => setGameForm({ ...gameForm, away_score: e.target.value })}
      placeholder="away_score (optional)"
    />
    <button type="submit">Create Game</button>
  </form>
</section>

{/* Update Game */}
<section style={{ marginBottom: 24, padding: 12, border: "1px solid #ddd" }}>
  <h3>Update Game</h3>
  <form onSubmit={onUpdateGame} style={{ display: "grid", gap: 8, maxWidth: 420 }}>
    <input
      value={updateGameId}
      onChange={(e) => setUpdateGameId(e.target.value)}
      placeholder="game_id to update"
      required
    />
    <input
      value={updateGameForm.game_date}
      onChange={(e) => setUpdateGameForm({ ...updateGameForm, game_date: e.target.value })}
      placeholder="game_date (YYYY-MM-DD)"
      required
    />
    <input
      value={updateGameForm.home_team_id}
      onChange={(e) => setUpdateGameForm({ ...updateGameForm, home_team_id: e.target.value })}
      placeholder="home_team_id"
      required
    />
    <input
      value={updateGameForm.away_team_id}
      onChange={(e) => setUpdateGameForm({ ...updateGameForm, away_team_id: e.target.value })}
      placeholder="away_team_id"
      required
    />
    <input
      value={updateGameForm.home_score}
      onChange={(e) => setUpdateGameForm({ ...updateGameForm, home_score: e.target.value })}
      placeholder="home_score (optional)"
    />
    <input
      value={updateGameForm.away_score}
      onChange={(e) => setUpdateGameForm({ ...updateGameForm, away_score: e.target.value })}
      placeholder="away_score (optional)"
    />
    <button type="submit">Update Game</button>
  </form>
</section>


{/* Delete Game */}
<section style={{ padding: 12, border: "1px solid #ddd" }}>
  <h3>Delete Game</h3>
  <form onSubmit={onDeleteGame} style={{ display: "flex", gap: 8, alignItems: "center" }}>
    <input
      value={deleteGameId}
      onChange={(e) => setDeleteGameId(e.target.value)}
      placeholder="game_id to delete"
      required
    />
    <button type="submit">Delete</button>
  </form>
  <p style={{ fontSize: 12, color: "#555" }}>
    Note: delete will fail if the game has BoxScore rows (FK constraint). Delete boxscore rows first.
  </p>
</section>

{/* Upsert BoxScore */}
<section style={{ marginTop: 24, marginBottom: 24, padding: 12, border: "1px solid #ddd" }}>
  <h3>Upsert BoxScore (Insert / Update)</h3>

  <form onSubmit={onUpsertBoxScore} style={{ display: "grid", gap: 8, maxWidth: 520 }}>
    <div style={{ display: "flex", gap: 8 }}>
      <input
        value={boxGameId}
        onChange={(e) => setBoxGameId(e.target.value)}
        placeholder="game_id"
        required
        style={{ flex: 1 }}
      />
      <input
        value={boxPlayerId}
        onChange={(e) => setBoxPlayerId(e.target.value)}
        placeholder="player_id"
        required
        style={{ flex: 1 }}
      />
    </div>

    <div style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr 1fr" }}>
      <input value={boxForm.minutes_played} onChange={(e) => setBoxForm({ ...boxForm, minutes_played: e.target.value })} placeholder="MIN" />
      <input value={boxForm.points} onChange={(e) => setBoxForm({ ...boxForm, points: e.target.value })} placeholder="PTS" />
      <input value={boxForm.rebounds} onChange={(e) => setBoxForm({ ...boxForm, rebounds: e.target.value })} placeholder="REB" />

      <input value={boxForm.assists} onChange={(e) => setBoxForm({ ...boxForm, assists: e.target.value })} placeholder="AST" />
      <input value={boxForm.steals} onChange={(e) => setBoxForm({ ...boxForm, steals: e.target.value })} placeholder="STL" />
      <input value={boxForm.turnovers} onChange={(e) => setBoxForm({ ...boxForm, turnovers: e.target.value })} placeholder="TOV" />

      <input value={boxForm.fouls} onChange={(e) => setBoxForm({ ...boxForm, fouls: e.target.value })} placeholder="PF" />
      <div />
      <div />
    </div>

    <h4 style={{ margin: "8px 0 0 0" }}>Shooting</h4>
    <div style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr 1fr" }}>
      <input value={boxForm.fg_made} onChange={(e) => setBoxForm({ ...boxForm, fg_made: e.target.value })} placeholder="FG Made" />
      <input value={boxForm.fg_attempted} onChange={(e) => setBoxForm({ ...boxForm, fg_attempted: e.target.value })} placeholder="FG Att" />
      <input value={boxForm.fg_pct} onChange={(e) => setBoxForm({ ...boxForm, fg_pct: e.target.value })} placeholder="FG%" />

      <input value={boxForm.three_pt_made} onChange={(e) => setBoxForm({ ...boxForm, three_pt_made: e.target.value })} placeholder="3PT Made" />
      <input value={boxForm.three_pt_attempted} onChange={(e) => setBoxForm({ ...boxForm, three_pt_attempted: e.target.value })} placeholder="3PT Att" />
      <input value={boxForm.three_pt_pct} onChange={(e) => setBoxForm({ ...boxForm, three_pt_pct: e.target.value })} placeholder="3PT%" />

      <input value={boxForm.ft_made} onChange={(e) => setBoxForm({ ...boxForm, ft_made: e.target.value })} placeholder="FT Made" />
      <input value={boxForm.ft_attempted} onChange={(e) => setBoxForm({ ...boxForm, ft_attempted: e.target.value })} placeholder="FT Att" />
      <input value={boxForm.ft_pct} onChange={(e) => setBoxForm({ ...boxForm, ft_pct: e.target.value })} placeholder="FT%" />
    </div>

    <button type="submit">Save BoxScore</button>
  </form>

  <p style={{ fontSize: 12, color: "#555" }}>
    Tip: This uses your backend <code>ON DUPLICATE KEY UPDATE</code>, so you can save the same player/game row multiple times.
  </p>
</section>

{/* Delete BoxScore */}
<section style={{ padding: 12, border: "1px solid #ddd" }}>
  <h3>Delete BoxScore Row</h3>
  <form onSubmit={onDeleteBoxScore} style={{ display: "flex", gap: 8, maxWidth: 520 }}>
    <input
      value={delBoxGameId}
      onChange={(e) => setDelBoxGameId(e.target.value)}
      placeholder="game_id"
      required
      style={{ flex: 1 }}
    />
    <input
      value={delBoxPlayerId}
      onChange={(e) => setDelBoxPlayerId(e.target.value)}
      placeholder="player_id"
      required
      style={{ flex: 1 }}
    />
    <button type="submit">Delete</button>
  </form>
</section>


    </div>
  );
}
