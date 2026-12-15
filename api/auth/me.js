import { getUser } from '../_lib/auth.js';

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const u = getUser(req);
  res.json(u ? { nama: u.nama, nim: u.nim, role: u.role } : null);
}
