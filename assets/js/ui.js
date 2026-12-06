import { user, signOut, isAdmin, isGuest } from './auth.js';
import { TEACHER } from './config.js';
import { esc, themeBtn } from './util.js';
export { esc };
export function toast(msg, type = 'ok') { const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3500); }
export async function mountHeader() {
  const u = await user(), admin = u && await isAdmin(u);
  document.getElementById('site-header').innerHTML = `<div class="container nav">
    <a class="brand" href="/"><img src="/assets/img/teacher-profile.jpg" alt="">${esc(TEACHER.name)}</a>
    <nav class="nav-links" aria-label="القائمة">${themeBtn}${admin ? '<a class="btn ghost sm" href="/stuff/coursesandlessons-managment/">الإدارة</a>' : ''}
    ${u ? '<button class="btn sm" id="out">خروج</button>' : `${isGuest() ? '<span class="chip">ضيف</span>' : ''}<a class="btn sm" href="/login/">دخول</a>`}</nav></div>`;
  document.getElementById('out')?.addEventListener('click', signOut);
  window.syncTheme?.();
}
