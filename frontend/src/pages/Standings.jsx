import { useEffect, useState } from "react";
import { getStandings } from "../api";

export default function Standings() {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");

  useEffect(() => {
    getStandings()
      .then(setRows)
      .catch((e) => setErr(e.message));
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h2>Standings</h2>
      {err && <p style={{ color: "red" }}>{err}</p>}

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Team</th>
            <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>W</th>
            <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>L</th>
            <th style={{ textAlign: "right", borderBottom: "1px solid #ddd", padding: 8 }}>Win%</th>
            <th style={{ textAlign: "left", borderBottom: "1px solid #ddd", padding: 8 }}>Record</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.team_id}>
              <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>
                {r.team_location} {r.team_name}
              </td>
              <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.wins}</td>
              <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.losses}</td>
              <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8, textAlign: "right" }}>{r.win_pct}</td>
              <td style={{ borderBottom: "1px solid #f0f0f0", padding: 8 }}>{r.season_record}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
