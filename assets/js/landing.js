// تشغيل الصفحة الخارجية: الكورسات + الأرقام + التقييمات + حالة الدخول
import { observeCounters } from './counters.js';
import { renderCourses } from './courses-landing.js';
import { initReviews } from './reviews.js';
import { TEACHER } from './config.js';
let sb = null; try { sb = (await import('./supabase.js')).sb; } catch {}
const session = sb ? (await sb.auth.getSession().catch(() => ({ data: {} }))).data.session : null, u = session?.user || null;
async function stats() {
  const box = document.getElementById('stats'), set = (k, n) => { const el = box.querySelector(`[data-stat="${k}"]`); if (el && n > 0) { el.hidden = false; el.querySelector('b').dataset.count = n; } };
  set('years', TEACHER.years);
  if (sb) { const { data } = await sb.rpc('public_stats').catch(() => ({})); set('students', data?.students); set('lessons', data?.lessons); }
  if (box.querySelectorAll('.stat:not([hidden])').length >= 2) { box.hidden = false; observeCounters(box); }
}
if (u && !u.is_anonymous) {
  document.querySelectorAll('.menu-actions').forEach(m => m.innerHTML = '<a class="btn ghost" href="/home/">دروسي</a><button class="btn" type="button" data-out>خروج</button>');
  document.querySelector('[data-out]')?.addEventListener('click', async () => { await sb.auth.signOut(); location.reload(); });
}
await Promise.all([renderCourses(sb), initReviews(sb, u), stats()]);
