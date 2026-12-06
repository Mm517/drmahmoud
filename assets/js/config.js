// حط بيانات مشروع Supabase هنا (Project Settings > API)
export const SUPABASE_URL = 'https://cijujqhxdjpvuyzbxedf.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNpanVqcWh4ZGpwdnV5emJ4ZWRmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI3MTU3NjgsImV4cCI6MjEwODI5MTc2OH0.GEF6l_B-6xPfcoct2qE_tU_v4n4vpHtdSWyGDioc4CE';
export const TEACHER = { name: 'د. محمود فتحي', youtube: 'https://www.youtube.com/@Dr.MahmoudFathy' };
// طرق الدفع (غيّر الأرقام لأرقامك الحقيقية، والصور من assets/img/icons أو ارفع لوجو خاص بيك)
export const PAYMENT_METHODS = [
  { id: 'vodafone', name: 'فودافون كاش', number: '01000000000', img: '/assets/img/icons/payment.webp' },
  { id: 'instapay', name: 'إنستا باي', number: 'mahmoud@instapay', img: '/assets/img/icons/fast.webp' },
  { id: 'bank', name: 'تحويل بنكي', number: 'EG00 0000 0000 0000 0000', img: '/assets/img/icons/secure.webp' },
];
