// نماذج الدخول والتسجيل واستعادة كلمة السر وتعيين كلمة جديدة (حسب data-mode)
const form = document.querySelector('form[data-mode]'), mode = form.dataset.mode, box = document.getElementById('msg');
const say = (t, err) => { box.className = 'msg' + (err ? ' err' : ''); box.textContent = t; };
const A = await import('./auth.js').catch(() => null);
if (!A) say('تعذّر الاتصال بالخادم. تحقق من الإنترنت ثم أعد تحميل الصفحة.', true);
document.querySelectorAll('[data-guest]').forEach(b => b.onclick = () => { A?.setGuest(true); location.href = '/home/'; });
document.querySelectorAll('[data-toggle-pass]').forEach(b => b.onclick = () => {
  const i = b.parentElement.querySelector('input'), show = i.type === 'password';
  i.type = show ? 'text' : 'password'; b.setAttribute('aria-pressed', show);
  b.setAttribute('aria-label', show ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور');
});
if (A && mode !== 'reset' && await A.user()) location.href = '/home/';
if (A && mode === 'reset') { // رابط الاستعادة يضع جلسة مؤقتة في المتصفح
  await new Promise(r => setTimeout(r, 700));
  if (!await A.user()) say('رابط الاستعادة غير صالح أو انتهت مدته. اطلب رابطًا جديدًا.', true);
}
form.onsubmit = async e => {
  e.preventDefault(); if (!A) return;
  const d = Object.fromEntries(new FormData(form)), btn = form.querySelector('button[type=submit]');
  const email = (d.email || '').trim();
  if ((mode === 'register' || mode === 'reset') && A.passwordProblem(d.password)) return say(A.passwordProblem(d.password), true);
  if ((mode === 'register' || mode === 'reset') && d.password !== d.confirm) return say('كلمتا المرور غير متطابقتين.', true);
  btn.disabled = true; say('لحظة من فضلك...');
  let res;
  try {
    if (mode === 'login') res = await A.signIn(email, d.password);
    else if (mode === 'register') res = await A.signUp(email, d.password, d.name.trim());
    else if (mode === 'forgot') res = await A.forgot(email);
    else res = await A.setPassword(d.password);
  } catch (err) { res = { error: err }; }
  btn.disabled = false;
  if (res.error) return say(A.arError(res.error), true);
  A.setGuest(false);
  if (mode === 'login') location.href = '/home/';
  else if (mode === 'register') res.data.session ? location.href = '/home/' : say('تم إنشاء الحساب. أرسلنا رسالة تأكيد إلى بريدك؛ افتحها ثم سجّل الدخول.');
  else if (mode === 'forgot') say('أرسلنا رابط استعادة كلمة المرور إلى بريدك. تفقد صندوق الوارد.');
  else { say('تم تغيير كلمة المرور. جارٍ تحويلك...'); setTimeout(() => location.href = '/home/', 1200); }
};
