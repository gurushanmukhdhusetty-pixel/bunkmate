// Sync endpoint for Tarang Feud: the projector and the host phone both read/write the game here.
import { neon } from '@neondatabase/serverless';

let ready = null;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) return res.status(503).json({ error: 'no-db' });
  const sql = neon(url);
  try {
    if (!ready) ready = sql`create table if not exists tf_sync(
        room text not null, kind text not null, data jsonb not null,
        updated timestamptz default now(), primary key(room, kind))`.catch(e => { ready = null; throw e; });
    await ready;

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const room = String((req.method === 'GET' ? req.query.room : body.room) || '').slice(0, 64);
    if (room.length < 6) return res.status(400).json({ error: 'room' });

    if (req.method === 'GET') {
      const cv = parseInt(req.query.cv || '-1', 10);
      const rows = await sql`select kind,
          case when kind = 'cfg' and coalesce((data->>'cv')::int, -2) = ${cv} then null else data end as data
        from tf_sync where room = ${room}`;
      const out = {};
      for (const r of rows) if (r.data) out[r.kind] = r.data;
      return res.status(200).json(out);
    }
    if (req.method === 'POST') {
      const { kind, data } = body;
      if (!['state', 'cfg'].includes(kind) || !data) return res.status(400).json({ error: 'bad' });
      const s = JSON.stringify(data);
      if (s.length > 100000) return res.status(413).json({ error: 'too-big' });
      await sql`insert into tf_sync(room, kind, data) values(${room}, ${kind}, ${s}::jsonb)
        on conflict(room, kind) do update set data = excluded.data, updated = now()`;
      return res.status(200).json({ ok: true });
    }
    return res.status(405).end();
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
}
