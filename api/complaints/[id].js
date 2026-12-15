import { sql } from '../_lib/db.js';
import { need } from '../_lib/auth.js';

const ST = ['Diterima', 'Diverifikasi', 'Diproses', 'Selesai'];
const okSig = (v) => v === null || (typeof v === 'string' && v.startsWith('data:image/png;base64,') && v.length < 400000);

export default async function handler(req, res) {
  const u = need(req, res);
  if (!u) return;
  const id = String(req.query.id || '').toUpperCase();
  const admin = u.role === 'admin';

  try {
    const [c] = await sql`SELECT * FROM complaints WHERE id = ${id}`;
    if (!c || (!admin && c.nim !== u.nim)) return res.status(404).json({ error: 'Pengaduan tidak ditemukan.' });

    if (req.method === 'DELETE') {
      if (!admin) return res.status(403).json({ error: 'Hanya admin yang dapat menghapus.' });
      await sql`DELETE FROM complaints WHERE id = ${id}`;
      return res.json({ ok: true });
    }

    if (req.method === 'PATCH') {
      const b = req.body || {};

      if (admin) {
        if (b.st !== undefined && !ST.includes(b.st)) return res.status(400).json({ error: 'Status tidak valid.' });
        if ('ttdA' in b && !okSig(b.ttdA)) return res.status(400).json({ error: 'Tanda tangan tidak valid.' });
        const st = b.st ?? c.st;
        const tg = b.tg !== undefined ? String(b.tg).slice(0, 5000) : c.tg;
        const arsip = typeof b.arsip === 'boolean' ? b.arsip : c.arsip;
        const ttdA = 'ttdA' in b ? b.ttdA : c.ttd_a;
        const ttdAn = b.ttdAn !== undefined ? String(b.ttdAn).slice(0, 100) : c.ttd_an;
        await sql`UPDATE complaints SET st = ${st}, tg = ${tg}, arsip = ${arsip}, ttd_a = ${ttdA}, ttd_an = ${ttdAn} WHERE id = ${id}`;
        const logs = Array.isArray(b.logs) ? b.logs.slice(0, 5) : [];
        for (const s of logs) {
          await sql`INSERT INTO complaint_logs (complaint_id, s) VALUES (${id}, ${String(s).slice(0, 200)})`;
        }
      }

      // Tanda tangan pelapor: hanya pemilik tiket
      if ('ttdM' in b && c.nim === u.nim) {
        if (!okSig(b.ttdM)) return res.status(400).json({ error: 'Tanda tangan tidak valid.' });
        await sql`UPDATE complaints SET ttd_m = ${b.ttdM} WHERE id = ${id}`;
        if (b.ttdM) await sql`INSERT INTO complaint_logs (complaint_id, s) VALUES (${id}, 'Tanda tangan pelapor disimpan')`;
      } else if (!admin) {
        return res.status(403).json({ error: 'Tidak diizinkan.' });
      }
      return res.json({ ok: true });
    }

    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
}
