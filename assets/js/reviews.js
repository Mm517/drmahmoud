// تقييمات الطلاب: عرض المعتمد فقط + نموذج للمسجّل (يظهر بعد موافقة المدرس)
import { esc, STAR } from './util.js';
const rtf = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });
function ago(d) {
  const s = (new Date(d) - Date.now()) / 1000;
  for (const [k, v] of [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]])
    if (Math.abs(s) >= v) return rtf.format(Math.round(s / v), k);
  return 'الآن';
}
const stars = n => `<span class="stars" role="img" aria-label="${n.toLocaleString('ar-EG')} من ٥">${[1, 2, 3, 4, 5].map(i => i <= n ? STAR.replace('<svg', '<svg class="on"') : STAR).join('')}</span>`;
const card = r => `<article class="rev-card"><div class="rev-head"><span class="avatar" aria-hidden="true">${esc([...r.name][0])}</span>
  <div><div class="rev-name">${esc(r.name)}</div><time class="rev-time" datetime="${esc(r.created_at)}">${ago(r.created_at)}</time></div></div>
  ${stars(r.rating)}<p class="rev-text">${esc(r.comment)}</p></article>`;
const link = '<a href="/login/">سجّل دخولك</a> أو <a href="/register/">أنشئ حسابًا</a>';
export async function initReviews(sb, u) {
  const track = document.getElementById('rev-track'), box = document.getElementById('rev-form-box');
  if (!sb) { track.innerHTML = '<p class="state">تعذّر تحميل التقييمات الآن.</p>'; return; }
  const { data } = await sb.from('reviews').select('id,name,rating,comment,created_at').eq('approved', true).order('created_at', { ascending: false }).limit(9);
  track.innerHTML = data?.length ? data.map(card).join('') : '<p class="state">لا توجد تقييمات بعد. كن أول من يشاركنا رأيه.</p>';
  track.classList.toggle('empty', !data?.length);
  if (!u || u.is_anonymous) { box.innerHTML = `<p class="state">${link} لتضيف تقييمك.</p>`; return; }
  box.innerHTML = `<form class="rev-form" novalidate><h3>أضف تقييمك</h3>
    <fieldset class="star-input"><legend>تقييمك</legend>${[1, 2, 3, 4, 5].map(i => `<input class="sr-only" type="radio" name="rating" id="r${i}" value="${i}"><label for="r${i}"><span class="sr-only">${i} من ٥</span>${STAR}</label>`).join('')}</fieldset>
    <label class="field">تعليقك<textarea name="comment" maxlength="500" required placeholder="اكتب رأيك في الشرح بجملة أو جملتين"></textarea></label>
    <button class="btn" type="submit">إرسال التقييم</button><p class="msg" role="status"></p></form>`;
  const f = box.firstElementChild, msg = f.querySelector('.msg'), labels = [...f.querySelectorAll('label[for^=r]')];
  const say = (t, e) => { msg.className = 'msg' + (e ? ' err' : ''); msg.textContent = t; };
  f.addEventListener('change', () => { const v = +f.rating.value; labels.forEach((l, i) => l.classList.toggle('on', i < v)); });
  f.onsubmit = async e => {
    e.preventDefault(); const rating = +f.rating.value, comment = f.comment.value.trim();
    if (!rating) return say('اختر عدد النجوم أولًا.', true);
    if (comment.length < 5) return say('اكتب تعليقًا لا يقل عن خمسة أحرف.', true);
    const name = u.user_metadata?.full_name || u.email.split('@')[0];
    const { error } = await sb.from('reviews').insert({ user_id: u.id, name, rating, comment });
    if (!error) { f.reset(); labels.forEach(l => l.classList.remove('on')); return say('شكرًا لك. سيظهر تقييمك بعد موافقة المدرس.'); }
    say(error.code === '23505' ? 'لقد أرسلت تقييمًا من قبل، وهو قيد المراجعة أو منشور.' : 'تعذّر إرسال التقييم الآن. حاول لاحقًا.', true);
  };
}
