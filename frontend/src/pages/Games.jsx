import { useEffect, useState } from "react";
import { getGames, getGameBoxScore } from "../api";

export default function Games() {
  const [games, setGames] = useState([]);
  const [selectedGame, setSelectedGame] = useState(null);
  const [box, setBox] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getGames()
      .then(setGames)
      .catch((e) => setError(e.message));
  }, []);

  async function onSelectGame(g) {
    setSelectedGame(g);
    setError("");
    try {
      const rows = await getGameBoxScore(g.game_id);
      setBox(rows);
    } catch (e) {
      setError(e.message);
      setBox([]);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Games</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
        {/* Left: games list */}
        <div style={{ minWidth: 360 }}>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {games.map((g) => (
              <li key={g.game_id} style={{ marginBottom: 8 }}>
                <button onClick={() => onSelectGame(g)} style={{ width: "100%" }}>
                  {g.game_date} — {g.home_team} {g.home_score} vs {g.away_team} {g.away_score}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: box score */}
        <div style={{ flex: 1 }}>
          {selectedGame ? (
            <>
              <h3>
                Box Score — Game {selectedGame.game_id} ({selectedGame.game_date})
              </h3>
              <p style={{ marginTop: 0 }}>
                {selectedGame.home_team} vs {selectedGame.away_team}
              </p>

              {box.length === 0 ? (
                <p>No box score rows found.</p>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Player</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Pos</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>MIN</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>PTS</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>REB</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>AST</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>STL</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>TOV</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>PF</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>FG</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>3PT</th>
                      <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>FT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {box.map((r) => (
                      <tr key={`${r.game_id}-${r.player_id}`}>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>
                          {r.f_name} {r.l_name}
                        </td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>{r.p_position}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.minutes_played}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.points}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.rebounds}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.assists}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.steals}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.turnovers}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.fouls}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>
                          {r.fg_made}-{r.fg_attempted}
                        </td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>
                          {r.three_pt_made}-{r.three_pt_attempted}
                        </td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>
                          {r.ft_made}-{r.ft_attempted}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          ) : (
            <p>Click a game to view its box score.</p>
          )}
        </div>
      </div>
    </div>
  );
}
