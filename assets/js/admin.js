import { requireUser, isAdmin } from './auth.js';
import { adminBar } from './guard.js';
import { mountHeader } from './ui.js';
const u = await requireUser(); await mountHeader();
document.getElementById('bar').innerHTML = adminBar();
const view = document.getElementById('view');
if (!await isAdmin(u)) { view.innerHTML = '<p class="msg err">الصفحة دي للإدارة بس.</p>'; throw new Error('forbidden'); }
const tabs = { courses: ['الكورسات', './admin-courses.js'], lessons: ['الدروس', './admin-lessons.js'], codes: ['الأكواد', './admin-codes.js'], requests: ['طلبات التحويل', './admin-requests.js'] };
const nav = document.getElementById('tabs');
nav.innerHTML = Object.entries(tabs).map(([k, [t]]) => `<button class="btn ghost sm" data-k="${k}">${t}</button>`).join('');
async function open(k) { nav.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === k)); view.innerHTML = ''; view.onclick = null; (await import(tabs[k][1])).mount(view); }
nav.onclick = e => e.target.dataset.k && open(e.target.dataset.k);
open('courses');
