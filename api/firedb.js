// تابع سرور Vercel: اطلاعات فایربیس فقط اینجاست و به مرورگر فرستاده نمی‌شود
const crypto = require('crypto');

const firebaseConfig = {
  apiKey: "AIzaSyDEUJtjEnNA3odqU00ocrIUN-VgnVR8u4A",
  authDomain: "forushpro.firebaseapp.com",
  databaseURL: "https://forushpro-default-rtdb.firebaseio.com",
  projectId: "forushpro",
  storageBucket: "forushpro.firebasestorage.app",
  messagingSenderId: "65038181656",
  appId: "1:65038181656:web:6b254668a76e511acf2a6d"
};

const DB_SECRET = process.env.FIREBASE_SECRET || '';
const DEFAULT_PASSWORD = process.env.ADMIN_PASSWORD || 'tamasha1234';

async function db(path, method = 'GET', body) {
  const auth = DB_SECRET ? '?auth=' + encodeURIComponent(DB_SECRET) : '';
  const r = await fetch(`${firebaseConfig.databaseURL}/tamasha/${path}.json${auth}`, {
    method, body: body === undefined ? undefined : JSON.stringify(body)
  });
  if (!r.ok) throw new Error('خطای فایربیس: ' + r.status);
  return r.json();
}

const hash = (p, salt) => crypto.scryptSync(p, salt, 32).toString('hex');

async function checkPassword(p) {
  if (typeof p !== 'string' || !p) return false;
  const a = await db('auth');
  const ok = a ? hash(p, a.salt) === a.hash : p === DEFAULT_PASSWORD;
  if (!ok) await new Promise(res => setTimeout(res, 1500)); // کند کردن حدس زدن رمز
  return ok;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const raw = await db('content');
      res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=86400');
      return res.status(200).json({ data: raw ? JSON.parse(raw) : null });
    }
    const { action, password, data, newPassword } = req.body || {};
    if (!(await checkPassword(password))) return res.status(401).json({ error: 'رمز عبور اشتباه است' });
    if (action === 'save') await db('content', 'PUT', JSON.stringify(data));
    if (action === 'changePassword') {
      if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: 'رمز جدید حداقل ۶ حرف باشد' });
      const salt = crypto.randomBytes(16).toString('hex');
      await db('auth', 'PUT', { salt, hash: hash(newPassword, salt) });
    }
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
module.exports.checkPassword = checkPassword;
