// المراحل الدراسية: تُستخرج من صفوف الكورسات المنشورة
import { esc } from './util.js';
const box = document.getElementById('stages');
try {
  const { sb } = await import('./supabase.js');
  const { data, error } = await sb.from('courses').select('grade').eq('published', true);
  if (error) throw error;
  const grades = [...new Set((data || []).map(c => c.grade).filter(Boolean))];
  box.innerHTML = grades.length ? grades.map(g => `<li>${esc(g)}</li>`).join('') : '<li>ستظهر المراحل هنا فور إضافة الكورسات.</li>';
} catch { box.innerHTML = '<li>تعذّر تحميل المراحل الآن.</li>'; }
