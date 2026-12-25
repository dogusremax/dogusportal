/* Doğuş Cep içindeki Kapanış Formu, Matbu ve Yer Gösterme sayfalarının ortak girişi (Umut 25.12.2026: "tek şifre, tek uygulama, tek tasarım").
   Bu sayfalar kendi PIN ekranını kullanmaz: Cep'e girmiş kişinin oturumuyla açılır, sunucuya PIN yerine 'cep:<oturum anahtarı>' gider
   (apps-script kapanis-matbu/CepOturum.js doğrular). Oturum yoksa Cep'in giriş ekranına döner. Sayfanın <head> bölümünde, ilk sırada yüklenir. */
(function () {
  var K = document.documentElement, uyg = document.currentScript.dataset.uyg, o = null;
  try { o = JSON.parse(localStorage.getItem('cep_oturum_v1')); } catch (e) {}
  if (!o || !o.token || !o.id || !(o.exp > Date.now())) o = null;
  var ust = null; try { if (window.parent !== window && window.parent.location.origin === location.origin) ust = window.parent; } catch (e) {}

  function cepeDon(red) {   // Cep çerçevesindeyse Cep kendi ekranına döner, tek başına açıldıysa Cep açılır. red: sunucu bu oturumu kabul etmedi
    if (ust && ust.cepOturumBitti) { ust.cepOturumBitti(!!red); return; }
    location.replace('/cep/?uyg=' + encodeURIComponent(uyg));
  }
  window.CEP_UO = {
    var: !!o, pin: o ? 'cep:' + o.token : '', ad: o ? String(o.name || '') : '', id: o ? o.id : '', admin: !!(o && o.isAdmin), don: cepeDon,
    kapat: function () { if (ust && ust.cepUygKapat) ust.cepUygKapat(); else location.href = '/cep/'; },
    ac: function (id) { if (ust && ust.cepUygAc) { ust.cepUygAc(id); return true; } return false; },
    /* Telefonun yeri dolunca önce yeniden indirilebilen kopyalar silinir; gönderilmemiş form ve taslaklara dokunulmaz */
    yerAc: function () {
      try {
        var b = JSON.parse(localStorage.getItem('kapanis_records_v2_pending') || '{}');
        if (!Object.keys(b).length) localStorage.removeItem('kapanis_records_v2');
        ['cep_takvim_v1', 'cep_portfoy_v1', 'cep_ofis_v1', 'cep_mtak_yon_v1', 'cep_mtak_ben_v1'].forEach(function (k) { localStorage.removeItem(k); });
      } catch (e) {}
    }
  };
  K.classList.add('cep-tema', 'cep-ic'); K.dataset.cepUyg = uyg;
  if (ust) K.classList.add('cep-cerceve');
  if (!o) { K.style.visibility = 'hidden'; cepeDon(); }
})();
