/* ===== إعدادات الموقع: غيّر القيم هنا بس، وهتتغير في الموقع كله ===== */
const SITE = {
  name:  'عالم الألعاب',
  email: 'YOUR_EMAIL@example.com'   // ← حط إيميل الموقع هنا
};

/* أي عنصر عليه class="site-email" بيتملي بالإيميل أوتوماتيك */
document.querySelectorAll('.site-email').forEach(a=>{
  a.textContent = SITE.email;
  if(a.tagName==='A') a.href = 'mailto:' + SITE.email;
});
