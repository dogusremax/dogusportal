/* Doğuş Arena — etkinlik (ör. Başarıya Giden Yol) telefon ekranı. arena-y.html yükler; durum tur 'etkinlik' ise çizimi bu yapar.
   Cevap biçimleri: acik/cumle {m:[metin]}, sayi {n} | {h:1} hatırlamıyorum | {x:1} cevaplamak istemiyorum, tek {s:i}, coklu {s:[i]}, kaydir {n}.
   Her cevap önce bu telefonda saklanır (bağlantı koparsa yeniden gönderilir), soru açıkken düzeltilebilir. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var ctx = null, s = null, ekranAnahtar = '', gonderiliyor = false;
  var kok;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function yerelAl(id) { try { return JSON.parse(localStorage.getItem('arenaC:' + ctx.oyun() + ':' + id) || 'null'); } catch (e) { return null; } }
  function yerelYaz(id, v, gitti) { try { localStorage.setItem('arenaC:' + ctx.oyun() + ':' + id, JSON.stringify({ v: v, g: gitti ? 1 : 0 })); } catch (e) {} }
  function titret(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

  var CSS = '#e-et{flex:1;display:none;flex-direction:column;gap:14px}#e-et.on{display:flex}' +
    '.et-bolum{font-size:12px;font-weight:700;letter-spacing:.12em;color:var(--alt);text-transform:uppercase}' +
    '.et-soru{font-size:21px;font-weight:700;line-height:1.32}' +
    '.et-not{font-size:13.5px;color:rgba(255,255,255,.6);line-height:1.45}' +
    '.et-satirlar{display:flex;flex-direction:column;gap:9px}' +
    '.et-satirlar input,.et-satirlar textarea{font-size:17px;padding:13px 14px}' +
    'textarea.et{width:100%;font:inherit;font-size:17px;padding:13px 14px;border-radius:14px;border:2px solid rgba(255,255,255,.18);background:var(--kart);color:#fff;outline:none;resize:vertical;min-height:110px}' +
    'textarea.et:focus{border-color:var(--alt)}' +
    '.et-sayi{display:flex;align-items:center;gap:10px}.et-sayi input{font-size:30px;font-weight:800;text-align:center;padding:14px}.et-sayi span{font-size:17px;color:rgba(255,255,255,.7);white-space:nowrap}' +
    '.et-cip{display:flex;flex-wrap:wrap;gap:8px}.et-cip button{font:inherit;font-size:14.5px;font-weight:600;color:#fff;background:transparent;border:2px solid rgba(255,255,255,.25);border-radius:30px;padding:9px 14px}' +
    '.et-cip button.on{background:#fff;color:var(--lac);border-color:#fff}' +
    '.et-sec{display:flex;flex-direction:column;gap:9px}.et-sec button{font:inherit;font-size:16.5px;font-weight:600;color:#fff;text-align:left;background:var(--kart);border:2px solid rgba(255,255,255,.14);border-radius:14px;padding:14px 16px;display:flex;gap:12px;align-items:center}' +
    '.et-sec button b{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.4);display:flex;align-items:center;justify-content:center;font-size:13px;flex:none}' +
    '.et-sec button.on{border-color:var(--alt);background:#1a2560}.et-sec button.on b{background:var(--alt);border-color:var(--alt);color:var(--lac)}' +
    '.et-kaydir{padding:10px 4px}.et-kaydir output{display:block;text-align:center;font-size:56px;font-weight:800;color:var(--alt);line-height:1.1}.et-kaydir output.bos{color:rgba(255,255,255,.3)}' +
    '.et-kaydir input[type=range]{width:100%;height:36px;accent-color:var(--kir);padding:0;border:0;background:none}' +
    '.et-kaydir .uc{display:flex;justify-content:space-between;font-size:13px;color:rgba(255,255,255,.55)}' +
    '.et-durum{font-size:14px;text-align:center;min-height:20px}.et-durum.ok{color:#5fe0a8}.et-durum.hata{color:#ff8a95}' +
    '.et-orta{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:14px}' +
    '.et-ikon{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:44px;background:var(--kart)}' +
    '.et-final{font-size:30px;font-weight:800;line-height:1.2;white-space:pre-line}' +
    'body.tema-ciddi{--lac:#0b0d14;--kart:#171a24;--alt:#c9ced8}body.tema-ciddi header .t small{color:#9aa1b2}' +
    'body.tema-guclu{--alt:#ffffff;--kart:#141c4f}body.tema-guclu .et-bolum{color:var(--kir)}' +
    '.et-bilgi{background:var(--kart);border-radius:16px;padding:16px;font-size:15px;line-height:1.5;color:rgba(255,255,255,.85);text-align:left}' +
    '.et-bilgi b{color:#fff}' +
    '.et-hedef{background:var(--kart);border-radius:14px;padding:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px}.et-hedef .t{grid-column:1/-1;font-size:12.5px;font-weight:700;color:rgba(255,255,255,.55);letter-spacing:.08em}' +
    '.et-hedef select,.et-hedef input{font:inherit;font-size:16px;padding:11px 10px;border-radius:10px;border:2px solid rgba(255,255,255,.16);background:#0a1138;color:#fff;width:100%;min-width:0}.et-hedef .gen{grid-column:1/-1}' +
    '.et-karne{width:100%;border-collapse:collapse;font-size:14.5px}.et-karne th{font-size:11px;letter-spacing:.08em;color:rgba(255,255,255,.55);text-align:right;padding:0 4px 6px;font-weight:700}.et-karne th:first-child{text-align:left}' +
    '.et-karne td{padding:7px 4px;border-top:1px solid rgba(255,255,255,.08);text-align:right;white-space:nowrap}.et-karne td:first-child{text-align:left;white-space:normal}' +
    '.et-karne td.h{color:#8fa6ff;font-weight:800}.et-karne td.g{color:#F08A24;font-weight:800}.et-karne td.y{color:rgba(255,255,255,.45);font-size:12.5px}' +
    '.et-genel{display:flex;align-items:baseline;gap:10px;justify-content:center}.et-genel b{font-size:54px;font-weight:900;color:#F08A24}.et-genel span{font-size:13px;color:rgba(255,255,255,.6);letter-spacing:.08em}' +
    '.et-vurgu{font-size:17px;font-weight:800;text-align:center;line-height:1.4;color:#fff}' +
    '.et-butonlar{display:flex;flex-direction:column;gap:9px}.et-butonlar button.ikinci{font:inherit;font-size:16px;font-weight:700;width:100%;padding:14px;border-radius:14px;background:transparent;border:2px solid rgba(255,255,255,.3);color:#fff}' +
    '#etKart{background:#fff;color:#050A30;border-radius:18px;padding:20px 18px;text-align:left}#etKart h2{margin:0;font-size:22px;letter-spacing:.04em}#etKart .tar{font-size:12.5px;color:#6b7390;margin:2px 0 12px}' +
    '#etKart .m{border-top:1px solid #e1e5ef;padding:9px 0}#etKart .m small{display:block;font-size:11px;font-weight:800;letter-spacing:.08em;color:#DC1C2E;text-transform:uppercase}#etKart .m div{font-size:15.5px;line-height:1.4;margin-top:2px}' +
    '#etKart ul{margin:4px 0 0;padding-left:18px;font-size:15.5px;line-height:1.45}#etKart .imza{margin-top:16px;font-size:12.5px;color:#6b7390;border-top:1px dashed #c6cce0;padding-top:8px}' +
    '.et-resim img{width:100%;border-radius:12px;display:block}' +
    '.et-hizli{display:grid;grid-template-columns:repeat(4,1fr);gap:9px}.et-hizli button{font:inherit;font-size:22px;font-weight:800;color:#fff;background:var(--kart);border:2px solid rgba(255,255,255,.16);border-radius:14px;padding:16px 4px}' +
    '.et-hizli button.on{background:#fff;color:var(--lac);border-color:#fff}.et-hizli button.dg{font-size:16px}' +
    '.et-ek{font:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:2px solid rgba(255,255,255,.18);background:#0a1138;color:#fff;width:100%}' +
    '.et-hd{display:flex;align-items:center;gap:10px;background:#0f1a55;border-radius:12px;padding:10px 12px;margin:-4px 0 2px 30px}.et-hd button{font:inherit;font-size:22px;font-weight:800;width:44px;height:44px;border-radius:12px;border:0;background:rgba(255,255,255,.14);color:#fff;flex:none}' +
    '.et-hd b{font-size:26px;min-width:52px;text-align:center}.et-hd span{font-size:13px;color:rgba(255,255,255,.65);line-height:1.3}' +
    '.et-link{background:none;border:0;color:var(--alt);font:inherit;font-size:14px;font-weight:700;text-align:left;padding:2px 0}' +
    'body.et-gm header img{display:none}#e-et [hidden]{display:none!important}' +
    '@media print{body *{visibility:hidden!important}#etKart,#etKart *{visibility:visible!important}#etKart{position:absolute;left:0;top:0;width:100%;box-shadow:none}}';
  function kur() {
    if (kok) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    kok = document.createElement('section'); kok.className = 'ekr'; kok.id = 'e-et';
    document.querySelector('main').appendChild(kok);
  }
  function ciz(anahtar, html, sonra) {
    if (anahtar === ekranAnahtar) return false;
    ekranAnahtar = anahtar; kok.innerHTML = html; ctx.goster('et'); if (sonra) sonra(); scrollTo(0, 0); return true;
  }

  /* ---------- giriş: isimsiz katılım ---------- */
  function giris() {
    ciz('giris', '<div class="et-orta" style="justify-content:flex-start;padding-top:4vh"><h1>' + esc(s.bs || 'Hoş geldiniz') + '</h1>' +
      '<div class="et-bilgi"><b>Cevaplarınız isimsizdir.</b> Adınız sorulmaz; ana ekranda yalnız ekibin toplu sonuçları görünür, kimsenin tek başına cevabı gösterilmez. ' +
      'Kişisel karşılaştırmanız yalnız bu telefonda görünür. Cevaplar ofis içi gelişim çalışmasında kullanılır.</div>' +
      '<button class="ana" id="etBasla">Katıl</button><div class="hata" id="etHata"></div></div>', function () {
      $('etBasla').onclick = function () {
        this.disabled = true;
        ctx.katil('Katılımcı').then(function (ok) { if (!ok) { $('etBasla').disabled = false; $('etHata').textContent = 'Bağlanılamadı, tekrar deneyin.'; } else { ekranAnahtar = ''; ctx.yenile(); } });
      };
    });
  }

  /* ---------- soru ---------- */
  function aralikNot(q) {
    if (!s.aralik || !q.donem) return '';
    return '<div class="et-not">' + (q.donem === 'ay' ? 'Geçen ay: ' : 'Geçen hafta: ') + esc(s.aralik[q.donem] || '') + '</div>';
  }
  function soruCiz() {
    var q = s.soru;
    if (ekranAnahtar === 'kelime:' + s.q && !(q.onKelime && YZ.simdi() < q.kb && !kelimeGecildi[s.q])) kelimeKaydet(q, s.q); // süre doldu: ekran değişmeden kelimeleri al
    var yer = yerelAl(q.id), v = yer && yer.v;
    var ust = '<div class="et-bolum">' + esc(s.bad || '') + (s.no ? ' · ' + s.no + ' / ' + s.n : '') + '</div><div class="et-soru">' + esc(q.metin) + '</div>' + aralikNot(q);
    var h = '';
    if (q.tip === 'acik') {
      var m = (v && v.m) || [];
      h += '<div class="et-not">' + (q.max > 1 ? (q.min === q.max ? q.min + ' ayrı cevap yazın.' : 'En az ' + q.min + ', en fazla ' + q.max + ' ayrı cevap yazın. Her satıra bir fikir.') : '') + '</div><div class="et-satirlar">';
      if (q.uzunluk && q.max === 1) h = '<textarea class="et et-m" id="etUz" maxlength="' + q.uzunluk + '" placeholder="' + (q.min ? 'Tek cümle' : 'İsteğe bağlı, tek cümle') + '" style="min-height:96px">' + esc(m[0] || '') + '</textarea><div class="et-not" id="etSayac" style="text-align:right">' + (m[0] || '').length + ' / ' + q.uzunluk + '</div>';
      else { for (var i = 0; i < q.max; i++) h += '<input class="et-m" maxlength="200" placeholder="' + (i + 1) + '. cevap' + (i >= q.min ? ' (isteğe bağlı)' : '') + '" value="' + esc(m[i] || '') + '">';
      h += '</div>'; }
    } else if (q.tip === 'cumle') {
      h += '<textarea class="et et-m" maxlength="400" placeholder="Cümlenizi tamamlayın">' + esc(((v && v.m) || [])[0] || '') + '</textarea>';
    } else if (q.tip === 'sayi' && q.hizli) {
      var hzv = v && v.n != null ? v.n : null, dg = hzv != null && q.hizli.indexOf(hzv) < 0;
      h += '<div class="et-hizli" id="etHz">' + q.hizli.map(function (n) { return '<button data-n="' + n + '"' + (hzv === n ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') +
        (q.diger ? '<button data-n="d" class="dg' + (dg ? ' on' : '') + '">Diğer</button>' : '') + '</div>';
      h += '<div class="et-sayi" id="etDg"' + (dg ? '' : ' hidden') + '><input id="etN" inputmode="numeric" autocomplete="off" placeholder="Sayı" value="' + (dg ? esc(hzv) : '') + '"><span>' + esc(q.birim || '') + '</span></div>';
      var cp = '';
      if (q.hatirlamiyorum) cp += '<button data-k="h"' + (v && v.h ? ' class="on"' : '') + '>Hatırlamıyorum</button>';
      if (q.uygulanamaz) cp += '<button data-k="u"' + (v && v.u ? ' class="on"' : '') + '>Uygulanamaz</button>';
      if (q.cevapsiz) cp += '<button data-k="x"' + (v && v.x ? ' class="on"' : '') + '>Cevaplamak istemiyorum</button>';
      if (cp) h += '<div class="et-cip" id="etCip">' + cp + '</div>';
      if (q.birim) h = '<div class="et-not">' + esc(q.birim) + (q.donem && q.min === 0 && /^Geç/.test(q.metin) ? '' : '') + '</div>' + h;
    } else if (q.tip === 'sayi') {
      var tl = q.birim === 'TL';
      h += '<div class="et-sayi"><input id="etN" inputmode="' + (tl ? 'numeric' : 'decimal') + '" autocomplete="off" value="' + (v && v.n != null ? esc(tl ? binlik(v.n) : v.n) : '') + '"><span>' + esc(q.birim || '') + (q.donem && !tl ? ' / ' + q.donem : '') + '</span></div>';
      var cip = '';
      if (q.hatirlamiyorum) cip += '<button data-k="h"' + (v && v.h ? ' class="on"' : '') + '>Hatırlamıyorum / kayıt tutmadım</button>';
      if (q.cevapsiz) cip += '<button data-k="x"' + (v && v.x ? ' class="on"' : '') + '>Cevaplamak istemiyorum</button>';
      if (cip) h += '<div class="et-cip" id="etCip">' + cip + '</div>';
      if (q.hatirlamiyorum) h += '<div class="et-not">Sıfır da geçerli bir cevaptır.</div>';
    } else if (q.tip === 'coklu' && q.onKelime && !(v && v.s) && !kelimeGecildi[s.q] && YZ.simdi() < q.kb) {
      // önce anahtar kelime: süre dolunca ya da "Seçeneklere geç" ile seçenekler açılır
      var kk = (v && v.k) || [];
      h += '<div class="et-not">Aklınıza gelen anahtar kelimeleri yazın (birkaç kelime yeter). <b id="etKsn"></b></div><div class="et-satirlar">';
      for (var z = 0; z < 3; z++) h += '<input class="et-k" maxlength="40" placeholder="Anahtar kelime ' + (z + 1) + '" value="' + esc(kk[z] || '') + '">';
      h += '</div><button class="ana" id="etKgec">Seçeneklere geç</button><div class="et-durum" id="etDurum"></div>';
      return ciz('kelime:' + s.q, ust + h, function () { kelimeBagla(q); });
    } else if (q.tip === 'tek' || q.tip === 'coklu') {
      if (q.onceki || q.hedefli) { var eks = oncekiEksik(q); if (eks.length && !oncekiIstendi[s.q]) { oncekiIstendi[s.q] = 1; oncekiAl(q, eks); return ciz('onceki:' + s.q, ust + '<div class="et-orta"><p>Hazırlanıyor…</p></div>'); } }
      var tur = turet(q), gizli = 0, ok = 0;
      tur.forEach(function (t) { if (t !== null) gizli++; if (t === true) ok++; });
      var sec = v ? (q.tip === 'tek' ? [v.s] : (v.s || []).filter(function (i) { return tur[i] === null || tur[i] === undefined; })) : [];
      if (q.tip === 'coklu') h += '<div class="et-not" id="etSay">' + (q.enFazla < q.secenekler.length ? 'En fazla ' + q.enFazla + ' seçenek seçebilirsiniz.' : (q.onceki || q.donem ? 'Gerçekten yaptıklarınızın hepsini işaretleyin.' : 'Gerekli gördüğünüz bütün seçenekleri işaretleyin.')) + ' <b>' + sec.length + ' işaretli</b></div>';
      if (gizli) h += '<div class="et-not">Önceki cevaplarınızdan ' + gizli + ' aktivite işlendi' + (ok ? ' (' + ok + ' tanesini yaptınız)' : '') + '; tekrar sorulmuyor.</div>';
      h += '<div class="et-sec" id="etSec">';
      q.secenekler.forEach(function (x, i) {
        if (tur[i] === true || tur[i] === false) return;
        if (ok && (q.tekil || []).indexOf(i) >= 0 && /Hiçbir/.test(x)) return; // bir şey yaptıysa "Hiçbirini" çıkmaz
        h += '<button data-i="' + i + '"' + (sec.indexOf(i) >= 0 ? ' class="on"' : '') + '><b>' + HARF[i] + '</b><span>' + esc(x) + '</span></button>';
        if ((q.digerGirdi || []).indexOf(i) >= 0) h += '<input class="et-ek" data-d="' + i + '" maxlength="60" placeholder="Kısaca yazın (isteğe bağlı)" value="' + esc(v && v.d || '') + '"' + (sec.indexOf(i) >= 0 ? '' : ' hidden') + '>';
        if (q.hedefli && (q.hb || [])[i]) h += '<div class="et-hd" data-h="' + i + '"' + (sec.indexOf(i) >= 0 ? '' : ' hidden') + '></div>';
      });
      h += '</div>';
      if (q.ekAlan) h += '<button class="et-link" id="etEkAc"' + (v && v.e ? ' hidden' : '') + '>＋ Eklemek istediğim var (isteğe bağlı)</button><input class="et-ek" id="etEk" maxlength="100" placeholder="Kısaca ekleyin" value="' + esc(v && v.e || '') + '"' + (v && v.e ? '' : ' hidden') + '>';
    } else if (q.tip === 'hedef') {
      var g = (v && v.g) || [], akt = q.aktiviteler || [];
      h += '<div class="et-not">Her hedef ölçülebilir olsun: hangi aktivite, kaç tane, hangi gün ve saatte. En az ' + q.min + ' hedef.</div>';
      for (var j = 0; j < q.max; j++) {
        var x = g[j] || {}, diger = x.a && akt.indexOf(x.a) < 0;
        h += '<div class="et-hedef" data-j="' + j + '"><div class="t">' + (j + 1) + '. HEDEF' + (j >= q.min ? ' (isteğe bağlı)' : '') + '</div>' +
          '<select class="h-a gen"><option value="">Aktivite seçin</option>' + akt.map(function (a) { return '<option' + (a === x.a ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '<option value="*"' + (diger ? ' selected' : '') + '>Başka bir aktivite…</option></select>' +
          '<input class="h-d gen" maxlength="80" placeholder="Aktiviteyi yazın" value="' + (diger ? esc(x.a) : '') + '"' + (diger ? '' : ' hidden') + '>' +
          '<input class="h-n" inputmode="numeric" placeholder="Kaç tane?" value="' + (x.n != null ? esc(x.n) : '') + '">' +
          '<select class="h-g"><option value="">Hangi gün?</option>' + GUNLER.map(function (d) { return '<option' + (d === x.gun ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select>' +
          '<input class="h-s gen" type="time" value="' + esc(x.saat || '') + '" aria-label="Saat"></div>';
      }
    } else if (q.tip === 'kaydir') {
      var dk = v && v.n != null;
      h += '<div class="et-kaydir"><output id="etOut" class="' + (dk ? '' : 'bos') + '">' + (dk ? v.n : '–') + '</output><input type="range" id="etR" min="0" max="100" step="1" value="' + (dk ? v.n : 50) + '"><div class="uc"><span>0</span><span>100</span></div></div>';
    }
    var alindi = yer && yer.g && !(q.tip === 'coklu' && !(v && v.s));
    if (q.hedefli) h += '<div class="et-not">Seçtiğiniz her alışkanlık için kendi haftalık hedefinizi belirleyin. Öneri, ilk bölümde kendi verdiğiniz cevaptır; değiştirebilirsiniz.</div>'; // yalnız anahtar kelime gittiyse seçim henüz yapılmadı
    h += '<button class="ana" id="etGonder">' + (alindi ? 'Cevabı güncelle' : 'Gönder') + '</button><div class="et-durum' + (alindi ? ' ok' : '') + '" id="etDurum">' + (alindi ? '✓ Cevabınız alındı. Soru açıkken değiştirebilirsiniz.' : '') + '</div>';
    ciz('soru:' + s.q, ust + h, function () { baglaSoru(q); });
  }
  var HARF = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  /* önceki cevaplar: 'g13=0' (tek: seçenek), 'g12>0' (sayı). true/false bilinir, null: cevap yok ya da hatırlamıyor → sorulur */
  function kural(r) { var m = String(r || '').match(/^([A-Za-z0-9_-]+)([=>])(.+)$/); if (!m) return null; var v = sayiAl(m[1]); if (!v) return null;
    if (m[2] === '=') return typeof v.s === 'number' ? m[3].split(',').map(Number).indexOf(v.s) >= 0 : null; return typeof v.n === 'number' ? v.n > +m[3] : null; }
  function turet(q) { return q.secenekler.map(function (x, i) { return q.onceki && q.onceki[i] ? kural(q.onceki[i]) : null; }); }
  function ifadeDeger(e) { var l = String(e || '').split('*').filter(String), r = 1; if (!l.length) return null; for (var i = 0; i < l.length; i++) { var v = sayiAl(l[i]); if (!v || typeof v.n !== 'number') return null; r *= v.n; } return r; }
  var oncekiIstendi = {};
  function oncekiEksik(q) { return Object.keys(q.oq || {}).filter(function (id) { return !sayiAl(id) && q.oq[id]; }); }
  function oncekiAl(q, eks) { // telefon yenilendiyse: yalnız kendi önceki cevaplarını sunucudan iste
    var qn = s.q, bitti = function () { ekranAnahtar = ''; if (s && s.q === qn && s.f === 'soru') soruCiz(); };
    if (!window.YZ) return bitti();
    YZ.get({ yz: 'ebenim', o: ctx.oyun(), pid: ctx.pid, q: eks.map(function (id) { return q.oq[id]; }).join(',') }).then(function (j) {
      if (j && j.ok) eks.forEach(function (id) { var v = j.c[String(q.oq[id])]; if (v) try { yerelYaz(id, JSON.parse(v), true); } catch (e) {} });
    }).catch(function () {}).then(bitti);
  }
  var kelimeGecildi = {}, kelimeZam = null;
  function kelimeTopla() { var t = {}; return [].map.call(kok.querySelectorAll('.et-k'), function (i) { return i.value.replace(/\s+/g, ' ').trim(); }).filter(function (x) { var k = x.toLocaleLowerCase('tr'); if (!x || t[k]) return false; t[k] = 1; return true; }); }
  function kelimeKaydet(q, qn) { // yazılan anahtar kelimeleri sakla ve gönder (bir kez)
    clearInterval(kelimeZam); if (kelimeGecildi[qn]) return; kelimeGecildi[qn] = 1;
    var k = kelimeTopla(); if (k.length) { yerelYaz(q.id, { k: k }, false); gonder(q, { k: k }, true); }
  }
  function kelimeBagla(q) {
    var qn = s.q, gec = function () {
      if (kelimeGecildi[qn]) return; kelimeKaydet(q, qn);
      ekranAnahtar = ''; if (s && s.q === qn && s.f === 'soru') soruCiz();
    };
    $('etKgec').onclick = gec;
    clearInterval(kelimeZam);
    kelimeZam = setInterval(function () { if (!s || s.q !== qn || s.f !== 'soru') return clearInterval(kelimeZam); var k = Math.ceil((q.kb - YZ.simdi()) / 1000); if (k > 0) { if ($('etKsn')) $('etKsn').textContent = k + ' sn'; } else gec(); }, 300);
  }
  var GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar', 'Her gün'];
  function binlik(n) { return String(Math.round(+n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function baglaSoru(q) {
    var dokundu = false;
    if (q.tip === 'tek' || q.tip === 'coklu') {
      var yv = (yerelAl(q.id) || {}).v || {}, hd = {}, tek1 = q.tekil || [];
      var hdCiz = function (el) { var i = +el.dataset.h, n = hd[i]; var on = q.ho && q.ho[i] ? ifadeDeger(q.ho[i]) : null;
        el.innerHTML = '<button data-a="-">−</button><b>' + n + '</b><button data-a="+">+</button><span>' + esc(q.hb[i]) + (on != null ? '<br>Öneri: ' + on + ' (ilk bölümde siz söylediniz)' : '') + '</span>'; };
      [].forEach.call(kok.querySelectorAll('.et-hd'), function (el) { var i = +el.dataset.h, on = q.ho && q.ho[i] ? ifadeDeger(q.ho[i]) : null; hd[i] = yv.hd && yv.hd[i] != null ? +yv.hd[i] : on != null ? Math.round(on) : 1; hdCiz(el); });
      baglaSoru.hd = hd;
      $('etSec').onclick = function (e) {
        var a = e.target.closest('button[data-a]'); if (a) { var el = a.parentNode, i = +el.dataset.h, st = hd[i] >= 20 ? 5 : 1; hd[i] = Math.max(0, Math.min(999, hd[i] + (a.dataset.a === '+' ? st : -st))); hdCiz(el); return; }
        var b = e.target.closest('button[data-i]'); if (!b) return; var bi = +b.dataset.i, self = this;
        var ac = function (x, on) { x.classList.toggle('on', on); var j = x.dataset.i, d = self.querySelector('[data-d="' + j + '"]'), hh = self.querySelector('[data-h="' + j + '"]'); if (d) d.hidden = !on; if (hh) hh.hidden = !on; };
        if (q.tip === 'tek') [].forEach.call(this.querySelectorAll('button[data-i]'), function (x) { ac(x, x === b); });
        else {
          if (!b.classList.contains('on')) {
            if (tek1.indexOf(bi) >= 0) [].forEach.call(this.querySelectorAll('button[data-i].on'), function (x) { ac(x, false); }); // dışlayan seçenek: diğerleri kalkar
            else [].forEach.call(this.querySelectorAll('button[data-i].on'), function (x) { if (tek1.indexOf(+x.dataset.i) >= 0) ac(x, false); });
            if (this.querySelectorAll('button[data-i].on').length >= q.enFazla) { durum('En fazla ' + q.enFazla + ' seçenek.', 'hata'); return; }
          }
          ac(b, !b.classList.contains('on')); durum('');
          var sy = $('etSay') && $('etSay').querySelector('b'); if (sy) sy.textContent = this.querySelectorAll('button[data-i].on').length + ' işaretli';
        }
      };
      if ($('etEkAc')) $('etEkAc').onclick = function () { this.hidden = true; $('etEk').hidden = false; $('etEk').focus(); };
    }
    if (q.tip === 'sayi' && q.hizli) {
      var hz = $('etHz'), cp = $('etCip'), dgk = $('etDg');
      hz.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(hz.children, function (x) { x.classList.toggle('on', x === b); }); if (cp) [].forEach.call(cp.children, function (x) { x.classList.remove('on'); });
        dgk.hidden = b.dataset.n !== 'd'; if (!dgk.hidden) $('etN').focus(); };
      if (cp) cp.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var on = !b.classList.contains('on'); [].forEach.call(cp.children, function (x) { x.classList.remove('on'); }); b.classList.toggle('on', on);
        if (on) { [].forEach.call(hz.children, function (x) { x.classList.remove('on'); }); dgk.hidden = true; } };
    }
    if (q.tip === 'acik' && $('etUz')) $('etUz').oninput = function () { $('etSayac').textContent = this.value.length + ' / ' + q.uzunluk; };
    if (q.tip === 'sayi' && !q.hizli) {
      var n = $('etN'), cip = $('etCip');
      if (cip) cip.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; var acik = !b.classList.contains('on'); [].forEach.call(cip.children, function (x) { x.classList.remove('on'); }); b.classList.toggle('on', acik); if (acik) n.value = ''; };
      n.oninput = function () { if (cip) [].forEach.call(cip.children, function (x) { x.classList.remove('on'); }); if (q.birim === 'TL') { var d = n.value.replace(/\D/g, ''); n.value = d ? binlik(d) : ''; } };
    }
    if (q.tip === 'hedef') kok.onchange = function (e) { if (e.target.classList.contains('h-a')) { var d = e.target.parentNode.querySelector('.h-d'); d.hidden = e.target.value !== '*'; if (!d.hidden) d.focus(); } };
    if (q.tip === 'kaydir') $('etR').oninput = function () { dokundu = true; $('etOut').textContent = this.value; $('etOut').className = ''; };
    $('etGonder').onclick = function () {
      var v = topla(q, dokundu); if (!v) return;
      gonder(q, v);
    };
  }
  function durum(m, k) { var d = $('etDurum'); if (d) { d.textContent = m; d.className = 'et-durum' + (k ? ' ' + k : ''); } }
  function topla(q, dokundu) {
    if (q.tip === 'acik' || q.tip === 'cumle') {
      var m = [].map.call(kok.querySelectorAll('.et-m'), function (i) { return i.value.replace(/\s+/g, ' ').trim(); }).filter(String);
      var en = q.tip === 'cumle' ? 1 : q.min;
      if (q.uzunluk) m = m.map(function (x) { return x.slice(0, q.uzunluk); });
      if (m.length < en) { durum(q.tip === 'cumle' ? 'Cümleyi tamamlayın.' : 'En az ' + en + ' cevap yazın.', 'hata'); return null; }
      var tek = {}; m = m.filter(function (x) { var k = x.toLocaleLowerCase('tr'); if (tek[k]) return false; tek[k] = 1; return true; });
      return { m: m };
    }
    if (q.tip === 'sayi' && q.hizli) {
      var c2 = $('etCip') && $('etCip').querySelector('.on'); if (c2) return c2.dataset.k === 'h' ? { h: 1 } : c2.dataset.k === 'u' ? { u: 1 } : { x: 1 };
      var hb = $('etHz').querySelector('.on'); if (!hb) { durum('Bir seçenek seçin.', 'hata'); return null; }
      if (hb.dataset.n !== 'd') return { n: +hb.dataset.n };
      var dv = +$('etN').value.replace(',', '.'); if ($('etN').value.trim() === '' || !isFinite(dv)) { durum('Sayıyı yazın.', 'hata'); return null; }
      if (dv < q.min || dv > q.max) { durum(q.min + ' ile ' + q.max + ' arasında bir sayı yazın.', 'hata'); return null; }
      return { n: Math.round(dv * 10) / 10 };
    }
    if (q.tip === 'sayi') {
      var c = $('etCip') && $('etCip').querySelector('.on');
      if (c) return c.dataset.k === 'h' ? { h: 1 } : { x: 1 };
      var ham = $('etN').value.trim(), sayi = q.birim === 'TL' ? +ham.replace(/\./g, '') : +ham.replace(',', '.');
      if (ham === '' || !isFinite(sayi)) { durum('Bir sayı yazın' + (q.hatirlamiyorum ? ' ya da "Hatırlamıyorum"u seçin.' : '.'), 'hata'); return null; }
      if (sayi < q.min || sayi > q.max) { durum(q.min + ' ile ' + (q.birim === 'TL' ? binlik(q.max) : q.max) + ' arasında bir sayı yazın.', 'hata'); return null; }
      return { n: Math.round(sayi * 10) / 10 };
    }
    var ekle = function (r, ss) { // Diğer metni, ek alan
      var di = (q.digerGirdi || []).filter(function (i) { return ss.indexOf(i) >= 0; })[0]; if (di != null) { var d = kok.querySelector('[data-d="' + di + '"]'); if (d && d.value.trim()) r.d = d.value.replace(/\s+/g, ' ').trim(); }
      if ($('etEk') && $('etEk').value.trim()) r.e = $('etEk').value.replace(/\s+/g, ' ').trim(); return r; };
    if (q.tip === 'tek') { var b = $('etSec').querySelector('button[data-i].on'); if (!b) { durum('Bir seçenek seçin.', 'hata'); return null; } return ekle({ s: +b.dataset.i }, [+b.dataset.i]); }
    if (q.tip === 'coklu') { var ss = [].map.call($('etSec').querySelectorAll('button[data-i].on'), function (x) { return +x.dataset.i; });
      var tur = turet(q), tk = ss.some(function (i) { return (q.tekil || []).indexOf(i) >= 0; });
      if (!tk) tur.forEach(function (t, i) { if (t === true && ss.indexOf(i) < 0) ss.push(i); }); // önceki cevaplardan yapılanlar
      if (!ss.length) { durum(tur.some(function (t) { return t === false; }) ? 'Yaptıklarınızı işaretleyin ya da “Hiçbirini” seçin.' : 'En az bir seçenek seçin.', 'hata'); return null; }
      ss.sort(function (a, c) { return a - c; });
      var r = { s: ss }, ek = yerelAl(q.id); if (ek && ek.v && ek.v.k) r.k = ek.v.k;
      if (q.hedefli) { r.hd = {}; ss.forEach(function (i) { if ((q.hb || [])[i] && baglaSoru.hd && baglaSoru.hd[i] != null) r.hd[i] = baglaSoru.hd[i]; }); }
      return ekle(r, ss); }
    if (q.tip === 'hedef') {
      var l = [], eksik = 0;
      [].forEach.call(kok.querySelectorAll('.et-hedef'), function (el) {
        var g = function (c) { return el.querySelector(c).value.trim(); }, a = g('.h-a') === '*' ? g('.h-d') : g('.h-a'), n = g('.h-n').replace(/\D/g, ''), gun = g('.h-g'), saat = g('.h-s');
        if (!a && !n && !gun && !saat) return;
        if (!a || !n || !gun || !saat) { eksik++; el.style.outline = '2px solid #ff8a95'; return; }
        el.style.outline = ''; l.push({ a: a.slice(0, 80), n: +n, gun: gun, saat: saat });
      });
      if (eksik) { durum('İşaretli hedefte aktivite, sayı, gün ve saat eksik.', 'hata'); return null; }
      if (l.length < q.min) { durum('En az ' + q.min + ' hedef yazın.', 'hata'); return null; }
      return { g: l };
    }
    if (q.tip === 'kaydir') { var yer = yerelAl(q.id); if (!dokundu && !(yer && yer.v)) { durum('Kaydırıcıyı hareket ettirerek puanınızı seçin.', 'hata'); return null; } return { n: +$('etR').value }; }
    return null;
  }
  function gonder(q, v, sessiz) {
    if (sessiz) { var dk = function (n) { ctx.post({ yz: 'ecevap', o: ctx.oyun(), pid: ctx.pid, q: s.q, v: JSON.stringify(v) }).then(function (j) { if (j.ok) yerelYaz(q.id, v, true); }).catch(function () { if (n < 2) setTimeout(function () { dk(n + 1); }, 1500); }); }; return dk(0); }
    yerelYaz(q.id, v, false);
    var qn = s.q, btn = $('etGonder'); if (btn) btn.disabled = true; durum('Gönderiliyor…');
    var dene = function (n) {
      ctx.post({ yz: 'ecevap', o: ctx.oyun(), pid: ctx.pid, q: qn, v: JSON.stringify(v) }).then(function (j) {
        if (btn) btn.disabled = false;
        if (j.ok) { yerelYaz(q.id, v, true); titret(30); durum('✓ Cevabınız alındı. Soru açıkken değiştirebilirsiniz.', 'ok'); if (btn) btn.textContent = 'Cevabı güncelle'; return; }
        durum(j.hata === 'kapali' || j.hata === 'sure' ? 'Bu soru kapandı.' : 'Gönderilemedi, tekrar deneyin.', 'hata');
      }).catch(function () { if (n < 3) setTimeout(function () { dene(n + 1); }, 900 * (n + 1)); else { if (btn) btn.disabled = false; durum('Bağlantı sorunu: cevabınız bu telefonda saklandı, tekrar "Gönder"e basın.', 'hata'); } });
    };
    dene(0);
  }

  /* ---------- kişisel karne: yalnız bu telefondaki cevaplardan ---------- */
  function meta(t, v) { var k = 'arena' + t + ':' + ctx.oyun(); try { if (v) localStorage.setItem(k, JSON.stringify(v)); return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return v || null; } }
  function sayiAl(id) { var y = yerelAl(id); return y && y.v ? y.v : null; }
  function karneCiz(K, yerel) {
    var eksik = [];
    K.forEach(function (k) { if (!sayiAl(k.m)) eksik.push(k); if (!sayiAl(k.a)) eksik.push(k); });
    var ciziyor = function () {
      var oranlar = [], satir = '';
      K.forEach(function (k) {
        var h = sayiAl(k.m), g = sayiAl(k.a), hn = h && typeof h.n === 'number' ? h.n : null, gn = g && typeof g.n === 'number' ? g.n : null;
        var o = hn > 0 && gn != null ? Math.min(1, gn / hn) : null; if (o != null) oranlar.push(o);
        satir += '<tr><td>' + esc(k.ad) + '</td><td class="h">' + (hn == null ? '–' : hn) + '</td><td class="g">' + (gn != null ? gn : g && g.h ? '<span class="y">kayıt yok</span>' : '–') + '</td><td>' + (o == null ? '' : '%' + Math.round(o * 100)) + '</td></tr>';
      });
      var genel = oranlar.length ? Math.round(100 * oranlar.reduce(function (a, b) { return a + b; }, 0) / oranlar.length) : null;
      var html = '<div class="et-bolum" style="text-align:center">Yalnız sizin telefonunuzda</div><div class="et-vurgu">KENDİ BELİRLEDİĞİM STANDARTLAR<br>VE KENDİ GERÇEKLERİM</div>' +
        '<div class="et-genel"><b>' + (genel == null ? '–' : '%' + genel) + '</b><span>GERÇEKLEŞME</span></div>' +
        '<table class="et-karne"><tr><th>Aktivite</th><th>Hedefim</th><th>Gerçeğim</th><th>Oran</th></tr>' + satir + '</table>' +
        '<div class="et-not">Oran her aktivitede %100 ile sınırlı; genel oran aktivitelerin eşit ağırlıklı ortalaması.</div>' +
        '<div class="et-vurgu" style="color:var(--alt)">Bu hedefleri sizin için başkası belirlemedi.<br>Siz belirlediniz.</div>' +
        '<div class="et-butonlar"><button class="ana" id="etResim">Karnemi resim olarak kaydet</button>' + (yerel ? '<button class="ikinci" id="etGeri">← Geri</button>' : '') + '</div><div class="et-resim" id="etResimYer"></div>';
      ekranAnahtar = 'karne:' + (yerel ? 'y' : '') + s.v; kok.innerHTML = html; ctx.goster('et'); scrollTo(0, 0);
      $('etResim').onclick = function () {
        var sat = K.map(function (k) { var h = sayiAl(k.m), g = sayiAl(k.a); return [k.ad, h && h.n != null ? String(h.n) : '–', g && g.n != null ? String(g.n) : g && g.h ? 'kayıt yok' : '–']; });
        resimYap('KENDİ BELİRLEDİĞİM STANDARTLAR VE KENDİ GERÇEKLERİM', 'Gerçekleşme: ' + (genel == null ? '–' : '%' + genel), sat, ['Aktivite', 'Hedefim', 'Gerçeğim'], 'Bu hedefleri sizin için başkası belirlemedi. Siz belirlediniz.', 'karnem');
      };
      if (yerel) $('etGeri').onclick = geriDon;
    };
    if (!eksik.length || !window.YZ) return ciziyor();
    // telefon yenilendiyse ya da yerel kayıt yoksa: sunucudan yalnız kendi cevaplarını iste
    var qs = []; K.forEach(function (k) { if (!sayiAl(k.m) && k.mq) qs.push(k.mq); if (!sayiAl(k.a) && k.aq) qs.push(k.aq); });
    ciz('karne-yuk:' + s.v, '<div class="et-orta"><h2>Karneniz hazırlanıyor…</h2></div>');
    YZ.get({ yz: 'ebenim', o: ctx.oyun(), pid: ctx.pid, q: qs.join(',') }).then(function (j) {
      if (j && j.ok) K.forEach(function (k) { [[k.m, k.mq], [k.a, k.aq]].forEach(function (p) { var v = j.c[String(p[1])]; if (v && !sayiAl(p[0])) try { yerelYaz(p[0], JSON.parse(v), true); } catch (e) {} }); });
    }).catch(function () {}).then(ciziyor);
  }
  /* ---------- kişisel ayna (yeni): hedefim ↔ geçtiğimiz hafta; genel puan yok, oran sınırsız; yalnız bu telefonda ---------- */
  function karne2Ciz(K, yerel) {
    var tumu = []; K.satir.forEach(function (r) { tumu = tumu.concat(r.i, r.g); });
    var eksik = tumu.filter(function (x) { return x.q && !sayiAl(x.id); });
    var dg = function (l, sec) { if (sec && sec.length) { var v = sayiAl(l[0].id); return v && typeof v.s === 'number' ? (sec.indexOf(v.s) >= 0 ? 'Evet' : 'Hayır') : null; }
      var r = 1; for (var i = 0; i < l.length; i++) { var x = sayiAl(l[i].id); if (!x || typeof x.n !== 'number') return null; r *= x.n; } return l.length ? Math.round(r * 10) / 10 : null; };
    var ciziyor = function () {
      var sat = '', res = [];
      K.satir.forEach(function (r) {
        var yz = r.is && r.is.length, h = dg(r.i, r.is), g = dg(r.g, r.gs), gv = sayiAl((r.g[0] || {}).id), yok = gv && (gv.h || gv.u);
        if (h == null && g == null && !yok) return;
        var o = !yz && h > 0 && g != null ? Math.round(100 * g / h) : null;
        sat += '<tr><td>' + esc(r.ad) + '</td><td class="h">' + (h == null ? '–' : esc(h)) + '</td><td class="g">' + (g != null ? esc(g) : yok ? '<span class="y">' + (gv.u ? 'uygulanamaz' : 'hatırlamıyorum') + '</span>' : '–') + '</td><td>' + (o == null ? '' : '%' + o) + '</td></tr>';
        res.push([r.ad, h == null ? '–' : String(h), g != null ? String(g) : yok ? '–' : '–']);
      });
      var html = '<div class="et-bolum" style="text-align:center">Yalnız sizin telefonunuzda</div><div class="et-vurgu">YAPACAĞIMI SÖYLEDİKLERİM<br>VE GERÇEKTE YAPTIKLARIM</div>' +
        (sat ? '<table class="et-karne"><tr><th>Aktivite</th><th>Hedefim</th><th>Geçen hafta</th><th>Oran</th></tr>' + sat + '</table>' : '<div class="et-not" style="text-align:center">Karşılaştırılacak cevabınız yok.</div>') +
        '<div class="et-not">Hedef: böyle bir fırsat için kendi belirlediğiniz. Genel puan yok; her aktivite kendi biriminde.</div>' +
        '<div class="et-vurgu" style="color:var(--alt)">Bu hedefleri sizin için başkası belirlemedi.<br>Siz belirlediniz.</div>' +
        '<div class="et-butonlar"><button class="ana" id="etResim">Resim olarak kaydet</button>' + (yerel ? '<button class="ikinci" id="etGeri">← Geri</button>' : '') + '</div><div class="et-resim" id="etResimYer"></div>';
      ekranAnahtar = 'karne:' + (yerel ? 'y' : '') + s.v; kok.innerHTML = html; ctx.goster('et'); scrollTo(0, 0);
      $('etResim').onclick = function () { resimYap('YAPACAĞIMI SÖYLEDİKLERİM VE GERÇEKTE YAPTIKLARIM', 'Hedefim / Geçen hafta', res, ['Aktivite', 'Hedefim', 'Geçen hafta'], 'Bu hedefleri sizin için başkası belirlemedi. Siz belirlediniz.', 'aynam'); };
      if (yerel) $('etGeri').onclick = geriDon;
    };
    if (!eksik.length || !window.YZ) return ciziyor();
    ciz('karne-yuk:' + s.v, '<div class="et-orta"><h2>Hazırlanıyor…</h2></div>');
    YZ.get({ yz: 'ebenim', o: ctx.oyun(), pid: ctx.pid, q: eksik.map(function (x) { return x.q; }).join(',') }).then(function (j) {
      if (j && j.ok) eksik.forEach(function (x) { var v = j.c[String(x.q)]; if (v) try { yerelYaz(x.id, JSON.parse(v), true); } catch (e) {} });
    }).catch(function () {}).then(ciziyor);
  }
  /* ---------- ayna (gerekli gördüklerim ↔ yaptıklarım): yalnız bu telefondaki cevaplardan ---------- */
  function ayna2Ciz(M) {
    var eksik = M.kaynak.concat([{ id: M.y, q: M.yq }]).filter(function (k) { return !sayiAl(k.id); });
    var ciziyor = function () {
      var sec = function (x) { var p = x.split(':'), v = sayiAl(p[0]); return !!(v && Array.isArray(v.s) && v.s.indexOf(+p[1]) >= 0); };
      var yv = sayiAl(M.y), yap = yv && Array.isArray(yv.s) ? yv.s : [], ger = 0, ikisi = 0, sat = '';
      M.sec.forEach(function (ad, i) {
        if ((M.haric || []).indexOf(i) >= 0 || !(M.esle[i] || []).length) return;
        var g = (M.esle[i] || []).some(sec), y = yap.indexOf(i) >= 0; if (g) ger++; if (g && y) ikisi++;
        if (g || y) sat += '<tr><td>' + esc(ad) + '</td><td style="text-align:center">' + (g ? '✓' : '') + '</td><td style="text-align:center;color:' + (y ? '#5fe0a8' : '#ff8a95') + '">' + (y ? '✓' : '✗') + '</td></tr>';
      });
      ekranAnahtar = 'ayna2:' + s.v;
      kok.innerHTML = '<div class="et-bolum" style="text-align:center">Yalnız sizin telefonunuzda</div><div class="et-vurgu">GEREKLİ GÖRDÜKLERİM<br>VE YAPTIKLARIM</div>' +
        '<div class="et-genel"><b>' + ikisi + ' / ' + ger + '</b><span>YAPILDI</span></div>' +
        '<div class="et-not" style="text-align:center">Gerekli gördüğünüz ' + ger + ' aktiviteden ' + ikisi + ' tanesini geçen hafta yaptınız.</div>' +
        (sat ? '<table class="et-karne"><tr><th>Aktivite</th><th style="text-align:center">Gerekli</th><th style="text-align:center">Yaptım</th></tr>' + sat + '</table>' : '') +
        '<div class="et-vurgu" style="color:var(--alt)">Bunları size kimse söylemedi.<br>Siz seçtiniz.</div>';
      ctx.goster('et'); scrollTo(0, 0);
    };
    if (!eksik.length || !window.YZ) return ciziyor();
    ciz('ayna2-yuk:' + s.v, '<div class="et-orta"><h2>Hazırlanıyor…</h2></div>');
    YZ.get({ yz: 'ebenim', o: ctx.oyun(), pid: ctx.pid, q: eksik.map(function (k) { return k.q; }).join(',') }).then(function (j) {
      if (j && j.ok) eksik.forEach(function (k) { var v = j.c[String(k.q)]; if (v) try { yerelYaz(k.id, JSON.parse(v), true); } catch (e) {} });
    }).catch(function () {}).then(ciziyor);
  }
  /* ---------- söz kartı ---------- */
  function kartCiz(M, yerel) {
    var bugun = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    var ic = '', hedefler = [];
    M.sorular.forEach(function (q) {
      var y = sayiAl(q.id); if (!y) return;
      if (q.tip === 'hedef' && y.g) { hedefler = y.g; ic += '<div class="m"><small>' + esc(q.kisa) + '</small><ul>' + y.g.map(function (g) { return '<li><b>' + esc(g.n) + ' ' + esc(g.a) + '</b> · ' + esc(g.gun) + ' ' + esc(g.saat) + '</li>'; }).join('') + '</ul></div>'; }
      else if (y.m && y.m[0]) ic += '<div class="m"><small>' + esc(q.kisa) + '</small><div>' + esc(y.m[0]) + '</div></div>';
      else if (Array.isArray(y.s) && q.secenekler) ic += '<div class="m"><small>' + esc(q.kisa) + '</small><ul>' + y.s.map(function (i) { var hd = y.hd && y.hd[i] != null && q.hb && q.hb[i] ? ' <span style="color:#DC1C2E;font-weight:800">· ' + esc(y.hd[i]) + ' ' + esc(q.hb[i]) + '</span>' : ''; return '<li><b>' + esc(q.secenekler[i]) + '</b>' + hd + '</li>'; }).join('') + '</ul></div>';
    });
    var soz = M.metin || 'Bu sözü kendime verdim.', hedefliVar = M.sorular.some(function (q) { var y = sayiAl(q.id); return y && Array.isArray(y.s) && y.s.length; });
    if (!ic) ic = '<div class="m"><div>Bu bölümde cevap vermediniz.</div></div>';
    var html = '<div id="etKart"><h2>KENDİME VERDİĞİM SÖZ</h2><div class="tar">' + bugun + ' · RE/MAX Doğuş</div>' + ic + '<div class="imza" style="white-space:pre-line;font-size:14.5px;color:#050A30;font-weight:700">' + esc(soz) + '</div></div>' +
      '<div class="et-butonlar"><button class="ana" id="etResim">Kartımı resim olarak kaydet</button>' + (hedefler.length ? '<button class="ikinci" id="etTakvim">Hedeflerimi takvimime ekle</button>' : '') +
      (hedefliVar && !hedefler.length ? '<button class="ikinci" id="etTakip">1 hafta ve 30 gün sonra hatırlat (takvim)</button>' : '') +
      '<button class="ikinci" id="etPdf">PDF olarak kaydet / yazdır</button>' + (yerel ? '<button class="ikinci" id="etGeri">← Geri</button>' : '') + '</div><div class="et-resim" id="etResimYer"></div>';
    ekranAnahtar = 'kart:' + (yerel ? 'y' : '') + s.v; kok.innerHTML = html; ctx.goster('et'); scrollTo(0, 0);
    $('etResim').onclick = function () {
      var sat = []; M.sorular.forEach(function (q) { var y = sayiAl(q.id); if (!y) return;
        if (y.g) y.g.forEach(function (g, i) { sat.push([i ? '' : q.kisa, g.n + ' ' + g.a + ' · ' + g.gun + ' ' + g.saat]); });
        else if (y.m && y.m[0]) sat.push([q.kisa, y.m[0]]);
        else if (Array.isArray(y.s) && q.secenekler) y.s.forEach(function (i, j) { sat.push([j ? '' : q.kisa, q.secenekler[i] + (y.hd && y.hd[i] != null && q.hb && q.hb[i] ? ' · ' + y.hd[i] + ' ' + q.hb[i] : '')]); }); });
      resimYap('KENDİME VERDİĞİM SÖZ', bugun + ' · RE/MAX Doğuş', sat, null, soz.replace(/\n/g, ' '), 'soz-kartim');
    };
    $('etPdf').onclick = function () { print(); };
    if ($('etTakvim')) $('etTakvim').onclick = function () { takvim(hedefler); };
    if ($('etTakip')) $('etTakip').onclick = function () { takip(M); };
    if (yerel) $('etGeri').onclick = geriDon;
  }
  function takvim(l) { // .ics: her hedef önümüzdeki 7 gün içinde seçilen gün ve saatte, 1 saat
    var p2 = function (n) { return ('0' + n).slice(-2); }, f = function (d) { return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + 'T' + p2(d.getHours()) + p2(d.getMinutes()) + '00'; };
    var ev = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RE/MAX Dogus//Arena//TR', 'CALSCALE:GREGORIAN'];
    l.forEach(function (g, i) {
      var sa = String(g.saat).split(':'), d = new Date(); d.setHours(+sa[0] || 9, +sa[1] || 0, 0, 0);
      var gi = GUNLER.indexOf(g.gun), her = gi === 7;
      if (!her) { var bug = (d.getDay() + 6) % 7, ek = (gi - bug + 7) % 7; if (ek === 0 && d < new Date()) ek = 7; d.setDate(d.getDate() + ek); } else if (d < new Date()) d.setDate(d.getDate() + 1);
      var e = new Date(d.getTime() + 3600e3);
      ev.push('BEGIN:VEVENT', 'UID:arena-' + Date.now() + '-' + i + '@dogusportal.com', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DTEND:' + f(e),
        'SUMMARY:' + (g.n + ' ' + g.a).replace(/[,;\\]/g, ' '), 'DESCRIPTION:Kendime verdiğim söz (RE/MAX Doğuş)'); if (her) ev.push('RRULE:FREQ=DAILY;COUNT=7');
      ev.push('BEGIN:VALARM', 'TRIGGER:-PT15M', 'ACTION:DISPLAY', 'DESCRIPTION:Hedef', 'END:VALARM', 'END:VEVENT');
    });
    ev.push('END:VCALENDAR');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ev.join('\r\n')], { type: 'text/calendar' })); a.download = 'hedeflerim.ics'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000);
  }
  function takip(M) { // açık onayla (düğmeye basan): 7 ve 30 gün sonra telefon takviminde hatırlatma; sunucuya hiçbir şey gitmez
    var l = []; M.sorular.forEach(function (q) { var y = sayiAl(q.id); if (y && Array.isArray(y.s) && q.secenekler) y.s.forEach(function (i) { l.push(q.secenekler[i] + (y.hd && y.hd[i] != null && q.hb && q.hb[i] ? ': ' + y.hd[i] + ' ' + q.hb[i] : '')); }); });
    var p2 = function (n) { return ('0' + n).slice(-2); }, f = function (d) { return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + 'T' + p2(d.getHours()) + p2(d.getMinutes()) + '00'; };
    var ev = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RE/MAX Dogus//Arena//TR', 'CALSCALE:GREGORIAN'], ac = l.join(' / ').replace(/[,;\\]/g, ' ');
    [[7, 'Bir hafta oldu'], [30, '30 gün oldu']].forEach(function (x, i) {
      var d = new Date(); d.setDate(d.getDate() + x[0]); d.setHours(9, 0, 0, 0); var e = new Date(d.getTime() + 1800e3);
      ev.push('BEGIN:VEVENT', 'UID:arena-takip-' + Date.now() + '-' + i + '@dogusportal.com', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(d), 'DTEND:' + f(e),
        'SUMMARY:Kendime verdiğim söz: ' + x[1], 'DESCRIPTION:' + ac + ' — Hedeflerime ne kadar sahip çıktım?', 'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Söz', 'END:VALARM', 'END:VEVENT');
    });
    ev.push('END:VCALENDAR');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ev.join('\r\n')], { type: 'text/calendar' })); a.download = 'soz-takip.ics'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000);
  }
  // Basit tuval: başlık, alt başlık, satırlar, dipnot → PNG (uzun basınca kaydedilir, indirme bağlantısı da var)
  function resimYap(bas, alt, satirlar, sutunlar, dip, ad) {
    var W = 1080, P = 70, cv = document.createElement('canvas'), c = cv.getContext('2d'), F = 'Inter Tight, system-ui, sans-serif';
    var sar = function (t, w, font) { c.font = font; var k = String(t).split(' '), l = [], s0 = ''; k.forEach(function (x) { var d = s0 ? s0 + ' ' + x : x; if (c.measureText(d).width > w && s0) { l.push(s0); s0 = x; } else s0 = d; }); if (s0) l.push(s0); return l; };
    var plan = function (ciz) {
      var y = P + 40;
      if (ciz) { c.fillStyle = '#050A30'; c.fillRect(0, 0, W, cv.height); c.fillStyle = '#DC1C2E'; c.fillRect(0, 0, W, 14); }
      sar(bas, W - 2 * P, '800 50px ' + F).forEach(function (l) { if (ciz) { c.fillStyle = '#fff'; c.font = '800 50px ' + F; c.fillText(l, P, y); } y += 62; });
      if (ciz) { c.fillStyle = '#E9C27A'; c.font = '600 32px ' + F; c.fillText(alt, P, y); } y += 60;
      satirlar.forEach(function (r) {
        if (sutunlar) { if (ciz) { c.font = '500 30px ' + F; c.fillStyle = '#fff'; c.fillText(r[0], P, y); c.textAlign = 'right'; c.fillStyle = '#8fa6ff'; c.font = '800 30px ' + F; c.fillText(r[1], W - P - 200, y); c.fillStyle = '#F08A24'; c.fillText(r[2], W - P, y); c.textAlign = 'left'; c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(P, y + 16, W - 2 * P, 2); } y += 54; return; }
        if (r[0]) { if (ciz) { c.fillStyle = '#E9C27A'; c.font = '800 24px ' + F; c.fillText(String(r[0]).toLocaleUpperCase('tr'), P, y); } y += 38; }
        sar(r[1], W - 2 * P, '500 34px ' + F).forEach(function (l) { if (ciz) { c.fillStyle = '#fff'; c.font = '500 34px ' + F; c.fillText(l, P, y); } y += 46; }); y += 18;
      });
      y += 20; sar(dip, W - 2 * P, '700 32px ' + F).forEach(function (l) { if (ciz) { c.fillStyle = '#fff'; c.font = '700 32px ' + F; c.fillText(l, P, y); } y += 44; });
      if (ciz) { c.fillStyle = 'rgba(255,255,255,.5)'; c.font = '700 24px ' + F; c.fillText('RE/MAX DOĞUŞ', P, y + 40); }
      return y + 90;
    };
    cv.width = W; cv.height = 400; cv.height = plan(false); plan(true);
    var url = cv.toDataURL('image/png');
    $('etResimYer').innerHTML = '<div class="et-not" style="text-align:center;margin:6px 0">Resmi kaydetmek için üzerine uzun basın.</div><img alt="" src="' + url + '"><a class="ana" style="display:block;text-align:center;margin-top:8px;color:#fff" download="' + ad + '.png" href="' + url + '">İndir</a>';
    $('etResimYer').scrollIntoView({ behavior: 'smooth' });
  }
  var ozel = null; // final/bitiş ekranında açılan karne/kart: durum değişene kadar ekranda kalır
  function geriDon() { ozel = null; ekranAnahtar = ''; isle({ s: s }, ctx); }
  function sonButonlar() {
    var k = meta('K'), m = meta('S'), h = '';
    if (k) h += '<button class="ikinci" id="etKarneAc">Karnemi göster</button>';
    if (m) h += '<button class="ikinci" id="etKartAc">Söz kartımı göster</button>';
    return h ? '<div class="et-butonlar" style="width:100%">' + h + '</div>' : '';
  }
  function sonBagla() {
    if ($('etKarneAc')) $('etKarneAc').onclick = function () { ozel = s.v; var K = meta('K'); (K.yeni ? karne2Ciz : karneCiz)(K, true); };
    if ($('etKartAc')) $('etKartAc').onclick = function () { ozel = s.v; kartCiz(meta('S'), true); };
  }

  /* ---------- ana akış ---------- */
  function isle(j, c) {
    ctx = c; s = j.s; kur();
    if (ozel != null && ozel === s.v) return; if (ozel != null) { ozel = null; ekranAnahtar = ''; }
    document.body.classList.remove('tema-enerjik', 'tema-ciddi', 'tema-guclu'); document.body.classList.add('tema-' + (s.tema || 'enerjik')); document.body.classList.toggle('et-gm', !!s.gm);
    if (!ctx.kayitli()) return giris();
    if (s.f === 'lobi') return ciz('lobi', '<div class="et-orta"><div class="et-ikon">✓</div><h2>Katıldınız</h2><p>Gözünüz ana ekranda olsun. Sorular geldiğinde burada cevaplayacaksınız.</p></div>');
    if (s.f === 'bolum') return ciz('bolum:' + s.v, '<div class="et-orta"><div class="et-bolum">' + esc(s.bno ? s.bno + '. bölüm' : '') + '</div><h1>' + esc(s.bad) + '</h1>' + (s.giris ? '<p>' + esc(s.giris) + '</p>' : '') + '</div>');
    if (s.f === 'soru') return soruCiz();
    if (s.f === 'duraklat') return ciz('duraklat', '<div class="et-orta"><div class="et-ikon">⏸</div><h2>Kısa bir ara</h2><p>Birazdan devam ediyoruz.</p></div>');
    if (s.f === 'karne') { meta('K', s.karne); if (ekranAnahtar.indexOf('karne') !== 0 || ekranAnahtar.indexOf(':' + s.v) < 0) (s.karne.yeni ? karne2Ciz : karneCiz)(s.karne); return; }
    if (s.f === 'ayna2') { if (ekranAnahtar !== 'ayna2:' + s.v) ayna2Ciz(s.ayna); return; }
    if (s.f === 'kart') { meta('S', s.kart); if (ekranAnahtar !== 'kart:' + s.v) kartCiz(s.kart); return; }
    if (s.f === 'final') return ciz('final:' + s.v, '<div class="et-orta"><div class="et-final">' + esc(s.metin || '') + '</div>' + sonButonlar() + '</div>', sonBagla);
    if (s.f === 'bitti') return ciz('bitti', '<div class="et-orta"><div class="et-ikon">🙏</div><h2>Teşekkürler</h2><p>Katıldığınız için teşekkür ederiz.</p>' + sonButonlar() + '</div>', sonBagla);
    // sonuc, ara: ana ekrana bakılır
    var yer = s.soru ? yerelAl(s.soru.id) : null;
    return ciz('ekran:' + s.v, '<div class="et-orta"><div class="et-ikon">' + (s.video ? '🎬' : '👀') + '</div><h2>' + (s.f === 'sonuc' ? 'Sonuçlar ana ekranda' : s.video ? 'Video ana ekranda' : 'Ana ekrana bakın') + '</h2>' +
      (s.f === 'sonuc' ? '<p>' + (yer && yer.g ? 'Cevabınız alındı.' : yer ? 'Cevabınız gönderilemeden soru kapandı.' : 'Bu soruya cevap vermediniz.') + '</p>' : '') + '</div>');
  }
  window.ARENA_ET = { isle: isle, sifirla: function () { ekranAnahtar = ''; } };
})();
