import bcrypt from 'bcryptjs';
import { neon } from '@neondatabase/serverless';

const pw = process.env.ADMIN_PASSWORD;
if (!process.env.DATABASE_URL || !pw || pw.length < 8) {
  console.error('Isi DATABASE_URL dan ADMIN_PASSWORD (minimal 8 karakter) di file .env');
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const h = await bcrypt.hash(pw, 10);
await sql`INSERT INTO users (nim, nama, role, password_hash)
          VALUES ('admin', 'Administrator', 'admin', ${h})
          ON CONFLICT (nim) DO UPDATE SET password_hash = ${h}`;
console.log('Admin siap. Masuk dengan NIM: admin dan sandi dari ADMIN_PASSWORD.');
