// Lưu toàn bộ lịch trực thành một bản ghi trên Neon.
//   GET  -> { version, data }        data = null khi chưa có lịch nào
//   PUT  { version, data }           chỉ ghi khi version còn khớp, lệch thì trả 409
// Biến môi trường: DATABASE_URL (Vercel tự thêm khi nối Neon), APP_PASSWORD (bắt buộc, trừ khi HUB_ONLY=1).
import { neon } from '@neondatabase/serverless';
import { createHash, timingSafeEqual } from 'node:crypto';
import { HUB_ONLY, hubAuthed } from './_hub.js';

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
const sql = url ? neon(url) : null;
const MAX = 1_000_000;

let ready = null;
function init() {
  ready ??= sql`CREATE TABLE IF NOT EXISTS lichtruc_state (
      id int PRIMARY KEY,
      version int NOT NULL,
      data text NOT NULL,
      updated timestamptz NOT NULL DEFAULT now()
    )`.catch(e => { ready = null; throw e; });
  return ready;
}

const hash = s => createHash('sha256').update(s).digest();
function authed(req) {
  if (HUB_ONLY || !process.env.APP_PASSWORD) return false;
  let given = '';
  try { given = decodeURIComponent(String(req.headers['x-app-password'] || '')); } catch { /* sai định dạng = sai mật khẩu */ }
  return timingSafeEqual(hash(given), hash(process.env.APP_PASSWORD));
}

async function current() {
  const [r] = await sql`SELECT version, data FROM lichtruc_state WHERE id = 1`;
  return r ? { version: r.version, data: JSON.parse(r.data) } : { version: 0, data: null };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  // Lịch có tên, email, MSSV: thiếu mật khẩu thì không mở, thay vì cho xem tự do.
  const missing = [!sql && 'DATABASE_URL', !HUB_ONLY && !process.env.APP_PASSWORD && 'APP_PASSWORD'].filter(Boolean);
  if (missing.length) return res.status(503).json({ error: 'setup', missing });
  if (!authed(req)) {
    let ok;
    try { ok = await hubAuthed(req); } catch (e) { console.error(e); return res.status(502).json({ error: 'hub-down' }); }
    if (!ok) return res.status(401).json({ error: HUB_ONLY ? 'hub' : 'password' });
  }
  try {
    await init();
    if (req.method === 'GET') return res.status(200).json(await current());
    if (req.method === 'PUT') {
      const { version, data } = req.body || {};
      if (!Number.isInteger(version) || version < 0 || !data || !Array.isArray(data.people)) return res.status(400).json({ error: 'data' });
      const text = JSON.stringify(data);
      if (text.length > MAX) return res.status(413).json({ error: 'size' });
      const rows = version === 0
        ? await sql`INSERT INTO lichtruc_state (id, version, data) VALUES (1, 1, ${text}) ON CONFLICT (id) DO NOTHING RETURNING version`
        : await sql`UPDATE lichtruc_state SET data = ${text}, version = version + 1, updated = now() WHERE id = 1 AND version = ${version} RETURNING version`;
      if (!rows.length) return res.status(409).json({ error: 'conflict', ...(await current()) });
      return res.status(200).json({ version: rows[0].version });
    }
    res.setHeader('Allow', 'GET, PUT');
    return res.status(405).json({ error: 'method' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'server' });
  }
}
