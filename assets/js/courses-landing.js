// كروت الكورسات في الصفحة الخارجية (جدول courses في Supabase)
import { esc, num } from './util.js';
const ICON = { 'أحياء': 'i-bio', 'علوم': 'i-sci', 'نبات': 'i-plant' }, ORDER = ['أحياء', 'علوم', 'نبات'];
const icon = s => `<svg aria-hidden="true"><use href="#${ICON[s] || 'i-bio'}"/></svg>`;
const card = c => `<article class="c-card" data-subject="${esc(c.subject)}">
  <div class="c-top"><span class="c-subj">${icon(c.subject)}${esc(c.subject)}</span>
  <span class="c-price ${c.price > 0 ? '' : 'free'}">${c.price > 0 ? num(c.price) + ' جنيه' : 'مجاني'}</span></div>
  <h3>${esc(c.title)}</h3>${c.grade ? `<p class="c-grade">${esc(c.grade)}</p>` : ''}
  <p class="c-desc">${esc(c.description)}</p>
  <a class="btn ghost" href="/home/#${encodeURIComponent(c.slug)}">شوف الدروس</a></article>`;
export async function renderCourses(sb) {
  const panel = document.getElementById('course-cards'), tabs = document.getElementById('course-tabs');
  const state = t => { panel.innerHTML = `<p class="state">${t}</p>`; tabs.hidden = true; };
  if (!sb) return state('تعذّر تحميل الكورسات الآن. حدّث الصفحة بعد قليل.');
  const { data, error } = await sb.from('courses').select('id,slug,title,subject,grade,description,price').eq('published', true).order('id');
  if (error) return state('تعذّر تحميل الكورسات الآن. حدّث الصفحة بعد قليل.');
  if (!data.length) return state('ستظهر الكورسات هنا فور إضافتها.');
  const subjects = [...new Set(data.map(c => c.subject))].sort((a, b) => (ORDER.indexOf(a) + 1 || 9) - (ORDER.indexOf(b) + 1 || 9));
  const draw = s => { panel.innerHTML = data.filter(c => s === 'all' || c.subject === s).map(card).join(''); };
  tabs.innerHTML = [['all', 'الكل'], ...subjects.map(s => [s, s])].map(([k, t], i) =>
    `<button class="tab" role="tab" id="tab-${i}" data-s="${esc(k)}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-controls="course-cards">${k === 'all' ? '' : icon(k)}${esc(t)}</button>`).join('');
  tabs.hidden = subjects.length < 2; draw('all');
  const btns = [...tabs.children];
  const pick = b => { btns.forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; }); panel.setAttribute('aria-labelledby', b.id); draw(b.dataset.s); };
  tabs.onclick = e => { const b = e.target.closest('.tab'); b && pick(b); };
  tabs.onkeydown = e => {
    const i = btns.indexOf(document.activeElement), d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (i < 0 || !d) return;
    e.preventDefault(); const b = btns[(i + d + btns.length) % btns.length]; b.focus(); pick(b);
  };
}
