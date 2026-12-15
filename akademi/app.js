import { S, h, mount, rota, yonlendir, oturumYukle, girisYap, renderTop, hata } from './core.js';
import { kayit } from './ogrenci.js';
import { kayitYonetim } from './yonetim.js';

function giris() {
  const k = h('input', { type: 'text', id: 'kadi', autocomplete: 'username', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false' });
  const p = h('input', { type: 'password', id: 'sifre', autocomplete: 'current-password' });
  const e = h('div');
  const gonder = async (ev) => {
    ev.preventDefault(); e.replaceChildren(); const b = ev.target.querySelector('button'); b.disabled = true;
    try { await girisYap(k.value, p.value); location.hash = '#/'; yonlendir(); } catch (x) { e.append(h('div', { class: 'err-box', role: 'alert' }, hata(x))); b.disabled = false; }
  };
  mount(h('div', { class: 'login' }, h('div', { class: 'logo-b' }, h('img', { src: 'logo.png', alt: 'RE/MAX Doğuş' })),
    h('div', { class: 'card' }, h('h1', { style: 'font-size:22px;text-align:center' }, 'Doğuş Akademi'), h('p', { class: 'muted', style: 'text-align:center;font-style:italic' }, 'Her ilan bir kartvizit, her sunum bir marka değeridir.'),
      S.pasif ? h('div', { class: 'err-box' }, 'Hesabınız pasif durumda. Lütfen ofisle iletişime geçin.') : null,
      h('form', { onsubmit: gonder }, h('label', { class: 'f', for: 'kadi' }, 'Kullanıcı adı'), k, h('label', { class: 'f', for: 'sifre' }, 'Şifre'), p, e,
        h('button', { class: 'btn blok', type: 'submit', style: 'margin-top:14px' }, 'Giriş yap')),
      h('p', { class: 'muted', style: 'font-size:13px;margin-bottom:0' }, 'Kullanıcı adı ve şifrenizi ofis yönetiminden alabilirsiniz.'))));
  k.focus();
}
rota(/^#\/giris$/, giris, { giris: true });
kayit(); kayitYonetim();
addEventListener('hashchange', yonlendir);
await oturumYukle(); renderTop();
if (!location.hash) location.hash = S.profil ? '#/' : '#/giris'; else yonlendir();
