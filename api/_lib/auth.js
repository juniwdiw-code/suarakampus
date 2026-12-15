import jwt from 'jsonwebtoken';

const secure = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'development' ? '; Secure' : '';

export const sign = (u) =>
  jwt.sign({ nim: u.nim, nama: u.nama, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

export const setCookie = (res, token) =>
  res.setHeader('Set-Cookie', `sk=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800${secure}`);

export const clearCookie = (res) =>
  res.setHeader('Set-Cookie', `sk=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0${secure}`);

export function getUser(req) {
  const m = /(?:^|;\s*)sk=([^;]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  try {
    return jwt.verify(m[1], process.env.JWT_SECRET);
  } catch {
    return null;
  }
}

// Pemakaian: const u = need(req, res, 'admin'); if (!u) return;
export function need(req, res, role) {
  const u = getUser(req);
  if (!u || (role && u.role !== role)) {
    res.status(u ? 403 : 401).json({ error: 'Tidak diizinkan. Silakan masuk terlebih dahulu.' });
    return null;
  }
  return u;
}
