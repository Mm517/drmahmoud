import { user, sendLink } from './auth.js';
if (await user()) location.href = '/home/';
const form = document.querySelector('form'), box = document.getElementById('msg');
form.onsubmit = async e => {
  e.preventDefault(); const d = new FormData(form); box.className = 'msg'; box.textContent = 'ثواني...';
  const { error } = await sendLink(d.get('email'), d.get('name'));
  box.className = error ? 'msg err' : 'msg';
  box.textContent = error ? 'الإيميل غلط أو حصلت مشكلة. راجعه وجرّب تاني.' : 'بعتنالك رابط الدخول. افتح إيميلك واضغط عليه.';
};
