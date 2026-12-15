import { sql } from '../_lib/db.js';
import { need } from '../_lib/auth.js';

const QMAX = 2; // maksimal pengaduan per mahasiswa per hari (WIB)
const KAT = ['Akademik', 'Fasilitas', 'Keuangan', 'Administrasi', 'Kemahasiswaan', 'Lainnya'];

function shape(r, log) {
  const { ttd_m, ttd_a, ttd_an, created_at, tgl, tgl_s, ...rest } = r;
  return { ...rest, tgl: tgl_s, ttdM: ttd_m, ttdA: ttd_a, ttdAn: ttd_an, log: log || [] };
}

export default async function handler(req, res) {
  const u = need(req, res);
  if (!u) return;
  res.setHeader('Cache-Control', 'no-store');

  try {
    if (req.method === 'GET') {
      const rows =
        u.role === 'admin'
          ? await sql`SELECT *, to_char(tgl, 'YYYY-MM-DD') AS tgl_s FROM complaints ORDER BY created_at, id`
          : await sql`SELECT *, to_char(tgl, 'YYYY-MM-DD') AS tgl_s FROM complaints WHERE nim = ${u.nim} ORDER BY created_at, id`;
      const ids = rows.map((r) => r.id);
      const logs = ids.length
        ? await sql`SELECT complaint_id, to_char(t AT TIME ZONE 'Asia/Jakarta', 'DD Mon YYYY HH24:MI') AS t, s
                    FROM complaint_logs WHERE complaint_id = ANY(${ids}) ORDER BY id`
        : [];
      const by = {};
      for (const l of logs) (by[l.complaint_id] ||= []).push({ t: l.t, s: l.s });
      return res.json(rows.map((r) => shape(r, by[r.id])));
    }

    if (req.method === 'POST') {
      const b = req.body || {};
      const jud = String(b.jud || '').trim();
      const isi = String(b.isi || '').trim();
      const kat = KAT.includes(b.kat) ? b.kat : 'Lainnya';
      if (!jud || jud.length > 80 || isi.length < 15 || isi.length > 5000)
        return res.status(400).json({ error: 'Lengkapi judul dan uraian (minimal 15 karakter).' });

      const [{ n }] = await sql`SELECT count(*)::int AS n FROM complaints
        WHERE nim = ${u.nim}
        AND (created_at AT TIME ZONE 'Asia/Jakarta')::date = (now() AT TIME ZONE 'Asia/Jakarta')::date`;
      if (n >= QMAX)
        return res.status(429).json({
          error: `Batas pengajuan tercapai: maksimal ${QMAX} pengaduan per hari. Silakan coba lagi besok.`
        });

      const [{ nv }] = await sql`SELECT nextval('complaint_seq') AS nv`;
      const id = `ADU-${new Date().getFullYear()}-${String(nv).padStart(3, '0')}`;
      await sql`INSERT INTO complaints (id, nim, nama, anon, kat, jud, isi)
                VALUES (${id}, ${u.nim}, ${u.nama}, ${!!b.anon}, ${kat}, ${jud}, ${isi})`;
      await sql`INSERT INTO complaint_logs (complaint_id, s) VALUES (${id}, 'Pengaduan diajukan')`;
      return res.status(201).json({ id });
    }

    return res.status(405).end();
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  }
}
