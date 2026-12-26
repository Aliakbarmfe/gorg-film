// آپلود عکس در imgbb (کلید فقط سمت سرور است)
const { checkPassword } = require('./firedb.js');
const IMGBB_KEY = "32b44cf4a92e03d876d7d02104feabfb";

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return res.status(405).end();
    const { password, image } = req.body || {};
    if (!(await checkPassword(password))) return res.status(401).json({ error: 'رمز عبور اشتباه است' });
    const r = await fetch('https://api.imgbb.com/1/upload?key=' + IMGBB_KEY, {
      method: 'POST', body: new URLSearchParams({ image })
    });
    const j = await r.json();
    if (!j.success) throw new Error('آپلود عکس ناموفق بود');
    res.status(200).json({ url: j.data.url });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};
