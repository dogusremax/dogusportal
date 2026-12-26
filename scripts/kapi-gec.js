// Görsel üreten iş akışları için: sayfadaki broker kapısını (assets/broker.js → brokerKapi) robot tarayıcıda atlar.
// 26.12.2026: kapı artık perfAuth yanında PIN/Cep oturumu da istiyor; robot PIN penceresinde takılıp nöbetçi story'si çıkmadı.
// PIN kullanılmaz (yanlış PIN ortak kilidi tetikler). Kapı yalnız ekranı gizler, gizli veriyi sunucu ayrıca korur (__PK).
module.exports = page => page.addInitScript(() => {
  sessionStorage.setItem('perfAuth', 'ok');
  Object.defineProperty(window, 'brokerKapi', { value: () => true, writable: false });   // broker.js sonradan üstüne yazamaz
});
