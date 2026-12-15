import bcrypt from 'bcryptjs';
import { sql } from '../_lib/db.js';
import { sign, setCookie } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const b = req.body || {};
  const nama = String(b.nama || '').trim();
  const nim = String(b.nim || '').trim();
  const email = String(b.email || '').trim().toLowerCase();
  const pw = String(b.password || '');

  if (!nama || nama.length > 100 || !/^\d{5,15}$/.test(nim))
    return res.status(400).json({ error: 'Isi nama lengkap dan NIM (angka saja, 5 sampai 15 digit).' });
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Isi alamat email yang valid.' });
  if (pw.length < 6) return res.status(400).json({ error: 'Kata sandi minimal 6 karakter.' });

  try {
    const h = await bcrypt.hash(pw, 10);
    const [u] = await sql`INSERT INTO users (nim, email, nama, role, password_hash)
                          VALUES (${nim}, ${email}, ${nama}, 'mahasiswa', ${h})
                          RETURNING nim, nama, role`;
    setCookie(res, sign(u));
    return res.status(201).json(u);
  } catch (e) {
    if (e && e.code === '23505') {
      const dupNim = String(e.detail || e.message || '').includes('nim');
      return res.status(409).json({
        error: dupNim ? 'NIM ini sudah terdaftar. Silakan masuk.' : 'Email ini sudah terdaftar. Silakan masuk.'
      });
    }
    console.error(e);
    return res.status(500).json({ error: 'Pendaftaran gagal. Coba lagi.' });
  }
}
