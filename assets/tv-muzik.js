/* Ofis TV skorbordu: arka planda müzik (ses TV'ye bağlı Samsung soundbar'dan çıkar).
   Yalnız ofis TV'sinde çalışır (localStorage tvEkran = 1, /tv üzerinden açılınca konur); telefonda/bilgisayarda sessiz.
   Ayarlar: /data/tv-muzik.json → acik, liste (YouTube oynatma listesi kimliği, PL…; varsa önceliklidir, karışık çalar), videolar (tek videolar, sırayla yedek), ses (0-100), baslangic/bitis (İstanbul saati).
   TV tarayıcısı sesli otomatik oynatmaya izin vermezse müzik sessiz başlar, ilk tuşta (sabah işinin gönderdiği
   "tam ekran" tuşu ya da kumandada OK) ses açılır. */
(function () {
  var tv = false; try { tv = localStorage.getItem('tvEkran') === '1'; } catch (e) {}
  if (!tv && !/[?&]muzik=1/.test(location.search)) return;

  var ayar = null, oyn = null, sira = 0, hazir = false, dokunuldu = false;

  function dakika(s) { var p = String(s || '').split(':'); return (+p[0]) * 60 + (+p[1] || 0); }
  function saatte() {
    if (!ayar) return false;
    var s = new Date().toLocaleTimeString('tr-TR', { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit', hour12: false });
    var d = dakika(s), b = dakika(ayar.baslangic || '00:00'), e = dakika(ayar.bitis || '23:59');
    return d >= b && d < e;
  }

  function sesAc() {
    if (!oyn || !hazir) return;
    try { oyn.unMute(); oyn.setVolume(ayar.ses == null ? 60 : ayar.ses); if (saatte()) oyn.playVideo(); } catch (e) {}
  }

  function kur() {
    var kap = document.createElement('div');
    kap.id = 'tvMuzik';
    kap.style.cssText = 'position:fixed;left:-9999px;top:0;width:320px;height:180px;pointer-events:none';
    document.body.appendChild(kap);
    var vid = (ayar.videolar || [])[0];
    if (ayar.liste) {   // music.youtube.com / youtube.com liste linki ya da kimliği (VL öneki atılır)
      var m = String(ayar.liste).match(/[?&]list=([\w-]+)/);
      ayar.liste = (m ? m[1] : String(ayar.liste).trim()).replace(/^VL/, '');
    }
    var pv = { autoplay: 1, loop: 1, controls: 0, playsinline: 1 };
    if (ayar.liste) { pv.listType = 'playlist'; pv.list = ayar.liste; } else pv.playlist = vid;
    oyn = new YT.Player('tvMuzik', {
      videoId: ayar.liste ? undefined : vid,
      playerVars: pv,
      events: {
        onReady: function () { hazir = true; if (ayar.liste) { try { oyn.setShuffle(true); } catch (e) {} } if (saatte()) { sesAc(); setTimeout(sessizYedek, 4000); } },
        onError: function () {   // video kaldırıldı / gömülemez → sıradaki
          if (ayar.liste) { try { oyn.nextVideo(); } catch (e) {} return; }
          if (!ayar.videolar || !ayar.videolar.length) return;
          sira = (sira + 1) % ayar.videolar.length;
          var v = ayar.videolar[sira];
          try { oyn.loadPlaylist({ playlist: [v], index: 0 }); oyn.setLoop(true); } catch (e) {}
        }
      }
    });
  }

  // Sesli otomatik oynatma engellendiyse: sessiz başlat, ilk tuşta ses açılır
  function sessizYedek() {
    try { if (oyn.getPlayerState() !== 1) { oyn.mute(); oyn.playVideo(); } } catch (e) {}
  }

  ['keydown', 'click', 'touchend'].forEach(function (t) {
    document.addEventListener(t, function () { dokunuldu = true; sesAc(); });
  });

  // Mesai saati dışında dur, içinde çal
  setInterval(function () {
    if (!oyn || !hazir) return;
    try {
      var st = oyn.getPlayerState();
      if (saatte() && st !== 1 && st !== 3) { if (dokunuldu) sesAc(); else sessizYedek(); }
      if (!saatte() && st === 1) oyn.pauseVideo();
    } catch (e) {}
  }, 60000);

  fetch('/data/tv-muzik.json?t=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (a) {
      if (!a || !a.acik || (!a.liste && !(a.videolar && a.videolar.length))) return;
      ayar = a;
      if (window.YT && YT.Player) return kur();
      var onceki = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (onceki) onceki(); kur(); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    })
    .catch(function () {});
})();
