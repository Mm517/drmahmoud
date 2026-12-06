import { user, signOut, isAdmin } from './auth.js';
import { TEACHER } from './config.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const egp = n => Number(n || 0).toLocaleString('ar-EG') + ' جنيه';
export const num = n => Number(n || 0).toLocaleString('ar-EG');
export const dateAr = d => d ? new Date(d).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
export const icon = (n, cls = '') => `<img class="ico ${cls}" src="/assets/img/icons/${n}.webp" alt="" width="64" height="64" loading="lazy">`;
export function toast(msg, type = 'ok') {
  const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg;
  t.setAttribute('role', type === 'err' ? 'alert' : 'status');
  t.style.bottom = (1.2 + document.querySelectorAll('.toast').length * 3.4) + 'rem'; document.body.append(t);
  setTimeout(() => t.remove(), 3800);
}
const NAV = [['exclusive', '/courses/#exclusive', 'الحصريات', 'medal'], ['courses', '/courses/', 'الكورسات', 'books'], ['exams', '/exams/', 'الامتحانات', 'checklist'], ['account', '/account/', 'حسابي', 'backpack'], ['wallet', '/wallet/', 'محفظتي', 'payment']];
function current() {
  const p = location.pathname;
  if (p.startsWith('/courses/')) return p === '/courses/' && location.hash === '#exclusive' ? 'exclusive' : 'courses';
  return { '/exams/': 'exams', '/account/': 'account', '/wallet/': 'wallet', '/pay/': 'wallet' }[p] || '';
}
export async function mountHeader() {
  const u = await user(); const admin = u && await isAdmin(u);
  const draw = () => document.querySelectorAll('.site-nav a').forEach(a => a.dataset.k === current() ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.querySelector('.site-nav a[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  document.getElementById('site-header').innerHTML = `<div class="container nav">
    <a class="brand" href="/home/"><img src="/assets/img/teacher-profile.jpg" alt="">${esc(TEACHER.name)}</a>
    <div class="nav-links">${window.themeButton ? window.themeButton() : ''}${admin ? '<a class="btn ghost sm" href="/stuff/admin/">الإدارة</a>' : ''}
    ${u ? '<button class="btn sm" id="out">خروج</button>' : '<a class="btn ghost sm" href="/login/">دخول</a><a class="btn sm" href="/register/">حساب جديد</a>'}</div></div>
    <nav class="site-nav" aria-label="التنقل الرئيسي"><div class="container">${NAV.map(([k, h, t, i]) => `<a href="${h}" data-k="${k}"><img src="/assets/img/icons/${i}.webp" alt="" width="28" height="28">${t}</a>`).join('')}</div></nav>`;
  draw(); addEventListener('hashchange', draw);
  document.getElementById('out')?.addEventListener('click', signOut);
}
