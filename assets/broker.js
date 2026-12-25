/* RE/MAX Doğuş — sayfaların ortak girişi.
   25.12.2026 (Umut "tek şifre, tek uygulama, güvenli"): Doğuş Cep'e girmiş kişi hiçbir sayfada yeniden PIN yazmaz; sayfa sunucuya PIN yerine
   'cep:<oturum anahtarı>' yollar (apps-script CepAnahtar.js / CepOturum.js doğrular). PIN bu cihazda KALICI SAKLANMAZ: Cep oturumu yoksa
   yazılan PIN yalnız açık sekmede (sessionStorage) durur. Eskiden kaydedilmiş PIN'ler sayfa açılınca silinir.
   Burada PIN de izi de YOK; yöneticinin kim olduğu kapanis-matbu sunucusuna sorulur. */
(function(){
  var SUNUCU = 'https://script.google.com/macros/s/AKfycby3N2cq5LI99_UgjzlxIjZr7looJz88Rft-BJ9E5ZgP9-ZmUEmoXARoIm717JAmTGuD/exec';
  function al(d, k){ try { return d.getItem(k) || ''; } catch(e){ return ''; } }
  function yaz(d, k, v){ try { if (v === null) d.removeItem(k); else d.setItem(k, v); } catch(e){} }
  var L = window.localStorage, T = window.sessionStorage;
  /* Eski sürümlerin kaydettiği PIN'ler (cep/kabuk.js aynı listeyi temizler) */
  ['dogusBrokerPin','dogusBrokerOnay','skorbordPin','kiraPin','fsbo_pin','oda_pin','kb_pin','portfoyPin','pd_pin','ua_pin','destek_pin','ilan_pin','sk_pin','hm_pin'].forEach(function(k){ yaz(L, k, null); });

  function cepO(){ try { var o = JSON.parse(L.getItem('cep_oturum_v1')); return o && o.token && o.id && o.exp > Date.now() ? o : null; } catch(e){ return null; } }
  function kuyruk(o){ return o.token.slice(-12); }
  /* Doğuş Cep oturumunun giriş anahtarı ya da '' */
  window.cepAnahtar = function(){ var o = cepO(); return o ? 'cep:' + o.token : ''; };
  window.pinUygun = function(p){ p = String(p||'').trim(); return /^\d{4,6}$/.test(p) || p.indexOf('cep:') === 0; };
  /* Sayfanın girişi: Cep oturumu, yoksa bu sekmede yazılmış PIN. Sunucu Cep oturumunu bu sayfada kabul etmediyse (girisUnut) tekrar denenmez */
  window.girisAnahtari = function(k){ var o = cepO(); return o && al(T, 'red_' + k) !== kuyruk(o) ? 'cep:' + o.token : al(T, k); };
  window.girisSakla = function(k, p){ p = String(p||'').trim(); if (p && p.indexOf('cep:') !== 0) yaz(T, k, p); };
  window.girisUnut = function(k){ var o = cepO(); yaz(T, k, null); if (o) yaz(T, 'red_' + k, kuyruk(o)); };

  /* ---- Yönetici (broker) girişi ---- */
  var B = 'dogusBrokerPin', ONAY = 'dogusBrokerOnay', ONAY_MS = 12 * 36e5;
  var ADLAR = { umut:'Umut Tokkuş', makbule:'Makbule Tokkuş' };
  function yonetici(){ var o = cepO(); return o && o.isAdmin && ADLAR[o.id] && al(T, 'red_' + B) !== kuyruk(o) ? o : null; }
  function onayOku(pin){ try { var o = JSON.parse(T.getItem(ONAY) || 'null'); return o && o.kim && pin === al(T, B) ? o : null; } catch(e){ return null; } }
  function sor(pin){
    return fetch(SUNUCU, { method:'POST', redirect:'follow', body:new URLSearchParams({ action:'brokerKim', pin:pin }) })
      .then(function(r){ return r.json(); })
      .then(function(j){
        var kim = j && j.ok && ADLAR[j.kim] ? j.kim : null;
        if (kim) { girisSakla(B, pin); yaz(T, 'dogusBrokerAd', ADLAR[kim]); if (pin.indexOf('cep:') !== 0) yaz(T, ONAY, JSON.stringify({ kim:kim, t:Date.now() })); }
        else if (j && j.error === 'pin' && pin === brokerPinAl()) brokerCikis();
        return kim;
      });
  }
  /* PIN ya da Cep anahtarı hangi yöneticiye ait: 'umut' / 'makbule' ya da null */
  var cepSoruldu = 0;
  window.brokerKim = function(pin){
    pin = String(pin||'').trim();
    if (!pinUygun(pin)) return Promise.resolve(null);
    var c = cepO();
    if (c && pin === 'cep:' + c.token) {   // kendi oturumu: beklemeden açılır, sunucuya arkadan sorulur (verinin kendisi zaten sunucuda korunur)
      if (!c.isAdmin || !ADLAR[c.id]) return Promise.resolve(null);
      if (Date.now() - cepSoruldu > 6e5) { cepSoruldu = Date.now(); sor(pin).catch(function(){ cepSoruldu = 0; }); }
      return Promise.resolve(c.id);
    }
    var o = onayOku(pin);
    if (o && Date.now() - o.t < ONAY_MS) { if (Date.now() - o.t > 6e5) sor(pin).catch(function(){}); return Promise.resolve(o.kim); }
    return sor(pin).catch(function(){ return o ? o.kim : null; });   // internet yoksa bu sekmede daha önce doğrulanmış olan geçer
  };
  window.brokerDogrula = function(pin){ return brokerKim(pin).then(function(k){ return !!k; }); };
  window.brokerPinAl = function(){ var o = yonetici(); return o ? 'cep:' + o.token : al(T, B); };
  window.brokerAdAl = function(){ var o = yonetici(); return o ? ADLAR[o.id] : al(T, 'dogusBrokerAd'); };
  window.brokerCikis = function(){ girisUnut(B); yaz(T, 'dogusBrokerAd', null); yaz(T, ONAY, null); yaz(L, 'dogusBrokerAd', null); };
  /* Sayfa kapısı: ?k=PIN ile gelindiyse doğrula, adres çubuğundan PIN'i sil */
  window.brokerKapi = function(){
    if (sessionStorage.getItem('perfAuth') === 'ok' && brokerPinAl()) return true;
    var q = new URLSearchParams(location.search), k = q.get('k');
    if (!k && yonetici()) { sessionStorage.setItem('perfAuth', 'ok'); return true; }   // Cep'e girmiş yönetici: sayfa yeniden yüklenmeden açılır
    document.documentElement.style.visibility = 'hidden';
    q.delete('k');
    var temiz = location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash;
    /* PIN linkte yoksa ya da yanlışsa sor (e-postadaki linkler PIN taşımaz) */
    var pinSor = function(){
      var p = window.prompt('Broker PIN');
      if (!p) { location.href = 'https://dogusportal.com'; return; }
      brokerDogrula(p).then(function(ok){
        if (!ok) { alert('Yanlış PIN'); pinSor(); return; }
        sessionStorage.setItem('perfAuth', 'ok');
        location.replace(temiz);
      });
    };
    var kayitli = brokerPinAl();
    (k ? brokerDogrula(k) : kayitli ? brokerDogrula(kayitli) : Promise.resolve(false)).then(function(ok){
      if (!ok) { if (!k && kayitli) brokerCikis(); setTimeout(pinSor, 0); return; }
      sessionStorage.setItem('perfAuth', 'ok');
      location.replace(temiz);
    });
    throw new Error('auth');
  };
})();
