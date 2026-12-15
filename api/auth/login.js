import bcrypt from 'bcryptjs';
import { sql } from '../_lib/db.js';
import { sign, setCookie } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { id, password } = req.body || {};
  const k = String(id || '').trim().toLowerCase();
  try {
    const [u] = await sql`SELECT * FROM users WHERE nim = ${k} OR lower(email) = ${k}`;
    if (!u || !(await bcrypt.compare(String(password || ''), u.password_hash)))
      return res.status(401).json({ error: 'NIM/email atau kata sandi salah.' });
    setCookie(res, sign(u));
    return res.json({ nama: u.nama, nim: u.nim, role: u.role });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Masuk gagal. Coba lagi.' });
  }
}
