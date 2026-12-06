// كتابة العنوان والجملة مرة واحدة عند فتح الصفحة (بدون حركة إذا كان المستخدم يفضّل ذلك)
(() => {
  const els = [...document.querySelectorAll('[data-type]')], hero = document.querySelector('.hero');
  if (!els.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const jobs = els.map(el => {
    const full = el.textContent.replace(/\s+/g, ' ').trim(), chars = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(n => {
      const frag = document.createDocumentFragment();
      [...n.textContent.replace(/\s+/g, ' ')].forEach(ch => { const s = document.createElement('span'); s.className = 'tc'; s.textContent = ch; chars.push(s); frag.append(s); });
      n.replaceWith(frag);
    });
    const vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true');
    while (el.firstChild) vis.append(el.firstChild);
    const sr = document.createElement('span'); sr.className = 'sr-only'; sr.textContent = full;
    el.append(sr, vis);
    return { chars, speed: +el.dataset.speed || 55 };
  });
  hero?.classList.add('typing');
  const done = () => hero?.classList.remove('typing');
  setTimeout(done, 9000); // احتياطًا: الأزرار تظهر في كل الأحوال
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  (async () => {
    await (document.fonts?.ready || Promise.resolve()); await sleep(250);
    for (const { chars, speed } of jobs) {
      let prev = null;
      for (const c of chars) { prev?.classList.remove('cur'); c.classList.add('on', 'cur'); prev = c; await sleep(c.textContent === ' ' ? 10 : speed); }
      prev?.classList.remove('cur'); await sleep(200);
    }
    done();
  })();
})();
