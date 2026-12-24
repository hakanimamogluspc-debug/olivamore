/* ---------- Web analizi (birinci taraf; çerez yok, IP saklanmaz) ----------
   Ziyaretçi: tarayıcıda rastgele anonim kimlik. Oturum: 30 dk hareketsizlikte yenilenir.
   Olaylar: sayfa, urun_gor, sepete_ekle, odeme_basla, odeme_adim2, satin_al → /api/olay */
/* Paraşüt bağlantı dönüşü: Paraşüt yalnız kayıtlı adrese (https://olivamore.com) döner → kodu sunucuya ilet */
(function () { try { var q = new URLSearchParams(location.search); if (/^psut[0-9a-f]+$/.test(q.get('state') || '') && (q.get('code') || q.get('error'))) location.replace('/api/parasut-donus' + location.search); } catch (e) { } })();
/* Sunum / ekran görüntüsü modu (?sunum=1|menu|ara|sepet): çerez çubuğu ve açılır pencere gösterilmez,
   istenen durum (açık menü, arama sonuçları, örnek sepet) hazırlanır. Reklam videosu ekran görüntüleri için. */
window.OM_SUNUM = (function () { try { return new URLSearchParams(location.search).get('sunum') || ''; } catch (e) { return ''; } })();
if (window.OM_SUNUM === 'sepet') { try { if (!JSON.parse(localStorage.getItem('om-cart') || '[]').length) localStorage.setItem('om-cart', JSON.stringify([
  { id: 'ay500', kod: 'ay500', ad: 'Ayvalık Erken Hasat Naturel Sızma Zeytinyağı', hacim: '500 ml', fiyat: 675, adet: 2, img: 'assets/img/ayvalik-500.jpg', kdv: 1 },
  { id: 'ces-mand', kod: 'ces-mand', ad: 'Bodrum Mandalinası Çeşnili Soğuk Sıkım Zeytinyağı', hacim: '250 ml', fiyat: 600, adet: 1, img: 'assets/img/cesnili-mandalina.jpg', kdv: 1 },
  { id: 'zey-yesil', kod: 'zey-yesil', ad: 'Ayvalık Doğal Salamura Yeşil Zeytin', hacim: '500 g', fiyat: 260, adet: 2, img: 'assets/img/zeytin-yesil.jpg', kdv: 1 }])); } catch (e) { } }
if (window.OM_SUNUM) document.documentElement.classList.add('om-sunum' + (window.OM_SUNUM === 'menu' ? ' om-sunum-menu' : ''));
/* İndirim kampanyaları: ürünü kapsayan güncel kampanyalar (rozet için; hesap sunucuda) */
window.omKampanyaBul = function (p, cfg) {
  if (!p || !cfg) return [];
  var simdi = Date.now();
  return (cfg.indirimKampanyalari || []).filter(function (k) {
    if (!k || k.aktif === false) return false;
    if (k.baslangic && Date.parse(String(k.baslangic).length <= 10 ? k.baslangic + 'T00:00:00+03:00' : k.baslangic) > simdi) return false;
    if ((k.haric || []).indexOf(p.id) !== -1) return false;
    if (k.indirimliHaric !== false && Number(p.eskiFiyat) > Number(p.price)) return false;
    if (k.kapsam === 'rol') return (k.roller || []).indexOf(p.role) !== -1;
    if (k.kapsam === 'urun') return (k.urunler || []).indexOf(p.id) !== -1;
    return true;
  });
};
/* Çerez / ölçüm onayı: 'tum' = ölçüm + reklam (Meta Pixel), 'gerekli' = yalnız zorunlu */
window.omRiza = function () { try { return localStorage.getItem('om-cookie-ok') === 'tum'; } catch (e) { return false; } };
/* Reklam tıklama kimliği: fbclid ilk girişte sekme belleğinde tutulur (dışarı gönderilmez); _fbc çerezi yoksa ondan üretilir */
(function () { try { var fc = new URLSearchParams(location.search).get('fbclid'); if (fc) sessionStorage.setItem('om-fbc', 'fb.1.' + Date.now() + '.' + fc); } catch (e) { } })();
window.omFbc = function () { var c = window.omCerez('_fbc'); if (c) return c; try { return sessionStorage.getItem('om-fbc') || ''; } catch (e) { return ''; } };
window.omCerez = function (ad) { var m = document.cookie.match(new RegExp('(?:^|; )' + ad + '=([^;]*)')); return m ? decodeURIComponent(m[1]) : ''; };
/* Meta Pixel olay kuyruğu: Pixel kimliği /api/config ile geç gelir. O ana kadar (izin varsa) olaylar burada bekler,
   Pixel kurulunca sırayla gönderilir → sayfa açılır açılmaz tetiklenen InitiateCheckout / Purchase kaybolmaz. */
window.__omFbqKuyruk = window.__omFbqKuyruk || [];
window.omFbq = function () {
  try {
    if (!window.omRiza()) return; // izin yoksa hiçbir Meta olayı yok (KVKK)
    if (window.__omPixel && window.fbq) window.fbq.apply(window, arguments);
    else window.__omFbqKuyruk.push([].slice.call(arguments));
  } catch (e) { }
};
/* Onay ÖNCESİ Meta olayları: yalnız bu sayfanın belleğinde tutulur, hiçbir yere gönderilmez.
   "Kabul et" seçilirse aynı event_id ile Pixel'e ve sunucuya (Conversions API) gider; reddedilirse ya da sayfa kapanırsa silinir. */
window.__omIzinBekleyen = window.__omIzinBekleyen || [];
window.omIzinBekleyenGonder = function () {
  try {
    if (!window.omRiza()) { window.__omIzinBekleyen = []; return; }
    var l = window.__omIzinBekleyen.splice(0);
    l.forEach(function (x) {
      window.omFbq('track', x.ad, x.md, { eventID: x.eid });
      var g = Object.assign({}, x.g, { rz: 1, eid: x.eid, fbp: window.omCerez('_fbp'), fbc: window.omFbc(), mo: 1 }); // mo: yalnız Meta (analize ikinci kez yazılmaz)
      var govde = JSON.stringify(g);
      if (navigator.sendBeacon) navigator.sendBeacon('/api/olay', new Blob([govde], { type: 'text/plain' }));
      else fetch('/api/olay', { method: 'POST', body: govde, keepalive: true }).catch(function () { });
    });
  } catch (e) { }
};
/* Meta Pixel: yalnız onay verilince yüklenir. Kimlik panelden (Ayarlar → Reklam İzleme) gelir. */
window.omPixelKur = function (cfg) {
  try {
    if (window.__omPixel || !window.omRiza() || /panel/.test(location.pathname)) return;
    cfg = cfg || {};
    if (cfg.metaPixelAktif === false) return;
    var id = String(cfg.metaPixelId || '1511481262832458').replace(/\D/g, '');
    if (!id) return;
    window.__omPixel = id;
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', id);
    window.fbq('track', 'PageView');
    var q = window.__omFbqKuyruk.splice(0); // bekleyen olaylar (init'ten SONRA)
    q.forEach(function (a) { window.fbq.apply(window, a); });
  } catch (e) { }
};
/* Satın alma (tarayıcı tarafı; sunucu da aynı event_id ile gönderir → Meta tek sayar) */
/* Hasat etiketi: "2025-10" → "Ekim 2025 hasadı" / "October 2025 harvest" (panelde ürün başına seçilir) */
window.omHasatYazi = function (p, en) {
  if (!p || !/^\d{4}-\d{2}$/.test(p.hasatTarihi || '')) return '';
  var y = p.hasatTarihi.slice(0, 4), a = +p.hasatTarihi.slice(5, 7);
  var TR = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
  var EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var not = en ? (p.hasatNotEN || '') : (p.hasatNotTR || '');
  return (en ? EN[a - 1] + ' ' + y + ' harvest' : TR[a - 1] + ' ' + y + ' hasadı') + (not ? ' · ' + not : '');
};
/* Purchase: sipariş başına TEK sefer (yenileme / geri tuşu / ikinci sekme tekrar göndermez).
   deger = ürün toplamı (indirimler sonrası, KARGO HARİÇ, TRY); kalemler = [{id, adet}] — id katalogdaki ürün kimliği (ay500…).
   eventID = sipariş no → sunucu (Conversions API) aynı kimlikle gönderir, Meta tek sayar. */
window.omMetaSatin = function (no, deger, kalemler) {
  try {
    if (!no || !window.omRiza()) return;
    var gonderilen = []; try { gonderilen = JSON.parse(localStorage.getItem('om-meta-satin') || '[]'); } catch (e) { }
    if (gonderilen.indexOf(no) !== -1) return;
    var d = { currency: 'TRY', content_type: 'product', value: Math.round((Number(deger) || 0) * 100) / 100 };
    if (kalemler && kalemler.length) {
      d.content_ids = kalemler.map(function (k) { return k.id || k.kod; }).filter(Boolean);
      d.contents = kalemler.filter(function (k) { return k.id || k.kod; }).map(function (k) { return { id: k.id || k.kod, quantity: k.adet || 1 }; });
      d.num_items = kalemler.reduce(function (t, k) { return t + (k.adet || 1); }, 0);
    }
    window.omFbq('track', 'Purchase', d, { eventID: no });
    gonderilen.push(no); try { localStorage.setItem('om-meta-satin', JSON.stringify(gonderilen.slice(-50))); } catch (e) { }
  } catch (e) { }
};
/* Kartla ödeme dönüşü (#odeme-ok-NO-imza): tutar ve ürünler sunucudan, imzalı bağlantıyla alınır */
window.omMetaSatinDonus = function (no, imza) {
  try {
    if (!no || !imza || !window.omRiza()) return;
    fetch('/api/siparis-ozet?no=' + encodeURIComponent(no) + '&t=' + encodeURIComponent(imza), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.odendi && !j.yenileme) window.omMetaSatin(j.no, j.deger, j.kalemler); })
      .catch(function () { });
  } catch (e) { }
};
(function () {
  if (/panel/.test(location.pathname)) return;
  var ls = window.localStorage, ss = window.sessionStorage;
  function rnd() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36); }
  var v, s, kaynak = {};
  var META = { urun_gor: 'ViewContent', sepete_ekle: 'AddToCart', odeme_basla: 'InitiateCheckout', odeme_adim2: 'AddPaymentInfo' };
  try {
    // Onay yoksa kalıcı kimlik tutulmaz: kimlik yalnız bu sekme oturumu boyunca yaşar
    if (window.omRiza()) { v = ls.getItem('om-z') || rnd(); ls.setItem('om-z', v); }
    else { v = ss.getItem('om-z-o') || rnd(); ss.setItem('om-z-o', v); }
    var son = parseInt(ss.getItem('om-ot-son') || ls.getItem('om-ot-son') || '0', 10);
    s = ls.getItem('om-ot');
    var q = new URLSearchParams(location.search);
    var dis = document.referrer && document.referrer.indexOf(location.host) === -1;
    var yeniKaynak = q.get('utm_source') || q.get('gclid') || q.get('fbclid') || dis;
    if (!s || Date.now() - son > 30 * 60000 || yeniKaynak) {
      s = rnd();
      kaynak = {
        r: dis ? (function () { try { return new URL(document.referrer).hostname; } catch (e) { return ''; } })() : '',
        us: q.get('utm_source') || '', um: q.get('utm_medium') || '', uc: q.get('utm_campaign') || '',
        gc: q.get('gclid') ? 1 : 0, fc: q.get('fbclid') ? 1 : 0
      };
      ls.setItem('om-ot', s); ls.setItem('om-ot-k', JSON.stringify(kaynak));
    } else { kaynak = JSON.parse(ls.getItem('om-ot-k') || '{}'); }
    ls.setItem('om-ot-son', String(Date.now()));
  } catch (e) { v = v || rnd(); s = s || rnd(); }
  var ilk = true;
  window.omIz = function (e, veri) {
    try {
      var g = { e: e, v: v, s: s, p: location.pathname + location.search, ti: document.title.split('|')[0].trim(), dl: document.body.dataset.lang === 'en' ? 'en' : 'tr' };
      if (ilk) { for (var k in kaynak) g[k] = kaynak[k]; ilk = false; } else { g.r = kaynak.r; g.us = kaynak.us; g.um = kaynak.um; g.uc = kaynak.uc; g.gc = kaynak.gc; g.fc = kaynak.fc; }
      if (veri) for (var k2 in veri) g[k2] = veri[k2];
      // Meta: onaylıysa tarayıcı Pixel'i + sunucu (CAPI) aynı event_id ile
      if (META[e]) {
        var eid = e + '-' + rnd();
        var md = { currency: 'TRY' };
        if (g.u) { md.content_ids = [g.u]; md.content_type = 'product'; }
        if (g.ad) md.content_name = g.ad;
        if (g.d) md.value = Number(g.d);
        if (g.a) md.num_items = Number(g.a);
        if (window.omRiza()) {
          g.rz = 1; g.eid = eid; g.fbp = window.omCerez('_fbp'); g.fbc = window.omFbc();
          window.omFbq('track', META[e], md, { eventID: eid }); // Pixel henüz kurulmadıysa kuyrukta bekler
        } else if (window.__omIzinBekleyen.length < 30) {
          window.__omIzinBekleyen.push({ ad: META[e], md: md, eid: eid, g: Object.assign({}, g) }); // yalnız bellekte; onay gelirse gönderilir
        }
      }
      try { ls.setItem('om-ot-son', String(Date.now())); } catch (er) { }
      var govde = JSON.stringify(g);
      if (navigator.sendBeacon) navigator.sendBeacon('/api/olay', new Blob([govde], { type: 'text/plain' }));
      else fetch('/api/olay', { method: 'POST', body: govde, keepalive: true }).catch(function () { });
    } catch (er) { }
  };
  window.omIz('sayfa');
  // Ürün sayfası görüntüleme
  var urunSayfasi = /\/(p|p-en|urun|urun-en|urun-trilye|urun-trilye-en)(\.html)?$/.test(location.pathname);
  if (urunSayfasi) {
    setTimeout(function () {
      if (window.OM_URUN && window.OM_URUN.id) { window.omIz('urun_gor', { u: window.OM_URUN.id, ad: window.OM_URUN.ad || '' }); return; }
      var q2 = new URLSearchParams(location.search);
      var aktif = document.querySelector('.sizes .size.on');
      var id = q2.get('id') || (aktif && aktif.dataset.pid) || q2.get('variant') || location.pathname.replace(/^\/|\.html$/g, '');
      var h1 = document.querySelector('.buy h1, h1');
      window.omIz('urun_gor', { u: id, ad: h1 ? h1.textContent.trim() : '' });
    }, window.OM_URUN ? 0 : 1500); // sunucuda hazır sayfada ürün baştan belli: hemen ölç
  }
})();

/* ============================================================
   OLIVAMORE — ortak bileşenler (logo, header, footer, etkileşim)
   Marka: Logo-main.pdf · Pantone 4007 C (#BFA25D)
   İki dilli: TR (varsayılan) + EN (body[data-lang="en"], *-en.html)
   ============================================================ */
(function () {
  const GOLD = '#BFA25D';
  const EN = document.body.dataset.lang === 'en';

  /* ---------- Dil yardımcıları ---------- */
  // TR dosya adını aktif dile çevirir: koleksiyon.html -> koleksiyon-en.html (EN'de)
  function P(f) {
    if (!EN) return f;
    const i = f.indexOf('#');
    const base = i === -1 ? f : f.slice(0, i);
    const hash = i === -1 ? '' : f.slice(i);
    return base.replace(/\.html$/, '-en.html') + hash;
  }
  // Karşı dilin sayfası (uzantılı ve uzantısız URL'lerde aynı çalışır).
  let current = (location.pathname.split('/').pop() || 'index.html');
  if (current === 'en') current = 'index-en.html'; // temiz EN ana sayfa: /en
  const currentStem = current.replace(/\.html$/, '') || 'index';
  const pairedPages = new Set([
    'index','damak-testi','hediye-olustur','hesap','hikayemiz','iletisim','kalite','koleksiyon',
    'abonelik','kulup','ogren','p','pasaport','sepet','sss','tarif-asistani','ureticiler','urun','urun-trilye',
    'naturel-sizma-zeytinyagi-nedir','zeytinyagi-polifenol-acilik-yakicilik','erken-hasat-olgun-hasat',
    'zeytinyagi-saklama-raf-omru','zeytinyagi-efsaneleri','akdeniz-diyeti-zeytinyagi',
    'sabah-bir-kasik-zeytinyagi','zeytinyagi-geleneksel-kullanimlari','alic-sirkesi-nedir','dogal-fermente-sirke'
  ]);
  const baseStem = currentStem.replace(/-en$/, '');
  // GitHub sunucusundaki uzantısız kanonik adresler.
  const cleanTR = baseStem === 'index' ? '/' : '/' + baseStem;
  const cleanEN = baseStem === 'index' ? '/en' : '/' + baseStem + '-en';
  // Blog yazısı sayfaları (sunucuda hazırlanır) karşı dildeki adresi window.OM_DIL_ESI ile bildirir
  const other = typeof window.OM_DIL_ESI === 'string' ? window.OM_DIL_ESI : (pairedPages.has(baseStem) ? (EN ? cleanTR : cleanEN) : '');

  // Arama motorlarına dil eşlerini ve tercih edilen URL'yi açıkça bildir.
  if (pairedPages.has(baseStem)) {
    const origin = location.origin;
    if (!document.querySelector('link[rel="canonical"]')) {
      const canonical = document.createElement('link');
      canonical.rel = 'canonical';
      canonical.href = origin + (EN ? cleanEN : cleanTR) + location.search;
      document.head.appendChild(canonical);
    }
    [['tr', cleanTR], ['en', cleanEN]].forEach(function (pair) {
      if (document.querySelector('link[rel="alternate"][hreflang="' + pair[0] + '"]')) return;
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = pair[0];
      link.href = origin + pair[1];
      document.head.appendChild(link);
    });
  }

  /* ---------- Metinler ---------- */
  const T = EN ? {
    announce: "Gold Award-Winning Ayvalık and Trilye Early Harvest from the London International Olive Oil Competition (London IOOC 2026)",
    shop: 'Shop', club: 'Club', producers: 'Producers', abonelik: 'Subscription', learn: 'Learn', quality: 'Quality', story: 'Our Story',
    megaCat: 'Category', megaAll: 'All Products', megaBest: 'Bestsellers', megaEvoo: 'Early Harvest Oils', megaEarly: 'Ripe Harvest Oils',
    megaPurpose: 'Purpose', megaGift: 'Gift Sets', megaBuild: 'Build Your Own Set', megaJoin: 'Join the Club', megaAcc: 'Accessories',
    megaNew: 'The new harvest is here', megaCta: 'Discover', megaRecipe: 'Recipe Assistant', megaQuiz: 'Palate Quiz',
    search: 'Search', cart: 'Bag', menu: 'Menu',
    faq: 'FAQ', contact: 'Contact',
    tagline: 'Traceable extra virgin olive oil shaped by Olivamore’s Ayvalık grove and carefully selected harvests.',
    fShop: 'Shop', fBrand: 'Brand', fHelp: 'Help',
    fAll: 'All Products', fEvoo: 'Early Harvest Oils', fGift: 'Gift Sets',
    fStory: 'Our Story', fProducers: 'Producers', fTrace: 'Traceability', fPassport: 'Harvest Passport', fQuality: 'Quality, Analyses & Awards', fAwards: 'Awards',
    fFaq: 'FAQ', fShipping: 'Shipping & Returns', fContact: 'Contact', fTrack: 'Order Tracking',
    rights: '© 2026 Olivamore. All rights reserved.',
    privacy: 'Privacy', terms: 'Terms of Use', kvkk: 'KVKK',
    toast: 'Added to bag ✓',
    cookieText: 'We use necessary cookies to run the site. With your consent we also use measurement and advertising cookies (Meta Pixel) to improve the site and show you relevant ads.',
    cookieOk: 'Accept all', cookieMore: 'Privacy'
  } : {
    announce: "Londra Uluslararası Zeytinyağı Yarışması\'ndan (London IOOC 2026) Altın Ödüllü Ayvalık ve Trilye Erken Hasat",
    shop: 'Alışveriş', club: 'Club', producers: 'Üreticiler', abonelik: 'Abonelik', learn: 'Öğren', quality: 'Kalite', story: 'Hikâyemiz',
    megaCat: 'Kategori', megaAll: 'Tüm Ürünler', megaBest: 'Çok Satanlar', megaEvoo: 'Erken Hasat Zeytinyağları', megaEarly: 'Olgun Hasat Zeytinyağları',
    megaPurpose: 'Amaç', megaGift: 'Hediyelik Setler', megaBuild: 'Kendi Setini Oluştur', megaJoin: "Club'a Katıl", megaAcc: 'Aksesuarlar',
    megaNew: 'Yeni hasat geldi', megaCta: 'Keşfet', megaRecipe: 'Tarif Asistanı', megaQuiz: 'Damak Testi',
    search: 'Ara', cart: 'Sepet', menu: 'Menü',
    faq: 'SSS', contact: 'İletişim',
    tagline: "Ayvalık'taki bahçemizden ve özenle seçilen hasatlardan, izlenebilir naturel sızma zeytinyağı.",

    fShop: 'Alışveriş', fBrand: 'Marka', fHelp: 'Yardım',
    fAll: 'Tüm Ürünler', fEvoo: 'Serin Sofra', fGift: 'Hediyelik Setler',
    fStory: 'Hikâyemiz', fProducers: 'Üreticiler', fTrace: 'İzlenebilirlik', fPassport: 'Hasat Pasaportu', fQuality: 'Kalite, Analizler ve Ödüller', fAwards: 'Ödüller',
    fFaq: 'SSS', fShipping: 'Kargo & İade', fContact: 'İletişim', fTrack: 'Sipariş Takibi',
    rights: '© 2026 Olivamore. Tüm hakları saklıdır.',
    privacy: 'Gizlilik', terms: 'Kullanım Şartları', kvkk: 'KVKK',
    toast: 'Sepete eklendi ✓',
    cookieText: 'Sitenin çalışması için gerekli çerezleri kullanıyoruz. Onay verirsen siteyi geliştirmek ve sana uygun reklamlar gösterebilmek için ölçüm ve reklam çerezlerini (Meta Pixel) de kullanırız.',
    cookieOk: 'Kabul et', cookieMore: 'Gizlilik'
  };

  /* ---------- Logo işareti — gerçek marka dosyasından (Logo-main.pdf) ---------- */
  function mark(size, color) {
    return `<img src="assets/logo-mark.svg" style="width:${size}px;height:auto;" alt="Olivamore">`;
  }
  function markSweep() {
    document.querySelectorAll('[data-mark]').forEach(el => {
      if (!el.querySelector('img')) el.innerHTML = mark(el.dataset.mark || 60, el.dataset.color || GOLD);
    });
  }

  /* ---------- Duyuru şeridi: sola kayan tek bant ----------
     Metin iki kez yan yana konur, iz %50 kaydırılır → kesintisiz döngü. Hız: panel (yavas/normal/hizli). */
  /* Duyuru metnindeki kargo eşiği: {kargoEsik} yer tutucusu ya da "X TL üzeri kargo bedava/ücretsiz" kalıbı güncel ayara çevrilir */
  function duyuruKargo(html) {
    const k = window.OM_KARGO; if (!k || !k.esikAktif || k.kampanya) return html;
    const t = Number(k.esik).toLocaleString('tr-TR') + ' TL';
    return String(html).replace(/\{kargoEsik\}/g, t)
      .replace(/\d{1,3}(?:[.,]\d{3})*\s*TL\s+üzeri(?:ndeki siparişlerde)?\s+kargo\s+(?:bedava|ücretsiz)/gi, t + ' üzeri kargo ücretsiz')
      .replace(/free shipping over\s+(?:₺\s*)?\d{1,3}(?:[.,]\d{3})*(?:\s*TL)?/gi, 'free shipping over ' + t);
  }
  window.omDuyuruKur = function (el, html, hiz) {
    if (!el) return;
    el._omHam = html; el._omHiz = hiz; html = duyuruKargo(html);
    const tmp = document.createElement('div'); tmp.innerHTML = html;
    const metin = (tmp.textContent || '').trim();
    if (!metin) { el.style.display = 'none'; return; }
    const parca = '<span class="ann-parca">' + html + '</span><span class="ann-ayrac" aria-hidden="true">✦</span>';
    el.classList.add('ann-kayan');
    el.setAttribute('role', 'marquee'); el.setAttribute('aria-label', metin);
    el.innerHTML = '<div class="ann-iz" aria-hidden="true">' + parca.repeat(4) + parca.repeat(4) + '</div>';
    // piksel başına süre: normal ≈ 60 px/sn
    const pxSn = { yavas: 40, normal: 60, hizli: 95 }[hiz] || 60;
    requestAnimationFrame(() => {
      const iz = el.querySelector('.ann-iz');
      if (iz) iz.style.animationDuration = Math.max(12, (iz.scrollWidth / 2) / pxSn) + 's';
    });
  };

  /* ---------- Kargo ayarı (panel > Ayarlar > Kargo) → sepet hesabı + sayfalardaki "X TL üzeri ücretsiz" metinleri ---------- */
  window.omKargoUygula = function (k) {
    k = k || {};
    const ayar = { ucret: +k.ucret >= 0 && k.ucret !== '' && k.ucret != null ? +k.ucret : 80, esik: +k.esik >= 0 && k.esik !== '' && k.esik != null ? +k.esik : 500, esikAktif: k.esikAktif !== false, kampanyaBitis: k.kampanyaBitis || '' };
    ayar.kampanya = !!(ayar.kampanyaBitis && new Date().toISOString().slice(0, 10) <= ayar.kampanyaBitis);
    window.OM_KARGO = ayar;
    const en = document.body.dataset.lang === 'en';
    const tl = n => Number(n).toLocaleString('tr-TR') + ' TL';
    const metin = ayar.kampanya ? (en ? 'Free shipping on all orders' : 'Tüm siparişlerde kargo ücretsiz')
      : ayar.esikAktif ? (en ? 'Free shipping over ' + tl(ayar.esik) : tl(ayar.esik) + ' üzeri kargo ücretsiz')
      : (en ? 'Shipping: ' + tl(ayar.ucret) : 'Kargo ücreti: ' + tl(ayar.ucret));
    document.querySelectorAll('.om-kargo-metin').forEach(el => { el.textContent = metin; });
    // Duyuru şeridindeki kargo eşiği de panel ayarından gelsin (elle yazılmış eski tutar kalmasın)
    document.querySelectorAll('.announce').forEach(el => { if (el._omHam) window.omDuyuruKur(el, el._omHam, el._omHiz); });
    document.dispatchEvent(new CustomEvent('om-kargo', { detail: ayar }));
  };

  /* ---------- Yorum puanı (yıldız) gösterimi: panel > Modüller > "Puan – ürün sayfası" / "Puan – ürün kartları" ---------- */
  window.omPuanUygula = function (mods) {
    window.OM_PUAN_MODS = mods || window.OM_PUAN_MODS || {};
    const m = window.OM_PUAN_MODS;
    if (!m.puanUrun && !m.puanKart) return;
    const ciz = P => {
      const yildiz = ort => { let s = ''; for (let i = 1; i <= 5; i++) s += '<span class="om-y' + (ort >= i - 0.25 ? ' dolu' : (ort >= i - 0.75 ? ' yarim' : '')) + '">★</span>'; return s; };
      const en = document.body.dataset.lang === 'en';
      if (m.puanKart) document.querySelectorAll('.fig-kart[data-pid]').forEach(k => {
        const v = P[k.dataset.pid]; if (!v || k.querySelector('.om-puan')) return;
        const yer = k.querySelector('.fk-fiyat') || k.querySelector('h3');
        if (yer) yer.insertAdjacentHTML('beforebegin', '<div class="om-puan om-puan-kart" title="' + v.ort + ' / 5">' + yildiz(v.ort) + '<b>' + v.ort.toLocaleString('tr-TR') + '</b><small>(' + v.say + ')</small></div>');
      });
      const dp = document.getElementById('dp-puan');
      if (m.puanUrun && dp) {
        const id = new URLSearchParams(location.search).get('id'); const v = P[id];
        if (v) { dp.innerHTML = yildiz(v.ort) + '<b>' + v.ort.toLocaleString('tr-TR') + '</b><a href="#yorum-bolum">' + v.say + ' ' + (en ? 'reviews' : 'değerlendirme') + '</a>'; dp.style.display = ''; }
      }
    };
    if (window.OM_PUANLAR) return ciz(window.OM_PUANLAR);
    if (window.OM_PUAN_ISTENDI) return; window.OM_PUAN_ISTENDI = true;
    fetch('/api/puanlar').then(r => r.json()).then(P => { window.OM_PUANLAR = P || {}; ciz(window.OM_PUANLAR); }).catch(() => {});
  };
  // Kartlar sonradan yeniden çizilirse (filtre, sıra) puanları tekrar ekle
  new MutationObserver(() => { if (window.OM_PUANLAR && window.OM_PUAN_MODS && window.OM_PUAN_MODS.puanKart) { clearTimeout(window.__puanT); window.__puanT = setTimeout(() => window.omPuanUygula(), 120); } })
    .observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- Ürün görselleri YALNIZ panelden (Ürünler > ürün görseli / galeri) ----------
     • data-pid taşıyan her kart/öğe: görseli panel kaydındaki görselle değiştirilir; panelde olmayan ürün kartı gizlenir
     • Menüdeki kategori küçük resimleri ve tanıtım görseli: o kategorideki ilk ürünün panel görseli */
  window.omPanelGorselleri = function (cfg) {
    const urunler = (cfg.products || []).filter(p => p.visible !== false && p.img);
    if (!urunler.length) return;
    const byId = {}; urunler.forEach(p => { byId[p.id] = p; if (p.stokKodu) byId[p.stokKodu] = p; });
    const rolGorsel = rol => { const p = urunler.find(x => (x.type === 'product' || !x.type) && x.role === rol); return p ? p.img : ''; };
    const uygula = () => {
      document.querySelectorAll('[data-pid]').forEach(el => {
        const pid = el.dataset.pid; if (!pid) return;
        const p = byId[pid];
        if (!p) { if (el.matches('.fig-kart, .card')) el.style.display = 'none'; return; }
        el.querySelectorAll('.fk-img img, img.fk-foto, .card-img img').forEach(im => { if (im.getAttribute('src') !== p.img) { im.removeAttribute('onerror'); im.src = p.img; } });
        if (el.dataset.img !== undefined && el.dataset.img !== p.img) el.dataset.img = p.img;
      });
      // Yayında olmayan ürüne giden kart/link gösterilmez (tarif önerileri, eski statik kartlar)
      document.querySelectorAll('a[href*="p.html?id="], a[href*="p-en.html?id="]').forEach(a => {
        const m = (a.getAttribute('href') || '').match(/[?&]id=([^&#]+)/); if (!m) return;
        if (!byId[decodeURIComponent(m[1])]) { const kap = a.closest('.fig-kart, .card, article, li, .pair-card, .dp-pair, .tarif-urun') || a; kap.style.display = 'none'; }
      });
      const menu = { serin: 'kat-bitirme', ocak: 'kat-pisirme', zeytin: 'kat-zeytin', eksi: 'kat-sirke', hediye: 'kat-set' };
      Object.keys(menu).forEach(rol => { const g = rolGorsel(rol); if (!g) return; document.querySelectorAll('img[src*="' + menu[rol] + '"]').forEach(im => { im.src = g; }); });
      const tum = byId['ay500'] || urunler[0];
      document.querySelectorAll('img[src*="kat-tum"]').forEach(im => { im.src = tum.img; });
      const set = rolGorsel('hediye');
      if (set) document.querySelectorAll('.mega-promo img').forEach(im => { im.src = set; });
    };
    uygula();
    window.omPanelGorselUygula = uygula;
  };

  /* ---------- Üst menü kategori kartları: panel > Ürünler > Kategoriler sırasıyla ----------
     Görsel: o kategorideki ilk yayındaki ürünün panel görseli; yayında ürünü olmayan kategori menüde gösterilmez. "Tüm Ürünler" her zaman sonda. */
  window.omMenuKategorileri = function (cfg) {
    const katlar = Array.isArray(cfg.urunKategorileri) ? cfg.urunKategorileri : [];
    const grid = document.querySelector('.mega-cats .mega-grid');
    if (!grid || !katlar.length) return;
    const urunler = (cfg.products || []).filter(p => p.visible !== false && p.img && (p.type === 'product' || !p.type));
    const es = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const kart = (href, img, ad) => `<a class="cat-card" href="${href}"><span class="thumb"><img src="${es(img)}" alt="" loading="lazy"></span><span class="cc-ad">${es(ad)}</span></a>`;
    const html = katlar.map(k => {
      const p = urunler.find(u => u.role === k.id);
      const img = p && p.img;
      if (!img) return '';
      const capa = k.id === 'hediye' ? 'hediyelik' : k.id;
      return kart(P('koleksiyon.html') + '#' + encodeURIComponent(capa), img, EN ? (k.adEN || k.adTR) : k.adTR);
    }).join('');
    const tum = (urunler.find(u => u.id === 'ay500') || urunler[0] || {}).img || 'assets/img/kat-tum.png';
    grid.innerHTML = html + kart(P('koleksiyon.html'), tum, EN ? 'All Products' : 'Tüm Ürünler');
    const adet = grid.children.length; // 7–8 kart → 4 sütun, daha fazlası → 5 (menü çok uzamasın)
    grid.style.gridTemplateColumns = adet > 8 ? 'repeat(5,1fr)' : adet > 6 ? 'repeat(4,1fr)' : '';
  };

  /* ---------- Header ---------- */
  const header = `
  <div class="announce">${T.announce}</div>
  <header class="site">
    <div class="nav-wrap nav3">
      <nav class="main nav-left">
        <div class="has-mega">
          <a class="top" data-nav="shop" href="${P('koleksiyon.html')}">${T.shop}</a>
          <div class="mega mega-cats">
            <div class="mega-sol">
            <h5>${EN ? 'Shop by Category' : 'Kategoriye Göre Alışveriş'}</h5>
            <div class="cat-grid mega-grid">
              <a class="cat-card" href="${P('koleksiyon.html#serin')}"><span class="thumb"><img src="assets/img/kat-bitirme.png" alt=""></span><span class="cc-ad">${EN ? 'Early Harvest Olive Oil' : 'Erken Hasat Zeytinyağı'}</span></a>
              <a class="cat-card" href="${P('koleksiyon.html#ocak')}"><span class="thumb"><img src="assets/img/kat-pisirme.png" alt=""></span><span class="cc-ad">${EN ? 'Ripe Harvest Olive Oil' : 'Olgun Hasat Zeytinyağı'}</span></a>
              <a class="cat-card" href="${P('koleksiyon.html#zeytin')}"><span class="thumb"><img src="assets/img/kat-zeytin.png" alt=""></span><span class="cc-ad">${EN ? 'Natural Olives' : 'Doğal Zeytinler'}</span></a>
              <a class="cat-card" href="${P('koleksiyon.html#eksi')}"><span class="thumb"><img src="assets/img/kat-sirke.png" alt=""></span><span class="cc-ad">${EN ? 'Vinegars' : 'Ekşiler'}</span></a>
              <a class="cat-card" href="${P('koleksiyon.html#hediyelik')}"><span class="thumb"><img src="assets/img/kat-set.png" alt=""></span><span class="cc-ad">${EN ? 'Sets' : 'Setler'}</span></a>
              <a class="cat-card" href="${P('koleksiyon.html')}"><span class="thumb"><img src="assets/img/kat-tum.png" alt=""></span><span class="cc-ad">${EN ? 'All Products' : 'Tüm Ürünler'}</span></a>
            </div>
            <div class="mega-links">
              <a href="${P('damak-testi.html')}">${T.megaQuiz}</a>
              <a href="${P('tarif-asistani.html')}">${T.megaRecipe}</a>
              <a href="${P('hediye-olustur.html')}">${T.megaBuild}</a>
            </div>
            </div>
            <a class="mega-promo" href="${P('koleksiyon.html#hediyelik')}">
              <img src="assets/img/foto-hediye-setleri.jpg" alt="">
              <div class="mp-body">
                <p>${EN ? 'A box worth opening, an oil worth the table' : 'Açmaya değer bir kutu, sofrana yakışan bir yağ'}</p>
                <span class="btn btn-gold btn-sm">${EN ? 'Shop Now' : 'Alışverişe Başla'}</span>
              </div>
            </a>
          </div>
        </div>
        <div><a class="top" href="${P('damak-testi.html')}">${EN ? 'Find Your Oil' : 'Yağını Bul'}</a></div>
        <div><a class="top" data-nav="abonelik" href="${P('abonelik.html')}">${T.abonelik}</a></div>
      </nav>
      <a class="logo-link" href="${EN ? '/en' : '/'}" aria-label="Olivamore">
        <img class="logo-amblem" src="assets/logo-mark.svg" alt="" aria-hidden="true">
        <img class="logo-yazi" src="assets/logo-word.svg" alt="OLIVAMORE">
      </a>
      <div class="nav-right">
        <a class="top" data-nav="ogren" href="${P('ogren.html')}">${T.learn}</a>
        <a class="top" data-nav="kalite" href="${P('kalite.html')}">${T.quality}</a>
        <a class="top" data-nav="hikayemiz" href="${P('hikayemiz.html')}">${T.story}</a>
        ${other ? `<a class="top lang-switch" href="${other}" aria-label="${EN ? 'Türkçe' : 'English'}">${EN ? 'TR' : 'EN'}</a>` : ''}
        <button class="icon-btn" type="button" id="ara-btn" aria-label="${EN ? 'Search products' : 'Ürün ara'}" aria-expanded="false" aria-controls="om-ara">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
        </button>
        <a class="icon-btn" aria-label="${EN ? 'My Account' : 'Hesabım'}" href="${P('hesap.html')}">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.4-3.4 4-5 7-5s5.6 1.6 7 5"/></svg>
        </a>
        <a class="icon-btn" aria-label="${T.cart}" id="cart-btn" href="${P('sepet.html')}">
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 7h12l-1.5 12h-9L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>
          <span class="cart-count" id="cart-count">0</span>
        </a>
        <button class="burger" aria-label="${T.menu}" id="burger">
          <svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>
        </button>
      </div>
    </div>
    <div class="om-ara" id="om-ara" hidden>
      <form class="om-ara-ic" role="search" action="${P('koleksiyon.html')}" method="get">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>
        <input type="search" name="q" id="om-ara-q" autocomplete="off" placeholder="${EN ? 'Search olive oil, tin, gift set…' : 'Zeytinyağı, teneke, hediye seti ara…'}" aria-label="${EN ? 'Search products' : 'Ürün ara'}">
        <button type="button" class="om-ara-kapat" aria-label="${EN ? 'Close' : 'Kapat'}">&times;</button>
      </form>
      <div class="om-ara-sonuc" id="om-ara-sonuc" role="listbox"></div>
    </div>
    <div class="mobile-nav" id="mobile-nav">
      <a href="${P('koleksiyon.html')}">${T.shop}</a>
      <a href="${P('damak-testi.html')}">${EN ? 'Find Your Oil' : 'Yağını Bul'}</a>
      <a href="${P('abonelik.html')}">${T.abonelik}</a>
      <a href="${P('hikayemiz.html')}">${T.story}</a>
      <a href="${P('ogren.html')}">${T.learn}</a>
      <a href="${P('kalite.html')}">${T.quality}</a>
      <a href="${P('sss.html')}">${T.faq}</a>
      <a href="${P('iletisim.html')}">${T.contact}</a>
      ${other ? `<a href="${other}">${EN ? 'Türkçe' : 'English'}</a>` : ''}
    </div>
  </header>`;

  /* ---------- Footer ---------- */
  const footer = `
  <footer class="site">
    <div class="container">
      <div class="foot-grid">
        <div class="foot-brand">
          <img src="assets/logo-full-light.svg" style="width:190px;height:auto;" alt="Olivamore">
          <p>${T.tagline}</p>
        </div>
        <div>
          <h5>${T.fShop}</h5>
          <ul>
            <li><a href="${P('koleksiyon.html')}">${T.fAll}</a></li>
            <li><a href="${P('koleksiyon.html#serin')}">${T.fEvoo}</a></li>
            <li><a href="${P('koleksiyon.html#hediyelik')}">${T.fGift}</a></li>
            <li><a href="${P('damak-testi.html')}">${EN ? 'Palate Quiz' : 'Damak Testi'}</a></li>
          </ul>
        </div>
        <div>
          <h5>${T.fBrand}</h5>
          <ul>
            <li><a href="${P('hikayemiz.html')}">${T.fStory}</a></li>
            <li><a href="${P('ureticiler.html')}">${T.fProducers}</a></li>
            <li><a href="${P('pasaport.html')}">${T.fPassport}</a></li>
            <li><a href="${P('kalite.html')}">${T.fQuality}</a></li>
          </ul>
        </div>
        <div>
          <h5>${T.fHelp}</h5>
          <ul>
            <li><a href="${P('sss.html')}">${T.fFaq}</a></li>
            <li><a href="${P('sss.html#kargo')}">${T.fShipping}</a></li>
            <li><a href="${P('iletisim.html')}">${T.fContact}</a></li>
            <li><a href="${P('siparis-takip.html')}">${T.fTrack}</a></li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">
        <span>${T.rights}</span>
        <span><a href="gizlilik.html">${T.kvkk}</a> · <a href="kullanim-sartlari.html">${T.terms}</a> · <a href="mesafeli-satis.html">${EN ? 'Distance Sales Agreement' : 'Mesafeli Satış Sözleşmesi'}</a> · <a href="cerez-politikasi.html">${EN ? 'Cookie Policy' : 'Çerez Politikası'}</a></span>
      </div>
    </div>
  </footer>
  <div class="toast" id="toast">${T.toast}</div>`;

  /* ============================================================
     CMS RENDER MOTORU (panel.html → localStorage 'om-admin')
     Sayfa metinleri, ürünler, bloglar, modüller ve ayarlar
     bu config'den okunur; config yoksa statik HTML aynen kalır.
     ============================================================ */
  function adminConfig() {
    try { return JSON.parse(localStorage.getItem('om-admin') || '{}'); }
    catch (e) { return {}; }
  }
  function fmtTL(n) { return Number(n).toLocaleString('tr-TR'); }
  // olivamore.com canlı mağaza fiyatları, 21 Ağustos 2026.
  const LIVE_PRICE_REV = 'olivamore.com@2026-08-21';
  const LIVE_PRICES = {
    ay250: 425, ay500: 850, ay750: 1250, ay2l: 2500, ay5l: 5250,
    tr250: 450, tr500: 880, tr750: 1350, tr2l: 2900, tr5l: 5750,
    og5l: 3450, kutu750: 1250, kutu500: 850, 'custom-set': 1600,
    'ces-mand': 650, 'ces-bib': 650, 'ces-berg': 650, 'ces-kek': 650,
    'zey-siyah': 360, 'zey-yesil': 325
  };
  function syncLivePrices(config) {
    const C = config || {};
    if (C.priceSource === LIVE_PRICE_REV) return C;
    if (Array.isArray(C.products)) {
      C.products.forEach(p => {
        if (LIVE_PRICES[p.id] !== undefined) p.price = LIVE_PRICES[p.id];
      });
    }
    C.gift3 = 1600;
    C.gift5 = 1500;
    C.pdp = Object.assign({}, C.pdp, { ay750: 1250 });
    C.priceSource = LIVE_PRICE_REV;
    return C;
  }
  const BRAND_COPY_REV = 'nature-balance@2026-08-21';
  function syncBrandCopy(config) {
    const C = config || {};
    if (C.brandCopySource === BRAND_COPY_REV) return C;
    C.heroTitleTR = 'Doğanın Dengesi';
    C.heroTitleEN = "Nature's Balance";
    C.pages = C.pages || {};
    C.pages.hikayemiz = Object.assign({}, C.pages.hikayemiz, {
      tTR: 'Doğanın Dengesi',
      tEN: "Nature's Balance",
      lTR: 'Aynı bahçede yetişen farklı zeytin çeşitlerinin birbirini tamamlayan karakterinden doğan bir yaklaşım.',
      lEN: 'An approach born from the complementary characters of different olive varieties growing in the same grove.'
    });
    C.brandCopySource = BRAND_COPY_REV;
    return C;
  }
  const TRUST_BASELINE_REV = 'prelaunch-truth@2026-08-22';
  function syncTrustBaseline(config) {
    const C = config || {};
    // Duyuru şeridi panelden yönetilir (Ayarlar → Duyuru Şeridi); yalnız boşsa varsayılan
    if (!C.announceTR) C.announceTR = "Londra Uluslararası Zeytinyağı Yarışması'ndan (London IOOC 2026) Altın Ödüllü Ayvalık ve Trilye Erken Hasat";
    if (!C.announceEN) C.announceEN = "Gold Award-Winning Ayvalık and Trilye Early Harvest from the London International Olive Oil Competition (London IOOC 2026)";
    C.heroLeadTR = "Ayvalık bahçemizden; tadı, hasadı ve hangi yemeğe yakıştığı belli zeytinyağları.";
    C.heroLeadEN = 'From our Ayvalık grove: olive oils with a clear taste, harvest and place at the table.';
    C.modules = Object.assign({}, C.modules, { club:false, reviews:false });
    C.pages = C.pages || {};
    C.pages.ureticiler = {
      tTR:'Şişenin arkasındaki üretim yaklaşımı', tEN:'The production approach behind the bottle',
      lTR:"Olivamore'un üretim yaklaşımı Ayvalık'ta 2017'de edinilen bahçeyle başladı. Yalnızca doğrulayabildiğimiz köken, üretim ve analiz bilgisini yayınlıyoruz.",
      lEN:"Olivamore's production journey began with a grove acquired in Ayvalık in 2017. We publish only origin, production and analysis details we can verify."
    };
    C.pages.kulup = {
      tTR:'Olivamore Club hazırlanıyor', tEN:'Olivamore Club is being prepared',
      lTR:'Club şu anda aktif bir abonelik ürünü değil. Koşullar kesinleştiğinde bekleme listesindekilere haber vereceğiz.',
      lEN:'Club is not an active subscription product. We will notify the waitlist when the terms are final.'
    };
    if (Array.isArray(C.products)) C.products.forEach(p => { if (p.type === 'club' || p.id === 'club') p.visible = false; });
    C.trustBaselineSource = TRUST_BASELINE_REV;
    return C;
  }
  const PAIRING_COPY_REV = 'role-timing-articles@2026-08-24';
  const PAIRING_NOTES = {
    og5l: {
      tr: 'Nohut, türlü, taze fasulye ve fırın sebzede baştan eklenen günlük olgun hasat yağı.',
      en: 'An everyday ripe harvest oil added from the start for chickpea stew, braised vegetables and the oven.'
    },
    'ces-mand': {
      tr: 'Pancar–peynir salatası, narenciyeli kek ve deniz ürününde serviste. Aroma verir; asitlik için limon veya sirke ayrıca.',
      en: 'Finish beet-and-cheese salad, citrus cake or seafood. It adds aroma, not acidity; add lemon or vinegar separately.'
    },
    'ces-bib': {
      tr: 'Mercimek çorbası, humus ve pizzada serviste; ayrıca kızdırmadan, birkaç damladan başlayarak.',
      en: 'Finish lentil soup, hummus or pizza. Do not heat separately; begin with a few drops.'
    },
    'ces-berg': {
      tr: 'Beyaz balık ve enginarda çok düşük dozlu erken hasat yağı; servisten hemen önce, damla damla.',
      en: 'A very-low-dose early harvest oil for white fish and artichokes; add drop by drop just before serving.'
    },
    'ces-kek': {
      tr: 'Fırın patates, sıcak ekmek ve ızgara tavukta piştikten sonra eklenen otsu erken hasat yağı.',
      en: 'A herbal early harvest oil for roast potatoes, warm bread and grilled chicken, added after cooking.'
    },
    'sir-bal': {
      tr: 'Domates–mozzarella, pancar–peynir ve ızgara ette düşük dozlu tatlı-ekşi bitiriş.',
      en: 'A low-dose sweet-sour finish for tomato and mozzarella, beet and cheese, or grilled beef.'
    },
    'sir-alic': {
      tr: 'Mercimek ve patates salatasında sos asidi; doğal asitlik değişebileceği için düşük dozdan başla.',
      en: 'A dressing acid for lentil or potato salad; begin low because natural acidity can vary by batch.'
    },
    'sir-elma': {
      tr: 'Ispanak–elma salatasında, lahana salatasında ve hızlı turşuda günlük meyvemsi ekşilik.',
      en: 'Everyday fruity acidity for spinach and apple salad, slaw and quick pickles.'
    },
    'sir-uzum': {
      tr: 'Antalya piyazı, çoban salata ve köz patlıcan salatasında geleneksel sos asidi.',
      en: 'Traditional dressing acidity for Antalya-style bean salad, shepherd salad and charred eggplant.'
    },
    'sir-nar': {
      tr: 'Gavurdağı salatası, kısır ve muhammarada yoğun meyve ekşiliği. Sirke değildir.',
      en: 'Dense fruit tartness for Gavurdağı salad, kısır and muhammara. It is not vinegar.'
    }
  };
  const ARTICLE_BLOGS = {
    b1: {
      titleTR: 'Natürel sızma zeytinyağı nedir? Diğerlerinden farkı ne?', titleEN: 'What is extra virgin olive oil? How is it different?',
      noteTR: 'Natürel sızma, natürel birinci, rafine ve Riviera kategorilerini üretim ve duyusal ölçütlerle ayır.',
      noteEN: 'Separate extra virgin, virgin, refined and blended olive oil by production and sensory criteria.',
      img: 'assets/img/blog-naturel-nedir.jpg', href: 'naturel-sizma-zeytinyagi-nedir.html'
    },
    b2: {
      titleTR: 'Zeytinyağında polifenol, acılık ve yakıcılık', titleEN: 'Polyphenols, bitterness and pungency in olive oil',
      noteTR: 'Acılık ve yakıcılık olumlu özellikler olabilir; kesin polifenol miktarı aynı parti analiziyle belirlenir.',
      noteEN: 'Bitterness and pungency can be positive; exact phenolic content requires analysis of the same batch.',
      img: 'assets/img/blog-polifenol.jpg', href: 'zeytinyagi-polifenol-acilik-yakicilik.html'
    },
    b3: {
      titleTR: 'Erken hasat ve olgun hasat arasındaki fark', titleEN: 'Early-harvest and ripe-harvest olive oil',
      noteTR: 'Hasat zamanı verim ve duyusal profili etkiler; tek başına kalite garantisi değildir.',
      noteEN: 'Harvest timing affects yield and sensory profile; it is not a quality guarantee by itself.',
      img: 'assets/img/blog-hasat.jpg', href: 'erken-hasat-olgun-hasat.html'
    },
    b4: {
      titleTR: 'Zeytinyağı bozulur mu? Raf ömrü ve saklama', titleEN: 'Does olive oil go bad? Shelf life and storage',
      noteTR: 'Işık, ısı ve oksijeni sınırla; hacmi kullanım hızına göre seç ve kapağı hemen kapat.',
      noteEN: 'Limit light, heat and oxygen; choose a size you can use and close it promptly.',
      img: 'assets/img/blog-raf-omru.jpg', href: 'zeytinyagi-saklama-raf-omru.html'
    },
    b5: {
      titleTR: 'Zeytinyağı tüketiminde sık yapılan hatalar ve doğruları', titleEN: 'Common olive-oil mistakes and the facts',
      noteTR: 'Pişirme, renk, asitlik, yakıcılık ve buzdolabı testi hakkındaki yedi efsaneyi ayır.',
      noteEN: 'Separate fact from seven myths about cooking, colour, acidity, pungency and the fridge test.',
      img: 'assets/img/blog-hatalar.jpg', href: 'zeytinyagi-efsaneleri.html'
    },
    b7: {
      titleTR: 'Akdeniz beslenmesinde zeytin ve zeytinyağının rolü', titleEN: 'The role of olives and olive oil in the Mediterranean diet',
      noteTR: 'Tek bir mucize gıda değil; sebze, bakliyat, tahıl, ölçü, mevsim ve paylaşım kültürü.',
      noteEN: 'Not one miracle food, but vegetables, pulses, grains, measured use, seasonality and sharing.',
      img: 'assets/img/blog-akdeniz.jpg', href: 'akdeniz-diyeti-zeytinyagi.html'
    },
    b8: {
      titleTR: 'Sabah bir kaşık zeytinyağı: Gelenek, kanıt ve ölçü', titleEN: 'A morning spoonful of olive oil: tradition, evidence and measure',
      noteTR: 'Araştırmalar özel bir aç-karnına zamanlamadan çok toplam beslenme düzenini inceler.',
      noteEN: 'Research focuses on the overall dietary pattern rather than a special empty-stomach timing.',
      img: 'assets/img/blog-detoks.jpg', href: 'sabah-bir-kasik-zeytinyagi.html'
    },
    b9: {
      titleTR: 'Mutfaktan sabuna: Zeytinyağının yaşayan kültürü', titleEN: 'From kitchen to soap: Olive oil as living culture',
      noteTR: 'Hasat ve sabun mirasını anlatırken mutfak yağı, kozmetik ve güvenlik sınırlarını ayır.',
      noteEN: 'Explore harvest and soap heritage while keeping culinary oil, cosmetics and safety separate.',
      img: 'assets/img/blog-cilt.jpg', href: 'zeytinyagi-geleneksel-kullanimlari.html'
    },
    b10: {
      titleTR: 'Alıç sirkesi nedir?', titleEN: 'What is hawthorn vinegar?',
      noteTR: 'Türü ve parti profili değişebilir; tadını, fermantasyonunu ve kontrollü mutfak dozlarını öğren.',
      noteEN: 'Species and batch profile can vary; learn its flavour, fermentation and controlled kitchen doses.',
      img: 'assets/img/blog-alic-sirkesi.jpg', href: 'alic-sirkesi-nedir.html'
    },
    b11: {
      titleTR: 'Doğal fermente, filtrelenmiş ve pastörize sirke: Fark nedir?', titleEN: 'Naturally fermented, filtered and pasteurised vinegar: What is the difference?',
      noteTR: 'Fermantasyon, filtrasyon, pastörizasyon, sirke anası ve tortu aynı şeyi anlatmaz.',
      noteEN: 'Fermentation, filtration, pasteurisation, vinegar mother and sediment describe different things.',
      img: 'assets/img/blog-fermantasyon.jpg', href: 'dogal-fermente-sirke.html'
    }
  };
  const RECIPE_BLOGS = {
    b12: {
      tagTR: 'Tarif · Pişir + Bitir', tagEN: 'Recipe · Cook + finish',
      titleTR: 'Fırında Sebzeli Levrek', titleEN: 'Oven-baked Sea Bass',
      noteTR: 'Olgun Hasat ile pişir; Trilye\'yi biberimsi aroması için fırından sonra ekle.',
      noteEN: 'Cook with Ripe Harvest; add Trilye after the oven for a peppery finish.',
      img: 'assets/img/tarif-firin-levrek.jpg', href: 'tarif-firin-levrek.html'
    },
    b13: {
      tagTR: 'Tarif · Bitir', tagEN: 'Recipe · Finish',
      titleTR: 'Vişneli Lorlu Salata', titleEN: 'Sour Cherry Salad with Fresh Curd',
      noteTR: 'Tatlı-ekşi vişne ve lorun üzerine Ayvalık\'ı yalnızca serviste ekle.',
      noteEN: 'Add Ayvalık only at the table over sweet-tart cherries and fresh curd.',
      img: 'assets/img/tarif-visneli-salata.jpg', href: 'tarif-visneli-salata.html'
    },
    b14: {
      section: 'tarif', tagTR: 'Tarif · Pişir', tagEN: 'Recipe · Cook',
      titleTR: 'Zeytinyağlı Nohut Yemeği', titleEN: 'Olive-oil Chickpea Stew',
      noteTR: 'Olgun Hasat\'ı tencerenin başından itibaren kullanan pratik günlük yemek.',
      noteEN: 'A practical everyday pot that uses Ripe Harvest from the beginning.',
      img: 'assets/img/tarif-nohut-yemegi.jpg', href: 'tarif-nohut-yemegi.html'
    }
  };
  function syncPairingCopy(config) {
    const C = config || {};
    if (C.pairingCopySource === PAIRING_COPY_REV) return C;
    if (Array.isArray(C.products)) {
      C.products.forEach(p => {
        const copy = PAIRING_NOTES[p.id];
        if (!copy) return;
        p.noteTR = copy.tr;
        p.noteEN = copy.en;
      });
    }
    if (Array.isArray(C.blogs)) {
      C.blogs.forEach(b => {
        if (ARTICLE_BLOGS[b.id]) Object.assign(b, ARTICLE_BLOGS[b.id]);
        if (RECIPE_BLOGS[b.id]) Object.assign(b, RECIPE_BLOGS[b.id]);
      });
    }
    C.pairingCopySource = PAIRING_COPY_REV;
    return C;
  }
  let AC = syncPairingCopy(syncTrustBaseline(syncBrandCopy(syncLivePrices(adminConfig())))); // yerel yedek; sunucu config'i gelirse üzerine yazılır
  window.omLivePrices = LIVE_PRICES;
  let MODS = mkMods();
  function mkMods() {
    const mods = Object.assign(
      { announce: true, trust: true, club: false, reviews: false, newsletter: true, hediyelik: true, blogPreview: true, hediye: true, tarif: true, puanUrun: false, puanKart: false },
      AC.modules || {}
    );
    mods.club = false;
    mods.reviews = false;
    return mods;
  }

  function applyAdminOverrides() {
    const C = AC;
    if (!C || Object.keys(C).length === 0) { applyModules(); return; }

    // ---- 1) Duyuru şeridi ----
    const ann = EN ? C.announceEN : C.announceTR;
    if (ann) {
      const el = document.querySelector('.announce');
      if (el) window.omDuyuruKur(el, ann, C.announceHiz);
    }

    // ---- 2) Ana sayfa hero ----
    if (document.body.dataset.page === 'home') {
      const t = EN ? C.heroTitleEN : C.heroTitleTR;
      const l = EN ? C.heroLeadEN : C.heroLeadTR;
      const h1 = document.querySelector('.hero-light h1');
      const lead = document.querySelector('.hero-light .lead');
      if (t && h1) h1.textContent = t;
      if (l && lead) lead.textContent = l;
      // Hero videosu (panel > Ayarlar > Ana Sayfa Hero Medyası'ndan seçilir)
      const vid = document.getElementById('oh2-video');
      if (vid) {
        const hm = C.heroMedya || {};
        const yedek = document.getElementById('oh2-yedek');
        if (hm.video) {
          vid.src = hm.video;
          vid.style.display = 'block';
          if (yedek) yedek.style.display = 'none';
          vid.onerror = () => { vid.style.display = 'none'; if (yedek) yedek.style.display = 'block'; };
          vid.play && vid.play().catch(() => {});
        }
      }
    }

    // ---- 3) Sayfa başlıkları/metinleri (page-hero veya koyu hero) ----
    if (C.pages) {
      const key = current.replace(/-en\.html$/, '').replace(/\.html$/, '');
      const pg = C.pages[key];
      if (pg) {
        const h1 = document.querySelector('.page-hero h1') || document.querySelector('.hero h1');
        const lead = document.querySelector('.page-hero .lead') || document.querySelector('.hero .lead');
        const t = EN ? pg.tEN : pg.tTR;
        const l = EN ? pg.lEN : pg.lTR;
        if (t && h1) h1.textContent = t;
        if (l && lead) lead.textContent = l;
      }
    }

    // ---- 4) Ürün gridleri (koleksiyon + ana sayfa vitrini) ----
    if (C.products && C.products.length) {
      renderProductGrids(C);
    }

    // ---- 4c) Ana sayfa tanıtım blokları (panel > Sayfalar > Tanıtım Blokları) ----
    if (document.body.dataset.page === 'home' && C.bloklar && typeof C.bloklar === 'object') {
      ['damak'].forEach(id => {
        const b = C.bloklar[id], sec = document.getElementById(id);
        if (!b || !sec) return;
        const v = (EN ? b.EN : b.TR) || {};
        const yaz = (sel, deger) => { const el = sec.querySelector(sel); if (el && deger) el.textContent = deger; };
        if (b.img) { const im = sec.querySelector('.foto img'); if (im) { im.removeAttribute('onerror'); im.src = b.img; } }
        yaz('.omx-eyebrow', v.etiket);
        const h = sec.querySelector('.omx-h');
        if (h && (v.ust || v.baslik)) {
          const ust = h.querySelector('.ust');
          const ustYazi = v.ust || (ust ? ust.textContent : '');
          const altYazi = v.baslik || Array.from(h.childNodes).filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim();
          h.innerHTML = '';
          const sp = document.createElement('span'); sp.className = 'ust'; sp.textContent = ustYazi;
          h.appendChild(sp); h.appendChild(document.createTextNode(altYazi));
        }
        yaz('.omx-p', v.metin);
        const adimlar = sec.querySelectorAll('.omx-adimlar span');
        [v.adim1, v.adim2, v.adim3].forEach((a, i) => {
          const sp = adimlar[i]; if (!sp || !a) return;
          const no = sp.querySelector('b'); sp.textContent = a; if (no) sp.prepend(no);
        });
        yaz('.omx-btn', v.buton);
      });
    }

    // ---- 4a) Ana sayfa mağaza sıraları (panel > Sayfalar > Ana Sayfa Ürün Sıraları) ----
    if (document.body.dataset.page === 'home' && C.products && C.products.length) {
      const magaza = document.querySelector('.fig-magaza');
      if (magaza) {
        const VARSAYILAN_SIRALAR = [
          { baslikTR: 'AVANTAJ PAKETLERİ', baslikEN: 'ADVANTAGE PACKS', urunler: ['152.06.01.21', '152.06.01.08', '152.06.01.06', '152.06.01.13'] },
          { baslikTR: 'SOĞUK SIKIM ZEYTİNYAĞLARI', baslikEN: 'COLD-PRESSED OLIVE OILS', urunler: ['152.04.01.03', '152.04.01.05', '152.04.01.11', '152.04.01.12'] },
          { baslikTR: 'ÇOK SATAN ÜRÜNLER', baslikEN: 'BEST SELLERS', urunler: ['152.04.01.04', '152.04.02.01', '152.05.01.05', '152.05.01.03'] }
        ];
        const siralar = (Array.isArray(C.anasayfaSiralari) && C.anasayfaSiralari.length) ? C.anasayfaSiralari : VARSAYILAN_SIRALAR;
        // Ürün id'si, Green Ops stok kodu veya eski kısa kod (ay750 vb.) ile bulunur — toplu yüklemeden sonra id değişse de sıra boş kalmaz
        const ESKI_KOD = {'ay250':'152.04.01.01','ay500':'152.04.01.02','ay750':'152.04.01.03','ay2l':'152.04.01.05','ay5l':'152.04.01.06','tr250':'152.04.01.07','tr500':'152.04.01.10','tr750':'152.04.01.11','tr2l':'152.04.01.12','tr5l':'152.04.01.13','og5l':'152.04.01.14','ces-mand':'152.04.01.04','ces-bib':'152.04.02.04','ces-berg':'152.04.02.01','ces-kek':'152.04.02.02','zey-siyah':'152.05.01.05','zey-yesil':'152.05.01.03'};
        const gor = p => p.visible !== false;
        const bul = id => {
          const kod = ESKI_KOD[id] || id;
          const eski = Object.keys(ESKI_KOD).find(k => ESKI_KOD[k] === id);
          // Önce Green Ops kodlu güncel ürün, yoksa eski kayıt
          return C.products.find(p => gor(p) && (p.id === kod || p.stokKodu === kod))
            || C.products.find(p => gor(p) && (p.id === id || p.stokKodu === id || (eski && p.id === eski)));
        };
        const otoCiz = sr => sr.otomatik && Array.isArray(window.OM_COKSATAN) && window.OM_COKSATAN.length
          ? window.OM_COKSATAN.map(bul).filter(Boolean).slice(0, 4) : null;
        if (siralar.some(sr => sr.otomatik) && !window.OM_COKSATAN_ISTENDI) {
          window.OM_COKSATAN_ISTENDI = true;
          fetch('/api/cok-satanlar').then(r => r.json()).then(j => { window.OM_COKSATAN = j.urunler || []; if (window.OM_COKSATAN.length) { try { applyAdminOverrides(); } catch (e) { } } }).catch(() => {});
        }
        const html = siralar.map(sr => {
          const kartlar = otoCiz(sr) || (sr.urunler || []).map(bul).filter(Boolean);
          if (!kartlar.length) return '';
          const baslik = EN ? (sr.baslikEN || sr.baslikTR) : (sr.baslikTR || sr.baslikEN);
          return `<div class="fig-sira"><div class="fs-baslik">${baslik || ''}</div><div class="fs-kartlar">${kartlar.map(p => productCard(p, C)).join('')}</div></div>`;
        }).join('');
        if (html) {
          magaza.querySelectorAll('.fig-sira').forEach(el => el.remove());
          const tum = magaza.querySelector('.fig-tum');
          const kap = document.createElement('div');
          kap.innerHTML = html;
          Array.from(kap.children).forEach(el => magaza.insertBefore(el, tum));
        }
      }
    }

    // ---- 4b) Ana sayfa kategori kartları (panel > Sayfalar > Kategori Kartları) ----
    if (document.body.dataset.page === 'home' && Array.isArray(C.kategoriler) && C.kategoriler.length) {
      const kutu = document.querySelector('.fig-kategori');
      if (kutu) {
        const gorunur = C.kategoriler.filter(k => k.visible !== false && (k.adTR || k.adEN));
        if (gorunur.length) {
          kutu.innerHTML = gorunur.map(k => {
            const ad = (EN ? (k.adEN || k.adTR) : (k.adTR || k.adEN)) || '';
            let href = k.link || 'koleksiyon.html';
            if (EN && href.indexOf('-en.') === -1) href = href.replace(/\.html/, '-en.html');
            return `<a class="fk-kat" href="${href}">` +
              (k.img ? `<img class="fk-foto" src="${k.img}" alt="${ad}" loading="lazy">` : '') +
              `<span class="fk-serit">${String((EN ? (k.seritEN || k.seritTR) : (k.seritTR || k.seritEN)) || 'Olivamore').replace(/[<>&"]/g, '')}</span>` +
              `<span class="fk-altyazi"><b>${ad}</b><i>${EN ? 'Discover' : 'Keşfet'} →</i></span></a>`;
          }).join('');
        }
      }
    }

    // ---- 5) Blog gridleri (Öğren + ana sayfa önizleme) ----
    if (C.blogs && C.blogs.length) {
      renderBlogGrids(C);
    }

    // ---- 6) PDP boyut seçici fiyatları ----
    const priceOf = id => {
      if (C.products) { const p = C.products.find(x => x.id === id); if (p) return p.price; }
      return (C.prices || {})[id];
    };
    const pdp750 = (C.pdp && C.pdp.ay750) || (C.prices || {}).ay750;
    let sizeMap = null;
    if (current.indexOf('urun-trilye') === 0) sizeMap = { tr250: priceOf('tr250'), tr500: priceOf('tr500'), tr750: priceOf('tr750'), tr2l: priceOf('tr2l'), tr5l: priceOf('tr5l') };
    else if (current.indexOf('urun') === 0) sizeMap = { ay250: priceOf('ay250'), ay500: priceOf('ay500'), ay750: pdp750, ay2l: priceOf('ay2l'), ay5l: priceOf('ay5l') };
    if (sizeMap && document.getElementById('fiyat-tek')) {
      document.querySelectorAll('.sizes .size[data-price]').forEach(b => {
        const val = sizeMap[b.dataset.pid];
        if (val) {
          b.dataset.price = fmtTL(val);
          b.dataset.sub = fmtTL(Math.floor(val * 0.85));
        }
        if (b.classList.contains('on')) {
          document.getElementById('fiyat-tek').textContent = '₺' + b.dataset.price;
          const ab = document.getElementById('fiyat-abone');
          if (ab) ab.textContent = '₺' + b.dataset.sub;
          const btn = document.getElementById('sepet-btn');
          if (btn) btn.textContent = (EN ? 'Add to Bag · ₺' : 'Sepete Ekle · ₺') + b.dataset.price;
        }
      });
    }

    // ---- 7) Hediye kutusu oluşturucu fiyatları ----
    document.querySelectorAll('.gb-box .size[data-cap]').forEach(b => {
      const val = b.dataset.cap === '3' ? C.gift3 : C.gift5;
      if (!val) return;
      b.dataset.price = fmtTL(val);
      const small = b.querySelector('small');
      if (small) small.textContent = b.dataset.cap + ' × 100 ml · ₺' + fmtTL(val);
    });
    const gbPrice = document.getElementById('gb-price');
    if (gbPrice) {
      const sel = document.querySelector('.gb-box .size.on');
      if (sel) gbPrice.textContent = '₺' + sel.dataset.price;
    }

    applyModules();
  }

  /* ---- Ürün kartı HTML üret ---- */
  const ROLE_LABELS = {
    serin: { tr: 'Erken Hasat Zeytinyağı', en: 'Finishing' },
    ocak: { tr: 'Olgun Hasat Zeytinyağı', en: 'Cooking' },
    zeytin: { tr: 'Doğal Zeytinler', en: 'Natural Olives' },
    eksi: { tr: 'Ekşiler', en: 'Vinegars & Pomegranate' },
    hediye: { tr: 'Setler', en: 'Sets' }
  };
  // Zengin (elle yazılmış) sayfası olan ürünler; kalan her ürün dinamik p.html'e gider
  const OZEL_SAYFA = {
    ay250: 'urun.html', ay500: 'urun.html', ay750: 'urun.html', ay2l: 'urun.html', ay5l: 'urun.html',
    tr250: 'urun-trilye.html', tr500: 'urun-trilye.html', tr750: 'urun-trilye.html', tr2l: 'urun-trilye.html', tr5l: 'urun-trilye.html'
  };
  function urunHref(p) {
    if (p.type === 'builder' || p.type === 'club') return P(p.href || 'koleksiyon.html');
    if (OZEL_SAYFA[p.id]) return P(OZEL_SAYFA[p.id]) + '?variant=' + encodeURIComponent(p.id || '');
    return (EN ? 'p-en.html' : 'p.html') + '?id=' + encodeURIComponent(p.id || '');
  }
  const STATIC_PRODUCT_META = {
    ay250: { volume: '250 ml', price: 425, img: 'assets/img/ayvalik-250.jpg' },
    ay500: { volume: '500 ml', price: 850, img: 'assets/img/ayvalik-500.jpg' },
    ay750: { volume: '750 ml', price: 1250, img: 'assets/img/ayvalik-750.jpg' },
    ay2l: { volume: '2 L Teneke', price: 2500, img: 'assets/img/ayvalik-2l.jpg' },
    ay5l: { volume: '5 L Teneke', price: 5250, img: 'assets/img/ayvalik-5l.jpg' },
    tr250: { volume: '250 ml', price: 450, img: 'assets/img/trilye-250.jpg' },
    tr500: { volume: '500 ml', price: 880, img: 'assets/img/trilye-500.jpg' },
    tr750: { volume: '750 ml', price: 1350, img: 'assets/img/trilye-750.jpg' },
    tr2l: { volume: '2 L Teneke', price: 2900, img: 'assets/img/trilye-2l.jpg' },
    tr5l: { volume: '5 L Teneke', price: 5750, img: 'assets/img/trilye-5l.jpg' },
    og5l: { volume: '5 L Teneke', price: 3450, img: 'assets/img/ayvalik-5l.jpg' },
    kutu750: { volume: '750 ml', price: 1250, img: 'assets/img/kutulu-750.jpg' },
    kutu500: { volume: '500 ml', price: 850, img: 'assets/img/kutulu-500.jpg' }
  };
  function normalizeVariantText(value) {
    return String(value || '').toLocaleLowerCase('tr-TR')
      .replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/\s+/g, ' ').trim();
  }
  function detectVariantId(value) {
    const text = normalizeVariantText(value);
    if (/hediye kutulu.*750|gift box.*750/.test(text)) return 'kutu750';
    if (/hediye kutulu.*500|gift box.*500/.test(text)) return 'kutu500';
    if (/olgun hasat|ripe harvest/.test(text)) return 'og5l';
    if (/trilye/.test(text)) {
      if (/\b2\s*(?:l|lt|litre)/.test(text)) return 'tr2l';
      if (/\b5\s*(?:l|lt|litre)/.test(text)) return 'tr5l';
      if (/250\s*ml/.test(text)) return 'tr250';
      if (/500\s*ml/.test(text)) return 'tr500';
      return 'tr750';
    }
    if (/ayvalik/.test(text)) {
      if (/\b2\s*(?:l|lt|litre)/.test(text)) return 'ay2l';
      if (/\b5\s*(?:l|lt|litre)/.test(text)) return 'ay5l';
      if (/250\s*ml/.test(text)) return 'ay250';
      if (/750\s*ml/.test(text)) return 'ay750';
      return 'ay500';
    }
    return '';
  }
  function cleanProductUnit(value) {
    return displayUnit(value).replace(/^\s*\/\s*/, '').trim();
  }
  function hydrateProductCards(root) {
    (root || document).querySelectorAll('.card').forEach(card => {
      const visibleText = [card.querySelector('h3') && card.querySelector('h3').textContent, card.querySelector('.price') && card.querySelector('.price').textContent].filter(Boolean).join(' ');
      const id = card.dataset.pid || detectVariantId(visibleText);
      const meta = STATIC_PRODUCT_META[id];
      if (!id || !meta) return;
      card.dataset.pid = id;
      card.dataset.code = id;
      card.dataset.volume = card.dataset.volume || meta.volume;
      card.dataset.price = card.dataset.price || String(meta.price);
      card.dataset.img = card.dataset.img || ((card.querySelector('.prod-img > img:not(.alt-img)') || {}).getAttribute && card.querySelector('.prod-img > img:not(.alt-img)').getAttribute('src')) || meta.img;
      card.setAttribute('href', urunHref({ id: id, type: 'product' }));
    });
  }
  function displayUnit(value) {
    return String(value || '')
      .replace(/(\d)\s*ml\b/gi, '$1 ml')
      .replace(/(\d)\s*(?:lt|l)\b/gi, '$1 L')
      .replace(/100 ml\s*[x×]\s*(\d)/gi, '100 ml × $1');
  }
  function productCard(p, C) {
    const name = EN ? p.nameEN : p.nameTR;
    const note = EN ? p.noteEN : p.noteTR;
    const unit = displayUnit(EN ? p.unitEN : p.unitTR);
    const badge = EN ? p.badgeEN : p.badgeTR;
    const href = urunHref(p);
    const badgeHtml = badge ? `<span class="badge">${badge}</span>` : '';
    const katListe = (C && Array.isArray(C.urunKategorileri) && C.urunKategorileri.length) ? C.urunKategorileri : null;
    const katBul = katListe ? katListe.find(k => k.id === p.role) : null;
    const roleDef = katBul ? { tr: katBul.adTR, en: katBul.adEN || katBul.adTR } : ROLE_LABELS[p.role];
    const roleHtml = roleDef ? `<span class="role-tag">${EN ? roleDef.en : roleDef.tr}</span>` : '';
    // Ana sayfa mağaza kartı diliyle (fig-kart): beyaz kart, ortalı görsel, gold buton
    const rozetHtml = badge ? `<span class="fk-rozet">${badge}</span>` : '';
    let govdeIc, butonHtml, fiyatHtml;
    if (p.type === 'club') {
      govdeIc = `<div class="fk-img">${rozetHtml}<div style="height:100%;display:flex;align-items:center;justify-content:center;" data-mark="110"></div></div>`;
      fiyatHtml = `₺${fmtTL(p.price)} <small>${unit || ''}</small>`;
      butonHtml = `<a class="fig-btn" href="${href}">${EN ? 'Join the Club' : "Club'a Katıl"}</a>`;
    } else if (p.type === 'builder') {
      const gp = C.gift3 || p.price;
      govdeIc = `<div class="fk-img">${rozetHtml}<img src="${p.img}" alt="${name}" loading="lazy"></div>`;
      fiyatHtml = EN ? `from ₺${fmtTL(gp)}` : `₺${fmtTL(gp)}<small>'dan</small>`;
      butonHtml = `<a class="fig-btn" href="${href}">${EN ? 'Build Your Set' : 'Setini Oluştur'}</a>`;
    } else {
      const tukendi = typeof p.stok === 'number' && p.stok <= 0;
      const stokRozet = tukendi ? `<span class="fk-rozet" style="background:#6b7280;border-color:#6b7280;color:#fff;">${EN ? 'Sold Out' : 'Tükendi'}</span>` : rozetHtml;
      govdeIc = `<div class="fk-img"${tukendi ? ' style="opacity:.55;"' : ''}>${stokRozet}<img src="${p.img}" alt="${name}" loading="lazy"></div>`;
      const indirimde = Number(p.eskiFiyat) > Number(p.price) && p.price > 0;
      fiyatHtml = p.price
        ? (indirimde ? `<s>₺${fmtTL(p.eskiFiyat)}</s> ` : '') + `₺${fmtTL(p.price)} <small>${unit || ''}</small>`
        : `<span style="font-family:'Poppins',sans-serif;color:var(--gold-text,#8a6f3c);font-size:.8rem;font-weight:500;">${EN ? 'Coming soon' : 'Fiyat yakında'}</span>`;
      butonHtml = (p.price && !tukendi)
        ? `<button class="fig-btn" data-add type="button">${EN ? 'Add to Bag' : 'Sepete Ekle'}</button>`
        : '';
    }
    const indOran = (Number(p.eskiFiyat) > Number(p.price) && p.price > 0) ? Math.round((1 - p.price / p.eskiFiyat) * 100) : 0;
    const kmpL = (p.type === 'product' || !p.type) ? window.omKampanyaBul(p, C) : [];
    if (kmpL.length && govdeIc) { const kt = String((EN ? (kmpL[0].rozetMetniEN || kmpL[0].rozetMetni) : kmpL[0].rozetMetni) || '').replace(/[&<>"]/g, ''); if (kt) govdeIc = govdeIc.replace(/<div class="fk-img"[^>]*>/, m => m + '<span class="fk-kampanya">' + kt + '</span>'); }
    if (indOran && govdeIc && govdeIc.indexOf('fk-indirim') === -1) govdeIc = govdeIc.replace('<div class="fk-img">', `<div class="fk-img"><span class="fk-indirim">%${indOran}</span>`);
    return `<article class="card fig-kart" data-indirim="${indOran ? 1 : 0}" data-kampanya="${kmpL.length ? 1 : 0}" data-role="${p.role || 'all'}" data-pid="${p.id || ''}" data-code="${p.id || ''}" data-volume="${cleanProductUnit(unit)}" data-price="${Number(p.price) || 0}" data-img="${p.img || ''}">` +
      `<a class="fk-hit" href="${href}" aria-label="${name}" data-pid="${p.id || ''}"></a>` +
      govdeIc +
      `${roleHtml}<h3>${name}</h3>` +
      (note ? `<p class="fk-not">${note}</p>` : '') +
      `<div class="fk-fiyat">${fiyatHtml}</div>` +
      butonHtml +
      `</article>`;
  }

  function renderProductGrids(C) {
    const vis = C.products.filter(p => p.visible !== false);
    // Koleksiyon: tüm ürünler + panelden yönetilen kategori çipleri
    if (current.indexOf('koleksiyon') === 0) {
      const grid = document.querySelector('.prod-grid.three');
      if (grid) grid.innerHTML = vis.map(p => productCard(p, C)).join('');
      const filtreler = document.querySelector('.filters');
      if (filtreler && Array.isArray(C.urunKategorileri) && C.urunKategorileri.length) {
        // Kategoriler önce (ilki varsayılan seçili), "Tümü" her zaman en sonda
        filtreler.innerHTML = C.urunKategorileri.map(k => {
            // eski çapalar (#hediyelik) bozulmasın
            const capa = k.id === 'hediye' ? 'hediyelik' : k.id;
            return `<button class="chip" id="${capa}" data-role="${k.id}">${EN ? (k.adEN || k.adTR) : k.adTR}</button>`;
          }).join('') + (C.products.some(p => p.visible !== false && (p.type === 'product' || !p.type) && window.omKampanyaBul(p, C).length) ? `<button class="chip chip-indirim" id="kampanya" data-role="kampanya">${EN ? 'Offers' : 'Kampanyalı Ürünler'}</button>` : '') + (C.products.some(p => p.visible !== false && Number(p.eskiFiyat) > Number(p.price) && p.price > 0) ? `<button class="chip chip-indirim" id="indirim" data-role="indirim">${EN ? 'On Sale' : 'İndirimdekiler'}</button>` : '') + `<button class="chip" data-role="all">${EN ? 'All' : 'Tümü'}</button>`;
        window.OM_KAT_NOT = {};
        C.urunKategorileri.forEach(k => { const n = EN ? k.notEN : k.notTR; if (n) window.OM_KAT_NOT[k.id] = n; });
      }
      if (window.omKoleksiyonUygula) window.omKoleksiyonUygula();
    }
    // Hediye kutusu sayfası: alttaki hazır setler = paneldeki yayında hediye ürünleri
    if (current.indexOf('hediye-olustur') === 0) {
      const grid = document.querySelector('.prod-grid.three');
      const setler = vis.filter(p => p.role === 'hediye' && (p.type === 'product' || !p.type)).slice(0, 3);
      if (grid) { if (setler.length) grid.innerHTML = setler.map(p => productCard(p, C)).join(''); else { const sec = grid.closest('section'); if (sec) sec.style.display = 'none'; } }
    }
    // Ana sayfa: vitrin (featured sırasına göre ilk 4)
    if (document.body.dataset.page === 'home') {
      const grid = document.querySelector('.prod-grid:not(.three)');
      if (grid) {
        const feat = vis.filter(p => p.featured > 0).sort((a, b) => a.featured - b.featured).slice(0, 4);
        if (feat.length) grid.innerHTML = feat.map(p => productCard(p, C)).join('');
      }
    }
  }

  /* ---- Blog kartı HTML üret ---- */
  function blogCard(b) {
    const title = EN ? b.titleEN : b.titleTR;
    const note = EN ? b.noteEN : b.noteTR;
    const tag = EN ? b.tagEN : b.tagTR;
    // Panelde içeriği yazılmış yazı /blog/<slug> adresinde açılır; eski sabit sayfalı yazılar kendi sayfasında
    const sl = EN ? (b.icerikVarEN && b.slugEN) : (b.icerikVarTR && b.slugTR);
    const href = sl ? '/blog/' + sl : (b.href ? P(b.href) : '#');
    return `<a class="blog-card" href="${href}"><div class="blog-thumb"><img src="${b.img}" alt="${title}"></div><div class="card-body"><span class="blog-tag">${tag}</span><h3>${title}</h3><p class="card-note">${note}</p></div></a>`;
  }

  function renderBlogGrids(C) {
    const vis = C.blogs.filter(b => b.visible !== false);
    if (document.body.dataset.page === 'ogren' && current.indexOf('tarif-asistani') !== 0) {
      const grids = document.querySelectorAll('section .blog-grid');
      const order = ['rehber', 'yasam', 'sirke', 'tarif'];
      grids.forEach((g, i) => {
        const items = vis.filter(b => b.section === order[i]);
        if (items.length) g.innerHTML = items.map(blogCard).join('');
        else if (order[i]) { const sec = g.closest('section'); if (sec) sec.style.display = 'none'; }
      });
    }
    if (document.body.dataset.page === 'home') {
      const grid = document.querySelector('#sec-blog .blog-grid');
      if (grid) {
        const items = vis.filter(b => b.section === 'rehber').slice(0, 3);
        if (items.length) grid.innerHTML = items.map(blogCard).join('');
      }
    }
  }

  /* ---- Modül aç/kapa ---- */
  function applyModules() {
    if (!MODS.announce) { const a = document.querySelector('.announce'); if (a) a.remove(); }
    const hideIds = { trust: 'sec-trust', club: 'sec-club', reviews: 'sec-reviews', newsletter: 'sec-newsletter', hediyelik: 'sec-hediyelik', blogPreview: 'sec-blog', tarif: 'sec-tarif-promo' };
    Object.keys(hideIds).forEach(k => {
      if (!MODS[k]) { const el = document.getElementById(hideIds[k]); if (el) el.style.display = 'none'; }
    });
    // Modül kapalıysa ona giden tüm linkleri de gizle (mega menü, butonlar, kartlar)
    if (!MODS.hediye) document.querySelectorAll('a[href*="hediye-olustur"]').forEach(a => { (a.closest('li') || a).style.display = 'none'; });
    if (!MODS.tarif) document.querySelectorAll('a[href*="tarif-asistani"]').forEach(a => { (a.closest('li') || a).style.display = 'none'; });
  }

  /* ---------- Yerleştir + etkileşimler ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    const h = document.getElementById('om-header');
    const f = document.getElementById('om-footer');
    if (h) h.innerHTML = header;
    if (h) window.omDuyuruKur(h.querySelector('.announce'), T.announce);
    if (f) f.innerHTML = footer;
    // Statik yedek kartlar da CMS kartlarıyla aynı varyant kimliğini taşır.
    hydrateProductCards(document);

    // Ana sayfa ürün kaydırıcısı: oklarla kart genişliği kadar kaydır
    document.querySelectorAll('.prod-kaydir-sarma').forEach(function (sarma) {
      var serit = sarma.querySelector('.prod-kaydir');
      if (!serit) return;
      sarma.querySelectorAll('.pk-ok').forEach(function (ok) {
        ok.addEventListener('click', function () {
          var kart = serit.querySelector('.card');
          var adim = kart ? kart.getBoundingClientRect().width + 26 : 340;
          serit.scrollBy({ left: (ok.classList.contains('sag') ? 1 : -1) * adim, behavior: 'smooth' });
        });
      });
    });

    // Sunucu CMS config'i (panel kayıtları tüm ziyaretçilere buradan ulaşır);
    // API yoksa (yerel önizleme) localStorage yedeğiyle devam edilir.
    // Yedek kartları göster (katalog gelmezse ya da hata olursa sayfa boş kalmasın)
    function statikAc() { document.querySelectorAll('.om-statik').forEach(el => el.classList.remove('om-statik')); }
    setTimeout(statikAc, 5000);
    window.omConfigMetin = window.omConfigMetin || fetch('/api/config', { cache: 'no-store' }).then(r => r.ok ? r.text() : 'null');
    window.omConfigMetin
      .then(t => JSON.parse(t))
      .then(cfg => {
        if (cfg && Object.keys(cfg).length) { AC = syncPairingCopy(syncTrustBaseline(syncBrandCopy(syncLivePrices(cfg)))); MODS = mkMods(); }
        try { applyAdminOverrides(); } catch (e) { console.error('[olivamore] içerik uygulanamadı', e); }
        try { window.omKargoUygula((AC || cfg || {}).kargo); } catch (e) { }
        try { window.omPanelGorselleri(AC || cfg || {}); } catch (e) { }
        try { window.omMenuKategorileri(AC || cfg || {}); } catch (e) { }
        try { window.omPuanUygula(MODS); } catch (e) { }
        statikAc();
        window.omPixelKur(AC || cfg || {});
        markSweep();
        if (window.omBoySenkron) window.omBoySenkron();
        urunOdakla();
        omPopupKur();
        if (window.OM_SUNUM === 'ara' && window.omAraAc) window.omAraAc(new URLSearchParams(location.search).get('q') || 'teneke');
        if (window.OM_SUNUM && location.hash.length > 1) setTimeout(() => { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) { el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -96); } }, 2500);
      })
      .catch(() => { try { window.omPixelKur({}); } catch (e) { } try { applyAdminOverrides(); } catch (e) { console.error('[olivamore]', e); } statikAc(); markSweep(); if (window.omBoySenkron) window.omBoySenkron(); urunOdakla(); omPopupKur(); });

    // Derin bağlantı: koleksiyon.html#p=<urunId> → o ürünün kartına kaydır ve vurgula
    function urunOdakla() {
      const m = location.hash.match(/^#p=([\w-]+)$/);
      if (!m) return;
      setTimeout(() => {
        const kart = document.querySelector('.card[data-pid="' + m[1] + '"]');
        if (!kart) return;
        kart.scrollIntoView({ behavior: 'smooth', block: 'center' });
        kart.style.outline = '2px solid var(--gold)';
        kart.style.outlineOffset = '4px';
        kart.style.borderRadius = '16px';
        setTimeout(() => { kart.style.outline = ''; }, 3500);
      }, 300);
    }

    // aktif nav
    const page = document.body.dataset.page;
    if (page) {
      const link = document.querySelector(`[data-nav="${page}"]`);
      if (link) link.classList.add('active');
    }

    // logo placeholder'ları (data-mark) — grid yeniden kurulunca tekrar çağrılır
    markSweep();
    // burger
    const burger = document.getElementById('burger');
    if (burger) burger.addEventListener('click', () => {
      document.getElementById('mobile-nav').classList.toggle('open');
    });

    // ---- Ürün arama (header): panel ürünlerinden anlık sonuç, Enter → koleksiyon?q= ----
    (function () {
      const btn = document.getElementById('ara-btn'), kutu = document.getElementById('om-ara');
      if (!btn || !kutu) return;
      const q = document.getElementById('om-ara-q'), sonuc = document.getElementById('om-ara-sonuc');
      const norm = t => String(t || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');
      const esc = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      const gorunur = p => p && p.visible !== false && p.visible !== 'false' && p.visible !== 'False' && p.type !== 'club';
      function ara(t) {
        const kel = norm(t).split(/\s+/).filter(Boolean);
        if (!kel.length) return [];
        return ((AC && AC.products) || []).filter(gorunur).map(p => {
          const ad = norm(EN ? (p.nameEN || p.nameTR) : p.nameTR);
          const diger = norm([p.nameTR, p.nameEN, p.noteTR, p.noteEN, p.badgeTR, p.badgeEN, p.unitTR, p.unitEN,
            (ROLE_LABELS[p.role] || {}).tr, (ROLE_LABELS[p.role] || {}).en, p.stokKodu].join(' '));
          if (!kel.every(k => ad.includes(k) || diger.includes(k))) return null;
          let puan = 0; kel.forEach(k => { if (ad.startsWith(k)) puan += 3; else if (ad.includes(k)) puan += 2; else puan += 1; });
          return { p, puan };
        }).filter(Boolean).sort((a, b) => b.puan - a.puan).slice(0, 8).map(x => x.p);
      }
      function ciz() {
        const t = q.value.trim();
        if (t.length < 2) { sonuc.innerHTML = ''; return; }
        const l = ara(t);
        sonuc.innerHTML = l.length ? l.map(p => {
          const ad = EN ? (p.nameEN || p.nameTR) : p.nameTR, birim = EN ? (p.unitEN || p.unitTR) : p.unitTR;
          return `<a class="om-ara-oge" role="option" href="${esc(urunHref(p))}"><img src="${esc(p.img || '')}" alt="" loading="lazy"><span class="oa-ad">${esc(ad)}<small>${esc((ROLE_LABELS[p.role] || {})[EN ? 'en' : 'tr'] || '')}</small></span><span class="oa-fiyat">${p.price ? '₺' + fmtTL(p.price) : ''}${birim ? ' <small>' + esc(birim) + '</small>' : ''}</span></a>`;
        }).join('') + `<a class="om-ara-tum" href="${P('koleksiyon.html')}?q=${encodeURIComponent(t)}">${EN ? 'See all results' : 'Tüm sonuçları gör'} →</a>`
          : `<div class="om-ara-yok">${EN ? 'No products found for' : 'Şu arama için ürün bulunamadı:'} “${esc(t)}”. <a href="${P('koleksiyon.html')}?q=">${EN ? 'Browse all products' : 'Tüm ürünlere göz at'}</a></div>`;
      }
      window.omAraAc = function (t) { q.value = t || ''; ac(); };
      function ac() { kutu.hidden = false; btn.setAttribute('aria-expanded', 'true'); document.getElementById('mobile-nav').classList.remove('open'); setTimeout(() => q.focus(), 30); ciz(); }
      function kapat() { kutu.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
      btn.addEventListener('click', () => kutu.hidden ? ac() : kapat());
      kutu.querySelector('.om-ara-kapat').addEventListener('click', kapat);
      let z; q.addEventListener('input', () => { clearTimeout(z); z = setTimeout(ciz, 120); });
      kutu.querySelector('form').addEventListener('submit', e => { if (!q.value.trim()) { e.preventDefault(); return; } const ilk = ara(q.value); if (ilk.length === 1) { e.preventDefault(); location.href = urunHref(ilk[0]); } });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && !kutu.hidden) kapat(); if (e.key === '/' && kutu.hidden && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); ac(); } });
      document.addEventListener('click', e => { if (!kutu.hidden && !kutu.contains(e.target) && !btn.contains(e.target)) kapat(); });
    })();

    // ---- Belge / ödül görsellerini sayfa içinde büyüt (kalite sayfası ve data-buyut olan bağlantılar) ----
    (function () {
      const secici = 'body[data-page="kalite"] main a[href], a[data-buyut]';
      const resimMi = a => /\.(webp|png|jpe?g)(\?.*)?$/i.test(a.getAttribute('href') || '');
      const liste = () => Array.from(document.querySelectorAll(secici)).filter(resimMi)
        .filter((a, i, arr) => arr.findIndex(b => b.getAttribute('href') === a.getAttribute('href')) === i);
      let pencere = null, sira = 0, aktifListe = [];
      function kur() {
        pencere = document.createElement('figure');
        pencere.className = 'om-buyut';
        pencere.innerHTML = '<img alt=""><figcaption></figcaption><button type="button" class="kapat" aria-label="' + (EN ? 'Close' : 'Kapat') + '">×</button>' +
          '<button type="button" class="ok sol" aria-label="' + (EN ? 'Previous' : 'Önceki') + '">‹</button><button type="button" class="ok sag" aria-label="' + (EN ? 'Next' : 'Sonraki') + '">›</button>';
        document.body.appendChild(pencere);
        pencere.addEventListener('click', e => {
          if (e.target.classList.contains('sol')) return goster(sira - 1);
          if (e.target.classList.contains('sag')) return goster(sira + 1);
          if (e.target.tagName !== 'IMG') kapat();
        });
      }
      function goster(i) {
        if (!aktifListe.length) return;
        sira = (i + aktifListe.length) % aktifListe.length;
        const a = aktifListe[sira], im = a.querySelector('img');
        pencere.querySelector('img').src = a.getAttribute('href');
        pencere.querySelector('img').alt = im ? im.alt : '';
        pencere.querySelector('figcaption').textContent = im ? im.alt : '';
        pencere.querySelectorAll('.ok').forEach(b => { b.style.display = aktifListe.length > 1 ? '' : 'none'; });
      }
      function kapat() { pencere.classList.remove('acik'); document.body.style.overflow = ''; }
      document.addEventListener('click', e => {
        const a = e.target.closest(secici);
        if (!a || !resimMi(a) || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        if (!pencere) kur();
        aktifListe = liste();
        goster(Math.max(0, aktifListe.findIndex(x => x.getAttribute('href') === a.getAttribute('href'))));
        pencere.classList.add('acik'); document.body.style.overflow = 'hidden';
      });
      document.addEventListener('keydown', e => {
        if (!pencere || !pencere.classList.contains('acik')) return;
        if (e.key === 'Escape') kapat();
        if (e.key === 'ArrowLeft') goster(sira - 1);
        if (e.key === 'ArrowRight') goster(sira + 1);
      });
    })();

    // ---- GERÇEK SEPET (localStorage 'om-cart') ----
    const toast = document.getElementById('toast');
    function showToast(msg, type) {
      toast.textContent = msg;
      toast.classList.toggle('is-error', type === 'error');
      toast.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(() => toast.classList.remove('show'), 2200);
    }
    function cartGet() {
      try {
        const parsed = JSON.parse(localStorage.getItem('om-cart') || '[]');
        return Array.isArray(parsed) ? parsed.map(k => {
          const id = k.id || detectVariantId([k.ad, k.hacim].filter(Boolean).join(' '));
          const meta = STATIC_PRODUCT_META[id] || {};
          return Object.assign({}, k, {
            id: id || k.id || '',
            kod: k.kod || id || '',
            hacim: k.hacim || meta.volume || '',
            img: k.img || meta.img || '',
            fiyat: Number(k.fiyat) || meta.price || 0
          });
        }) : [];
      } catch (e) { return []; }
    }
    function cartSave(c) {
      localStorage.setItem('om-cart', JSON.stringify(c));
      cartCount();
    }
    function cartCount() {
      const n = cartGet().reduce((t, k) => t + k.adet, 0);
      const el = document.getElementById('cart-count');
      if (el) el.textContent = n;
    }
    window.omCart = { get: cartGet, save: cartSave, refresh: cartCount }; // sepet.html kullanır
    cartCount();

    function fiyatCoz(metin) {
      // Metindeki İLK fiyatı al: "₺850 / 500ml" → 850, "₺1.950 / 2lt" → 1950
      var m = String(metin || '').match(/\d{1,3}(?:\.\d{3})+|\d+/);
      return m ? parseInt(m[0].replace(/\./g, ''), 10) : 0;
    }
    function birimTemizle(birim) {
      return String(birim || '').replace(/^\s*\/\s*/, '').trim();
    }
    function urunKaydi(id) {
      return ((AC && AC.products) || []).find(p => p.id === id) || null;
    }
    function urunTopla(addEl) {
      // Tıklanan butonun bağlamından ürün bilgisi çıkar
      // 1) PDP "Sepete Ekle · ₺X" butonu
      if (addEl.id === 'sepet-btn') {
        const h1 = document.querySelector('.buy h1');
        const boyut = document.querySelector('.sizes .size.on');
        const id = (boyut && boyut.dataset.pid) || addEl.dataset.pid || '';
        const kayit = urunKaydi(id);
        const hacim = (boyut && boyut.dataset.l) || addEl.dataset.volume || birimTemizle(kayit && (EN ? kayit.unitEN : kayit.unitTR));
        return {
          id: id,
          kod: id,
          ad: h1 ? h1.textContent.trim() : 'Ürün',
          hacim: hacim,
          fiyat: fiyatCoz((boyut && boyut.dataset.price) || addEl.textContent),
          img: (boyut && boyut.dataset.img) || addEl.dataset.img || (document.getElementById('gallery-img') || {}).src || ''
        };
      }
      // 2) Hediye kutusu oluşturucu
      if (addEl.id === 'gb-add') {
        const sec = document.querySelector('.gb-box .size.on');
        const params = new URLSearchParams(location.search);
        const isPalateBox = params.get('discount') === '15' && (params.get('palate') || '').split(',').filter(Boolean).length === 3;
        return {
          id: isPalateBox ? 'palate-box-3' : ('custom-set-' + (sec ? sec.dataset.cap : '')),
          kod: isPalateBox ? 'palate-box-3' : ('custom-set-' + (sec ? sec.dataset.cap : '')),
          ad: isPalateBox
            ? (EN ? 'My Palate Box (3 bottles · 15% advantage)' : 'Damak Kutum (3’lü · %15 avantajlı)')
            : (EN ? ('Custom Gift Set (' + (sec ? sec.dataset.cap : '?') + ' bottles)') : ('Kendi Hediye Setin (' + (sec ? sec.dataset.cap : '?') + "'li)")),
          hacim: sec ? ((sec.dataset.cap || '?') + (EN ? ' bottles' : "'li")) : '',
          fiyat: fiyatCoz((document.getElementById('gb-price') || {}).textContent),
          img: (document.getElementById('gb-img') || {}).src || 'assets/img/_dsc2992ek.jpg'
        };
      }
      // 3) Ürün kartları
      const kart = addEl.closest('.card');
      if (kart) {
        const h3 = kart.querySelector('h3');
        const fiyat = kart.querySelector('.price');
        const img = kart.querySelector('img');
        const id = kart.dataset.pid || kart.dataset.code || detectVariantId([h3 && h3.textContent, fiyat && fiyat.textContent].filter(Boolean).join(' '));
        const kayit = urunKaydi(id);
        const meta = STATIC_PRODUCT_META[id] || {};
        return {
          id: id,
          kod: kart.dataset.code || id,
          ad: h3 ? h3.textContent.trim() : 'Ürün',
          hacim: kart.dataset.volume || birimTemizle(kayit && (EN ? kayit.unitEN : kayit.unitTR)) || meta.volume || '',
          fiyat: Number(kart.dataset.price) || fiyatCoz(fiyat ? fiyat.textContent : '') || meta.price || 0,
          img: kart.dataset.img || (img ? img.getAttribute('src') : '') || meta.img || ''
        };
      }
      return null;
    }

    // Ürün adından KDV oranını bul (panel ürün kayıtlarından; varsayılan gıda %1)
    function kdvBul(ad) {
      const liste = (AC && AC.products) || [];
      for (const p of liste) {
        if (p.nameTR && ad.indexOf(p.nameTR) === 0) return (typeof p.kdv === 'number' ? p.kdv : 1);
        if (p.nameEN && ad.indexOf(p.nameEN) === 0) return (typeof p.kdv === 'number' ? p.kdv : 1);
      }
      return 1;
    }

    document.body.addEventListener('click', e => {
      const add = e.target.closest('[data-add]');
      if (add) {
        e.preventDefault();
        const u = urunTopla(add);
        if (u && u.fiyat > 0) {
          const c = cartGet();
          const ayni = c.find(k => !k.paket && (u.id ? k.id === u.id : (k.ad === u.ad && k.hacim === u.hacim && k.fiyat === u.fiyat)));
          if (ayni) ayni.adet = Math.min(99, ayni.adet + 1);
          else c.push({ id: u.id || '', kod: u.kod || u.id || '', ad: u.ad, hacim: u.hacim || '', fiyat: u.fiyat, adet: 1, img: u.img, kdv: kdvBul(u.ad) });
          cartSave(c);
          showToast(T.toast);
          if (window.omIz) window.omIz('sepete_ekle', { u: u.id || u.kod || '', ad: [u.ad, u.hacim].filter(Boolean).join(' · '), d: u.fiyat, a: 1 });
        } else {
          showToast(EN ? 'This product is not available yet.' : 'Bu ürün henüz satışta değil.', 'error');
        }
      }
      // akordeon
      const head = e.target.closest('.acc-head');
      if (head) head.parentElement.classList.toggle('open');
      // grup seçimleri (chip / size / pt-option / thumb)
      const pick = e.target.closest('.chip,.size,.pt-option,.thumb');
      if (pick) {
        pick.parentElement.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
        pick.classList.add('on');
        if (pick.matches('.size')) {
          pick.parentElement.querySelectorAll('.size').forEach(x => x.setAttribute('aria-pressed', x === pick ? 'true' : 'false'));
        }
      }
    });

    // Sayaç: karşılaştırma tablosundaki sayılar görünüme girince 0'dan dolar
    const cmp = document.querySelector('.compare');
    if (cmp && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const io2 = new IntersectionObserver((ents) => {
        if (!ents.some(e => e.isIntersecting)) return;
        io2.disconnect();
        cmp.querySelectorAll('td').forEach(td => {
          const m = td.textContent.match(/(\d{2,4})/);
          if (!m || +m[1] < 10) return;
          const hedef = +m[1], orij = td.textContent, t0 = performance.now();
          const adim = (t) => {
            const p = Math.min(1, (t - t0) / 900);
            td.textContent = orij.replace(m[1], String(Math.round(hedef * (1 - Math.pow(1 - p, 3)))));
            if (p < 1) requestAnimationFrame(adim);
          };
          requestAnimationFrame(adim);
        });
      }, { threshold: 0.3 });
      io2.observe(cmp);
    }

    // Hero dönüşümlü kelime (bu akşam tabakta: ...)
    const rw = document.getElementById('rot-word');
    if (rw) {
      const ws = (rw.dataset.words || '').split('|').filter(Boolean);
      let ri = 0;
      if (ws.length > 1 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setInterval(() => {
          rw.style.opacity = '0';
          setTimeout(() => { ri = (ri + 1) % ws.length; rw.textContent = ws[ri]; rw.style.opacity = '1'; }, 350);
        }, 2600);
      }
    }

    // Scroll-reveal: bölümler görünüme girerken yumuşak beliriş
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
      const revs = document.querySelectorAll('section.block > .container, .cta-band');
      const io = new IntersectionObserver((ents) => {
        ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
      revs.forEach(el => {
        // İlk ekrandaki içerik animasyon beklemeden görünür olmalı; özellikle mobil koleksiyonda
        // filtrelerin ve ilk ürünün boş sayfa izlenimi vermesini önler.
        if (el.getBoundingClientRect().top < window.innerHeight * 1.15) {
          el.classList.add('in');
          return;
        }
        el.classList.add('rv');
        io.observe(el);
      });
    }

    // PDP boy butonlarını CMS fiyatlarıyla eşitle (panelde fiyat girilince otomatik aktifleşir)
    const boySenkron = () => {
      if (!AC || !AC.products) return;
      document.querySelectorAll('.size[data-pid]').forEach(b => {
        const p = AC.products.find(x => x.id === b.dataset.pid);
        if (!p) return;
        if (p.price > 0) {
          b.disabled = false;
          b.removeAttribute('title');
          b.dataset.price = p.price.toLocaleString('tr-TR');
          if (Number(p.eskiFiyat) > p.price) b.dataset.eski = Number(p.eskiFiyat).toLocaleString('tr-TR'); else delete b.dataset.eski;
          b.dataset.sub = Math.round(p.price * 0.85).toLocaleString('tr-TR');
          if (b.dataset.l) b.textContent = b.dataset.l;
        } else {
          b.disabled = true;
        }
      });
      if (window.omVariantSync) window.omVariantSync();
    };
    window.omBoySenkron = boySenkron;

    // PDP'de seçili hacmin litre fiyatını ve KDV bilgisini eşzamanlı güncelle.
    const priceNote = document.getElementById('price-note');
    function updateUnitPrice(button) {
      if (!priceNote || !button) return;
      const rawPrice = Number(String(button.dataset.price || '').replace(/\./g, '').replace(',', '.'));
      const label = String(button.dataset.l || '').toLowerCase();
      const amount = label.includes('ml') ? Number(label.replace(/[^0-9]/g, '')) / 1000 : Number(label.replace(/[^0-9]/g, ''));
      if (!rawPrice || !amount) return;
      const perLitre = Math.round(rawPrice / amount).toLocaleString(EN ? 'en-US' : 'tr-TR');
      priceNote.textContent = EN
        ? `VAT included · ₺${perLitre} / litre · Delivery within Turkey only`
        : `KDV dahil · ₺${perLitre} / litre · Türkiye içi teslimat`;
    }
    const sizeButtons = Array.from(document.querySelectorAll('.sizes .size[data-pid]'));
    function syncPdpVariant(button, updateUrl) {
      if (!button) return;
      sizeButtons.forEach(b => {
        const active = b === button;
        b.classList.toggle('on', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      const price = document.getElementById('fiyat-tek');
      const addButton = document.getElementById('sepet-btn');
      const gallery = document.getElementById('gallery-img');
      const hasatEl = document.querySelector('.hasat-etiket');
      if (hasatEl && AC && AC.products) {
        const hp = AC.products.find(x => x.id === button.dataset.pid);
        const yazi = window.omHasatYazi(hp, EN);
        if (yazi) hasatEl.textContent = yazi;
      }
      if (price && button.dataset.price) price.innerHTML = (button.dataset.eski ? '<s style="opacity:.5;font-weight:400;font-size:.8em;margin-right:8px;">₺' + button.dataset.eski + '</s>' : '') + '₺' + button.dataset.price;
      if (addButton) {
        addButton.dataset.pid = button.dataset.pid || '';
        addButton.dataset.volume = button.dataset.l || '';
        addButton.dataset.img = button.dataset.img || '';
        if (button.dataset.price) addButton.textContent = (EN ? 'Add to Bag · ₺' : 'Sepete Ekle · ₺') + button.dataset.price;
      }
      if (gallery && button.dataset.img) {
        gallery.src = button.dataset.img;
        const heading = document.querySelector('.buy h1');
        gallery.alt = ((heading && heading.textContent.trim()) || 'Ürün') + (button.dataset.l ? ' ' + button.dataset.l : '');
      }
      document.querySelectorAll('.thumb[data-img]').forEach(t => t.classList.toggle('on', t.dataset.img === button.dataset.img));
      updateUnitPrice(button);
      if (updateUrl && button.dataset.pid) {
        const url = new URL(location.href);
        url.searchParams.set('variant', button.dataset.pid);
        history.replaceState(null, '', url.pathname + url.search + url.hash);
      }
      if (window.omStickyVariantSync) window.omStickyVariantSync();
    }
    window.omVariantSync = function () {
      if (!sizeButtons.length) {
        if (window.omStickyVariantSync) window.omStickyVariantSync();
        return;
      }
      const requested = new URLSearchParams(location.search).get('variant');
      const chosen = (requested && sizeButtons.find(b => b.dataset.pid === requested && !b.disabled)) || sizeButtons.find(b => b.classList.contains('on') && !b.disabled) || sizeButtons.find(b => !b.disabled);
      syncPdpVariant(chosen, false);
    };
    sizeButtons.forEach(b => b.addEventListener('click', () => syncPdpVariant(b, true)));
    window.omVariantSync();

    // PDP mobil sabit CTA çubuğu (strateji: ad + fiyat + Sepete Ekle hep görünür)
    const pdpBtn = document.getElementById('sepet-btn');
    const pdpAd = document.querySelector('.buy h1');
    const pdpFiyat = document.getElementById('fiyat-tek');
    if (pdpBtn && pdpAd && pdpFiyat) {
      const bar = document.createElement('div');
      bar.className = 'pdp-sticky';
      bar.innerHTML = `<div class="t"><b>${pdpAd.textContent.trim()}</b><span></span></div><button class="btn btn-gold" type="button">${EN ? 'Add to Bag' : 'Sepete Ekle'}</button>`;
      document.body.appendChild(bar);
      const setSticky = (visible) => {
        bar.classList.toggle('show', visible);
        document.body.classList.toggle('has-pdp-sticky', visible);
      };
      const fiyatKopya = bar.querySelector('span');
      const baslikKopya = bar.querySelector('b');
      const stickyButton = bar.querySelector('button');
      const esitle = () => {
        const selected = document.querySelector('.sizes .size.on');
        const hacim = (selected && selected.dataset.l) || pdpBtn.dataset.volume || '';
        baslikKopya.textContent = pdpAd.textContent.trim() + (hacim ? ' · ' + hacim : '');
        // İndirimliyse: eski fiyat üstü çizili + yeni fiyat (kopya düz metin olunca iki fiyat bitişik görünüyordu)
        const eski = pdpFiyat.querySelector('s');
        const yeni = Array.from(pdpFiyat.childNodes).filter(n => n.nodeType === 3 || (n.nodeType === 1 && n.tagName !== 'S')).map(n => n.textContent).join('').trim();
        fiyatKopya.innerHTML = '';
        if (eski && eski.textContent.trim()) { const s1 = document.createElement('s'); s1.className = 'pdp-eski'; s1.textContent = eski.textContent.trim(); fiyatKopya.appendChild(s1); }
        fiyatKopya.appendChild(document.createTextNode(eski ? yeni : pdpFiyat.textContent.trim()));
        stickyButton.textContent = (EN ? 'Add to Bag' : 'Sepete Ekle') + (hacim ? ' · ' + hacim : '');
      };
      window.omStickyVariantSync = esitle;
      esitle();
      new MutationObserver(esitle).observe(pdpFiyat, { childList: true, characterData: true, subtree: true });
      stickyButton.addEventListener('click', () => pdpBtn.click());
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([entry]) => setSticky(!entry.isIntersecting), { threshold: 0.15 }).observe(pdpBtn);
      } else {
        setSticky(true);
      }
    }

    // Hoş geldin popup'ı (lead toplama) — panel > Pazarlama'dan yönetilir
    window.omPopupKur = function () {
      const pp = (typeof AC === 'object' && AC && AC.popup) || {};
      if (!pp.aktif || document.getElementById('om-popup') || window.OM_SUNUM) return;
      if (/sepet|panel/.test(location.pathname)) return; // ödeme akışını bölme
      try {
        if (localStorage.getItem('om-popup-abone')) return;
        if (Date.now() - parseInt(localStorage.getItem('om-popup-son') || '0', 10) < 7 * 86400000) return;
      } catch (e) { return; }
      const baslik = (EN ? pp.baslikEN : pp.baslikTR) || pp.baslikTR || '';
      const metin = (EN ? pp.metinEN : pp.metinTR) || pp.metinTR || '';
      let acildi = false;
      function ac() {
        if (acildi) return; acildi = true;
        try { localStorage.setItem('om-popup-son', String(Date.now())); } catch (e) {}
        const ort = document.createElement('div');
        ort.id = 'om-popup';
        ort.style.cssText = 'position:fixed;inset:0;background:rgba(30,28,25,.55);z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;';
        const kart = document.createElement('div');
        kart.style.cssText = 'background:#fff;border-radius:16px;max-width:400px;width:100%;padding:32px 28px;text-align:center;position:relative;box-shadow:0 24px 60px rgba(0,0,0,.25);border-top:3px solid #BFA25D;';
        const kapat = document.createElement('button');
        kapat.textContent = '✕';
        kapat.setAttribute('aria-label', EN ? 'Close' : 'Kapat');
        kapat.style.cssText = 'position:absolute;top:10px;right:14px;background:none;border:none;font-size:1.1rem;cursor:pointer;color:#8a8377;';
        const h = document.createElement('h3');
        h.textContent = baslik;
        h.style.cssText = 'font-family:Fraunces,serif;font-size:1.4rem;margin:0 0 10px;';
        const p = document.createElement('p');
        p.textContent = metin;
        p.style.cssText = 'font-size:.9rem;color:#4A463F;margin:0 0 18px;line-height:1.55;';
        const form = document.createElement('form');
        const popAcilis = Date.now(); // bot koruması: form açıldıktan sonra geçen süre sunucuya gider
        form.style.cssText = 'display:flex;gap:8px;';
        const inp = document.createElement('input');
        inp.type = 'email'; inp.required = true;
        inp.placeholder = EN ? 'Your email' : 'E-posta adresin';
        inp.style.cssText = 'flex:1;padding:11px 14px;border:1px solid #ECEAE6;border-radius:10px;font:inherit;font-size:.9rem;min-width:0;';
        const btn = document.createElement('button');
        btn.type = 'submit';
        btn.textContent = EN ? 'Get code' : 'Kodu Al';
        btn.className = 'btn btn-gold';
        btn.style.cssText = 'white-space:nowrap;';
        const durum = document.createElement('p');
        durum.style.cssText = 'font-size:.8rem;color:#8a8377;margin:10px 0 0;min-height:1em;';
        form.append(inp, btn);
        kart.append(kapat, h, p, form, durum);
        ort.appendChild(kart);
        document.body.appendChild(ort);
        const kapa = () => ort.remove();
        kapat.addEventListener('click', kapa);
        ort.addEventListener('click', e => { if (e.target === ort) kapa(); });
        document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { kapa(); document.removeEventListener('keydown', esc); } });
        form.addEventListener('submit', e => {
          e.preventDefault();
          btn.disabled = true;
          fetch('/api/bulten', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eposta: inp.value.trim(), kaynak: 'popup', sure: Date.now() - popAcilis }) })
            .then(r => r.json())
            .then(c => {
              if (c && c.tamam) {
                try { localStorage.setItem('om-popup-abone', '1'); } catch (err) {}
                form.style.display = 'none';
                p.textContent = EN ? 'Welcome! Use this code at checkout:' : 'Hoş geldin! Sepette bu kodu kullan:';
                if (pp.kupon) {
                  const kod = document.createElement('div');
                  kod.textContent = pp.kupon;
                  kod.style.cssText = 'font-size:1.3rem;font-weight:700;letter-spacing:.15em;color:#BFA25D;border:1px dashed #BFA25D;border-radius:10px;padding:12px;margin-top:6px;';
                  durum.before(kod);
                } else {
                  p.textContent = EN ? 'Welcome! You are on the list.' : 'Hoş geldin! Listeye eklendin.';
                }
                setTimeout(kapa, 6000);
              } else {
                btn.disabled = false;
                durum.textContent = (c && c.hata) || (EN ? 'Please try again.' : 'Lütfen tekrar dene.');
              }
            })
            .catch(() => { btn.disabled = false; durum.textContent = EN ? 'Connection error.' : 'Bağlantı hatası.'; });
        });
        setTimeout(() => inp.focus(), 150);
      }
      setTimeout(ac, Math.max(3, pp.gecikme || 15) * 1000);
      document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 0) ac(); });
    };

    // Hero kampanya slider'ı (3 görsel, 4.5 sn'de bir; noktalarla elle geçiş)
    (function () {
      const hs = document.getElementById('oh2-slider');
      if (!hs) return;
      const gs = hs.querySelectorAll('.oh2-g');
      const nk = document.getElementById('oh2-nokta');
      if (!gs.length || !nk) return;
      let i = 0;
      nk.innerHTML = Array.from(gs).map((_, j) =>
        `<button type="button" data-j="${j}"${j === 0 ? ' class="on"' : ''} aria-label="${EN ? 'Slide' : 'Görsel'} ${j + 1}"></button>`).join('');
      function git(j) {
        gs[i].classList.remove('on'); nk.children[i].classList.remove('on');
        i = ((j % gs.length) + gs.length) % gs.length;
        gs[i].classList.add('on'); nk.children[i].classList.add('on');
      }
      const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let oto = azHareket ? null : setInterval(() => git(i + 1), 4500);
      nk.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (oto) clearInterval(oto);
        git(+b.dataset.j);
        if (!azHareket) oto = setInterval(() => git(i + 1), 4500);
      });
    })();

    // çerez / ölçüm onayı (KVKK) — seçim yapılana kadar gösterilir
    const cerezSecim = localStorage.getItem('om-cookie-ok');
    if (cerezSecim !== 'tum' && cerezSecim !== 'gerekli' && !window.OM_SUNUM) {
      const cb = document.createElement('div');
      cb.className = 'cookie-bar show';
      cb.innerHTML = `<p><span class="cb-uzun">${T.cookieText}</span><span class="cb-kisa">${EN ? 'May we use measurement and advertising cookies (Meta Pixel)?' : 'Ölçüm ve reklam çerezleri (Meta Pixel) için onayını istiyoruz.'}</span> <a href="${P('cerez-politikasi.html')}" style="text-decoration:underline;">${EN ? 'Cookie Policy' : 'Çerez Politikası'}</a></p>` +
        `<div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-outline" id="cookie-gerekli" type="button">${EN ? 'Necessary only' : 'Yalnızca gerekli'}</button><button class="btn btn-dark" id="cookie-ok" type="button">${T.cookieOk}</button></div>`;
      document.body.appendChild(cb);
      document.getElementById('cookie-ok').addEventListener('click', () => {
        localStorage.setItem('om-cookie-ok', 'tum');
        cb.remove();
        window.omPixelKur(AC || {});
        window.omIzinBekleyenGonder(); // bu sayfada onaydan önce olan ürün görüntüleme / sepete ekleme
      });
      document.getElementById('cookie-gerekli').addEventListener('click', () => {
        localStorage.setItem('om-cookie-ok', 'gerekli');
        window.__omIzinBekleyen = [];
        cb.remove();
      });
    }

    // Formlar: başarı yalnızca sunucu isteği gerçekten kabul ederse gösterilir.
    document.querySelectorAll('form[data-demo]').forEach(form => {
      // Spam koruması: insanların görmediği tuzak alan + formun açılış zamanı
      const acilis = Date.now();
      if (form.querySelector('textarea') && !form.querySelector('[name=website]')) {
        form.insertAdjacentHTML('beforeend', '<div aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden;"><label>Website<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>');
      }
      let status = form.querySelector('.form-status');
      if (!status) {
        status = document.createElement('p');
        status.className = 'form-status';
        status.setAttribute('aria-live', 'polite');
        form.appendChild(status);
      }
      form.addEventListener('submit', async e => {
        e.preventDefault();
        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }
        const eposta = (form.querySelector('input[type=email]') || {}).value || '';
        const mesajAlani = form.querySelector('textarea');
        const submit = form.querySelector('[type=submit]');
        const originalText = submit ? submit.textContent : '';
        if (submit) {
          submit.disabled = true;
          submit.textContent = EN ? 'Sending…' : 'Gönderiliyor…';
        }
        status.className = 'form-status is-pending';
        status.textContent = EN ? 'Your request is being sent…' : 'İsteğiniz gönderiliyor…';
        try {
          let endpoint;
          let payload;
          if (mesajAlani) {
            endpoint = '/api/iletisim';
            payload = {
              ad: (form.querySelector('#name') || {}).value || '',
              eposta: eposta,
              konu: (form.querySelector('#topic') || {}).value || '',
              mesaj: mesajAlani.value,
              website: (form.querySelector('[name=website]') || {}).value || '',
              sure: Date.now() - acilis
            };
          } else {
            endpoint = '/api/bulten';
            payload = { eposta: eposta, kaynak: document.body.dataset.page || '', website: (form.querySelector('[name=website]') || {}).value || '', sure: Date.now() - acilis };
          }
          const response = await fetch(endpoint, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
          let result = {};
          try { result = await response.json(); } catch (jsonError) { result = {}; }
          if (!response.ok || result.tamam !== true) {
            throw new Error(result.hata || (EN ? 'The request could not be completed. Please try again.' : 'İşlem tamamlanamadı. Lütfen yeniden deneyin.'));
          }
          status.className = 'form-status is-success';
          status.textContent = form.dataset.demo;
          showToast(form.dataset.demo);
          form.reset();
        } catch (error) {
          status.className = 'form-status is-error';
          status.textContent = error && error.message
            ? error.message
            : (EN ? 'Connection failed. Your entries were kept; please try again.' : 'Bağlantı kurulamadı. Bilgileriniz korundu; lütfen yeniden deneyin.');
        } finally {
          if (submit) {
            submit.disabled = false;
            submit.textContent = originalText;
          }
        }
      });
    });
  });
})();

/* ---------- Tarif Asistanı (Edamam üzerinden /api/tarif-ara) — ana sayfa + tarif asistanı sayfası ortak ---------- */
window.omTarif = (function () {
  const EN = () => document.body.dataset.lang === 'en';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const guvenliUrl = u => /^https:\/\//i.test(u || '') ? u : '';
  const ceviriBellek = {}; // yalnız sayfa açıkken (Edamam: kalıcı saklama yok)
  let pen = null;
  function metaYaz(t) { const en = EN(); return [t.sure ? t.sure + (en ? ' min' : ' dk') : '', t.porsiyon ? t.porsiyon + (en ? ' servings' : ' kişilik') : ''].filter(Boolean).join(' · '); }
  function yagKutusu(y) {
    const en = EN();
    return y ? '<a class="ta-yag" href="' + esc(y.href) + '"><img src="' + esc(y.img || '') + '" alt=""><span><small class="ta-yag-et">' + (en ? 'Our pick for this recipe' : 'Bu tarif için önerimiz') + '</small><b>' + esc(y.ad) + '</b><small>' + esc(y.neden) + '</small></span></a>' : '';
  }
  async function ara(m) {
    try {
      const r = await fetch('/api/tarif-ara', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ malzemeler: m, dil: EN() ? 'en' : 'tr' }) });
      const j = await r.json().catch(() => null);
      return { kod: r.status, j: j };
    } catch (e) { return { kod: 0, j: null }; }
  }
  function pencereKur() {
    if (pen) return;
    pen = document.createElement('div');
    pen.className = 'ta-pencere'; pen.hidden = true;
    pen.setAttribute('role', 'dialog'); pen.setAttribute('aria-modal', 'true');
    document.body.appendChild(pen);
    pen.addEventListener('click', e => { if (e.target === pen || e.target.closest('.ta-kapat')) kapat(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && pen && !pen.hidden) kapat(); });
  }
  function kapat() { pen.hidden = true; pen.innerHTML = ''; document.documentElement.classList.remove('ta-acik'); }
  function listeler(t, malz, adim, cevrildi) {
    const en = EN();
    return '<div class="ta-d-kolon"><h3>' + (en ? 'Ingredients' : 'Malzemeler') + '</h3><ul class="ta-d-malz">' + malz.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' + yagKutusu(t.yag) + '</div>' +
      '<div class="ta-d-kolon"><h3>' + (en ? 'Method' : 'Yapılışı') + '</h3>' +
      (adim.length ? '<ol class="ta-d-adim">' + adim.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>'
        : '<p class="ta-bekle">' + (en ? 'Step-by-step instructions are not available for this recipe.' : 'Bu tarif için adım adım yapılış bilgisi yok.') + '</p>') +
      (cevrildi === false && !en ? '<p class="ta-d-uyari">Çeviri şu an yapılamadı; orijinal dilinde gösteriliyor.</p>' : '') +
      '</div>';
  }
  async function ac(t) {
    if (!t) return;
    const en = EN();
    pencereKur();
    document.documentElement.classList.add('ta-acik');
    pen.hidden = false;
    pen.innerHTML = '<article class="ta-detay">' +
      '<button type="button" class="ta-kapat" aria-label="' + (en ? 'Close' : 'Kapat') + '">×</button>' +
      '<div class="ta-d-ic"><header class="ta-d-bas">' +
      (guvenliUrl(t.resimBuyuk || t.resim) ? '<div class="ta-d-resim"><img src="' + esc(t.resimBuyuk || t.resim) + '" alt="' + esc(t.baslik) + '" referrerpolicy="no-referrer"></div>' : '') +
      '<div><div class="omx-eyebrow">' + (en ? 'Recipe Assistant' : 'Tarif Asistanı') + '</div><h2>' + esc(t.baslik) + '</h2>' +
      '<div class="ta-meta">' + esc(metaYaz(t)) + '</div></div></header>' +
      '<div class="ta-d-govde">' + (en ? listeler(t, t.malzemeler, t.adimlar) : '<p class="ta-bekle">Tarif Türkçeye çevriliyor…</p>') + '</div>' +
      '<div class="ta-d-alt"><span>' + (en ? 'Recipe source: ' : 'Tarif kaynağı: ') + (guvenliUrl(t.url) ? '<a href="' + esc(t.url) + '" target="_blank" rel="noopener nofollow">' + esc(t.kaynak || 'web') + '</a>' : esc(t.kaynak || '')) +
      (en ? '' : ' · otomatik çeviri') + '</span>' +
      '<a href="https://developer.edamam.com" target="_blank" rel="noopener"><img src="https://developer.edamam.com/images/transparent.png" alt="Powered by Edamam" height="18"></a></div>' +
      '</div></article>';
    pen.querySelector('.ta-kapat').focus();
    if (en) return;
    const govdeEl = pen.querySelector('.ta-d-govde');
    const anahtar = t.url || t.baslikOrijinal;
    let tr = ceviriBellek[anahtar];
    if (!tr) {
      const satirlar = t.malzemeler.concat(t.adimlar);
      try {
        const r = await fetch('/api/tarif-cevir', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ satirlar: satirlar }) });
        const j = await r.json().catch(() => null);
        if (j && j.tamam && j.satirlar.length === satirlar.length) {
          tr = { malz: j.satirlar.slice(0, t.malzemeler.length), adim: j.satirlar.slice(t.malzemeler.length) };
          ceviriBellek[anahtar] = tr;
        }
      } catch (e) {}
    }
    if (pen.hidden || !pen.contains(govdeEl)) return;
    govdeEl.innerHTML = tr ? listeler(t, tr.malz, tr.adim) : listeler(t, t.malzemeler, t.adimlar, false);
  }
  // Kartları çiz; tıklayınca sitede detay açılır
  function kartlar(kutu, sonuclar, adet) {
    const en = EN();
    const liste = sonuclar.slice(0, adet || sonuclar.length);
    kutu.innerHTML = '<div class="ta-grid">' + liste.map((t, n) => {
      const meta = metaYaz(t);
      return '<article class="ta-kart" data-ta="' + n + '" tabindex="0">' +
        (guvenliUrl(t.resim) ? '<div class="ta-resim"><img src="' + esc(t.resim) + '" alt="' + esc(t.baslik) + '" loading="lazy" referrerpolicy="no-referrer"></div>' : '') +
        '<div class="ta-govde"><h3>' + esc(t.baslik) + '</h3>' +
        '<div class="ta-meta">' + esc(meta || (t.malzemeler.length + (en ? ' ingredients' : ' malzeme'))) + '</div>' +
        yagKutusu(t.yag) +
        '<button type="button" class="ta-ac">' + (en ? 'View recipe' : 'Tarifi Gör') + ' →</button>' +
        '</div></article>';
    }).join('') + '</div>';
    kutu._taListe = liste;
    if (!kutu._taBagli) {
      kutu._taBagli = true;
      kutu.addEventListener('click', e => {
        const k = e.target.closest('[data-ta]');
        if (!k || e.target.closest('.ta-yag')) return;
        e.preventDefault(); ac(kutu._taListe[+k.dataset.ta]);
      });
      kutu.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('.ta-kart')) ac(kutu._taListe[+e.target.dataset.ta]); });
    }
  }
  return { ara, kartlar, ac, esc };
})();

/* Ana sayfa bölümü */
(function () {
  function kur() {
    const sec = document.getElementById('tarif-asistan');
    if (!sec) return;
    const EN = document.body.dataset.lang === 'en';
    const T = window.omTarif;
    const form = sec.querySelector('.ta-form'), girdi = sec.querySelector('.ta-girdi'), btn = sec.querySelector('.ta-git');
    const kutu = document.getElementById('ta-sonuc'), notEl = document.getElementById('ta-not');
    const yerel = EN ? 'tarif-asistani-en.html' : 'tarif-asistani.html';
    sec.querySelectorAll('.ta-chip').forEach(c => c.addEventListener('click', () => {
      const v = girdi.value.trim();
      const liste = v ? v.split(/\s*,\s*/) : [];
      if (liste.indexOf(c.textContent) === -1) liste.push(c.textContent);
      girdi.value = liste.filter(Boolean).join(', ');
      c.classList.add('secili'); girdi.focus();
    }));
    // Edamam yanıt veremezse kendi tarif motorumuza (yerel=1: sayfa Edamam'ı tekrar denemez)
    function yonlendir(m) { location.href = yerel + '?yerel=1&m=' + encodeURIComponent(m); }
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const m = girdi.value.trim();
      if (!m) { girdi.focus(); return; }
      btn.disabled = true; const eskiYazi = btn.textContent; btn.textContent = EN ? 'Searching…' : 'Aranıyor…';
      kutu.hidden = false; notEl.hidden = true;
      kutu.innerHTML = '<p class="ta-bekle">' + (EN ? 'Searching recipes…' : 'Tarifler aranıyor…') + '</p>';
      try { if (window.omIz) window.omIz('tarif_ara', { m: m.slice(0, 60) }); } catch (e2) {}
      const { kod, j } = await T.ara(m);
      btn.disabled = false; btn.textContent = eskiYazi;
      if (!j || !j.tamam) {
        if (kod === 400) { kutu.hidden = true; girdi.focus(); return; }
        if (kod === 429) { kutu.innerHTML = '<p class="ta-bekle">' + (EN ? 'Lots of searches right now — showing our own recipes…' : 'Şu an çok arama var — kendi tariflerimize yönlendiriyoruz…') + '</p>'; setTimeout(() => yonlendir(m), 1200); return; }
        yonlendir(m); return;
      }
      const sonuclar = j.sonuclar || [];
      if (!sonuclar.length) {
        kutu.innerHTML = '<p class="ta-bekle">' + (EN ? 'No recipes found for these ingredients. ' : 'Bu malzemelerle tarif bulamadık. ') + '<a href="' + yerel + '?yerel=1&m=' + encodeURIComponent(m) + '">' + (EN ? 'Try our own recipe assistant →' : 'Kendi tarif asistanımızı dene →') + '</a></p>';
        return;
      }
      T.kartlar(kutu, sonuclar, 6);
      if (sonuclar.length > 6) kutu.insertAdjacentHTML('beforeend', '<p class="ta-dahafazla"><a href="' + yerel + '?m=' + encodeURIComponent(m) + '">' + (EN ? 'See more recipes →' : 'Daha fazla tarif gör →') + '</a></p>');
      notEl.hidden = false;
      kutu.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();

/* ============================================================
   Sertifikalar & ödüller (panel → Sertifika & Ödül)
   Kalite sayfası (TR/EN) ve ana sayfadaki madalya şeridi panelde kaydedilen listeden çizilir.
   Liste hiç kaydedilmemişse sayfadaki sabit içerik olduğu gibi kalır.
   ============================================================ */
(function () {
  var kalite = document.querySelector('.quality-standard-list, .quality-award-grid');
  var serit = document.querySelector('.odul-serit');
  if (!kalite && !serit) return;
  var EN = document.body.dataset.lang === 'en' || /-en(\.html)?$/.test(location.pathname);
  var h = function (v) { return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
  // Yalnız site içi yol veya https bağlantısı kabul edilir
  var u = function (v) { v = String(v || '').trim(); return (/^https?:\/\//i.test(v) || /^[a-z0-9_\-./?=&%]+$/i.test(v)) && !/^javascript:/i.test(v) ? v : ''; };
  var d = function (b, k) { return (EN ? (b[k + 'EN'] || b[k + 'TR']) : b[k + 'TR']) || ''; };
  var boyut = function (b) { return b.en && b.boy ? ' width="' + (+b.en) + '" height="' + (+b.boy) + '"' : ''; };
  var ok = ' <span aria-hidden="true">↗</span>';
  var pdfLink = function (b, cls) {
    if (!u(b.pdf)) return '';
    return '<a class="' + cls + '" href="' + h(u(b.pdf)) + '" target="_blank" rel="noopener">' + h(d(b, 'pdfEtiket') || (EN ? 'Open certificate' : 'Belgeyi aç')) + ok + '</a>';
  };
  var odulAdi = function (b) { return [b.yarisma, b.yil, d(b, 'derece')].filter(Boolean).join(' '); };

  function ciz(liste) {
    var gor = liste.filter(function (b) { return b && b.gorunur !== false && u(b.gorsel); });
    var tur = function (t) { return gor.filter(function (b) { return b.tur === t; }); };
    var bolum = function (el, varMi) { var s = el && el.closest('section'); if (s) s.style.display = varMi ? '' : 'none'; };

    // 01 · ISO standartları
    var stdEl = document.querySelector('.quality-standard-list');
    if (stdEl) {
      var std = tur('standart');
      stdEl.innerHTML = std.map(function (b, i) {
        var kod = d(b, 'kod'), bas = d(b, 'baslik'), g = h(u(b.gorsel));
        return '<article class="quality-standard' + (i % 2 ? ' quality-standard-reverse' : '') + '">' +
          '<a class="quality-document" href="' + (u(b.pdf) ? h(u(b.pdf)) : g) + '" target="_blank" rel="noopener" aria-label="' + h((EN ? 'Open the ' : '') + kod + (EN ? ' certificate' : ' belgesini aç')) + '">' +
          '<img src="' + g + '" alt="' + h('Olivamore ' + [kod, bas].filter(Boolean).join(' ') + (EN ? ' certificate' : ' belgesi')) + '" loading="lazy"' + boyut(b) + '>' +
          '<span>' + (EN ? 'Enlarge certificate' : 'Belgeyi büyüt') + ' <b aria-hidden="true">↗</b></span></a>' +
          '<div class="quality-copy">' + (kod ? '<span class="quality-code">' + h(kod) + '</span>' : '') + '<h3>' + h(bas) + '</h3>' +
          (d(b, 'aciklama') ? '<p>' + h(d(b, 'aciklama')) + '</p>' : '') + pdfLink(b, 'quality-link') + '</div></article>';
      }).join('');
      bolum(stdEl, std.length);
    }

    // 02 · Analiz ve köken
    var anEl = document.querySelector('.quality-proof-grid');
    if (anEl) {
      var an = tur('analiz');
      anEl.innerHTML = an.map(function (b) {
        var g = h(u(b.gorsel));
        return '<article class="quality-proof-card"><a class="quality-proof-image" href="' + g + '" target="_blank" rel="noopener">' +
          '<img src="' + g + '" alt="' + h(d(b, 'baslik')) + '" loading="lazy"' + boyut(b) + '></a><div>' +
          (d(b, 'kod') ? '<span class="quality-code">' + h(d(b, 'kod')) + '</span>' : '') + '<h3>' + h(d(b, 'baslik')) + '</h3>' +
          (d(b, 'aciklama') ? '<p>' + h(d(b, 'aciklama')) + '</p>' : '') + pdfLink(b, 'quality-link') + '</div></article>';
      }).join('');
      bolum(anEl, an.length);
    }

    // 03 · Çevre belgeleri (ilki mevcut bölümde, fazlası altına aynı düzende)
    var cvBolum = document.querySelector('section.quality-zero');
    if (cvBolum) {
      var cv = tur('cevre');
      var kutu = cvBolum.querySelector('.container');
      var no = (cvBolum.querySelector('.kicker') && (cvBolum.querySelector('.kicker').textContent.match(/^\s*(\d+)/) || [])[1]) || '03';
      var tek = cv.length <= 1; // tek belgede eski düzen aynen korunur (kap kutu ızgaranın kendisi)
      kutu.innerHTML = cv.map(function (b, i) {
        var g = h(u(b.gorsel)), hedef = u(b.pdf) ? h(u(b.pdf)) : g;
        return (tek ? '' : '<div class="quality-zero-grid" style="padding:0;' + (i ? 'margin-top:56px;' : '') + '">') + '<a class="quality-zero-image" href="' + hedef + '" target="_blank" rel="noopener" aria-label="' + h(d(b, 'kod')) + '">' +
          '<img src="' + g + '" alt="' + h('Olivamore ' + d(b, 'kod')) + '" loading="lazy"' + boyut(b) + '></a>' +
          '<div class="quality-zero-copy"><div class="kicker">' + no + ' · ' + h(d(b, 'kod')) + '</div><h2>' + h(d(b, 'baslik')) + '</h2>' +
          (d(b, 'aciklama') ? '<p>' + h(d(b, 'aciklama')) + '</p>' : '') +
          '<a class="quality-link" href="' + hedef + '" target="_blank" rel="noopener">' + h(u(b.pdf) ? (d(b, 'pdfEtiket') || (EN ? 'Open certificate' : 'Belgeyi aç')) : (EN ? 'Enlarge certificate' : 'Belgeyi büyüt')) + ok + '</a></div>' + (tek ? '' : '</div>');
      }).join('');
      kutu.classList.toggle('quality-zero-grid', tek);
      bolum(kutu, cv.length);
    }

    // 04 · Ödüller: görsel ızgarası + tablo
    var od = tur('odul');
    var izgara = document.querySelector('.quality-award-grid');
    if (izgara) {
      izgara.innerHTML = od.map(function (b) {
        var g = h(u(b.gorsel)), ad = odulAdi(b) + ' — ' + d(b, 'urun');
        if (b.gorunum === 'madalya') {
          return '<a class="odul-madalya" href="' + g + '" target="_blank" rel="noopener"><img src="' + g + '" alt="' + h(ad) + '" loading="lazy"' + boyut(b) + '>' +
            '<span>' + h([b.yarisma, b.yil].filter(Boolean).join(' ') + (d(b, 'derece') ? ' · ' + d(b, 'derece').replace(/\s*\(.*\)$/, '') : '')) + '<br><b>' + h(d(b, 'kisaUrun') || d(b, 'urun')) + '</b></span></a>';
        }
        return '<a href="' + (u(b.pdf) ? h(u(b.pdf)) : g) + '" target="_blank" rel="noopener"><img src="' + g + '" alt="' + h(ad) + '" loading="lazy"' + boyut(b) + '></a>';
      }).join('');
      var tb = document.querySelector('.quality-award-table tbody');
      if (tb) tb.innerHTML = od.map(function (b) {
        var kanit = [];
        if (b.gorunum !== 'madalya') kanit.push('<a href="' + h(u(b.pdf) || u(b.gorsel)) + '" target="_blank" rel="noopener">' + (EN ? 'Certificate' : 'Sertifika') + '</a>');
        if (u(b.link)) kanit.push('<a href="' + h(u(b.link)) + '" target="_blank" rel="noopener">' + (EN ? 'Official results' : 'Resmî sonuçlar') + '</a>');
        return '<tr><td>' + h(b.yil) + '</td><td>' + h(b.yarisma) + '</td><td>' + h(d(b, 'urun')) + '</td><td>' + h(d(b, 'derece')) + '</td><td>' + (kanit.join(' · ') || '—') + '</td></tr>';
      }).join('');
      bolum(izgara, od.length);
    }

    // Ana sayfa madalya şeridi
    if (serit) {
      var sr = od.filter(function (b) { return b.anaSayfa; });
      if (sr.length) {
        serit.innerHTML = sr.map(function (b, i) {
          return '<img' + (i ? ' loading="lazy" decoding="async"' : '') + ' src="' + h(u(b.seritGorsel) || u(b.gorsel)) + '" alt="' + h(odulAdi(b) + (EN ? ' medal' : ' madalyası')) + '" onerror="this.style.display=\'none\'">';
        }).join('');
        serit.style.display = '';
      } else serit.style.display = 'none';
    }
  }

  var metin = window.omConfigMetin || (window.omConfigMetin = fetch('/api/config', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : 'null'; }));
  metin.then(function (t) { var c = JSON.parse(t); if (c && Array.isArray(c.belgeler)) ciz(c.belgeler); }).catch(function () { });
})();
