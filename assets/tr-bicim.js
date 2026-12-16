/* Doğuş ekran biçimi (Umut 15.12 "1.000.000 TL formatı her yerde"): sayfada görünen metinlerde
   "150000 TL" / "₺150000" → 150.000 TL, 2026-06-07 → 07.06.2026 (saatli ISO → İstanbul saati).
   Kutular, kod ve data-ham işaretli alanlara dokunmaz. Cep kendi motor.js'inde aynısını çalıştırır. */
(function () {
  if (window.__trBicim) return; window.__trBicim = 1;
  var TL = function (n) { var x = Number(String(n).replace(/,\d{1,2}$/, '').replace(/\D/g, '')); return x ? x.toLocaleString('tr-TR') + ' TL' : n; };
  var TRT = function (v) { return String(v).replace(/\b(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?\b/g, function (m, y, a, g, s, d) {
    if (s && /Z|[+-]\d{2}:?\d{2}$/.test(m)) { var t = new Date(m); if (!isNaN(t)) { var x = new Date(t.getTime() + 3 * 3600e3).toISOString(); y = x.slice(0, 4); a = x.slice(5, 7); g = x.slice(8, 10); s = x.slice(11, 13); d = x.slice(14, 16); } }
    return g + '.' + a + '.' + y + (s ? ' ' + s + ':' + d : ''); }); };
  var RE = /(₺\s*)?\b(\d{4,}(?:,\d{1,2})?)(\s*(?:TL|₺)\b|\s*₺)?/g;
  function metin(t) { var y = /\d{4}-\d{2}-\d{2}/.test(t) ? TRT(t) : t; if (/TL|₺/.test(y)) y = y.replace(RE, function (m, on, n, son) { return (on || son) ? TL(n) : m; }); return y; }
  function duzen(kok) {
    if (!kok) return;
    var w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return (!/\d{4}/.test(n.nodeValue) || !n.parentNode || n.parentNode.closest('script,style,code,pre,textarea,[data-ham],[contenteditable]')) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var L = []; while (w.nextNode()) L.push(w.currentNode);
    L.forEach(function (n) { var y = metin(n.nodeValue); if (y !== n.nodeValue) n.nodeValue = y; });
  }
  var bek = 0, g = new MutationObserver(function () { if (bek) return; bek = requestAnimationFrame(function () { bek = 0; duzen(document.body); }); });
  function bas() { duzen(document.body); g.observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bas); else bas();
})();
