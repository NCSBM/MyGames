/* ===== إعدادات الموقع: غيّر القيم هنا بس، وهتتغير في الموقع كله ===== */
const SITE = {
  name:  'عالم الألعاب',
  email: 'YOUR_EMAIL@example.com',   // ← حط إيميل الموقع هنا

  /* إعلانات الألعاب (Google H5 Games Ads): سيبها فاضية لحد ما AdSense يقبل الموقع */
  adsClient: '',          // ← بعد القبول: 'ca-pub-XXXXXXXXXXXXXXXX'
  adsTest:   false,       // ← true عشان تجرب الإعلانات التجريبية قبل التشغيل الحقيقي

  /* أول يوم رمضان (لفوازير رمضان). غيّره لو الرؤية اختلفت */
  ramadanStart: '2027-02-08'
};

/* أي عنصر عليه class="site-email" بيتملي بالإيميل أوتوماتيك */
document.querySelectorAll('.site-email').forEach(a=>{
  a.textContent = SITE.email;
  if(a.tagName==='A') a.href = 'mailto:' + SITE.email;
});
