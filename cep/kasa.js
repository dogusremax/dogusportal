/* Doğuş Cep · Hızlı giriş kasası (Umut 23.12 "şifre ile giriş bekletiyor").
   Çıkış yapılınca oturum ve ilk ekranların verisi (Bugün, takvimler, portföy) silinmek yerine cihazda ŞİFRELİ durur; doğru PIN'le hemen açılır.
   Müşteri listesi, notlar, finans ve koç sohbetleri kasaya GİRMEZ, çıkışta silinir.
   - İki kat AES-GCM: içte PIN'den türetilen anahtar (PBKDF2, 600 bin tur, rastgele tuz), dışta bu tarayıcıdan dışarı alınamayan cihaz anahtarı (IndexedDB).
   - PIN hiçbir yere açık yazılmaz. 5 yanlış denemede, son sunucu onayından 7 gün sonra ve 1 Ocak PIN yenilemesinde kasa silinir.
   - Kasa yalnız bekletmemek içindir: PIN her girişte sunucuya da sorulur, sunucu reddederse oturum kapanır ve kasa silinir (kabuk.js). */
window.KASA = (() => {
  const AD = 'cep_kasa_v1', TUR = 600000, OMUR = 7 * 864e5, DENEME = 5;
  const ALAN = ['cep_veri_v1', 'cep_takvim_v1', 'cep_portfoy_v1', 'cep_ofis_v1', 'ot_depo'];
  const var_ = !!(window.crypto && crypto.subtle && window.indexedDB);
  const b64 = b => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const coz64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  let sira = Promise.resolve(), hazir = null, nesil = 0;   // hazir: { pin, tuz, anahtar } yalnız bellekte
  const oku = () => { try { return JSON.parse(localStorage.getItem(AD)); } catch (e) { return null; } };
  function sil() { nesil++; try { localStorage.removeItem(AD); } catch (e) {} }
  function depo(is) {
    return new Promise((ok, hata) => {
      const a = indexedDB.open('cep_kasa', 1);
      a.onupgradeneeded = () => a.result.createObjectStore('a');
      a.onerror = () => hata(a.error);
      a.onsuccess = () => { const d = a.result, t = d.transaction('a', 'readwrite'), i = is(t.objectStore('a')); t.oncomplete = () => { d.close(); ok(i.result); }; t.onerror = t.onabort = () => { d.close(); hata(t.error); }; };
    });
  }
  async function cihazAnahtari(kur) {
    const k = await depo(s => s.get('k')); if (k || !kur) return k;
    const y = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    await depo(s => s.put(y, 'k')); return y;
  }
  async function turet(pin, tuz) {
    const h = await crypto.subtle.importKey('raw', new TextEncoder().encode('dogus-cep:' + pin), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: tuz, iterations: TUR }, h, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
  }
  const rast = n => crypto.getRandomValues(new Uint8Array(n));
  /* Oturum açıkken boşta anahtar türetilir ki çıkışta şifreleme anında bitsin. */
  function kur(pin) {
    if (!var_ || !pin || (hazir && hazir.pin === pin)) return;
    const tuz = rast(16), h = { pin, tuz }; h.anahtar = turet(pin, tuz); h.anahtar.catch(() => {}); hazir = h;
  }
  /* Çıkışta, veriler silinmeden ÖNCE çağrılır; onay = PIN/oturumun sunucuda en son doğrulandığı an. */
  function kapat(o, onay) {
    sil(); if (!var_ || !o || !o.pin || !o.token || Date.now() - onay > OMUR) return;
    const v = {}; ALAN.forEach(k => { try { const x = localStorage.getItem(k); if (x) v[k] = x; } catch (e) {} });
    kur(o.pin); const h = hazir, n = nesil, metin = new TextEncoder().encode(JSON.stringify({ o, v })); hazir = null;
    sira = (async () => {
      const iv = rast(12), iv2 = rast(12);
      const ic = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await h.anahtar, metin);
      const dis = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv2 }, await cihazAnahtari(true), ic);
      if (n === nesil) localStorage.setItem(AD, JSON.stringify({ t: onay, n: 0, tuz: b64(h.tuz), iv: b64(iv), iv2: b64(iv2), d: b64(dis) }));
    })().catch(() => {});
  }
  /* PIN doğruysa veriyi geri yazar ve oturumu döndürür; kasa yoksa ya da PIN yanlışsa null. enEski: bundan önceki onaylar geçersiz (PIN yenilemesi). */
  async function ac(pin, enEski) {
    if (!var_) return null;
    await sira; const k = oku(); if (!k) return null;
    if (Date.now() - k.t > OMUR || k.t > Date.now() + 6e4 || k.t < enEski || k.n >= DENEME) { sil(); return null; }
    const n = nesil;
    try {
      k.n++; localStorage.setItem(AD, JSON.stringify(k));   // deneme önce sayılır: sayfa kapatılıp yeniden denenemesin
      const ck = await cihazAnahtari(false); if (!ck) { sil(); return null; }
      const ic = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: coz64(k.iv2) }, ck, coz64(k.d));
      const p = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: coz64(k.iv) }, await turet(pin, coz64(k.tuz)), ic)));
      if (n !== nesil) return null;
      if (!(p.o.exp > Date.now())) { sil(); return null; }
      return { o: p.o, onay: k.t, yaz: () => { ALAN.forEach(a => { try { if (p.v[a]) localStorage.setItem(a, p.v[a]); } catch (e) {} }); sil(); } };
    } catch (e) { if (n === nesil && k.n >= DENEME) sil(); return null; }
  }
  return { kur, kapat, ac, sil, varMi: () => !!(var_ && oku()) };
})();
