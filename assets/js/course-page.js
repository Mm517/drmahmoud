import { needUser } from './guard.js';
import { mountHeader, esc, egp, toast } from './ui.js';
import { sb } from './supabase.js';
import { loadCourses, lessonUrl, say } from './api.js';
const u = await needUser(); await mountHeader();
const slug = document.querySelector('main').dataset.course, root = document.getElementById('course-root');
const c = (await loadCourses(u.id)).find(x => x.slug === slug);
if (!c) { root.innerHTML = '<p class="empty">الكورس ده مش موجود.</p>'; throw new Error('nf'); }
document.title = `${c.title} | د. محمود فتحي`;
const [{ data: bal }, ex] = await Promise.all([sb.from('wallets').select('balance').eq('user_id', u.id).maybeSingle(), c.id ? sb.from('exams').select('*').eq('course_id', c.id).eq('published', true) : { data: [] }]);
const balance = bal?.balance || 0;
const media = (img, ico, num, locked) => `<div class="lc-media">${img ? `<img class="lc-img" src="${esc(img)}" alt="" loading="lazy" onerror="this.remove()">` : ''}<img class="lc-ico" src="/assets/img/icons/${ico}.webp" alt="" width="128" height="128" loading="lazy">${num ? `<span class="lc-num">${num}</span>` : ''}${locked ? '<span class="lc-lock" title="للمشتركين"><img src="/assets/img/icons/secure.webp" alt="" width="40" height="40"></span>' : ''}</div>`;
const lessonCard = (l, i) => { const open = l.is_free || c.owned;
  return `<a class="lesson-card${open ? '' : ' lc-locked'}" href="${open ? lessonUrl(slug, l.id) : '/pay/?course=' + slug}">${media(l.image_url, 'abc', i + 1, !open)}<div class="lc-body"><h3>${esc(l.title)}</h3><span class="meta">${l.is_free && c.price ? '<span class="chip ok">مجاني</span>' : open ? '<span class="chip">ابدأ الدرس</span>' : '<span class="chip paid">للمشتركين</span>'}</span></div></a>`; };
const examCard = e => `<a class="lesson-card lc-exam" href="/exams/">${media('', 'checklist', 0, false)}<div class="lc-body"><span class="eyebrow">امتحان</span><h3>${esc(e.title)}</h3><span class="meta">${e.duration_min ? `<span class="chip">${e.duration_min} دقيقة</span>` : ''}${e.total_marks ? `<span class="chip">${e.total_marks} درجة</span>` : ''}</span></div></a>`;
const buy = !c.db ? '<span class="chip off">الكورس هيتفتح قريبًا</span>' : c.owned ? '<span class="chip ok">إنت مشترك ✓</span>'
  : `<span class="price">${egp(c.price)}</span><a class="btn" href="/pay/?course=${slug}">اشترك دلوقتي</a><button class="btn ghost" id="wb"${balance < c.price ? ' disabled' : ''}>اشترك من المحفظة (${egp(balance)})</button>`;
root.innerHTML = `<p><a href="/courses/">كل الكورسات</a> / ${esc(c.title)}</p>
 <div class="two" style="margin-top:1rem"><div class="c-cover" style="border-radius:var(--r);border:1px solid var(--line)"><img src="${c.img}" alt="${esc(c.title)}" width="768" height="512"></div>
 <div class="stack"><span class="chip">${esc(c.unit)}</span><h1 style="font-size:2rem">${esc(c.title)}</h1><p class="muted">${esc(c.desc)}</p><div class="row">${buy}</div></div></div>
 <section class="group"><h2>الدروس <span class="chip">${c.lessons.length}</span></h2>${c.lessons.length ? `<div class="lessons-grid">${c.lessons.map((l, i) => lessonCard(l, i)).join('')}</div>` : '<p class="empty">الدروس هتتضاف قريبًا.</p>'}</section>
 ${ex.data?.length ? `<section class="group"><h2>الامتحانات <span class="chip">${ex.data.length}</span></h2><div class="lessons-grid">${ex.data.map(examCard).join('')}</div></section>` : ''}`;
document.getElementById('wb')?.addEventListener('click', async e => {
  if (!confirm(`هتشترك في «${c.title}» بـ ${egp(c.price)} من رصيدك؟`)) return; e.target.disabled = true;
  const { error } = await sb.rpc('buy_course_with_wallet', { p_course: c.id });
  if (error) { toast(say(error), 'err'); e.target.disabled = false; } else { toast('تم الاشتراك بنجاح 🎉'); setTimeout(() => location.reload(), 800); }
});
