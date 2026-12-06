import { sb } from './supabase.js';
export const listCourses = () => sb.from('courses').select('*').eq('published', true).order('id');
export const listLessons = () => sb.from('lessons').select('id,course_id,title,is_free,position').order('position');
export const getLesson = id => sb.from('lessons').select('id,title,is_free,course_id,courses(id,slug,title,price)').eq('id', id).single();
export const getMedia = id => sb.from('lesson_media').select('video_url,notes_html').eq('lesson_id', id).maybeSingle();
export async function myCourseIds(uid) { const { data } = await sb.from('enrollments').select('course_id').eq('user_id', uid); return (data || []).map(x => x.course_id); }
