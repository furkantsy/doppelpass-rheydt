// privacy.ts
var distance = (a, b) => a && b ? Math.hypot(a.x - b.x, a.z - b.z) : Infinity;
function publicView(self, b, now) {
  if (!b) return null;
  if (!b.v10) return b;
  const { reserved11, door, pcm, measured, nearCar, bid, starters, ...out } = b;
  const shared = self.scene === b.scene && self.round === b.round && b.scene !== "private";
  const d = shared ? distance(self.p, b.p) : Infinity;
  const radio = self.channel > 0 && self.channel === b.channel;
  out.hear10 = !!(self.mic && b.mic && now - measured < 1100 && (radio || !self.channel && !b.channel && d < 22));
  if (out.hear10 && pcm) {
    out.pcm = pcm;
    out.gain = radio ? 1 : Math.min(1, (22 - d) / 16);
  }
  delete out.channel;
  if (out.offer?.kind === "raid" && (!self.door || self.door.id !== out.offer.at || b.scene !== "street" || b.ride != null || !(distance(b.p, self.door) <= 2.7))) delete out.offer;
  if (b.scene === "street" && self.scene === "street" && distance(self.p, nearCar) < 94) out.nearCar = nearCar;
  if (!shared || b.scene === "street" && !(d < 94)) {
    for (const key of ["p", "patrol", "walkers", "road", "van", "ride", "seat", "release", "ram", "hits"]) delete out[key];
  }
  return out;
}

// rooms.ts
var send = (d, s = 200) => Response.json(d, { status: s, headers: { "Cache-Control": "no-store" } });
var rnd = () => crypto.randomUUID().replaceAll("-", "");
async function play(req, db) {
  if (req.method !== "POST") return send({}, 405);
  try {
    const raw = await req.text();
    if (raw.length > 29e3) return send({}, 413);
    const { op, code, key, state, kind } = JSON.parse(raw);
    const now = Date.now(), limit = now - 12e5;
    if (state?.v10) state.measured = now;
    const body = JSON.stringify(state || {});
    if (op === "board") {
      if (!/^[a-f0-9]{32}$/.test(key)) return send({}, 403);
      const score = (x) => Math.max(0, Math.min(9999999, Number(x) | 0));
      await db.prepare("INSERT INTO scores(id,name,points,goals) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET points=max(points,excluded.points),goals=max(goals,excluded.goals)").bind(key, "RHE " + key.slice(0, 5).toUpperCase(), score(state.points), score(state.goals)).run();
      const board = await db.prepare("SELECT name,points,goals FROM scores ORDER BY " + (kind === "goals" ? "goals" : "points") + " DESC LIMIT 8").all();
      return send({ list: board.results });
    }
    if (op === "new" && ["hub", "coop", "duel", "pen"].includes(kind)) {
      const id = rnd().slice(0, 7).toUpperCase(), k = rnd();
      if (kind === "hub" && key && code) {
        const r2 = await db.prepare("UPDATE sessions SET host=?,guest=NULL,b=NULL,at=? WHERE code=? AND a=? AND kind='hub' RETURNING code").bind(body, now, code, key).first();
        if (r2) return send({ key, code });
      }
      await db.batch([db.prepare("DELETE FROM sessions WHERE at<?").bind(limit), db.prepare("INSERT INTO sessions(code,a,at,host,kind) VALUES (?,?,?,?,?)").bind(id, k, now, body, kind)]);
      return send({ code: id, key: k });
    }
    if (!/^[A-F0-9]{7}$/.test(code)) return send({ error: "Bitte gib sieben Zeichen ein." }, 400);
    if (op === "join") {
      const k = rnd();
      const r2 = await db.prepare("UPDATE sessions SET b=?,guest=?,at=? WHERE code=? AND b IS NULL AND at>? RETURNING kind,host").bind(k, body, now, code, limit).first();
      if (r2) {
        const host2 = JSON.parse(String(r2.host));
        let first = state?.door?.id;
        if (r2.kind === "hub" && state?.v10 && (!first || first === host2.door?.id)) {
          const pool = (state.starters || []).filter((i) => i >= 11 && i <= 16 && i !== host2.door?.id);
          first = pool[crypto.getRandomValues(new Uint32Array(1))[0] % pool.length] || 1;
        }
        return send({ key: k, kind: r2.kind, first, peer: publicView(state || {}, host2, now) });
      }
      return send({ error: "Raum voll, falsch oder abgelaufen" }, 404);
    }
    if (!/^[a-f0-9]{32}$/.test(key) || !["host", "guest"].includes(op)) return send({}, 403);
    const host = op === "host", self = host ? "host" : "guest", other = host ? "guest" : "host";
    const r = await db.prepare(`UPDATE sessions SET ${self}=CASE WHEN json_extract(${self},'$.end') IS NULL THEN ? ELSE ${self} END,at=? WHERE code=? AND ${host ? "a" : "b"}=? AND at>? RETURNING ${other} AS peer`).bind(body, now, code, key, limit).first();
    if (r) {
      const peer = r.peer ? JSON.parse(String(r.peer)) : null;
      const bid = state?.bid === "gracht" ? 0 : state?.bid;
      const blocked = !!state?.bid && (bid === peer?.reserved11 || bid === peer?.door?.id && Math.hypot((state.p?.x ?? Infinity) - peer.door.x, (state.p?.z ?? Infinity) - peer.door.z) < 3.2 || peer?.bid === state.bid);
      return send({ peer: publicView(state || {}, peer, now), occupied: blocked });
    }
    return send({ error: "Raum abgelaufen" }, 404);
  } catch {
    return send({ error: "Verbindung zur Spielwelt fehlgeschlagen." }, 500);
  }
}
export {
  play
};
