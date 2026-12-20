// "Kalkan özel şef" sayfası. Metin seo-metin.mjs'de, başlık etiketleri seo.mjs'den gelir.
import { SEF, SAYFA } from './seo-metin.mjs';
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export const FIYAT = ['breakfast', 'chicken-bbq', 'bbq-menu', 'mediterranean-night', 'fish-bbq', 'turkish-night', 'chefs-table'].map(s => `menu/${s}.html`);
export function sefSayfasi(l, dil, bas) {
  const t = SEF[l], y = f => SAYFA[f].yol[l], ev = y('index.html'), wa = `https://wa.me/905397430781?text=${encodeURIComponent(t.wamsg)}`;
  const diller = ['tr', 'en', 'ru'].map((d, i) => `<a class="lang-btn" href="${SAYFA['ozel-sef-kalkan.html'].yol[i]}" hreflang="${d}"${i === l ? ' aria-current="true"' : ''}>${d.toUpperCase()}</a>`).join('');
  return `<!DOCTYPE html>
<html lang="${dil}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
${bas}
  <link rel="stylesheet" href="/assets/fonts/fonts.css">
  <style>
    *{box-sizing:border-box}html{scroll-behavior:smooth}
    body{margin:0;font:400 17px/1.65 Inter,system-ui,sans-serif;color:#1A1814;background:#FAF6EE}
    h1,h2,h3{font-family:"Cormorant Garamond",serif;font-weight:600;color:#0F2236;letter-spacing:-.01em;margin:0;text-wrap:balance}
    h1{font-size:clamp(2.6rem,6.2vw,4.9rem);line-height:1.02;font-weight:500}h2{font-size:clamp(2rem,3.6vw,2.9rem);line-height:1.1}
    p{margin:0}a{color:inherit}img{display:block;max-width:100%}
    a:focus-visible,summary:focus-visible{outline:2px solid #C5582B;outline-offset:3px;border-radius:4px}
    .w{max-width:1120px;margin:0 auto;padding:0 20px}
    .ust{border-bottom:1px solid #E5D9BE}.ust .w{display:flex;align-items:center;gap:22px;min-height:72px}
    .logo{display:flex;align-items:center;gap:11px;text-decoration:none;font:600 1.4rem/1 "Cormorant Garamond",serif;color:#0F2236;margin-right:auto}.logo img{height:46px;width:auto;border-radius:6px}
    .ust nav{display:flex;gap:24px;font-size:.92rem;font-weight:500}.ust nav a{text-decoration:none;padding:12px 0}.ust nav a:hover{color:#C5582B}
    .dil{display:flex;background:#F2EBDA;border-radius:99px;padding:3px}.lang-btn{font-size:.75rem;font-weight:600;text-decoration:none;padding:9px 11px;border-radius:99px;line-height:1.2}.lang-btn:hover{color:#C5582B}.lang-btn[aria-current="true"]{background:#1B3A5B;color:#FAF6EE}
    .giris{display:grid;grid-template-columns:1.1fr .9fr;gap:56px;align-items:center;padding-top:64px;padding-bottom:76px}.giris p{font-size:1.14rem;color:#5C5648;max-width:34em;margin:24px 0 32px}
    .giris img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:200px 200px 10px 10px}
    .dg{display:flex;flex-wrap:wrap;gap:12px 22px;align-items:center}
    .wa{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:12px 26px;border-radius:99px;background:#D9923B;color:#1A1814;font-weight:600;text-decoration:none;transition:transform .2s cubic-bezier(.2,.8,.2,1)}.wa:hover{transform:translateY(-2px);background:#E0A050}.wa:active{transform:none}
    .ln{font-weight:600;text-underline-offset:5px;text-decoration-thickness:1px;padding:10px 0;display:inline-block}.ln:hover{color:#C5582B}
    section{padding:72px 0}
    .fiyat{background:#0F2236;color:#FAF6EE}.fiyat h2{color:#FAF6EE}.fiyat ul{list-style:none;margin:34px 0 26px;padding:0}
    .fiyat li a{display:grid;grid-template-columns:auto 1fr auto;align-items:baseline;gap:0 14px;padding:15px 0;text-decoration:none}
    .fiyat b{font:500 clamp(1.5rem,2.6vw,2.05rem)/1.15 "Cormorant Garamond",serif}.fiyat i{border-bottom:2px dotted rgba(250,246,238,.35);transform:translateY(-5px)}.fiyat strong{font:600 clamp(1.5rem,2.6vw,2.05rem)/1 "Cormorant Garamond",serif;color:#E4A04C}
    .fiyat span{grid-column:1/-1;color:rgba(250,246,238,.74);font-size:.97rem;margin-top:3px}.fiyat li a:hover b{color:#E4A04C}.fiyat p{color:rgba(250,246,238,.78);max-width:44em;font-size:.97rem;margin-bottom:8px}.fiyat .ln:hover{color:#E4A04C}
    ol{list-style:none;counter-reset:a;margin:38px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:30px}ol li{counter-increment:a}ol li::before{content:counter(a);font:500 3.2rem/1 "Cormorant Garamond",serif;color:#C5582B}
    h3{font-size:1.5rem;line-height:1.2;margin:8px 0 6px}li p,dd{color:#5C5648}
    .kim{background:#F2EBDA}.kim .w{display:grid;grid-template-columns:300px 1fr;gap:56px;align-items:center}.kim img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;object-position:50% 20%;border-radius:10px}.kim p{margin:20px 0 14px;max-width:38em;font-size:1.08rem}
    .iki{display:grid;grid-template-columns:1fr 1fr;gap:64px}dl{margin:26px 0}dt{font:600 1.5rem/1.2 "Cormorant Garamond",serif;color:#0F2236}dd{margin:4px 0 20px}
    details{border-bottom:1px solid #E5D9BE}details:first-of-type{margin-top:20px}summary{cursor:pointer;padding:16px 30px 16px 0;font-weight:600;list-style:none;position:relative}summary::-webkit-details-marker{display:none}summary::after{content:"+";position:absolute;right:6px;top:11px;font-size:1.45rem;font-weight:400;color:#C5582B}details[open] summary::after{content:"–"}details p{padding:0 0 18px;color:#5C5648}
    .son{background:#1B3A5B}.son h2{color:#FAF6EE;margin-bottom:26px}.son .ln{color:#FAF6EE}.son .ln:hover{color:#E4A04C}
    footer{background:#0F2236;color:rgba(250,246,238,.78);font-size:.92rem;padding:30px 0}footer .w{display:flex;flex-wrap:wrap;gap:8px 26px;align-items:center}footer a{padding:10px 0}
    @media(max-width:820px){body{font-size:16px}.ust nav{display:none}.ust .w{gap:10px}.giris{grid-template-columns:1fr;gap:34px;padding-top:34px;padding-bottom:52px}.giris img{aspect-ratio:1;border-radius:160px 160px 10px 10px}section{padding:54px 0}ol{grid-template-columns:1fr;gap:20px}ol li{display:grid;grid-template-columns:46px 1fr}ol li p,ol li h3{grid-column:2}ol li::before{grid-row:1/3;font-size:2.7rem}h3{margin-top:4px}.kim .w,.iki{grid-template-columns:1fr;gap:34px}.kim img{max-width:260px}.dg .wa{width:100%;justify-content:center}.lang-btn{padding:13px 12px}}
    @media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
  </style>
</head>
<body>
<header class="ust"><div class="w">
  <a class="logo" href="${ev}"><img src="/brand_assets/kalimera-logo.jpeg" alt="" />Kalimera Kitchen</a>
  <nav><a href="${ev}">${e(t.nav[0])}</a><a href="${y('menus.html')}">${e(t.nav[1])}</a><a href="${y('nurdan.html')}">${e(t.nav[2])}</a></nav>
  <div class="dil">${diller}</div>
</div></header>
<main>
<div class="w giris">
  <div><h1>${e(t.h1)}</h1><p>${e(t.giris)}</p><div class="dg"><a class="wa" href="${wa}" target="_blank" rel="noopener">${e(t.wa)}</a><a class="ln" href="${y('menus.html')}">${e(t.menu)}</a></div></div>
  <img src="/brand_assets/w/turkish-spread.webp" alt="${e(t.foto)}" width="900" height="1125" fetchpriority="high" />
</div>
<section class="fiyat"><div class="w"><h2>${e(t.fh)}</h2>
  <ul>${FIYAT.map((f, i) => `\n    <li><a href="${y(f)}"><b>${e(SAYFA[f].ad[l])}</b><i></i><strong>£${SAYFA[f].fiyat}</strong><span>${e(t.ic[i])}</span></a></li>`).join('')}
  </ul><p>${e(t.fnot)}</p><a class="ln" href="${y('menu/build.html')}">${e(t.kendi)}</a></div></section>
<section><div class="w"><h2>${e(t.nh)}</h2><ol>${t.n.map(([a, b]) => `<li><h3>${e(a)}</h3><p>${e(b)}</p></li>`).join('')}</ol></div></section>
<section class="kim"><div class="w"><img src="/brand_assets/w/nurdan.webp" alt="Nurdan Değirmenci" width="600" height="750" loading="lazy" /><div><h2>${e(t.kh)}</h2><p>${e(t.k)}</p><a class="ln" href="${y('nurdan.html')}">${e(t.kl)}</a></div></div></section>
<section><div class="w iki"><div><h2>${e(t.yh)}</h2><dl>${t.y.map(([a, b]) => `<dt>${e(a)}</dt><dd>${e(b)}</dd>`).join('')}</dl><p>${e(t.yer)}</p></div>
  <div><h2>${e(t.sh)}</h2>${t.s.map(([a, b], i) => `<details${i ? '' : ' open'}><summary>${e(a)}</summary><p>${e(b)}</p></details>`).join('')}</div></div></section>
<section class="son"><div class="w"><h2>${e(t.son)}</h2><div class="dg"><a class="wa" href="${wa}" target="_blank" rel="noopener">${e(t.wa)}</a><a class="ln" href="tel:+905397430781">+90 539 743 07 81</a></div></div></section>
</main>
<footer><div class="w"><span>Kalimera Kitchen, Kalkan</span><a href="${ev}">${e(t.nav[0])}</a><a href="${y('menus.html')}">${e(t.nav[1])}</a><a href="${y('nurdan.html')}">${e(t.nav[2])}</a><a href="https://instagram.com/kalimerakitchen" target="_blank" rel="noopener">Instagram</a></div></footer>
<script src="/assets/dil.js" defer></script>
</body>
</html>
`;
}
