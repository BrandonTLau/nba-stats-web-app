const API_BASE = "http://localhost:5000";

async function apiGet(path) {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export function getTeams() {
  return apiGet("/teams");
}

export function getTeamPlayers(teamId) {
  return apiGet(`/teams/${teamId}/players`);
}

export function getGames() {
  return apiGet("/games");
}

export function getGameBoxScore(gameId) {
  return apiGet(`/games/${gameId}/boxscore`);
}

export function setAdminKey(key) {
  localStorage.setItem("adminKey", key);
}

export function getAdminKey() {
  return localStorage.getItem("adminKey") || "";
}

async function adminRequest(path, options = {}) {
  const key = getAdminKey();
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Admin-Key": key,
      ...(options.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed: ${res.status}`);
  }
  return data;
}

export function adminCreatePlayer(payload) {
  return adminRequest("/admin/players", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminDeletePlayer(pId) {
  return adminRequest(`/admin/players/${pId}`, {
    method: "DELETE",
  });
}

export function adminUpdatePlayer(pId, payload) {
  return adminRequest(`/admin/players/${pId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function adminCreateGame(payload) {
  return adminRequest("/admin/games", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function adminDeleteGame(gameId) {
  return adminRequest(`/admin/games/${gameId}`, {
    method: "DELETE",
  });
}

export function adminUpsertBoxScore(gameId, playerId, payload) {
  return adminRequest(`/admin/games/${gameId}/boxscore/${playerId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function adminDeleteBoxScore(gameId, playerId) {
  return adminRequest(`/admin/games/${gameId}/boxscore/${playerId}`, {
    method: "DELETE",
  });
}

export function getPlayerSeasonStats(playerId) {
  return apiGet(`/players/${playerId}/season-stats`);
}

export function adminUpdateGame(gameId, payload) {
  return adminRequest(`/admin/games/${gameId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function getStandings() {
  return apiGet("/standings");
}

export function adminUpsertStandings(teamId, payload) {
  return adminRequest(`/admin/standings/${teamId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function adminDeleteStandings(teamId) {
  return adminRequest(`/admin/standings/${teamId}`, {
    method: "DELETE",
  });
}
