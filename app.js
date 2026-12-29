(() => {
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const url = u => /^\s*(javascript|data|vbscript):/i.test(u || '') ? '#' : esc(u);
const pic = u => /^https:\/\/(i\.ibb\.co|raw\.githubusercontent\.com)\//.test(u || '') ? '/api/img?u=' + encodeURIComponent(u) : url(u);
// اگر مسیر سایت نشد، عکس مستقیم از لینک اصلی خوانده می‌شود
document.addEventListener('error', ev => {
  const i = ev.target;
  if (i.tagName === 'IMG' && i.src.includes('/api/img?u=')) i.src = new URL(i.src).searchParams.get('u');
}, true);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const el = { title: $('.title'), subtitle: $('.subtitle'), footer: $('.site-footer'), brand: $('.cinema-brand') };
let data = { title: el.title.textContent.trim(), subtitle: el.subtitle.textContent.trim(),
  footer: el.footer.textContent.trim(), cardW: 140, cardH: 200, rows: [] };
let password = '', loaded = false;

document.head.insertAdjacentHTML('beforeend', `<style>
.cinema-brand{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
#rows{display:flex;flex-direction:column;gap:18px}
.row-name{font-size:1.05rem;margin-bottom:8px}
.strip{display:flex;gap:12px;overflow-x:auto;padding-bottom:8px}
.mini{flex:0 0 var(--w);background:var(--bg-surface);border:1px solid var(--glass-border);border-radius:16px;overflow:hidden;cursor:pointer}
.mini .pic{position:relative;height:var(--h)}
.mini img{width:100%;height:100%;object-fit:cover}
.mini .badge-count{left:auto;right:8px;top:8px;padding:3px 9px}
.mini div.info{padding:8px}.mini b{display:block;font-size:.85rem}
.sheet{position:fixed;inset:0;z-index:50;background:var(--bg-dark);overflow-y:auto;padding:14px}
.sheet>div{max-width:480px;margin:auto;display:flex;flex-direction:column;gap:12px}
.ep{position:relative;display:flex;align-items:center;gap:10px;padding:10px;background:var(--bg-surface);border:1px solid var(--glass-border);border-radius:16px}
.ep img{width:96px;height:68px;object-fit:cover;border-radius:10px}
.ep .name{flex:1;min-width:0;font-size:.9rem}.ep .acts{display:flex;flex-direction:column;gap:6px}
.new{position:absolute;top:-8px;left:8px;background:var(--crimson-red);font-size:.65rem;padding:2px 8px;border-radius:20px;animation:beat 1.2s infinite}
@keyframes beat{50%{transform:scale(1.18)}}
.btn{background:#1b202b;color:#fff;border:1px solid var(--glass-border);border-radius:10px;padding:8px 12px;font-size:.8rem;text-decoration:none;text-align:center;cursor:pointer}
.btn.red{background:var(--crimson-red)}
.sheet input{width:100%;background:#12151c;color:#fff;border:1px solid var(--glass-border);border-radius:10px;padding:10px}
.box{border:1px solid var(--glass-border);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px}
.box[hidden]{display:none}
.line{display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.ep-head{display:flex;flex-direction:column-reverse;align-items:center;gap:14px;text-align:center}
.ep-back{background:rgba(18,22,30,.85);border:1px solid var(--glass-border-glow);color:#fff;padding:10px 20px;border-radius:30px;font-size:.88rem;font-weight:700;cursor:pointer}
.ep-list{display:flex;flex-direction:column;gap:16px}
.ep-card{background:var(--card-bg);border:1px solid var(--glass-border);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:12px;box-shadow:0 8px 25px rgba(0,0,0,.4)}
.ep-top{display:flex;gap:12px;align-items:center}
.ep-img{width:95px;height:65px;object-fit:cover;border-radius:12px;background:#1a202c;flex-shrink:0}
.ep-details{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.ep-num{font-size:.72rem;color:#10b981;font-weight:800}
.ep-name{font-size:.98rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ep-new{background:linear-gradient(135deg,#ff1e43,#c80d2e);font-size:.72rem;font-weight:800;padding:4px 10px;border-radius:20px;flex-shrink:0;animation:epBeat 1.4s infinite ease-in-out}
@keyframes epBeat{0%,100%{transform:scale(1);box-shadow:0 0 10px rgba(255,30,67,.4)}50%{transform:scale(1.08);box-shadow:0 0 18px rgba(255,30,67,.8)}}
.ep-actions{display:flex;gap:10px}
.ep-btn{flex:1;display:flex;justify-content:center;align-items:center;gap:7px;padding:10px 0;border-radius:12px;font-size:.82rem;font-weight:700;text-decoration:none;cursor:pointer;color:#fff;border:0}
.ep-btn:active{transform:scale(.96)}
.ep-btn svg{width:16px;height:16px;fill:currentColor}
.ep-dl{background:rgba(255,255,255,.05);border:1px solid var(--glass-border);color:var(--accent-silver)}
.ep-play{background:linear-gradient(135deg,#ff1e43,#c80d2e);box-shadow:0 4px 15px var(--crimson-glow)}
.ep-modal{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.82);backdrop-filter:blur(12px);display:flex;justify-content:center;align-items:flex-end;padding:12px}
.ep-modal-box{width:100%;max-width:480px;max-height:85vh;overflow-y:auto;background:#0f1218;border:1px solid var(--glass-border-glow);border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:10px}
.ep-modal-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--glass-border);padding-bottom:12px}
.ep-close{width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:var(--text-sub);cursor:pointer}
.ep-quality{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;background:rgba(255,255,255,.03);border:1px solid var(--glass-border);border-radius:16px;text-decoration:none;color:var(--text-main)}
.ep-quality span{color:var(--crimson-red);font-weight:800;font-size:.85rem}
.show{background:var(--card-bg);border:1px solid var(--glass-border);border-radius:24px;padding:12px;display:flex;flex-direction:column;gap:12px}
.show-box{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#090b0f;cursor:pointer}
.show-box video{width:100%;height:100%;object-fit:cover}
.show-play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:64px;height:64px;border-radius:50%;border:1.5px solid var(--glass-border-glow);background:rgba(15,18,25,.82);display:flex;align-items:center;justify-content:center;cursor:pointer}
.show-play svg{width:28px;height:28px;fill:#fff}
.show-loader{position:absolute;top:calc(50% - 24px);left:calc(50% - 24px);width:48px;height:48px;border:4px solid rgba(255,255,255,.18);border-top-color:var(--crimson-red);border-radius:50%;animation:spin .85s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.show-play[hidden],.show-loader[hidden]{display:none}
.show-next{flex:none;padding:12px}
.sheet input[type=checkbox]{width:22px;height:22px;margin:6px;vertical-align:middle;accent-color:var(--crimson-red)}
</style>`);

const rowsBox = document.createElement('section');
rowsBox.id = 'rows';
$('#series-view').before(rowsBox);

async function api(path, body) {
  const r = await fetch('/api/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : { cache: 'no-store' });
  const j = await r.json().catch(() => ({ error: 'سرور پاسخ نداد (' + r.status + ')' }));
  if (!r.ok || j.error) throw new Error(j.error);
  return j;
}

function render() {
  el.title.textContent = data.title;
  el.subtitle.textContent = data.subtitle;
  el.footer.textContent = data.footer;
  rowsBox.style.cssText = `--w:${+data.cardW}px;--h:${+data.cardH}px`;
  rowsBox.innerHTML = data.rows.filter(r => r.series.length).map(r => `<div>
    ${r.name ? `<h2 class="row-name">${esc(r.name)}</h2>` : ''}
    <div class="strip">${r.series.map(s => `<article class="mini" data-id="${s.id}" tabindex="0">
      <div class="pic"><img src="${pic(s.image)}" alt="${esc(s.name)}" decoding="async"><span class="badge-count">${+s.count} قسمت</span></div>
      <div class="info"><b>${esc(s.name)}</b><span class="series-meta">${esc(s.genres)}</span></div>
    </article>`).join('')}</div></div>`).join('');
}

function sheet(title) {
  const s = document.createElement('div');
  s.className = 'sheet';
  s.innerHTML = `<div><div class="line"><h2>${esc(title)}</h2><button class="btn">بستن</button></div><div class="body box" style="border:0;padding:0"></div></div>`;
  $('button', s).onclick = () => { s.remove(); if (!$('.sheet')) document.body.style.overflow = ''; };
  document.body.append(s);
  document.body.style.overflow = 'hidden';
  return $('.body', s);
}

/* ---------- لیست قسمت‌ها (هم‌ظاهر با صفحه سرخ و سیاه) ---------- */
const icon = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const DL = 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z', PLAY = 'M8 5v14l11-7z';

function openSeries(s) {
  const body = sheet(s.name);
  const eps = [...s.episodes].sort((a, b) => b.number - a.number);
  const head = body.previousElementSibling;
  head.className = 'ep-head';
  head.querySelector('button').className = 'ep-back';
  head.querySelector('button').textContent = '→ بازگشت به لیست سریال‌ها';
  body.className = 'body ep-list';
  body.removeAttribute('style');
  body.innerHTML = eps.map((e, i) => `<div class="ep-card">
    <div class="ep-top">
      <img class="ep-img" src="${pic(e.image)}" alt="" loading="lazy">
      <div class="ep-details"><span class="ep-num">قسمت ${+e.number}</span><h3 class="ep-name">${esc(e.name)}</h3></div>
      ${i ? '' : '<span class="ep-new">قسمت جدید</span>'}
    </div>
    <div class="ep-actions">
      <button class="ep-btn ep-dl" data-i="${i}">${icon(DL)} دانلود</button>
      <a class="ep-btn ep-play" href="${url(e.watch)}" target="_blank" rel="noopener">${icon(PLAY)} تماشا</a>
    </div>
  </div>`).join('') || '<p class="loading-text">هنوز قسمتی اضافه نشده است.</p>';
  addShowcase(body, s);
  body.onclick = ev => {
    const btn = ev.target.closest('[data-i]');
    if (btn) openDownload(eps[btn.dataset.i]);
  };
}

// اگر لینک معمولی گیت‌هاب (blob) داده شود به raw تبدیل می‌شود
const rawLink = u => u.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/(?:blob|raw)\//, 'https://raw.githubusercontent.com/$1/');

function addShowcase(body, s) {
  const hasVideo = s.video && s.videoOn !== false;
  if (!hasVideo && !s.continueLink) return;
  body.insertAdjacentHTML('afterbegin', `<div class="show">
    ${hasVideo ? `<div class="show-box"><video loop playsinline preload="none" controlsList="nodownload noplaybackrate" disablePictureInPicture></video>
      <button type="button" class="show-play" aria-label="پخش فیلم">${icon(PLAY)}</button><div class="show-loader" hidden></div></div>` : ''}
    ${s.continueLink ? `<a class="ep-btn ep-play show-next" target="_blank" rel="noopener" href="${url(s.continueLink)}">ادامه تماشا</a>` : ''}
  </div>`);
  if (!hasVideo) return;
  const box = $('.show-box', body), vid = $('video', box), play = $('.show-play', box), loader = $('.show-loader', box);
  const state = (loading, button) => { loader.hidden = !loading; play.hidden = !button; };
  box.onclick = () => {
    if (!vid.paused) return vid.pause();
    if (!vid.src || vid.error) vid.src = rawLink(s.video);
    state(true, false);
    vid.play().catch(() => state(false, true));
  };
  vid.onwaiting = () => { if (!vid.paused) state(true, false); };
  vid.onplaying = () => state(false, false);
  vid.onpause = () => state(false, true);
  vid.onerror = () => { state(false, true); alert('فیلم بارگذاری نشد. لینک یا فرمت آن را بررسی کنید.'); };
}

function openDownload(e) {
  const m = document.createElement('div');
  m.className = 'ep-modal';
  m.innerHTML = `<div class="ep-modal-box">
    <div class="ep-modal-head"><b>دانلود ${esc(e.name)}</b><button class="ep-close">✕</button></div>
    ${(e.qualities.length ? e.qualities : [{ q: 'دانلود' }]).map(q => `<a class="ep-quality" target="_blank" rel="noopener" href="${url(q.link || e.download)}">
      <b>کیفیت ${esc(q.q)}</b><span>${q.size ? esc(q.size) + ' ' + (q.unit === 'KB' ? 'KB' : 'MB') : ''}</span></a>`).join('')}
  </div>`;
  m.onclick = ev => { if (ev.target === m || ev.target.closest('.ep-close')) m.remove(); };
  document.body.append(m);
}
rowsBox.onclick = rowsBox.onkeydown = ev => {
  if (ev.type === 'keydown' && ev.key !== 'Enter') return;
  const c = ev.target.closest('.mini');
  if (c) openSeries(data.rows.flatMap(r => r.series).find(s => s.id === c.dataset.id));
};

/* ---------- فرم عمومی ---------- */
async function upload(file) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 700 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = bmp.width * k; c.height = bmp.height * k;
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return (await api('imgdb', { password, image: c.toDataURL('image/jpeg', .85).split(',')[1] })).url;
}
async function save() { await api('firedb', { action: 'save', password, data }); remember(); render(); }

// fields: [کلید, برچسب, نوع, اختیاری؟]
function form(title, fields, obj, done, extra) {
  const body = sheet(title);
  body.innerHTML = fields.map(([k, label, type = 'text']) => `<label>${label}
    <input name="${k}" type="${type}" ${type === 'file' ? 'accept="image/*"' : type === 'checkbox' ? (obj[k] === false ? '' : 'checked') : `value="${esc(obj[k])}"`}></label>`).join('')
    + '<div class="extra box" hidden></div><button class="btn red ok">ذخیره</button>';
  const collect = extra && extra($('.extra', body));
  const ok = $('.ok', body);
  ok.onclick = async () => {
    ok.disabled = true; ok.textContent = 'در حال ذخیره…';
    try {
      const out = {};
      for (const [k, label, type, optional] of fields) {
        const input = $(`[name=${k}]`, body);
        if (type === 'file') out[k] = input.files[0] ? await upload(input.files[0]) : obj[k];
        else if (type === 'checkbox') out[k] = input.checked;
        else out[k] = input.value.trim();
        if (!out[k] && !optional) throw new Error(label + ' الزامی است');
      }
      if (collect) Object.assign(out, collect());
      done(out);
      await save();
      body.parentElement.querySelector('button').click();
    } catch (e) {
      alert(e.message);
      ok.disabled = false; ok.textContent = 'ذخیره';
    }
  };
}

function qualities(e) {
  return box => {
    box.hidden = false;
    box.innerHTML = '<b>کیفیت‌ها</b><button class="btn">افزودن کیفیت</button>';
    const addBtn = $('button', box);
    const add = (q = {}) => addBtn.insertAdjacentHTML('beforebegin', `<div class="q box">
      <input placeholder="کیفیت (مثلا 720p)" value="${esc(q.q)}"><input placeholder="حجم" type="number" value="${esc(q.size)}">
      <select class="btn"><option>MB</option><option ${q.unit === 'KB' ? 'selected' : ''}>KB</option></select>
      <input placeholder="لینک این کیفیت (خالی = لینک دانلود اصلی)" value="${esc(q.link)}">
      <button class="btn" onclick="this.parentElement.remove()">حذف کیفیت</button></div>`);
    (e.qualities || []).forEach(add);
    addBtn.onclick = () => add();
    return () => ({ qualities: [...box.querySelectorAll('.q')].map(d => {
      const [q, size, link] = [...d.querySelectorAll('input')].map(i => i.value.trim());
      return { q, size, link, unit: $('select', d).value };
    }).filter(x => x.q) });
  };
}

function askPassword(title, run) {
  const body = sheet(title);
  body.innerHTML = '<input type="password" placeholder="رمز عبور"><button class="btn red">تأیید</button>';
  $('button', body).onclick = async () => {
    try { await run($('input', body).value); body.parentElement.querySelector('button').click(); }
    catch (e) { alert(e.message); }
  };
  $('input', body).focus();
}

/* ---------- پنل مدیریت ---------- */
function admin() {
  const body = sheet('پنل مدیریت');
  let actions = [];
  const b = (text, fn) => `<button class="btn" data-a="${actions.push(fn) - 1}">${text}</button>`;
  const commit = async () => { try { await save(); } catch (e) { alert(e.message); } draw(); };
  const remove = (list, item) => async () => { if (confirm('حذف شود؟')) { list.splice(list.indexOf(item), 1); await commit(); } };
  // بعد از ذخیره فرم، پنل دوباره ساخته می‌شود
  const edit = (title, fields, obj, done, extra) => () => form(title, fields, obj, o => { done(o); setTimeout(draw, 0); }, extra);

  const upsert = (list, item) => o => { Object.assign(item, o); if (!list.includes(item)) list.push(item); };
  const rowForm = r => { const item = r || { series: [] }; return edit('ردیف', [['name', 'نام ردیف (اختیاری)', 'text', true]], item, upsert(data.rows, item)); };
  const seriesForm = (r, x) => { const item = x || { id: uid(), episodes: [] };
    return edit('سریال', [['image', 'عکس', 'file'], ['name', 'نام'], ['count', 'تعداد قسمت‌ها', 'number'], ['genres', 'ژانرها (اختیاری)', 'text', true],
      ['video', 'لینک raw فیلم (اختیاری)', 'text', true], ['videoOn', 'نمایش فیلم', 'checkbox', true],
      ['continueLink', 'لینک دکمه ادامه تماشا (خالی = بدون دکمه)', 'text', true]], item, upsert(r.series, item)); };
  const epForm = (x, e) => () => { const item = e || {};
    edit('قسمت', [['name', 'نام قسمت'], ['number', 'شماره قسمت', 'number'], ['image', 'عکس قسمت', 'file'], ['download', 'لینک دانلود'], ['watch', 'لینک تماشا']], item, upsert(x.episodes, item), qualities(item))(); };

  function draw() {
    actions = [];
    body.innerHTML = b('ویرایش متن‌ها و اندازه کارت', edit('تنظیمات', [['title', 'عنوان سایت'], ['subtitle', 'متن زیر عنوان'], ['footer', 'متن پایین صفحه'], ['cardW', 'عرض کارت (پیکسل)', 'number'], ['cardH', 'ارتفاع عکس کارت (پیکسل)', 'number']], data, o => Object.assign(data, o)))
      + b('تغییر رمز عبور', () => askPassword('رمز جدید (حداقل ۶ حرف)', async n => {
        await api('firedb', { action: 'changePassword', password, newPassword: n }); password = n; alert('رمز تغییر کرد');
      }))
      + b('افزودن ردیف', rowForm())
      + data.rows.map((r, i) => `<div class="box"><div class="line"><b>${esc(r.name || 'ردیف ' + (i + 1))}</b><span>${b('ویرایش', rowForm(r))} ${b('حذف', remove(data.rows, r))}</span></div>
        ${b('افزودن سریال', seriesForm(r))}
        ${r.series.map(s => `<div class="box"><div class="line"><b>${esc(s.name)}</b><span>${b('ویرایش', seriesForm(r, s))} ${b('حذف', remove(r.series, s))}</span></div>
          ${b('افزودن قسمت', epForm(s))}
          ${s.episodes.map(e => `<div class="line"><span>${+e.number}. ${esc(e.name)}</span><span>${b('ویرایش', epForm(s, e))} ${b('حذف', remove(s.episodes, e))}</span></div>`).join('')}
        </div>`).join('')}</div>`).join('');
  }
  body.onclick = ev => { const a = ev.target.dataset.a; if (a !== undefined) actions[a](); };
  draw();
}

/* ---------- نگه داشتن ۳ ثانیه روی آیکون ---------- */
let timer;
const cancel = () => clearTimeout(timer);
el.brand.addEventListener('pointerdown', () => {
  cancel();
  timer = setTimeout(() => askPassword('ورود مدیر', async p => {
    await api('firedb', { action: 'login', password: p });
    password = p;
    await load(true); // پنل همیشه با آخرین اطلاعات باز می‌شود
    setTimeout(admin, 0);
  }), 3000);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach(t => el.brand.addEventListener(t, cancel));
el.brand.addEventListener('contextmenu', e => e.preventDefault());

// تا وقتی اطلاعات بارگذاری نشده پنل باز نمی‌شود تا چیزی بازنویسی نشود
async function load(fresh) {
  let j = fresh ? null : await window.siteData;
  if (!j || j.error) j = await api(fresh ? 'firedb?t=' + Date.now() : 'firedb');
  if (!fresh && loaded) return;
  if (j.data) data = { ...data, ...j.data };
  loaded = true; remember(); render();
}
function remember() { try { localStorage.setItem('siteData', JSON.stringify(data)); } catch (e) {} }

// اول نسخه ذخیره‌شده در مرورگر فوراً نمایش داده می‌شود، بعد نسخه جدید
try {
  const c = JSON.parse(localStorage.getItem('siteData'));
  if (c) { data = { ...data, ...c }; render(); }
} catch (e) {}
load().catch(console.error);
})();
