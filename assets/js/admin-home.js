import { needAdmin, adminBar } from './guard.js';
import { mountHeader, num, egp, icon } from './ui.js';
import { sb } from './supabase.js';
await needAdmin(); await mountHeader();
document.getElementById('bar').innerHTML = adminBar();
const { data: s, error } = await sb.rpc('admin_stats'); const x = s || {};
const S = [['cap', 'الطلاب', num(x.students)], ['certificate', 'الاشتراكات', num(x.enrollments)], ['hourglass', 'طلبات معلقة', num(x.pending)], ['analytics', 'الإيرادات', egp(x.revenue)]];
const el = document.getElementById('stats'); el.removeAttribute('aria-busy');
el.innerHTML = error ? '<p class="msg err">مقدرناش نحمّل الإحصائيات. اتأكد إنك طبّقت الـ migration.</p>' : S.map(([i, t, v]) => `<div class="card stat">${icon(i)}<div><b>${v}</b><span>${t}</span></div></div>`).join('');
