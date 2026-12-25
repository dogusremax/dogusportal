/* Kapanış adresi ve hizmet bedeli yalnız yetkili istekte gelir (24.12.2026).
   tamVeriQ(): isteğe eklenecek yetki → Cep yönetici oturumu, portaldaki broker girişi ya da iş akışı anahtarı. Yoksa ''. */
window.tamVeriQ = function () {
  try {
    if (window.__PK) return '&pk=' + encodeURIComponent(window.__PK);
    var o = JSON.parse(localStorage.getItem('cep_oturum_v1') || 'null');
    if (o && o.isAdmin && o.token && o.exp > Date.now()) return '&t=' + encodeURIComponent(o.token);
    var p = sessionStorage.getItem('dogusBrokerPin');
    if (p) return '&bp=' + encodeURIComponent(p);
  } catch (e) {}
  return '';
};
