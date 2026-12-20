// node scripts/alerjen.mjs -> menü sayfalarına ve build.html'e alerjen satırlarını yazar. Tekrar çalıştırılabilir.
// Kaynak: data/menu-data.js tarifleri + premium/malzeme.mjs. Tarif değişince yeniden çalıştır.
import { createRequire } from 'module';
import { readFileSync, writeFileSync } from 'fs';
import { ALERJEN, GUN, SEBZE, alerjen } from '../premium/malzeme.mjs';
import { T } from '../premium/metin.mjs';

const KOK = new URL('../', import.meta.url);
globalThis.window = {};
createRequire(import.meta.url)('../data/menu-data.js');
const V = window.KALIMERA_DATA.menus, DIL = ['tr', 'en', 'ru'];
const oku = p => readFileSync(new URL(p, KOK), 'utf8'), yaz = (p, t) => writeFileSync(new URL(p, KOK), t);
const NOT = ['Alerjen bilgisi tariflerimize göre hazırlandı; "olabilir" yazanlar kullanılan ürüne ve hazırlığa bağlıdır. ', 'Allergen information is based on our recipes; "may contain" depends on the products used and how the dish is prepared. ', 'Аллергены указаны по рецептам; «возможно» зависит от используемых продуктов и приготовления. '].map((x, l) => x + T.a_uyar[l]);

function satir(ds, l) { // aynı yemek birden çok menüdeyse birleşimi
  const ad = ds[0].ad_tr, t = k => T[k][l];
  if (ad === GUN) return `<b>${['Alerjen', 'Allergens', 'Аллергены'][l]}:</b> ${t('tatli_not')}`;
  const a = ds.map(alerjen), birlik = f => [...new Set(a.flatMap(f))];
  const kesin = birlik(x => x.var), ol = birlik(x => x.ol).filter(k => !kesin.includes(k)), alkol = birlik(x => x.alkol.map(i => i.ad[l]));
  const yaz = (k, kay = {}) => Object.keys(ALERJEN).filter(x => k.includes(x)).map(x => ALERJEN[x][l].toLocaleLowerCase(DIL[l]) + (kay[x] ? ` (${kay[x].join(', ')})` : '')).join(', ');
  // gluten ve yemişte kaynak adıyla yazılır; tariflerdeki bütün gluten buğdaydan
  const kaynak = { gluten: [['buğday', 'wheat', 'пшеница'][l]], kuruyemis: birlik(x => x.it.filter(i => i.var.includes('kuruyemis')).map(i => i.ad[l])) };
  const p = [];
  if (kesin.length) p.push(`<b>${t('icerir')}:</b> ${yaz(kesin, kaynak)}.`);
  if (ol.length) p.push(`<b>${t('olabilir')}:</b> ${yaz(ol)}.`);
  if (!p.length) p.push((ad === SEBZE ? ['Patates: tarifinde 14 alerjenden hiçbiri yok', 'Potatoes: none of the 14 allergens in the recipe', 'Картофель: в рецепте нет ни одного из 14 аллергенов'][l] : t('yok14')) + '.');
  if (alkol.length) p.push(`<b>${t('alkol')}:</b> ${alkol.join(', ')}.`);
  if (ad === SEBZE) p.push(t('patates_not'));
  return p.join(' ');
}
const STIL = s => `    /* alerjen */ ${s} { font-family: Inter, system-ui, sans-serif; font-style: normal; font-size: 0.74rem; line-height: 1.5; color: rgba(242, 235, 218, 0.82); margin-top: 0.35rem; } ${s} b { color: #E4A04C; font-weight: 600; }\n`;
const tek = (t, ara, yeni, ne) => { const n = t.split(ara).length - 1; if (n !== 1) throw Error(`${ne}: ${n} eşleşme`); return t.replace(ara, () => yeni); };
const stilEkle = (t, s) => { const i = t.indexOf('</style>'); const j = t.lastIndexOf('\n', i) + 1; return t.slice(0, j) + STIL(s) + t.slice(j); };
const temiz = t => t.replace(/^ {4}\/\* alerjen \*\/.*\n/gm, '').replace(/\n *<(div|p) class="(alerjen|alerjen-not)[^\n]*/g, '').replace(/\b(d\d+_a|alerjen_not):"(?:[^"\\]|\\.)*", /g, '');

for (const s of ['turkish-night', 'mediterranean-night', 'bbq-menu', 'chicken-bbq', 'fish-bbq', 'breakfast', 'chefs-table']) {
  const p = `menu/${s}.html`, crlf = oku(p).includes('\r\n');
  let t = temiz(oku(p).replace(/\r\n/g, '\n'));
  const adlar = [...t.matchAll(/data-i18n="d(\d+)_n">([^<]*)</g)];
  if (adlar.length !== V[s].dishes.length) throw Error(`${s}: sayfada ${adlar.length}, veride ${V[s].dishes.length} yemek`);
  for (const [, n, ad] of adlar) {
    const d = V[s].dishes.filter(d => d.ad_tr === ad.trim().replace(/&amp;/g, '&'));
    if (d.length !== 1) throw Error(`${s}: "${ad}" veride ${d.length} kez`);
    const desc = t.match(new RegExp(`\\n( *)<div class="desc" data-i18n="d${n}_d"[^\\n]*</div>`));
    if (!desc) throw Error(`${s}: d${n}_d yok`);
    t = tek(t, desc[0], `${desc[0]}\n${desc[1]}<div class="alerjen" data-i18n="d${n}_a" data-i18n-html="1">${satir(d, 0)}</div>`, `${s} d${n}`);
    let l = 0;
    t = t.replace(new RegExp(`\\bd${n}_n:`, 'g'), x => `d${n}_a:${JSON.stringify(satir(d, l++))}, ${x}`);
    if (l !== 3) throw Error(`${s}: d${n} sözlükte ${l} dil`);
  }
  let l = 0;
  t = t.replace(/\bprice_min10:/g, x => `alerjen_not:${JSON.stringify(NOT[l++])}, ${x}`);
  if (l !== 3) throw Error(`${s}: not ${l} dil`);
  const m = t.match(/\n( *)<p [^\n]*data-i18n="price_min10"[^\n]*<\/p>/);
  t = tek(t, m[0], `${m[0]}\n${m[1]}<p class="alerjen-not mt-3 text-[12px] text-cream/80 leading-relaxed" data-i18n="alerjen_not">${NOT[0]}</p>`, s + ' not');
  t = stilEkle(t, '.menu-line .alerjen');
  yaz(p, crlf ? t.replace(/\n/g, '\r\n') : t);
  console.log(s, adlar.length);
}

// Kendi Menünü Tasarla
const TAKMA = { 'Zeytinyağlı Fırında Biber Dolması': 'Zeytinyağlı Fırın Dolma Biber', 'Fırında Şeftali Tatlısı (Dondurmalı)': 'Dondurmalı Fırın Şeftali Tatlısı' };
const hepsi = Object.values(V).flatMap(m => m.dishes), crlf = oku('menu/build.html').includes('\r\n');
let t = temiz(oku('menu/build.html').replace(/\r\n/g, '\n')).replace(/ (?:al|ad|ac):\["(?:[^"\\]|\\.)*","(?:[^"\\]|\\.)*","(?:[^"\\]|\\.)*"\],/g, ''), n = 0;
t = t.replace(/(\{ id:'\w+', cat:'[\w-]+', name:'([^']+)',)(?= img:'[\d-]+', desc:'([^']*)')/g, (x, _, ad, desc) => {
  const ds = hepsi.filter(d => d.ad_tr === (TAKMA[ad] ?? ad.replace(' (Garnitür)', '')));
  if (!ds.length) throw Error('build: ' + ad);
  n++; return `${x} ad:${JSON.stringify([ad, ds[0].ad_en, ds[0].ad_ru])}, ac:${JSON.stringify(desc ? [desc, ds[0].desc_en, ds[0].desc_ru] : ['', '', ''])}, al:${JSON.stringify([0, 1, 2].map(l => satir(ds, l)))},`;
});
if (n !== (t.match(/\{ id:'\w+', cat:/g) || []).length) throw Error('build: eksik yemek');
let l = 0;
t = t.replace(/\bimg_note:/g, x => `alerjen_not:${JSON.stringify(NOT[l++])}, ${x}`);
if (l !== 3) throw Error('build not ' + l);
const m = t.match(/\n( *)<p [^\n]*data-i18n="img_note"[^\n]*<\/p>/);
t = tek(t, m[0], `${m[0]}\n${m[1]}<p class="alerjen-not mt-2 mx-auto max-w-2xl text-[12px] text-cream/80 leading-relaxed" data-i18n="alerjen_not">${NOT[0]}</p>`, 'build not');
t = stilEkle(t, '.dish-al');
if (!t.includes('class="dish-al"')) {
  t = tek(t, "        <div class=\"dish-tags\">${tags}</div>", "        <div class=\"dish-al\" id=\"al-${dish.id}\">${dish.al[AL_DIL.indexOf(lang0)]}</div>\n        <div class=\"dish-tags\">${tags}</div>", 'build kart');
  t = tek(t, "      card.dataset.id = dish.id;", "      card.dataset.id = dish.id;\n      card.setAttribute('aria-describedby', `al-${dish.id}`);", 'build aria');
  t = tek(t, "const MOB_COUNT_I18N =", "const AL_DIL = ['tr', 'en', 'ru'];\nconst MOB_COUNT_I18N =", 'build dil');
  t = tek(t, "    // Refresh dynamic count text on mobile", "    DISHES.forEach(d => { const el = document.getElementById('al-' + d.id); if (el) el.innerHTML = d.al[AL_DIL.indexOf(l)]; });\n    // Refresh dynamic count text on mobile", 'build applyLang');
}
yaz('menu/build.html', crlf ? t.replace(/\n/g, '\r\n') : t);
console.log('build', n);

// PDF menü ve teklifler (data/menu-render.js) aynı satırı veriden okur
const ham = oku('data/menu-data.js'), bas = 'window.KALIMERA_DATA = ', veri = JSON.parse(ham.slice(ham.indexOf(bas) + bas.length).trim().replace(/;$/, ''));
for (const m of Object.values(veri.menus)) for (const d of m.dishes) d.al = [0, 1, 2].map(l => satir([d], l));
veri.alerjen_not = NOT;
yaz('data/menu-data.js', ham.slice(0, ham.indexOf(bas)) + bas + JSON.stringify(veri, null, 2) + ';\n');
