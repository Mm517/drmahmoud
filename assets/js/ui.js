import { user, signOut, isAdmin } from './auth.js';
import { TEACHER } from './config.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function toast(msg, type = 'ok') { const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3500); }
export async function mountHeader() {
  const u = await user(); const admin = u && await isAdmin(u);
  document.getElementById('site-header').innerHTML = `<div class="container nav">
    <a class="brand" href="/home/"><img src="/assets/img/teacher-profile.jpg" alt="">${esc(TEACHER.name)}</a>
    <nav class="nav-links">${window.themeButton ? window.themeButton() : ''}${admin ? '<a class="btn ghost sm" href="/stuff/coursesandlessons-managment/">الإدارة</a>' : ''}
    ${u ? '<button class="btn sm" id="out">خروج</button>' : '<a class="btn ghost sm" href="/login/">دخول</a><a class="btn sm" href="/register/">حساب جديد</a>'}</nav></div>`;
  document.getElementById('out')?.addEventListener('click', signOut);
}
