import { useEffect, useState } from "react";
import { getTeams, getTeamPlayers } from "../api";
import { Link } from "react-router-dom";


export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [players, setPlayers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getTeams()
      .then(setTeams)
      .catch((e) => setError(e.message));
  }, []);

  async function onSelectTeam(team) {
    setSelectedTeam(team);
    setError("");
    try {
      const roster = await getTeamPlayers(team.team_id);
      setPlayers(roster);
    } catch (e) {
      setError(e.message);
      setPlayers([]);
    }
  }

  return (
    <div style={{ padding: 20 }}>
      <h2>Teams</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div style={{ display: "flex", gap: 24, alignItems: "flex-start" }}>
        {/* Left: teams list */}
        <div style={{ minWidth: 260 }}>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {teams.map((t) => (
              <li key={t.team_id} style={{ marginBottom: 8 }}>
                <button onClick={() => onSelectTeam(t)} style={{ width: "100%" }}>
                  {t.team_location} {t.team_name}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: roster */}
        <div style={{ flex: 1 }}>
          {selectedTeam ? (
            <>
              <h3>
                Roster: {selectedTeam.team_location} {selectedTeam.team_name}
              </h3>

              {players.length === 0 ? (
                <p>No players found.</p>
              ) : (
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>#</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>First</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Last</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Pos</th>
                      <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {players.map((p) => (
                      <tr key={p.p_id}>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>{p.p_number}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>
  <Link to={`/players/${p.p_id}`}>{p.f_name}</Link>
</td>
<td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>
  <Link to={`/players/${p.p_id}`}>{p.l_name}</Link>
</td>

                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>{p.p_position}</td>
                        <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>{p.p_status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </>
          ) : (
            <p>Click a team to view its roster.</p>
          )}
        </div>
      </div>
    </div>
  );
}
