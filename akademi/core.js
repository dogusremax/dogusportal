import { SUPABASE_URL, SUPABASE_KEY, EMAIL_ALAN_ADI } from './config.js';
export const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'dogus-akademi-oturum' } });
// replaceChildren: dizileri düzleştirir, null/false değerlerini atlar
const _rc = Element.prototype.replaceChildren;
Element.prototype.replaceChildren = function (...k) { return _rc.apply(this, k.flat(9).filter(x => x !== null && x !== undefined && x !== false)); };
export const S = { user: null, profil: null, ofis: null };
export const $app = () => document.getElementById('app');

export function h(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else if (k === 'checked') e.checked = !!v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(9)) { if (c === null || c === undefined || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(String(c))); }
  return e;
}
export const mount = (...nodes) => { const a = $app(); a.replaceChildren(...nodes.flat().filter(Boolean)); window.scrollTo(0, 0); };
export const spinner = () => mount(h('div', { class: 'spin' }, h('i')));
export function toast(m, err) { const t = h('div', { class: 'toast' + (err ? ' err' : ''), role: 'status' }, m); document.body.append(t); setTimeout(() => t.remove(), err ? 5000 : 2600); }
export const hata = (e) => (e && (e.message || e.error_description || e.hata)) || String(e);
export const tarih = (d) => d ? new Date(d).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
export const tarihSaat = (d) => d ? new Date(d).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
export const yuzde = (a, b) => b ? Math.round(100 * a / b) : 0;
export const bar = (p, ok) => h('div', { class: 'bar' + (ok ? ' ok' : ''), role: 'progressbar', 'aria-valuenow': p, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('i', { style: `width:${p}%` }));
export const kadiToEmail = (k) => `${String(k).trim().toLowerCase()}@${EMAIL_ALAN_ADI}`;
export function medyaUrl(u) { if (!u) return ''; return /^(https?:)?\/\//.test(u) || u.startsWith('/') ? u : new URL(u, new URL('.', location.href)).href; }
export async function rpc(ad, args) { const { data, error } = await sb.rpc(ad, args); if (error) throw error; return data; }
export async function q(p) { const { data, error } = await p; if (error) throw error; return data; }

export async function oturumYukle() {
  const { data } = await sb.auth.getSession();
  S.user = data.session?.user || null; S.profil = null;
  if (S.user) {
    const { data: p } = await sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle();
    if (!p || !p.aktif) { await sb.auth.signOut(); S.user = null; S.pasif = true; return; }
    S.profil = p;
    const { data: o } = await sb.from('ayarlar').select('deger').eq('anahtar', 'ofis').maybeSingle();
    S.ofis = o?.deger || null;
  }
}
export async function girisYap(kadi, sifre) {
  const { error } = await sb.auth.signInWithPassword({ email: kadiToEmail(kadi), password: sifre });
  if (error) throw new Error('Kullanıcı adı veya şifre hatalı');
  S.pasif = false; await oturumYukle();
  if (!S.profil) throw new Error('Hesabınız pasif. Lütfen ofisle iletişime geçin.');
}
export async function cikis() { await sb.auth.signOut(); S.user = null; S.profil = null; location.hash = '#/giris'; renderTop(); }

export function renderTop() {
  const t = document.getElementById('top'); const a = S.profil;
  const nav = h('nav', null);
  if (a) {
    const hs = location.hash;
    nav.append(h('a', { href: '#/', class: !hs.startsWith('#/yonetim') && !hs.startsWith('#/belge') ? 'on' : '' }, 'Eğitimlerim'));
    if (a.rol === 'admin') nav.append(h('a', { href: '#/yonetim', class: hs.startsWith('#/yonetim') ? 'on' : '' }, 'Yönetim'));
    nav.append(h('button', { onclick: cikis, 'aria-label': 'Çıkış yap' }, 'Çıkış'));
  }
  t.replaceChildren(h('a', { href: '#/', style: 'display:flex' }, h('img', { class: 'logo', src: 'logo.png', alt: 'RE/MAX Doğuş' })), h('div', { class: 'ad' }, 'DOĞUŞ AKADEMİ', h('small', null, 'RE/MAX Doğuş')), nav);
}

// --- yönlendirme ---
const rotalar = [];
export const rota = (re, fn, opts = {}) => rotalar.push({ re, fn, opts });
export async function yonlendir() {
  renderTop();
  const hs = location.hash || '#/';
  if (!S.profil) { if (hs !== '#/giris') { location.hash = '#/giris'; return; } }
  for (const r of rotalar) {
    const m = hs.match(r.re); if (!m) continue;
    if (r.opts.giris && S.profil) { location.hash = '#/'; return; }
    if (r.opts.admin && S.profil?.rol !== 'admin') { mount(h('div', { class: 'err-box' }, 'Bu sayfaya erişim yetkiniz yok.'), h('a', { class: 'btn', href: '#/' }, 'Ana sayfaya dön')); return; }
    if (S.profil?.sifre_degistir && hs !== '#/sifre') { location.hash = '#/sifre'; return; }
    spinner();
    try { await r.fn(...m.slice(1)); } catch (e) { console.error(e); mount(h('div', { class: 'err-box' }, 'Bir sorun oluştu: ' + hata(e)), h('a', { class: 'btn', href: '#/' }, 'Ana sayfaya dön')); }
    return;
  }
  location.hash = '#/';
}
