/* Açık kalan ekranlar (TV, telefon, bilgisayar): sayfanın yeni sürümü yayınlanınca kendiliğinden yenilenir.
   3 dk'da bir sayfanın kendisini önbelleksiz indirir, ilk açılıştaki hâliyle karşılaştırır; değiştiyse yeniden yükler.
   Veri dosyaları (data/*.json) değişince yenilemez, yalnız sayfa kodu değişince. */
(function () {
  var ilk = null, yol = location.pathname;
  function iz(s) { var h = 0; for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) | 0; } return s.length + ':' + h; }
  function bak() {
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, 15000);
    fetch(yol + '?surum=' + Date.now(), { cache: 'no-store', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.ok ? r.text() : null; })
      .then(function (t) {
        if (!t || t.length < 500) return;
        var k = iz(t);
        if (ilk === null) { ilk = k; return; }
        if (k !== ilk) {   // önbellekteki eski sayfa gelmesin diye adrese sürüm eklenir
          var q = location.search.replace(/([?&])surum=\d+&?/, '$1').replace(/[?&]$/, '');
          location.replace(yol + (q ? q + '&' : '?') + 'surum=' + Date.now() + location.hash);
        }
      })
      .catch(function () {});
  }
  setTimeout(bak, 5000);
  setInterval(bak, 3 * 60 * 1000);
})();
