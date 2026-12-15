CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  nim TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE,
  nama TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'mahasiswa',
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE SEQUENCE IF NOT EXISTS complaint_seq;

CREATE TABLE IF NOT EXISTS complaints (
  id TEXT PRIMARY KEY,                         -- contoh: ADU-2026-001
  nim TEXT NOT NULL REFERENCES users(nim),
  nama TEXT NOT NULL,
  anon BOOLEAN NOT NULL DEFAULT false,
  kat TEXT NOT NULL,
  jud TEXT NOT NULL,
  isi TEXT NOT NULL,
  st TEXT NOT NULL DEFAULT 'Diterima',
  tg TEXT NOT NULL DEFAULT '',
  tgl DATE NOT NULL DEFAULT ((now() AT TIME ZONE 'Asia/Jakarta')::date),
  arsip BOOLEAN NOT NULL DEFAULT false,
  ttd_m TEXT,                                  -- tanda tangan pelapor (data URL PNG)
  ttd_a TEXT,                                  -- tanda tangan admin
  ttd_an TEXT,                                 -- nama admin penanda tangan
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS complaints_nim_idx ON complaints(nim);

CREATE TABLE IF NOT EXISTS complaint_logs (
  id SERIAL PRIMARY KEY,
  complaint_id TEXT NOT NULL REFERENCES complaints(id) ON DELETE CASCADE,
  t TIMESTAMPTZ NOT NULL DEFAULT now(),
  s TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS logs_cid_idx ON complaint_logs(complaint_id);

CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
INSERT INTO settings (key, value) VALUES
  ('kontak_email', 'admin@kampus.ac.id'),
  ('kontak_wa', '081234567890')
ON CONFLICT (key) DO NOTHING;
