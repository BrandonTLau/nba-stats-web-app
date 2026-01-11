import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPlayerSeasonStats } from "../api";

export default function PlayerProfile() {
  const { playerId } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setError("");
    setData(null);

    getPlayerSeasonStats(playerId)
      .then((res) => setData(res))
      .catch((e) => setError(e.message));
  }, [playerId]);

  return (
    <div style={{ padding: 20 }}>
      <Link to="/teams">← Back to Teams</Link>

      <h2 style={{ marginTop: 12 }}>Player Profile</h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {!error && data && Object.keys(data).length === 0 && (
        <p>No season stats found for player_id {playerId}.</p>
      )}

      {data && Object.keys(data).length > 0 && (
        <>
          <h3 style={{ marginBottom: 4 }}>
            {data.f_name} {data.l_name} ({data.p_position})
          </h3>
          <p style={{ marginTop: 0 }}>Team: {data.team_name}</p>

          <h4>Per Game</h4>
          <ul>
            <li>PPG: {data.ppg}</li>
            <li>RPG: {data.rpg}</li>
            <li>APG: {data.apg}</li>
            <li>MPG: {data.mpg}</li>
            <li>FG%: {data.fg_pct}</li>
            <li>3PT%: {data.season_3pt_pct}</li>
            <li>FT%: {data.season_ft_pct}</li>
          </ul>

          <h4>Totals</h4>
          <ul>
            <li>Games Played: {data.games_played}</li>
            <li>Total Points: {data.total_points}</li>
            <li>Total Rebounds: {data.total_rebounds}</li>
            <li>Total Assists: {data.total_assists}</li>
            <li>Total Minutes: {data.total_minutes_played}</li>
            <li>FG Made/Att: {data.total_fg_made} / {data.total_fg_attempted}</li>
            <li>3PT Made/Att: {data.total_3pt_made} / {data.total_3pt_attempted}</li>
            <li>FT Made/Att: {data.total_ft_made} / {data.total_ft_attempted}</li>
          </ul>
        </>
      )}
    </div>
  );
}
