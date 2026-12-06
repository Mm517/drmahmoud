import { needUser } from './guard.js';
import { mountHeader } from './ui.js';
import { loadCourses } from './api.js';
import { carouselHTML, mountCarousel } from './carousel.js';
const u = await needUser(); await mountHeader();
const courses = await loadCourses(u.id), root = document.getElementById('app');
// الدروس جوا صفحة كل كورس بس — هنا الكورسات فقط
root.innerHTML = carouselHTML(courses); root.removeAttribute('aria-busy'); mountCarousel(root.firstElementChild);
