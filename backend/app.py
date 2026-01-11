# backend/app.py
import os
from dotenv import load_dotenv

from flask import Flask, jsonify, request, abort
from flask_cors import CORS
import mysql.connector
from mysql.connector import Error as MySQLError

from db import get_conn

load_dotenv()

app = Flask(__name__)
CORS(app)

# ----------------------------
# Helpers
# ----------------------------
def require_admin():
    """Very simple admin protection via header API key."""
    expected = os.getenv("ADMIN_API_KEY")
    provided = request.headers.get("X-Admin-Key")
    if not expected:
        abort(500, description="ADMIN_API_KEY is not set in .env")
    if not provided or provided != expected:
        abort(401, description="Admin key required (X-Admin-Key)")

def get_json_or_400():
    data = request.get_json(silent=True)
    if data is None:
        abort(400, description="Expected JSON body")
    return data

def close_quietly(cur=None, conn=None):
    try:
        if cur is not None:
            cur.close()
    except Exception:
        pass
    try:
        if conn is not None:
            conn.close()
    except Exception:
        pass

# ----------------------------
# Error handlers (nice JSON)
# ----------------------------
@app.errorhandler(400)
@app.errorhandler(401)
@app.errorhandler(404)
@app.errorhandler(500)
def handle_error(e):
    code = getattr(e, "code", 500)
    return jsonify({"ok": False, "error": str(e)}), code

# ----------------------------
# READ endpoints (public)
# ----------------------------
@app.get("/health")
def health():
    return {"ok": True}

@app.get("/teams")
def teams():
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor(dictionary=True)
        cur.execute("SELECT team_id, team_location, team_name FROM Teams ORDER BY team_name;")
        return jsonify(cur.fetchall())
    finally:
        close_quietly(cur, conn)

@app.get("/teams/<int:team_id>/players")
def team_players(team_id: int):
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor(dictionary=True)
        cur.execute(
            """
            SELECT p_id, f_name, l_name, p_number, p_position, p_status, team_id
            FROM Players
            WHERE team_id = %s
            ORDER BY l_name, f_name;
            """,
            (team_id,),
        )
        return jsonify(cur.fetchall())
    finally:
        close_quietly(cur, conn)

@app.get("/games")
def games():
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor(dictionary=True)
        cur.execute(
            """
            SELECT
              g.game_id,
              g.game_date,
              g.home_score,
              g.away_score,
              g.home_team_id,
              g.away_team_id,
              ht.team_name AS home_team,
              at.team_name AS away_team
            FROM Games g
            JOIN Teams ht ON ht.team_id = g.home_team_id
            JOIN Teams at ON at.team_id = g.away_team_id
            ORDER BY g.game_date DESC, g.game_id DESC;
            """
        )
        return jsonify(cur.fetchall())
    finally:
        close_quietly(cur, conn)

@app.get("/games/<int:game_id>/boxscore")
def game_boxscore(game_id: int):
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor(dictionary=True)
        cur.execute(
            """
            SELECT
              b.game_id,
              b.player_id,
              p.f_name,
              p.l_name,
              p.p_position,
              b.minutes_played,
              b.points,
              b.rebounds,
              b.assists,
              b.steals,
              b.turnovers,
              b.fouls,
              b.fg_made,
              b.fg_attempted,
              b.fg_pct,
              b.three_pt_made,
              b.three_pt_attempted,
              b.three_pt_pct,
              b.ft_made,
              b.ft_attempted,
              b.ft_pct
            FROM BoxScore b
            JOIN Players p ON p.p_id = b.player_id
            WHERE b.game_id = %s
            ORDER BY b.points DESC, b.minutes_played DESC;
            """,
            (game_id,),
        )
        return jsonify(cur.fetchall())
    finally:
        close_quietly(cur, conn)

@app.get("/players/<int:player_id>/season-stats")
def player_season_stats(player_id: int):
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor(dictionary=True)
        cur.execute(
            """
            SELECT
              p.p_id,
              p.f_name,
              p.l_name,
              p.p_position,
              p.p_status,
              t.team_id,
              t.team_name,
              s.*
            FROM Player_Season_Stats s
            JOIN Players p ON p.p_id = s.player_id
            JOIN Teams t ON t.team_id = p.team_id
            WHERE s.player_id = %s;
            """,
            (player_id,),
        )
        row = cur.fetchone()
        return jsonify(row or {})
    finally:
        close_quietly(cur, conn)

# ----------------------------
# ADMIN endpoints (CRUD)
# All admin routes require header: X-Admin-Key: <ADMIN_API_KEY>
# ----------------------------

# ---- Players CRUD ----
@app.post("/admin/players")
def admin_create_player():
    require_admin()
    d = get_json_or_400()

    required = ["p_id", "f_name", "l_name", "team_id"]
    for k in required:
        if k not in d:
            abort(400, description=f"Missing required field: {k}")

    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO Players (p_id, f_name, l_name, p_number, p_position, p_status, team_id)
            VALUES (%s,%s,%s,%s,%s,%s,%s);
            """,
            (
                d["p_id"],
                d["f_name"],
                d["l_name"],
                d.get("p_number"),
                d.get("p_position"),
                d.get("p_status"),
                d["team_id"],
            ),
        )
        conn.commit()
        return jsonify({"ok": True}), 201
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

@app.put("/admin/players/<int:p_id>")
def admin_update_player(p_id: int):
    require_admin()
    d = get_json_or_400()

    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(
            """
            UPDATE Players
            SET f_name=%s, l_name=%s, p_number=%s, p_position=%s, p_status=%s, team_id=%s
            WHERE p_id=%s;
            """,
            (
                d.get("f_name"),
                d.get("l_name"),
                d.get("p_number"),
                d.get("p_position"),
                d.get("p_status"),
                d.get("team_id"),
                p_id,
            ),
        )
        conn.commit()
        if cur.rowcount == 0:
            abort(404, description="Player not found")
        return jsonify({"ok": True})
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

@app.delete("/admin/players/<int:p_id>")
def admin_delete_player(p_id: int):
    require_admin()
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("DELETE FROM Players WHERE p_id=%s;", (p_id,))
        conn.commit()
        if cur.rowcount == 0:
            abort(404, description="Player not found")
        return jsonify({"ok": True})
    except MySQLError as e:
        # Will fail if player is referenced by BoxScore/SeasonStats (FK constraint)
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

# ---- Games CRUD ----
@app.post("/admin/games")
def admin_create_game():
    require_admin()
    d = get_json_or_400()

    required = ["game_id", "game_date", "home_team_id", "away_team_id"]
    for k in required:
        if k not in d:
            abort(400, description=f"Missing required field: {k}")

    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO Games (game_id, game_date, home_score, away_score, home_team_id, away_team_id)
            VALUES (%s,%s,%s,%s,%s,%s);
            """,
            (
                d["game_id"],
                d["game_date"],  # "YYYY-MM-DD"
                d.get("home_score"),
                d.get("away_score"),
                d["home_team_id"],
                d["away_team_id"],
            ),
        )
        conn.commit()
        return jsonify({"ok": True}), 201
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

@app.put("/admin/games/<int:game_id>")
def admin_update_game(game_id: int):
    require_admin()
    d = get_json_or_400()

    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(
            """
            UPDATE Games
            SET game_date=%s,
                home_score=%s,
                away_score=%s,
                home_team_id=%s,
                away_team_id=%s
            WHERE game_id=%s;
            """,
            (
                d.get("game_date"),
                d.get("home_score"),
                d.get("away_score"),
                d.get("home_team_id"),
                d.get("away_team_id"),
                game_id,
            ),
        )
        conn.commit()
        if cur.rowcount == 0:
            abort(404, description="Game not found")
        return jsonify({"ok": True})
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

@app.delete("/admin/games/<int:game_id>")
def admin_delete_game(game_id: int):
    require_admin()
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("DELETE FROM Games WHERE game_id=%s;", (game_id,))
        conn.commit()
        if cur.rowcount == 0:
            abort(404, description="Game not found")
        return jsonify({"ok": True})
    except MySQLError as e:
        # Will fail if referenced by BoxScore (FK constraint) unless BoxScore rows removed first
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

# ---- BoxScore "upsert" + delete ----
@app.put("/admin/games/<int:game_id>/boxscore/<int:player_id>")
def admin_upsert_boxscore(game_id: int, player_id: int):
    require_admin()
    d = get_json_or_400()

    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO BoxScore (
              game_id, player_id,
              minutes_played, points, rebounds, assists, steals, turnovers, fouls,
              fg_made, fg_attempted, fg_pct,
              three_pt_made, three_pt_attempted, three_pt_pct,
              ft_made, ft_attempted, ft_pct
            )
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            ON DUPLICATE KEY UPDATE
              minutes_played=VALUES(minutes_played),
              points=VALUES(points),
              rebounds=VALUES(rebounds),
              assists=VALUES(assists),
              steals=VALUES(steals),
              turnovers=VALUES(turnovers),
              fouls=VALUES(fouls),
              fg_made=VALUES(fg_made),
              fg_attempted=VALUES(fg_attempted),
              fg_pct=VALUES(fg_pct),
              three_pt_made=VALUES(three_pt_made),
              three_pt_attempted=VALUES(three_pt_attempted),
              three_pt_pct=VALUES(three_pt_pct),
              ft_made=VALUES(ft_made),
              ft_attempted=VALUES(ft_attempted),
              ft_pct=VALUES(ft_pct);
            """,
            (
                game_id,
                player_id,
                d.get("minutes_played"),
                d.get("points"),
                d.get("rebounds"),
                d.get("assists"),
                d.get("steals"),
                d.get("turnovers"),
                d.get("fouls"),
                d.get("fg_made"),
                d.get("fg_attempted"),
                d.get("fg_pct"),
                d.get("three_pt_made"),
                d.get("three_pt_attempted"),
                d.get("three_pt_pct"),
                d.get("ft_made"),
                d.get("ft_attempted"),
                d.get("ft_pct"),
            ),
        )
        conn.commit()
        return jsonify({"ok": True})
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

@app.delete("/admin/games/<int:game_id>/boxscore/<int:player_id>")
def admin_delete_boxscore(game_id: int, player_id: int):
    require_admin()
    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()
        cur.execute("DELETE FROM BoxScore WHERE game_id=%s AND player_id=%s;", (game_id, player_id))
        conn.commit()
        if cur.rowcount == 0:
            abort(404, description="BoxScore row not found")
        return jsonify({"ok": True})
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

# ---- Season stats upsert (optional but handy) ----
@app.put("/admin/players/<int:player_id>/season-stats")
def admin_upsert_season_stats(player_id: int):
    require_admin()
    d = get_json_or_400()

    # This assumes your Player_Season_Stats table matches what you recreated.
    # If you change that table, update this list.
    cols = [
        "games_played", "total_minutes_played", "mpg",
        "total_points", "ppg",
        "total_rebounds", "rpg",
        "total_assists", "apg",
        "total_turnovers", "tpg",
        "total_steals", "spg",
        "total_blocks", "bpg",
        "total_personal_fouls", "fpg",
        "total_fg_made", "total_fg_attempted", "fg_pct",
        "total_3pt_made", "total_3pt_attempted", "season_3pt_pct",
        "total_ft_made", "total_ft_attempted", "season_ft_pct",
    ]

    values = [d.get(c) for c in cols]

    conn = cur = None
    try:
        conn = get_conn()
        cur = conn.cursor()

        placeholders = ",".join(["%s"] * (len(cols) + 1))
        col_list = ",".join(["player_id"] + cols)
        updates = ",".join([f"{c}=VALUES({c})" for c in cols])

        cur.execute(
            f"""
            INSERT INTO Player_Season_Stats ({col_list})
            VALUES ({placeholders})
            ON DUPLICATE KEY UPDATE {updates};
            """,
            [player_id] + values,
        )

        conn.commit()
        return jsonify({"ok": True})
    except MySQLError as e:
        abort(400, description=str(e))
    finally:
        close_quietly(cur, conn)

@app.get("/standings")
def standings():
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT
          s.team_id,
          t.team_location,
          t.team_name,
          s.wins, s.losses,
          s.win_pct,
          s.season_record,
          s.home_record, s.away_record,
          s.conference_record, s.division_record
        FROM Standings s
        JOIN Teams t ON t.team_id = s.team_id
        ORDER BY s.win_pct DESC, s.wins DESC;
    """)
    rows = cur.fetchall()
    cur.close(); conn.close()
    return jsonify(rows)

@app.put("/admin/standings/<int:team_id>")
def admin_upsert_standings(team_id: int):
    require_admin()
    d = request.get_json(force=True)

    wins = int(d.get("wins", 0))
    losses = int(d.get("losses", 0))
    total = wins + losses
    win_pct = round((wins / total), 3) if total > 0 else 0.000
    season_record = f"{wins}-{losses}"

    conn = get_conn()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO Standings (
          team_id, wins, losses,
          home_record, away_record, conference_record, division_record,
          win_pct, season_record
        )
        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s)
        ON DUPLICATE KEY UPDATE
          wins=VALUES(wins),
          losses=VALUES(losses),
          home_record=VALUES(home_record),
          away_record=VALUES(away_record),
          conference_record=VALUES(conference_record),
          division_record=VALUES(division_record),
          win_pct=VALUES(win_pct),
          season_record=VALUES(season_record);
    """, (
        team_id,
        wins, losses,
        d.get("home_record"),
        d.get("away_record"),
        d.get("conference_record"),
        d.get("division_record"),
        win_pct,
        season_record
    ))
    conn.commit()
    cur.close(); conn.close()
    return {"ok": True, "win_pct": win_pct, "season_record": season_record}

@app.delete("/admin/standings/<int:team_id>")
def admin_delete_standings(team_id: int):
    require_admin()
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("DELETE FROM Standings WHERE team_id=%s;", (team_id,))
    conn.commit()
    cur.close(); conn.close()
    return {"ok": True}



if __name__ == "__main__":
    app.run(debug=True, port=5000)
