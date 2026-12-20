// Ziyaretçinin seçtiği dili hatırlar; ana sayfa başka dile yönlendirmesin diye (bkz. vercel.json)
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a.lang-btn');
  if (a) document.cookie = 'dil=' + a.hreflang + ';path=/;max-age=31536000;samesite=lax';
});
