/* Ofis TV'leri: hangi ekran gösterilecek? (Ekranlar uygulamasındaki "Açılınca" seçimi)
   data-ben="yon" → /tv yönlendirir; "skorbord" / "nobet" → sayfa 3 dk'da bir sorar, seçim değişince geçer. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbzWtvlQxgUzeFeVWc2EeKqEqaySI7ynUluRkQHqgF6WfHbUKpyD93KMwOKxisocHPm6/exec?ne=tvSayfa';
  // Umut 27.12.2026: "TV'de önceki skorbord açsın, yenisine 1 Ocak'ta başlayacağız".
  // 1 Ocak 2027 00:00 (İstanbul) öncesi eski ekran, sonrası yeni ekran; açık kalan TV en geç 3 dk içinde kendiliğinden geçer.
  var YENI_BASLA = Date.UTC(2026, 11, 31, 21, 0, 0);
  function yol(s) {
    if (s === 'nobet') return '/tv-nobet.html';
    if (s === 'skorbord') return Date.now() < YENI_BASLA ? '/danisman-skorbord-tv-eski.html' : '/ofis-tv.html';
    return '';
  }
  var ben = (document.currentScript && document.currentScript.getAttribute('data-ben')) || '';
  // 19.12.2026 müzik: ses sistemine bağlı TV (65") ekranlar uygulamasından /tv?muzik=1 ile açılır; bu TV hatırlanır
  try {
    if (/[?&]muzik=1/.test(location.search)) localStorage.setItem('tvMuzik', '1');
    if (/[?&]muzik=0/.test(location.search)) localStorage.removeItem('tvMuzik');
  } catch (e) {}
  var sonMuzik = '', MUZIK_YEDEK = 'PLSdELEAUVQ3E';   // 19.12: sunucu geç cevap verirse Umut'un "Doğuş" listesi
  function sor() {
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, 6000);
    return fetch(API + '&t=' + Date.now(), ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (d) { if (d && d.muzik) sonMuzik = String(d.muzik); return d && yol(d.sayfa) ? d.sayfa : null; })
      .catch(function () { return null; });
  }
  function git(s) { try { localStorage.setItem('tvEkran', '1'); } catch (e) {} location.replace(yol(s)); }
  if (ben === 'yon') {
    var bitti = false;
    sor().then(function (s) { if (!bitti) { bitti = true; git(s || 'skorbord'); } });
    setTimeout(function () { if (!bitti) { bitti = true; git('skorbord'); } }, 7000);
    return;
  }
  var tv = ben === 'nobet';
  // Samsung (Tizen) TV tarayıcısı: adres doğrudan yazılmış olsa da TV ekranı say
  if (/Tizen|SMART-TV|SmartTV/i.test(navigator.userAgent || '')) {
    tv = true;
    try { localStorage.setItem('tvEkran', '1'); } catch (e) {}
  }
  try { tv = tv || localStorage.getItem('tvEkran') === '1'; } catch (e) {}
  if (!tv) return;   // telefondan/bilgisayardan açılan skorbord yönlendirilmez
  // 65" kilidi: skorbord ekranda açıkken "buradayım" der; gelmezse sabah zamanlayıcısı skorbordu geri açar
  var NABIZ = 'https://script.google.com/macros/s/AKfycbwV7xwHBZ6Dxeh9EqR1W7aX5qReRWUIG5sB47X_P0163exL40qt2875NZ2v2WTtYo2h/exec?nabiz=1';
  function nabiz() {
    if (ben !== 'skorbord' || document.hidden) return;
    var ek = '';
    try {   // tam ekran mı? (TV tarayıcısının çubukları görünürse sayfa ekrandan kısa kalır)
      var fs = document.fullscreenElement || document.webkitFullscreenElement ? 1 : 0;
      ek = '&iw=' + window.innerWidth + '&ih=' + window.innerHeight + '&oh=' + window.outerHeight +
        '&sw=' + screen.width + '&sh=' + screen.height + '&ah=' + screen.availHeight + '&fs=' + fs;
    } catch (e) {}
    try { (new Image()).src = NABIZ + ek + '&t=' + Date.now(); } catch (e) {}
  }
  setTimeout(nabiz, 2000);
  setInterval(nabiz, 30 * 1000);
  document.addEventListener('visibilitychange', nabiz);
  // tam ekran açılıp kapanınca hemen bildir
  window.addEventListener('resize', function () { setTimeout(nabiz, 1500); });
  document.addEventListener('fullscreenchange', function () { setTimeout(nabiz, 500); });
  document.addEventListener('webkitfullscreenchange', function () { setTimeout(nabiz, 500); });
  function kontrol() { sor().then(function (s) {
    if (!s && ben === 'skorbord') s = ben;   // sunucu cevap vermese de 1 Ocak geçişi olsun
    if (s && (s !== ben || location.pathname !== yol(s))) git(s);
    muzikBaslat();
  }); }
  setTimeout(kontrol, 3000);
  // 19.12: liste bilgisi 6 sn'de gelmediyse müzik yedek listeyle başlar (sunucuyu beklemez)
  setTimeout(function () { if (!sonMuzik) sonMuzik = MUZIK_YEDEK; muzikBaslat(); }, 6000);

  /* ===== Skorbord açıkken YouTube Müzik listesi (19.12.2026, Umut: "müzik TV ile aynı anda, ekranda skorbord") =====
     TV aynı anda tek uygulama çalıştırır; müzik bu yüzden skorbord sayfasının içindeki küçük oynatıcıdan çalar,
     ses TV'den HDMI ile ses sistemine gider. Tarayıcı sesli başlatmayı engellerse sessiz başlar; ekranlar uygulaması
     kumandadan "OK" gönderir (ya da biri kumandada OK'ye basar), ses o an açılır. Liste sunucudan gelir (MUZIK_LISTE). */
  var muzikVar = false;
  try { muzikVar = ben === 'skorbord' && localStorage.getItem('tvMuzik') === '1'; } catch (e) {}
  var oynatici = null, muzikKuruldu = false;
  // 22.12: kutlama efekti sırasında müzik kısılır (ofis-tv.html sesCal), sonra geri açılır
  window.tvMuzikSes = function (s) { try { if (oynatici && oynatici.setVolume) oynatici.setVolume(s); } catch (e) {} };
  var muzikSira = null, muzikAdim = 0, muzikSonVid = '';
  function muzikSonraki(o) { try {
    if (!muzikSira || !muzikSira.length) { o.nextVideo(); return; }
    muzikAdim = (muzikAdim + 1) % muzikSira.length; o.playVideoAt(muzikSira[muzikAdim]);
  } catch (x) {} }
  function muzikBaslat() {
    if (!muzikVar || muzikKuruldu || !/^[A-Za-z0-9_-]{10,}$/.test(sonMuzik)) return;
    muzikKuruldu = true;
    var kutu = document.createElement('div');
    kutu.style.cssText = 'position:fixed;right:12px;bottom:12px;width:200px;height:113px;z-index:-1;opacity:0;pointer-events:none;overflow:hidden';
    var yer = document.createElement('div'); yer.id = 'tvMuzikOynatici'; kutu.appendChild(yer); document.body.appendChild(kutu);
    var sira = 0;
    try { sira = Number(localStorage.getItem('tvMuzikSira') || 0) || 0; } catch (e) {}
    window.onYouTubeIframeAPIReady = function () {
      oynatici = new YT.Player('tvMuzikOynatici', {
        width: 200, height: 113,
        playerVars: { listType: 'playlist', list: sonMuzik, index: sira, autoplay: 1, controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: function (e) {
            try { e.target.unMute(); e.target.setVolume(100); e.target.playVideo(); } catch (x) {}
            // 19.12 Umut: "karışık çalmıyor". YouTube'un kendi karıştırması liste geç yüklenince devreye girmiyordu.
            // Sıra artık bizde: liste yüklenene kadar beklenir (en çok 20 sn), rastgele sıra kurulur, her şarkı bitince
            // sıradaki rastgele şarkıya geçilir. Albüm/derleme gibi uzun videolarda (20 dk+) rastgele bir yerden başlanır.
            var bekle = 0, kur = function () { try {
              var pl = e.target.getPlaylist();
              if (!pl || !pl.length) { if (++bekle < 20) setTimeout(kur, 1000); return; }
              muzikSira = pl.map(function (_, i) { return i; });
              for (var i = muzikSira.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = muzikSira[i]; muzikSira[i] = muzikSira[j]; muzikSira[j] = t; }
              muzikAdim = 0; e.target.playVideoAt(muzikSira[0]);
            } catch (x) {} };
            setTimeout(kur, 1000);
            // 4 sn içinde çalmadıysa: tarayıcı sesli başlatmaya izin vermedi → sessiz çal, ilk tuşta ses aç
            setTimeout(function () { try { if (e.target.getPlayerState() !== 1 || e.target.isMuted()) { e.target.mute(); e.target.playVideo(); notGoster(); } } catch (x) {} }, 4000);
          },
          onError: function (e) { muzikSonraki(e.target); },   // gömülmeye kapalı şarkıyı atla
          onStateChange: function (e) { try {
            if (e.data === 0) { muzikSonraki(e.target); return; }   // bitti → rastgele sıradaki
            if (e.data === 1) {
              var vid = (e.target.getVideoData() || {}).video_id, d = e.target.getDuration();
              if (vid && vid !== muzikSonVid) {   // yeni video başladı: uzun albüm videosunda rastgele yerden başla
                // YouTube listede kendiliğinden bir sonrakine geçtiyse (bizim sıramız değilse) rastgele sıradakine düzelt
                if (muzikSira && e.target.getPlaylistIndex() !== muzikSira[muzikAdim]) { muzikSonraki(e.target); return; }
                muzikSonVid = vid;
                if (d > 1200) e.target.seekTo(Math.floor(Math.random() * (d - 600)), true);
              }
            }
          } catch (x) {} }
        }
      });
    };
    var sc = document.createElement('script'); sc.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(sc);
    // Ses engellendiyse köşede küçük not (yalnız o durumda); ilk tuşta kaybolur
    var not = null;
    function notGoster() {
      if (not) return;
      not = document.createElement('div');
      not.textContent = '♪ Müzik için kumandada OK';
      not.style.cssText = 'position:fixed;right:1.5vw;bottom:1.5vh;z-index:9999;padding:.6vh 1.2vw;border-radius:1vh;background:rgba(0,0,0,.55);color:#fff;font:600 1.8vh Inter,sans-serif;pointer-events:none';
      document.body.appendChild(not);
    }
    var sesAc = function () { try { if (oynatici && oynatici.unMute) { oynatici.unMute(); oynatici.setVolume(100); oynatici.playVideo(); } if (not) { not.remove(); not = null; } } catch (x) {} };
    document.addEventListener('keydown', sesAc, true);
    document.addEventListener('click', sesAc, true);
    document.addEventListener('pointerdown', sesAc, true);
  }
  setInterval(kontrol, 3 * 60 * 1000);
})();
