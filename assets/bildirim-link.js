/* Bildirimdeki dış link (ac.html, bildirimlerim.html): düğme yazısı + Müşteri Takip'e Cep oturumuyla giriş.
   Müşteri Takip linki #m=<müşteri> taşır; Cep'e girilmişse oturum eklenir, şifre sorulmaz. */
window.bildirimLink = function (u) {
  u = String(u || '');
  var mt = /script\.google\.com\/macros\/s\/AKfycbxO_8XnwUg88hl54DVwovsWRQmPF7/.test(u), pin = '';
  if (mt) {
    try { var o = JSON.parse(localStorage.getItem('cep_oturum_v1')); if (o && o.token && o.exp > Date.now()) pin = 'cep=' + encodeURIComponent(o.token); } catch (e) {}
    if (pin && !/[#&]cep=/.test(u)) u += (u.indexOf('#') > -1 ? '&' : '#') + pin;
  }
  var etiket = mt ? (/[#&]m=/.test(u) ? 'Müşteriyi aç' : "Müşteri Takip'i aç")
    : /sahibinden\.com/.test(u) ? "İlanı sahibinden'de aç"
    : /facebook\.com/.test(u) ? "Meta'da aç" : 'Bağlantıyı aç';
  return { u: u, etiket: etiket };
};
