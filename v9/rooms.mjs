const send = (d, s = 200) => Response.json(d, { status: s, headers: { "Cache-Control": "no-store" } });
const rnd = () => crypto.randomUUID().replaceAll("-", "");
async function play(req, db) {
  if (req.method !== "POST") return send({}, 405);
  try {
    const raw = await req.text();
    if (raw.length > 15500) return send({}, 413);
    const { op, code, key, state, kind } = JSON.parse(raw);
    const now = Date.now(), limit = now - 12e5, body = JSON.stringify(state || {});
    if (op === "board") {
      if (!/^[a-f0-9]{32}$/.test(key)) return send({}, 403);
      const score = (x) => Math.max(0, Math.min(9999999, Number(x) | 0));
      await db.prepare("INSERT INTO scores(id,name,points,goals) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET points=max(points,excluded.points),goals=max(goals,excluded.goals)").bind(key, "RHE " + key.slice(0, 5).toUpperCase(), score(state.points), score(state.goals)).run();
      const board = await db.prepare("SELECT name,points,goals FROM scores ORDER BY " + (kind === "goals" ? "goals" : "points") + " DESC LIMIT 8").all();
      return send({ list: board.results });
    }
    if (op === "new" && ["hub", "coop", "duel", "pen"].includes(kind)) {
      const id = rnd().slice(0, 7).toUpperCase(), k = rnd();
      await db.batch([db.prepare("DELETE FROM sessions WHERE at<?").bind(limit), db.prepare("INSERT INTO sessions(code,a,at,host,kind) VALUES (?,?,?,?,?)").bind(id, k, now, body, kind)]);
      return send({ code: id, key: k });
    }
    if (!/^[A-F0-9]{7}$/.test(code)) return send({ error: "Bitte gib sieben Zeichen ein." }, 400);
    if (op === "join") {
      const k = rnd();
      const r2 = await db.prepare("UPDATE sessions SET b=?,guest=?,at=? WHERE code=? AND b IS NULL AND at>? RETURNING kind,host").bind(k, body, now, code, limit).first();
      return r2 ? send({ key: k, kind: r2.kind, peer: JSON.parse(String(r2.host)) }) : send({ error: "Raum voll, falsch oder abgelaufen" }, 404);
    }
    if (!/^[a-f0-9]{32}$/.test(key) || !["host", "guest"].includes(op)) return send({}, 403);
    const host = op === "host", self = host ? "host" : "guest", other = host ? "guest" : "host";
    const r = await db.prepare(`UPDATE sessions SET ${self}=CASE WHEN json_extract(${self},'$.end') IS NULL THEN ? ELSE ${self} END,at=? WHERE code=? AND ${host ? "a" : "b"}=? AND at>? RETURNING ${other} AS peer`).bind(body, now, code, key, limit).first();
    return r ? send({ peer: r.peer ? JSON.parse(String(r.peer)) : null }) : send({ error: "Raum abgelaufen" }, 404);
  } catch {
    return send({ error: "Verbindung zur Spielwelt fehlgeschlagen." }, 500);
  }
}
export {
  play
};
