/* Doğuş Arena — etkinlik süre tahmini (dakika). Sunucu ekranı ve yönetim paneli kullanır.
   mod 'h': hızlı (mod:'s' öğeler atlanır, tartışmalar yarıya iner), 's': standart. Soru sayısı, cevaplama, sunum ve bölüm tartışma süreleri toplanır. */
window.ARENA_SURE = function (ic, mod) {
  var akt = function (q) { return !q.kapali && !(mod === 'h' && q.mod === 's'); };
  var SL = { karanlik: 10, bant: 10, metin: 30, liste: 30, pay: 40, marka: 30, model: 90, dinamik: 45, ayna: 100, cevaplar: 75 };
  var BS = { ozet: 45, ayna2: 60, yuzlesme: 150, kart: 30, model: 90, istatistik: 90, bant: 20 };
  var t = 90; // açılış ve katılım
  (ic.bolumler || []).forEach(function (b) {
    var l = (b.sorular || []).filter(akt); if (!l.length) return;
    if (!b.girisYok && l.some(function (q) { return q.tip !== 'slayt'; })) t += 20;
    if (b.video) t += 240;
    l.forEach(function (q) {
      if (q.tip === 'slayt') { if (!(b.video && !b.videoSlayt)) t += q.sure || (q.stil === 'hikaye' ? (b.ses && q.zaman && q.zaman.length ? 3.4 : 6) * String(q.metin || '').split('\n').filter(String).length : SL[q.stil] || 30); return; }
      var n = (q.secenekler || []).length;
      t += q.tip === 'tek' ? (n > 5 ? 20 : 15) : q.tip === 'coklu' ? (q.hedefli ? 60 : n > 10 ? 35 : 25) : q.tip === 'sayi' ? ((q.hizli || []).length ? 12 : 25)
        : q.tip === 'acik' || q.tip === 'cumle' ? 45 : q.tip === 'hedef' ? 120 : 25;
      if (!b.sonucGizle && !q.sonucYok) t += 40;
    });
    var st = (b.sonuc || {}).tip; if (st && st !== 'yok') t += BS[st] || 45;
    if (b.gecis) t += 30;
    t += (+b.tartisma || 0) * 60 * (mod === 'h' ? 0.5 : 1); // hızlı modda tartışmalar kısalır
  });
  t += (ic.final || []).length * 8 + (ic.finalNot ? 180 : 0);
  return Math.round(t / 60);
};
