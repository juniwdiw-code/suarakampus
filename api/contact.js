import { sql } from './_lib/db.js';
import { need } from './_lib/auth.js';

const DEF = { email: 'admin@kampus.ac.id', wa: '081234567890' };

async function read() {
  const rows = await sql`SELECT key, value FROM settings WHERE key IN ('kontak_email', 'kontak_wa')`;
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return { email: m.kontak_email || DEF.email, wa: m.kontak_wa || DEF.wa };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') return res.json(await read()); // publik: tampil di halaman masuk

    if (req.method === 'PUT') {
      const u = need(req, res, 'admin');
      if (!u) return;
      const email = String(req.body?.email || '').trim();
      const wa = String(req.body?.wa || '').trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Format email tidak valid.' });
      if (wa.replace(/\D/g, '').length < 9) return res.status(400).json({ error: 'Nomor WhatsApp tidak valid.' });
      await sql`INSERT INTO settings (key, value) VALUES ('kontak_email', ${email})
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
      await sql`INSERT INTO settings (key, value) VALUES ('kontak_wa', ${wa})
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value`;
      return res.json({ email, wa });
    }
    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
}
