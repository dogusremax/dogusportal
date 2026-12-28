/* Sesle yazma: yazı kutularının köşesine mikrofon ekler (Türkçe konuşma → yazı). Tarayıcı izin vermezse klavyedeki mikrofonu önerir. */
(function () {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, aktif = null;
  var SVG = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0"/><path d="M12 18v3"/></svg>';
  var css = document.createElement('style');
  css.textContent = '.ses-sar{position:relative;display:block}.ses-sar>textarea,.ses-sar>input{padding-right:52px!important;width:100%;box-sizing:border-box}' +
    '.ses-mik{position:absolute;right:6px;top:6px;width:40px;height:40px;border:0;border-radius:50%;background:#D7192F;color:#fff;box-shadow:0 2px 6px rgba(215,25,47,.35);display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
    '.ses-mik.dinliyor{background:#A30F21;color:#fff;animation:sesNabiz 1.2s ease-in-out infinite}' +
    '@keyframes sesNabiz{0%,100%{box-shadow:0 0 0 0 rgba(215,25,47,.45)}50%{box-shadow:0 0 0 8px rgba(215,25,47,0)}}' +
    '.ses-ipucu{font-size:13px;color:#53607A;margin:6px 2px 0;line-height:1.35}' +
    '@media (prefers-reduced-motion:reduce){.ses-mik.dinliyor{animation:none}}';
  document.head.appendChild(css);
  function ipucu(el, metin) {
    var w = el.parentNode, p = w.querySelector('.ses-ipucu');
    if (!p) { p = document.createElement('p'); p.className = 'ses-ipucu'; p.setAttribute('role', 'status'); w.appendChild(p); }
    p.textContent = metin; clearTimeout(p._t); p._t = setTimeout(function () { p.remove(); }, 7000);
  }
  function durdur() { if (aktif) { try { aktif.stop(); } catch (e) {} } }
  function baslat(el, b) {
    if (aktif) { var ayni = aktif._el === el; durdur(); if (ayni) return; }
    if (!SR) { ipucu(el, 'Bu telefonda doğrudan ses tanıma yok. Klavyedeki 🎤 tuşuna basıp konuşarak yazabilirsiniz.'); el.focus(); return; }
    var r = new SR(); r.lang = 'tr-TR'; r.interimResults = true; r.continuous = true; r._el = el;
    var bas = el.value ? el.value.replace(/\s*$/, ' ') : '', kesin = '';
    r.onresult = function (e) {
      var gecici = '';
      for (var i = e.resultIndex; i < e.results.length; i++) { var t = e.results[i][0].transcript; if (e.results[i].isFinal) kesin += t.trim() + ' '; else gecici += t; }
      var v = bas + kesin + gecici; if (!bas && v) v = v.charAt(0).toLocaleUpperCase('tr-TR') + v.slice(1);
      el.value = v; el.dispatchEvent(new Event('input', { bubbles: true }));
    };
    r.onerror = function (e) {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') ipucu(el, 'Mikrofon izni verilmedi. İzin verebilir ya da klavyedeki 🎤 tuşuyla konuşarak yazabilirsiniz.');
      else if (e.error === 'no-speech') ipucu(el, 'Ses duyulmadı, tekrar deneyebilirsiniz.');
      else if (e.error !== 'aborted') ipucu(el, 'Ses tanıma şu an çalışmadı. Klavyedeki 🎤 tuşuyla konuşarak yazabilirsiniz.');
    };
    r.onend = function () { if (aktif === r) aktif = null; var ip = el.parentNode.querySelector('.ses-ipucu'); if (ip && /^Dinliyorum/.test(ip.textContent)) ip.remove(); b.classList.remove('dinliyor'); b.setAttribute('aria-pressed', 'false'); el.value = el.value.replace(/\s+$/, ''); el.dispatchEvent(new Event('change', { bubbles: true })); };
    try { r.start(); aktif = r; b.classList.add('dinliyor'); b.setAttribute('aria-pressed', 'true'); ipucu(el, 'Dinliyorum… bitince mikrofona tekrar dokunabilirsiniz.'); }
    catch (x) { ipucu(el, 'Ses tanıma başlatılamadı. Klavyedeki 🎤 tuşuyla konuşarak yazabilirsiniz.'); }
  }
  function ekle(el) {
    if (el.dataset.sesli || el.type === 'hidden' || el.readOnly || el.disabled) return;
    el.dataset.sesli = '1';
    var w = document.createElement('div'); w.className = 'ses-sar';
    el.parentNode.insertBefore(w, el); w.appendChild(el);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ses-mik'; b.setAttribute('aria-label', 'Konuşarak yaz'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = SVG;
    b.addEventListener('click', function (e) { e.preventDefault(); baslat(el, b); });
    w.appendChild(b);
  }
  function tara(kok) { (kok.querySelectorAll ? kok : document).querySelectorAll('textarea, input[data-ses]').forEach(ekle); }
  function basla() { tara(document); new MutationObserver(function (m) { m.forEach(function (x) { x.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches('textarea, input[data-ses]')) ekle(n); else tara(n); } }); }); }).observe(document.body, { childList: true, subtree: true }); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) durdur(); });
  if (document.body) basla(); else document.addEventListener('DOMContentLoaded', basla);
})();
