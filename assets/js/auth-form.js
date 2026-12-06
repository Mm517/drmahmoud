import { user, login, registerStudent } from './auth.js';
if (await user()) location.href = '/home/';
const form = document.querySelector('form'), box = document.getElementById('msg');
const isRegister = !!form.elements.namedItem('name');
const say = (t, err) => { box.className = err ? 'msg err' : 'msg'; box.textContent = t; };
const errors = {
  invalid_username: 'اسم المستخدم لازم يكون 3 إلى 20 حرف إنجليزي صغير أو أرقام أو _',
  invalid_password: 'كلمة المرور لازم تكون 6 حروف على الأقل',
  invalid_name: 'اكتب اسمك بشكل صحيح',
  username_taken: 'اسم المستخدم ده محجوز، اختار اسم تاني',
};
form.onsubmit = async e => {
  e.preventDefault(); const d = new FormData(form); say('ثواني...');
  const id = String(d.get('username')).trim(), pw = String(d.get('password'));
  const { error } = isRegister ? await registerStudent(id, String(d.get('name')), pw) : await login(id, pw);
  if (error) return say(isRegister ? (errors[error.message] || 'حصلت مشكلة، جرّب تاني.') : 'اسم المستخدم أو كلمة المرور غلط.', true);
  location.href = '/home/';
};
