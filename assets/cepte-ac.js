/* Doğuş Cep'e girmiş kişi bu sayfayı eski adresinden (sık kullanılan, bildirim, WhatsApp linki) açarsa sayfa Cep'in içinde açılır
   (Umut 26.12.2026 "eski ekranları görüyorum"). Oturumu olmayanlar (müşteri, ofis TV'si) ve müşteri linkleri etkilenmez. */
(function(){
  try {
    if (window.top !== window.self) return;
    var CEP = { 'kira-dosya':'kira', 'kira-evrak':'kira', 'kira-kontrat-listesi':'kira', 'kira-takip':'kira', 'takvim':'takvim', 'posta':'posta', 'bildirimlerim':'bildirim', 'karusel':'karusel',
      'hizmet-bedeli':'hbedel', 'ilan-olustur':'ilanlink', 'revy':'revy', 'tapu-satis-listesi':'satislist', 'danisman-rehberi':'rehber', 'destek':'rehber' };
    var YALIN = { 'odeme':'odeme', 'dijitalkart':'kart' };   // parametreli hali müşteriye gider
    var YON = { 'sirket-evraklari':'evrak', 'danisman-evrak':'evrak', 'gelen-kutusu':'talepmasa', 'talep-yonlendir':'talepmasa', 'donus-takip':'talepmasa', 'nobet':'takvim', 'bildirim-gonder':'duyuru', 'duyuru':'duyuru',
      'toplanti-rapor':'koc', 'koc':'koc', 'fsbo':'fsbo', 'ekranlar':'ekran', 'sizlerden-gelenler':'sizden', 'gazete':'gazete', 'video-duzenle':'video', 'foto-duzenle':'foto', 'kibris-yoklama-sonuc':'yoklamasonuc',
      'nobet-story':'nstory', 'performans':'pgorsel', 'kira-artis':'kartis' };
    var o = JSON.parse(localStorage.getItem('cep_oturum_v1') || 'null');
    if (!o || !o.token || !o.id || !(o.exp > Date.now())) return;
    var ad = location.pathname.replace(/^\/|\.html$/g, ''), q = location.search;
    if (/[?&](k|demo)=/.test(q)) return;
    var u = CEP[ad] || (!q && YALIN[ad]) || (o.isAdmin && YON[ad]);
    if (!u) return;
    location.replace('/cep/?uyg=' + u + '&yol=' + encodeURIComponent(location.pathname + q + location.hash));
  } catch (e) {}
})();
