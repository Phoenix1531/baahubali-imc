import { getCloudflareContext } from '@opennextjs/cloudflare';
import { dayKeyAt } from '@/game/levels';
import { readSave } from '@/game/save';
import { DEVICE_RE, cleanName, topLevel } from '@/game/summit';

// just the slice of the D1 API used here
type Stmt = { bind(...v: unknown[]): Stmt; all<T>(): Promise<{ results: T[] }>; first<T>(): Promise<T | null>; run(): Promise<unknown> };
const db = () => (getCloudflareContext().env as unknown as { DB: { prepare(q: string): Stmt } }).DB;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  const { results } = await db().prepare('SELECT name, level, first_at AS firstAt, at FROM climbers ORDER BY level DESC, at ASC LIMIT 100').all();
  const n = await db().prepare('SELECT COUNT(*) AS n FROM climbers').first<{ n: number }>();
  return json({ count: n?.n ?? 0, climbers: results });
}

// shortcut: the save's seal salt ships in the bundle, so a determined cheater can forge a summit; real proof needs server-side replays.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { device?: unknown; name?: unknown; save?: unknown } | null;
  const name = cleanName(body?.name);
  if (!name) return json({ error: 'Names are 2–18 letters, numbers or spaces.' }, 400);
  if (typeof body?.device !== 'string' || !DEVICE_RE.test(body.device) || typeof body.save !== 'string' || body.save.length > 8000) {
    return json({ error: 'Bad request.' }, 400);
  }
  const top = topLevel(dayKeyAt());
  if (!readSave(body.save).cleared[top.id]) return json({ error: 'Reach the top first.' }, 403);
  const now = new Date().toISOString();
  await db()
    .prepare(
      `INSERT INTO climbers (device, name, level, first_at, at) VALUES (?1, ?2, ?3, ?4, ?4)
       ON CONFLICT(device) DO UPDATE SET name = excluded.name,
         at = CASE WHEN excluded.level > level THEN excluded.at ELSE at END,
         level = MAX(level, excluded.level)`,
    )
    .bind(body.device, name, top.id, now)
    .run();
  const me = await db().prepare('SELECT level, at FROM climbers WHERE device = ?1').bind(body.device).first<{ level: number; at: string }>();
  const ahead = await db()
    .prepare('SELECT COUNT(*) AS n FROM climbers WHERE level > ?1 OR (level = ?1 AND at < ?2)')
    .bind(me!.level, me!.at)
    .first<{ n: number }>();
  return json({ name, level: me!.level, place: (ahead?.n ?? 0) + 1 });
}
