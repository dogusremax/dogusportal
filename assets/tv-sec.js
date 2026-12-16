/* Ofis TV'leri: hangi ekran gösterilecek? (Ekranlar uygulamasındaki "Açılınca" seçimi)
   data-ben="yon" → /tv yönlendirir; "skorbord" / "nobet" → sayfa 3 dk'da bir sorar, seçim değişince geçer. */
(function () {
  var API = 'https://script.google.com/macros/s/AKfycbzWtvlQxgUzeFeVWc2EeKqEqaySI7ynUluRkQHqgF6WfHbUKpyD93KMwOKxisocHPm6/exec?ne=tvSayfa';
  var YOL = { skorbord: '/danisman-skorbord-tv.html', nobet: '/tv-nobet.html' };
  var ben = (document.currentScript && document.currentScript.getAttribute('data-ben')) || '';
  function sor() {
    var ctl = window.AbortController ? new AbortController() : null;
    if (ctl) setTimeout(function () { ctl.abort(); }, 6000);
    return fetch(API + '&t=' + Date.now(), ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.json(); })
      .then(function (d) { return d && YOL[d.sayfa] ? d.sayfa : null; })
      .catch(function () { return null; });
  }
  function git(s) { try { localStorage.setItem('tvEkran', '1'); } catch (e) {} location.replace(YOL[s]); }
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
  function kontrol() { sor().then(function (s) { if (s && s !== ben) git(s); }); }
  setTimeout(kontrol, 3000);
  setInterval(kontrol, 3 * 60 * 1000);
})();
