import { user } from './auth.js';
import { mountHeader } from './ui.js';
import { loadCourses } from './api.js';
import { CURRICULUM } from './curriculum.js';
import { carouselHTML, mountCarousel } from './carousel.js';
const root = document.getElementById('courses');
const u = await user(); mountHeader();
if (u) for (const id of ['hero-cta', 'cta-btn']) { const a = document.getElementById(id); a.href = '#courses-sec'; a.textContent = 'ابدأ المذاكرة'; }
const courses = await loadCourses(u?.id).catch(() => CURRICULUM.map(c => ({ ...c, lessons: [], price: 0, oldPrice: 0 })));
root.innerHTML = carouselHTML(courses); root.removeAttribute('aria-busy'); mountCarousel(root.firstElementChild);
