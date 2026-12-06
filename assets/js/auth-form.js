import { user, sendLink } from './auth.js';
if (await user()) location.href = '/home/';
const form = document.querySelector('form'), box = document.getElementById('msg'), isRegister = !!form.elements.namedItem('name');
form.onsubmit = async e => {
  e.preventDefault(); const d = new FormData(form); box.className = 'msg'; box.textContent = 'ثواني...';
  const { error } = await sendLink(d.get('email'), d.get('name'), isRegister);
  box.className = error ? 'msg err' : 'msg';
  box.textContent = error ? isRegister ? 'الإيميل غلط أو حصلت مشكلة. راجعه وجرّب تاني.' : 'مفيش حساب بالإيميل ده، أو حصلت مشكلة. لو مسجلتش قبل كده اعمل حساب جديد.' : 'بعتنالك رابط الدخول. افتح إيميلك واضغط عليه.';
};
