import { needUser } from './guard.js';
import { mountHeader, esc, egp, icon, toast } from './ui.js';
import { sb } from './supabase.js';
import { loadCourses, lessonUrl, say } from './api.js';
const u = await needUser(); await mountHeader();
const slug = document.querySelector('main').dataset.course, root = document.getElementById('course-root');
const c = (await loadCourses(u.id)).find(x => x.slug === slug);
if (!c) { root.innerHTML = '<p class="empty">الكورس ده مش موجود.</p>'; throw new Error('nf'); }
document.title = `${c.title} | د. محمود فتحي`;
const [{ data: bal }, ex] = await Promise.all([sb.from('wallets').select('balance').eq('user_id', u.id).maybeSingle(), c.id ? sb.from('exams').select('*').eq('course_id', c.id).eq('published', true) : { data: [] }]);
const balance = bal?.balance || 0;
const buy = !c.db ? '<span class="chip off">الكورس هيتفتح قريبًا</span>' : c.owned ? '<span class="chip ok">إنت مشترك ✓</span>'
  : `<span class="price">${egp(c.price)}</span><a class="btn" href="/pay/?course=${slug}">اشترك دلوقتي</a><button class="btn ghost" id="wb"${balance < c.price ? ' disabled' : ''}>اشترك من المحفظة (${egp(balance)})</button>`;
root.innerHTML = `<p><a href="/courses/">كل الكورسات</a> / ${esc(c.title)}</p>
 <div class="two" style="margin-top:1rem"><div class="c-cover" style="border-radius:var(--r);border:1px solid var(--line)"><img src="${c.img}" alt="${esc(c.title)}" width="768" height="512"></div>
 <div class="stack"><span class="chip">${esc(c.unit)}</span><h1 style="font-size:2rem">${esc(c.title)}</h1><p class="muted">${esc(c.desc)}</p><div class="row">${buy}</div></div></div>
 <section class="group"><h2>الدروس</h2>${c.lessons.length ? `<ul class="list">${c.lessons.map(l => { const open = l.is_free || c.owned; return `<li><a class="item" href="${open ? lessonUrl(slug, l.id) : '/pay/?course=' + slug}">${icon(open ? 'abc' : 'secure')}<span class="grow"><h3>${esc(l.title)}</h3></span>${l.is_free && c.price ? '<span class="chip ok">مجاني</span>' : open ? '' : '<span class="chip paid">للمشتركين</span>'}</a></li>`; }).join('')}</ul>` : '<p class="empty">الدروس هتتضاف قريبًا.</p>'}</section>
 ${ex.data?.length ? `<section class="group"><h2>الامتحانات</h2><ul class="list">${ex.data.map(e => `<li class="item">${icon('checklist')}<span class="grow"><h3>${esc(e.title)}</h3><span class="meta"><span class="chip">${e.duration_min} دقيقة</span><span class="chip">${e.total_marks} درجة</span></span></span><a class="btn sm" href="/exams/">اذهب للامتحانات</a></li>`).join('')}</ul></section>` : ''}`;
document.getElementById('wb')?.addEventListener('click', async e => {
  if (!confirm(`هتشترك في «${c.title}» بـ ${egp(c.price)} من رصيدك؟`)) return; e.target.disabled = true;
  const { error } = await sb.rpc('buy_course_with_wallet', { p_course: c.id });
  if (error) { toast(say(error), 'err'); e.target.disabled = false; } else { toast('تم الاشتراك بنجاح 🎉'); setTimeout(() => location.reload(), 800); }
});
