import { Link, Routes, Route, Navigate } from "react-router-dom";

import Teams from "./pages/Teams";
import Games from "./pages/Games";
import Standings from "./pages/Standings";
import Admin from "./pages/Admin";
import PlayerProfile from "./pages/PlayerProfile";

function Nav() {
  const linkStyle = { marginRight: 16 };

  return (
    <nav style={{ padding: 20, borderBottom: "1px solid #ddd" }}>
      <Link style={linkStyle} to="/teams">Teams</Link>
      <Link style={linkStyle} to="/games">Games</Link>
      <Link style={linkStyle} to="/standings">Standings</Link>
      <Link style={linkStyle} to="/admin">Admin</Link>
    </nav>
  );
}

export default function App() {
  return (
    <div>
      <h1 style={{ padding: "20px 20px 0 20px", margin: 0 }}>
        NBA Database
      </h1>

      <Nav />

      <Routes>
        {/* Default route */}
        <Route path="/" element={<Navigate to="/teams" replace />} />

        {/* Main pages */}
        <Route path="/teams" element={<Teams />} />
        <Route path="/games" element={<Games />} />
        <Route path="/standings" element={<Standings />} />
        <Route path="/admin" element={<Admin />} />

        {/* Player profile */}
        <Route path="/players/:playerId" element={<PlayerProfile />} />

        {/* Fallback */}
        <Route path="*" element={<p style={{ padding: 20 }}>Page not found</p>} />
      </Routes>
    </div>
  );
}
