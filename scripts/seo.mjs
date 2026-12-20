// node scripts/seo.mjs  -> Türkçe sayfaların başlık etiketlerini yazar; en/ ve ru/ sayfalarını, site haritasını ve CSS'i üretir.
// Kaynak HER ZAMAN kökteki Türkçe sayfadır; en/ ve ru/ elle düzenlenmez. Alerjen değişince önce scripts/alerjen.mjs, sonra bu.
import { createRequire } from 'module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { execFileSync } from 'child_process';
import { homedir } from 'os';
import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { SITE, SAYFA, SEF, SABIT } from './seo-metin.mjs';
import { sefSayfasi, FIYAT } from './sef-sablon.mjs';
const { chromium } = createRequire(homedir() + '/node_modules/')('playwright-core');
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const DIL = ['tr', 'en', 'ru'], LOC = ['tr_TR', 'en_GB', 'ru_RU'], gun = new Date().toISOString().slice(0, 10);
const e = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const oku = p => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const yaz = (p, t) => { mkdirSync(dirname(p), { recursive: true }); if (!existsSync(p) || oku(p) !== t) writeFileSync(p, t); };
const url = y => SITE + y;

function etiket(f, l) {
  const s = SAYFA[f], [t, d] = s[DIL[l]], img = `${SITE}/brand_assets/${s.img}`;
  return `  <!-- seo -->
  <title>${e(t)}</title>
  <meta name="description" content="${e(d)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${url(s.yol[l])}" />
${DIL.map((x, i) => `  <link rel="alternate" hreflang="${x}" href="${url(s.yol[i])}" />`).join('\n')}
  <link rel="alternate" hreflang="x-default" href="${url(s.yol[1])}" />
  <meta property="og:type" content="${s.tip ?? 'website'}" />
  <meta property="og:site_name" content="Kalimera Kitchen" />
  <meta property="og:url" content="${url(s.yol[l])}" />
  <meta property="og:title" content="${e(t)}" />
  <meta property="og:description" content="${e(d)}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:locale" content="${LOC[l]}" />
${LOC.filter((_, i) => i !== l).map(x => `  <meta property="og:locale:alternate" content="${x}" />`).join('\n')}
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.ico" sizes="32x32" />
  <link rel="icon" type="image/png" sizes="192x192" href="/brand_assets/favicon-192.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/brand_assets/apple-touch-icon.png" />
  <!-- /seo -->`;
}
const ESKI = /^ *(?:<title>.*<\/title>|<meta (?:name="(?:description|keywords|robots|twitter:[^"]*)"|property="[^"]*")[^\n]*|<link rel="(?:canonical|alternate|icon|apple-touch-icon)"[^\n]*)\n/gm;
const baslik = (t, f, l) => { // yalnız <head>
  const i = t.indexOf('</head>'), h = t.slice(0, i).replace(/ *<!-- seo -->[\s\S]*?<!-- \/seo -->\n/, '').replace(ESKI, '');
  const n = h.split(/(<meta name="viewport"[^\n]*\n)/); if (n.length !== 3) throw Error(f + ' viewport');
  return n[0] + n[1] + etiket(f, l) + '\n' + n[2] + t.slice(i);
};
const YOL = Object.fromEntries(Object.values(SAYFA).map(s => [s.yol[0], s.yol]));
const bag = (h, l) => { // site içi bağlantıyı o dilin adresine çevirir
  const m = h.match(/^(\/[^?#]*)([?#].*)?$/); if (!m || /^\/(brand_assets|assets|data|favicon)/.test(m[1])) return h;
  const p = m[1].replace(/\.html$/, '').replace(/^\/index$/, '/');
  return (YOL[p]?.[l] ?? p) + (m[2] ?? '');
};
const baglar = (t, l) => t.replace(/(<a\b[^>]*?\shref=")([^"]*)(")/g, (x, a, h, c) => /class="lang-btn/.test(a) ? x : a + bag(h, l) + c);
const dilBag = (t, f, l) => t.replace(/<(button|a) ((?:[^>]*\s)?class="lang-btn[^"]*")[^>]*>(TR|EN|RU)<\/\1>/g, (x, _, c, d) => {
  const i = DIL.indexOf(d.toLowerCase()); return `<a ${c} href="${SAYFA[f].yol[i]}" hreflang="${DIL[i]}"${i === l ? ' aria-current="true"' : ''}>${d}</a>`;
});
function sozluk(t, f) {
  const i = t.indexOf('const I18N = {'); if (i < 0) throw Error(f + ' I18N yok');
  const j = /\n *\};/.exec(t.slice(i)); return Function(t.slice(i, i + j.index + j[0].length) + ';return I18N')();
}

// Google'ın okuduğu JSON-LD: yemek adları sayfadaki sırayla aynı, menü adı ve bağlantılar sayfanın dilinde
function jsonld(t, f, l, d) {
  const s = SAYFA[f], duz = y => y.replace(/<[^>]*>/g, ''), adlar = [...t.matchAll(/data-i18n="(d\d+_n)"/g)].map(m => m[1]);
  return t.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (x, bas, j, son) => {
    const o = JSON.parse(j); let n = 0;
    const yuru = (o, a) => {
      const v = o[a];
      if (typeof v === 'string') {
        const y = Object.values(SAYFA).find(p => v === SITE + p.yol[0]);
        if (y && ['url', 'item'].includes(a) && o['@id'] !== SITE + '/#business' && !['Organization', 'CollegeOrUniversity'].includes(o['@type'])) { o[a] = url(y.yol[l]); if (o['@type'] === 'Offer' && y.ad) o.name = y.ad[l]; }
        else if (l && SABIT[v]) o[a] = SABIT[v][l - 1];
        return;
      }
      if (!v || typeof v !== 'object') return;
      if (v['@type'] === 'MenuItem') { const k = adlar[n++]; if (!d[k]) throw Error(f + ' JSON-LD yemek sırası ' + n); v.name = duz(d[k]); if (l) delete v.description; }
      if (v['@type'] === 'Menu' && s.ad) { v.name = s.ad[l]; v.inLanguage = DIL[l]; if (l && v.offers && !Array.isArray(v.offers)) v.offers.description = ['', 'Per person', 'С человека'][l]; }
      if (v['@type'] === 'FAQPage') { v['@id'] = url(s.yol[l]) + '#faq'; v.inLanguage = DIL[l]; v.mainEntity = [1, 2, 3, 4, 5, 6].filter(i => d['faq_q' + i]).map(i => ({ '@type': 'Question', name: duz(d['faq_q' + i]), acceptedAnswer: { '@type': 'Answer', text: duz(d['faq_a' + i]) } })); return; }
      if (l && v.description && (v['@type'] === 'Person' || v['@id'] === SITE + '/#business')) v.description = s[DIL[l]][1];
      for (const k in v) yuru(v, k);
    };
    yuru({ o }, 'o'); if (n && n !== adlar.length) throw Error(f + ' JSON-LD yemek sayısı ' + n + '/' + adlar.length);
    return l || n ? bas + JSON.stringify(o) + son : x;
  });
}

// 1) Türkçe kaynaklar
for (const f in SAYFA) if (!SAYFA[f].sablon) { const t = oku(f); yaz(f, jsonld(baglar(dilBag(baslik(t, f, 0), f, 0), 0), f, 0, sozluk(t, f).tr)); }

// 2) en/ ve ru/
const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage(), uyari = [];
for (const f in SAYFA) for (const l of [0, 1, 2]) {
  const s = SAYFA[f], hedef = l ? s.yol[l].slice(1) + (f === 'index.html' ? '/index.html' : '.html') : f;
  if (s.sablon) {
    const t = SEF[l], ld = { '@context': 'https://schema.org', '@graph': [
      { '@type': 'Service', name: t.hizmet, serviceType: 'Private chef', description: s[DIL[l]][1], url: url(s.yol[l]), provider: { '@type': 'FoodEstablishment', '@id': SITE + '/#business', name: 'Kalimera Kitchen', url: SITE + '/', telephone: '+905397430781', address: { '@type': 'PostalAddress', addressLocality: 'Kalkan', addressRegion: 'Antalya', postalCode: '07960', addressCountry: 'TR' } }, areaServed: ['Kalkan', 'Kaş', 'Patara', 'Antalya'],
        hasOfferCatalog: { '@type': 'OfferCatalog', name: t.fh, itemListElement: FIYAT.map(m => ({ '@type': 'Offer', name: SAYFA[m].ad[l], price: String(SAYFA[m].fiyat), priceCurrency: 'GBP', url: url(SAYFA[m].yol[l]) })) } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Kalimera Kitchen', item: url(SAYFA['index.html'].yol[l]) }, { '@type': 'ListItem', position: 2, name: t.hizmet, item: url(s.yol[l]) }] },
      { '@type': 'FAQPage', inLanguage: DIL[l], mainEntity: t.s.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
    yaz(hedef, sefSayfasi(l, DIL[l], etiket(f, l) + `\n  <script type="application/ld+json">${JSON.stringify(ld)}</script>`)); continue;
  }
  if (!l) continue;
  const kaynak = oku(f), S = sozluk(kaynak, f), d = S[DIL[l]];
  const r = await p.evaluate(({ html, d, sabit, ev, l }) => {
    const D = new DOMParser().parseFromString(html, 'text/html'), eksik = [];
    D.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.dataset.i18n; if (d[k] == null) return eksik.push(k);
      if (ev || el.dataset.i18nHtml === '1') el.innerHTML = d[k]; else el.textContent = d[k];
    });
    D.querySelectorAll('[data-i18n-aria]').forEach(el => { if (d[el.dataset.i18nAria]) el.setAttribute('aria-label', d[el.dataset.i18nAria]); });
    const c = x => sabit[x.trim()]?.[l - 1];
    D.querySelectorAll('[alt],[aria-label],[title]').forEach(el => ['alt', 'aria-label', 'title'].forEach(a => { const v = el.getAttribute(a), y = v && c(v); if (y) el.setAttribute(a, y); }));
    const w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) { const n = w.currentNode; if (/SCRIPT|STYLE/.test(n.parentNode.tagName)) continue; const y = c(n.data); if (y) n.data = n.data.replace(n.data.trim(), y); }
    D.documentElement.lang = ['tr', 'en', 'ru'][l];
    return { html: '<!DOCTYPE html>\n' + D.documentElement.outerHTML + '\n', eksik };
  }, { html: kaynak, d, sabit: SABIT, ev: f === 'index.html', l });
  if (r.eksik.length) uyari.push(`${f} ${DIL[l]} çevirisi yok: ${[...new Set(r.eksik)]}`);
  let t = baglar(dilBag(baslik(r.html, f, l), f, l), l).replace(/<!-- Kalimera SEO — açılışta[\s\S]*?<\/script>\s*/, '');
  yaz(hedef, jsonld(t, f, l, d));
}
await b.close();

// 3) Site haritası
const ekler = ['/menu-pdf', '/privacy', '/terms'];
yaz('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`
  + Object.values(SAYFA).flatMap(s => s.yol.map(y => `  <url>\n    <loc>${url(y)}</loc>\n    <lastmod>${gun}</lastmod>\n${[['tr', 0], ['en', 1], ['ru', 2], ['x-default', 1]].map(([d, i]) => `    <xhtml:link rel="alternate" hreflang="${d}" href="${url(s.yol[i])}"/>`).join('\n')}\n  </url>\n`)).join('')
  + ekler.map(y => `  <url>\n    <loc>${url(y)}</loc>\n  </url>\n`).join('') + '</urlset>\n');

// 4) Tailwind: tarayıcıda derlemek yerine hazır CSS (telefonda hızlı açılır)
if (!process.argv.includes('--css-yok')) for (const [g, dosyalar] of Object.entries({ ana: ['index.html'], menuler: ['menus.html', 'privacy.html', 'terms.html'], nurdan: ['nurdan.html'], menu: FIYAT.concat('menu/build.html'), pdf: ['menu-pdf.html'] })) {
  writeFileSync('scripts/tailwind/giris.css', '@tailwind base;@tailwind components;@tailwind utilities;');
  execFileSync('npx', ['--yes', 'tailwindcss@3.4.17', '-c', `scripts/tailwind/${g}.cjs`, '-i', 'scripts/tailwind/giris.css', '-o', `assets/css/${g}.css`, '--content', [...dosyalar, 'data/menu-render.js', 'data/menu-enhance.js'].join(','), '--minify'], { shell: true, stdio: 'pipe' });
}
console.log('tamam', Object.keys(SAYFA).length, 'sayfa x 3 dil'); uyari.forEach(x => console.log('UYARI', x));
