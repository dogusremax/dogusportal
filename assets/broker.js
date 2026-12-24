/* RE/MAX Doğuş — broker PIN doğrulama (24.12.2026: sunucuda).
   Burada PIN de izi de YOK. PIN, kapanis-matbu sunucusuna sorulur; yalnız kim olduğu döner. */
(function(){
  var SUNUCU = 'https://script.google.com/macros/s/AKfycby3N2cq5LI99_UgjzlxIjZr7looJz88Rft-BJ9E5ZgP9-ZmUEmoXARoIm717JAmTGuD/exec';
  /* Bu cihazda daha önce doğrulanan PIN 12 saat boyunca beklemeden açılır; arka planda yine sorulur */
  var ONAY = 'dogusBrokerOnay', ONAY_MS = 12 * 36e5;
  function onayOku(pin){
    try { var o = JSON.parse(localStorage.getItem(ONAY) || 'null'); return (o && o.kim && pin === brokerPinAl()) ? o : null; } catch(e){ return null; }
  }
  function sor(pin){
    return fetch(SUNUCU, { method:'POST', redirect:'follow', body:new URLSearchParams({ action:'brokerKim', pin:pin }) })
      .then(function(r){ return r.json(); })
      .then(function(j){
        var kim = j && j.ok && (j.kim === 'umut' || j.kim === 'makbule') ? j.kim : null;
        if (kim) { pinKaydet(pin, ADLAR[kim]); try { localStorage.setItem(ONAY, JSON.stringify({ kim:kim, t:Date.now() })); } catch(e){} }
        else if (j && j.error === 'pin' && pin === brokerPinAl()) brokerCikis();
        return kim;
      });
  }
  /* PIN hangi brokera ait: 'umut' / 'makbule' ya da null */
  window.brokerKim = function(pin){
    pin = String(pin||'').trim();
    if (!/^\d{4,6}$/.test(pin)) return Promise.resolve(null);
    var o = onayOku(pin);
    if (o && Date.now() - o.t < ONAY_MS) { if (Date.now() - o.t > 6e5) sor(pin).catch(function(){}); return Promise.resolve(o.kim); }
    return sor(pin).catch(function(){ return o ? o.kim : null; });   // internet yoksa bu cihazda daha önce doğrulanmış olan geçer
  };
  window.brokerDogrula = function(pin){ return brokerKim(pin).then(function(k){ return !!k; }); };
  /* Tek giriş: broker PIN'i bir kez doğrulanınca bu cihazda hatırlanır, uygulamalar bir daha sormaz.
     Portaldaki "Broker modundan çık" brokerCikis() ile siler. */
  var ADLAR = { umut:'Umut Tokkuş', makbule:'Makbule Tokkuş' };
  function pinKaydet(pin, ad){ try { localStorage.setItem('dogusBrokerPin', String(pin).trim()); localStorage.setItem('dogusBrokerAd', ad); } catch(e){} }
  window.brokerPinAl = function(){ try { return localStorage.getItem('dogusBrokerPin') || ''; } catch(e){ return ''; } };
  window.brokerAdAl = function(){ try { return localStorage.getItem('dogusBrokerAd') || ''; } catch(e){ return ''; } };
  window.brokerCikis = function(){ try { localStorage.removeItem('dogusBrokerPin'); localStorage.removeItem('dogusBrokerAd'); localStorage.removeItem('dogusBrokerOnay'); } catch(e){} };
  /* Sayfa kapısı: ?k=PIN ile gelindiyse doğrula, adres çubuğundan PIN'i sil */
  window.brokerKapi = function(){
    if (sessionStorage.getItem('perfAuth') === 'ok') return true;
    var q = new URLSearchParams(location.search), k = q.get('k');
    document.documentElement.style.visibility = 'hidden';
    q.delete('k');
    var temiz = location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash;
    /* PIN linkte yoksa ya da yanlışsa sor (e-postadaki linkler PIN taşımaz) */
    var sor = function(){
      var p = window.prompt('Broker PIN');
      if (!p) { location.href = 'https://dogusportal.com'; return; }
      brokerDogrula(p).then(function(ok){
        if (!ok) { alert('Yanlış PIN'); sor(); return; }
        sessionStorage.setItem('perfAuth', 'ok');
        location.replace(temiz);
      });
    };
    var kayitli = brokerPinAl();
    (k ? brokerDogrula(k) : kayitli ? brokerDogrula(kayitli) : Promise.resolve(false)).then(function(ok){
      if (!ok) { if (!k && kayitli) brokerCikis(); setTimeout(sor, 0); return; }
      sessionStorage.setItem('perfAuth', 'ok');
      location.replace(temiz);
    });
    throw new Error('auth');
  };
})();
