# SuaraKampus (Vercel + Neon)

Struktur:
- `public/index.html`  : tampilan (frontend)
- `api/`               : endpoint serverless Vercel (auth, complaints, contact)
- `db/schema.sql`      : skema tabel Neon
- `scripts/seed-admin.js` : membuat akun admin

## Langkah singkat
1. Neon: buat project, salin connection string (Connect -> Connection string).
2. Neon SQL Editor: jalankan seluruh isi `db/schema.sql`.
3. Salin `.env.example` menjadi `.env`, isi DATABASE_URL, JWT_SECRET, ADMIN_PASSWORD.
   JWT_SECRET: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
4. `npm install`
5. `npm run seed`  (membuat akun admin: NIM `admin`, sandi = ADMIN_PASSWORD)
6. Uji lokal: `npm i -g vercel` lalu `vercel dev`, buka http://localhost:3000
7. Push ke GitHub, import repo di vercel.com, isi Environment Variables
   `DATABASE_URL` dan `JWT_SECRET`, lalu Deploy.

Catatan: jangan pernah meng-commit `.env`.
