// بيطلّع ملف HTML الدرس الجاهز (قالب موحد)
export const lessonHTML = (id, slug) => `<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>الدرس</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Reem+Kufi:wght@500;700&display=swap"><script src="/assets/js/theme.js"></script><link rel="stylesheet" href="/assets/css/theme.css"><link rel="stylesheet" href="/assets/css/base.css"><link rel="stylesheet" href="/assets/css/layout.css"><link rel="stylesheet" href="/assets/css/components.css"></head>
<body><header id="site-header"></header>
<main data-lesson="${id}" data-course="${slug}"><div id="lesson-root" class="container lesson-root"></div></main>
<script type="module" src="/assets/js/lesson.js"></script></body></html>
`;
export function downloadLesson(id, slug) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lessonHTML(id, slug)], { type: 'text/html' }));
  a.download = 'index.html'; a.click();
}
