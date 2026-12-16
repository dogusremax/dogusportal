/* ═══ ORTAK KİMLİK FİLTRESİ (Umut 16.12.2026: "kapanış filtresini tek ortak kural haline getir") ═══
   Kaynak kural 28.11.2026 Kapanış filtresidir ("danışman sallama TC, sallama tel, sallama mail; kendi mailini,
   ofisin mailini, kendi telefonunu, kendi TC'sini girememeli").
   Bu dosya TEK KAYNAKTIR. Aşağıdaki gövde şu kopyalarla birebir aynıdır; kural değişince hepsine aynen yazılır:
     · kapanis/index.html, matbuevraklar/index.html, matbuevraklar/yer-gosterme.html (sayfa içi kopya)
     · apps-script: kapanis-matbu/KimlikFiltre.js, danisman-takip/KimlikFiltreOrtak.js,
       musteri-takip/KimlikFiltreOrtak.js, kira-dosya/KimlikFiltreOrtak.js (sunucu kopyası)
   Kullanan sayfalar: Doğuş Cep (Kıbrıs sunumu, Etki çevresi, Müşteri Takip, Kişiler), Kapora İste, Kira formu, Randevu.
   Ekip üyesi formda kendisi taraf olarak yazılmışsa (adı soyadı aynı) kendi bilgisi kabul edilir. */
const KF_EKIP=[
  {ad:"Umut Tokkuş",tel:["5324724148","5330387485"]},{ad:"Makbule Tokkuş",tel:["5324781331"]},
  {ad:"Ayşegül Alpay",tel:["5324567956"]},{ad:"Aysun Yılmaz",tel:["5323633554"],sirket:["zencan"]},
  {ad:"Evşen Özazman",tel:["5325181167"]},{ad:"Gamze Yetkin",tel:["5383544165"]},
  {ad:"Gizem Gök",tel:["5070977431"]},{ad:"İrem Aleyna Tetik",tel:["5462819177","5304454461"]},
  {ad:"Orhan Özazman",tel:["5334361995"]},{ad:"Özlem Varol",tel:["5336248598"]},
  {ad:"İsmet Aydın",tel:["5558432868"]}];
const KF_OFIS_TEL=["2163151515","8502222222"];
const KF_OFIS_ALAN=["remaxdogus.com.tr","remax.com.tr","remaxdogus.com","dogusportal.com","umtgroup.com.tr"];
const KF_SAHTE_ALAN=["example.com","example.org","test.com","ornek.com","deneme.com","mail.com.tr","email.com","abc.com","xxx.com","asd.com","domain.com","site.com","yok.com"];
const KF_GECICI_ALAN=["mailinator.com","yopmail.com","yopmail.fr","10minutemail.com","10minutemail.net","temp-mail.org","tempmail.com","tempmail.net","tempmailo.com","tmpmail.org","guerrillamail.com","guerrillamail.net","sharklasers.com","grr.la","trashmail.com","getnada.com","nada.email","dispostable.com","maildrop.cc","throwawaymail.com","fakeinbox.com","mohmal.com","emailondeck.com","mintemail.com","burnermail.io","mailnesia.com","spamgourmet.com","emailfake.com","moakt.com","tempr.email","discard.email","mail.tm","inboxkitten.com","minuteinbox.com","fakemail.net","mytemp.email","tmail.ws"];
const KF_EKIP_MAIL={"c3cafe63b57f0de4eceb":"Umut Tokkuş","754e2b64f1c2ffdb9482":"Makbule Tokkuş","a6844586f2eee3da8c63":"Ayşegül Alpay","8119ff5a2bad5ce18669":"Aysun Yılmaz","ae25817353e44bfcd066":"Evşen Özazman","344a6fcbfad0dfa4f6dd":"Gamze Yetkin","1cc7662dca5310a3d96b":"Gizem Gök","840d3f5a91049c3a5239":"İrem Aleyna Tetik","3abf99318d6fac584b14":"İrem Aleyna Tetik","f762699aef41cf784fb7":"Orhan Özazman","06a1bd8face2f7355602":"Özlem Varol","44b2de13c00b55d19c35":"Ofis (Doğuş RE/MAX)"};
const KF_YAZIM={"gmial.com":"gmail.com","gmal.com":"gmail.com","gmai.com":"gmail.com","gamil.com":"gmail.com","gnail.com":"gmail.com","gmail.co":"gmail.com","gmail.con":"gmail.com","gmail.cm":"gmail.com","gmail.om":"gmail.com","gmail.com.tr":"gmail.com","gmaill.com":"gmail.com","hotmial.com":"hotmail.com","hotmai.com":"hotmail.com","hotmail.co":"hotmail.com","hotmal.com":"hotmail.com","homail.com":"hotmail.com","hotmail.con":"hotmail.com","yaho.com":"yahoo.com","yahooo.com":"yahoo.com","yahoo.con":"yahoo.com","outlok.com":"outlook.com","outlook.con":"outlook.com","iclud.com":"icloud.com","icloud.co":"icloud.com","icloud.con":"icloud.com"};
const KF_SAHTE_YEREL=/^(test|deneme|ornek|örnek|example|sample|asd+|asdf+|asdasd|qwe+|qwerty|xxx+|abc|aaa+|yok|mail|email|e-?posta|noreply|no-?reply|bos|boş|none|null|musteri|müşteri|isim|ad|adsoyad|bilgi|kimse|yoktur|1+|123+|1234+|12345+|123456+)$/i;
function kfKatla(s){return String(s||"").replace(/İ/g,"i").replace(/I/g,"ı").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i");}
function kfKelime(s){return kfKatla(s).split(/[^a-z]+/).filter(w=>w.length>1);}
/* Girilen ad soyad bu ekip üyesinin kendisi mi (ad + soyad ikisi de geçiyor) */
/* sirket: ekip üyesinin aynı zamanda çalıştığı firma (Umut 28.11: Aysun Zencan'ın da çalışanı) — o firma adına kendi bilgisi geçer */
function kfEkipKendisi(isim,u){const g=kfKelime(isim),e=kfKelime(u.ad);if((u.sirket||[]).some(s=>g.includes(s)))return true;return e.length>1&&g.includes(e[0])&&g.includes(e[e.length-1]);}
function kfTelRakam(v){let d=String(v||"").replace(/\D/g,"");if(d.startsWith("90")&&d.length===12)d=d.slice(2);if(d.startsWith("0"))d=d.slice(1);return d;}
/* T.C. no: algoritma + bilinen sahte kalıplar. sec.yabanci: pasaport (harf+rakam) kabul; sec.vergi: 10 haneli vergi no kabul */
function kfTcHata(v,sec){
  sec=sec||{};const s=String(v||"").trim();if(!s)return "";
  if(sec.yabanci&&/^[A-Za-z]{1,3}\s?\d{5,9}$/.test(s))return "";
  const d=s.replace(/\D/g,"");
  if(sec.vergi&&d.length===10&&!/[A-Za-z]/.test(s)){
    if(/^(\d)\1{9}$/.test(d)||d==="1234567890")return "vergi no sahte görünüyor";
    return kfVknGecerli(d)?"":"vergi no hatalı (10 hane tutmuyor, bir rakam yanlış)";
  }
  if(d.length!==11||/[A-Za-z]/.test(s))return sec.vergi?"T.C. no 11 hane (vergi no ise 10 hane) olmalı":"T.C. kimlik no 11 hane olmalı";
  if(d[0]==="0")return "T.C. kimlik no 0 ile başlamaz";
  const n=d.split("").map(Number),t1=((n[0]+n[2]+n[4]+n[6]+n[8])*7-(n[1]+n[3]+n[5]+n[7]))%10;
  if((t1+10)%10!==n[9]||n.slice(0,10).reduce((a,b)=>a+b,0)%10!==n[10])return "T.C. kimlik no geçersiz (son iki hane tutmuyor, bir rakam yanlış yazılmış)";
  const ilk9=d.slice(0,9);
  if(/^(\d)\1{8}$/.test(ilk9)||"0123456789".includes(ilk9)||"9876543210".includes(ilk9)||(ilk9.match(/0/g)||[]).length>=7||d==="10000000146")
    return "T.C. kimlik no uydurma görünüyor (gerçek kimlik numarasını yazın)";
  return "";
}
function kfVknGecerli(d){
  if(!/^\d{10}$/.test(d))return false;let t=0;
  for(let i=0;i<9;i++){const x=(+d[i]+10-(i+1))%10;let y=(x*Math.pow(2,10-(i+1)))%9;if(x!==0&&y===0)y=9;t+=y;}
  return (10-(t%10))%10===+d[9];
}
/* Telefon: gerçek operatör kodu, uydurma kalıp, ofis / ekip numarası. sec.sabit: sabit hat (0212, 0216…) kabul */
function kfTelHata(v,isim,sec){
  sec=sec||{};const s=String(v||"").trim();if(!s)return "";
  if(/^(\+|00)/.test(s)&&!/^(\+|00)90/.test(s.replace(/\s/g,"")))return ""; // yurt dışı
  const d=kfTelRakam(s);
  if(KF_OFIS_TEL.includes(d))return "ofisin telefonu yazılmış, müşterinin kendi numarasını yazın";
  for(const u of KF_EKIP){if(u.tel.includes(d)&&!kfEkipKendisi(isim,u))return "bu numara ekipten "+u.ad+" (danışman numarası), müşterinin kendi numarasını yazın";}
  if(d.length!==10)return "telefon 0 ile birlikte 11 hane olmalı";
  const sabit=/^[234]\d{9}$/.test(d);
  if(!/^5(0[1-7]|1[0-9]|3\d|4\d|5\d|6[01])\d{7}$/.test(d)&&!(sec.sabit&&sabit))
    return sabit?"cep telefonu olmalı (05xx…)":"telefon numarası geçersiz (böyle bir operatör kodu yok)";
  const abone=d.slice(3);
  if(/^(\d)\1{6}$/.test(abone)||/(\d)\1{5}/.test(d)||"01234567890".includes(abone)||"09876543210".includes(abone)||/^(\d\d)\1\1/.test(abone))
    return "telefon numarası uydurma görünüyor (gerçek numarayı yazın)";
  return "";
}
/* Ekip ve ofisin kişisel e-postaları adres yazılmadan, iz (SHA-256 ilk 20 hane) olarak tutulur (Umut 16.12: "ekip gmail adresleri ve kurumsal mailler de olmasın").
   Gmail'de nokta ve +ek yok sayılır (evsen.ozazman@ = evsenozazman@). */
function kfSha256(s){const K=[1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298];
  const b=unescape(encodeURIComponent(s)),n=b.length,w=[];for(let i=0;i<n;i++)w[i>>2]|=b.charCodeAt(i)<<(24-(i%4)*8);w[n>>2]|=0x80<<(24-(n%4)*8);const L=((n+8>>6)+1)*16;w[L-1]=n*8;for(let i=0;i<L;i++)w[i]=w[i]|0;
  let H=[1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225];const r=(x,c)=>(x>>>c)|(x<<(32-c));
  for(let j=0;j<L;j+=16){const W=w.slice(j,j+16);let [a,b2,c,d,e,f,g,h]=H;for(let i=0;i<64;i++){if(i>15){const x=W[i-15],y=W[i-2];W[i]=(W[i-16]+(r(x,7)^r(x,18)^(x>>>3))+W[i-7]+(r(y,17)^r(y,19)^(y>>>10)))|0;}
    const t1=(h+(r(e,6)^r(e,11)^r(e,25))+((e&f)^(~e&g))+K[i]+W[i])|0,t2=((r(a,2)^r(a,13)^r(a,22))+((a&b2)^(a&c)^(b2&c)))|0;h=g;g=f;f=e;e=(d+t1)|0;d=c;c=b2;b2=a;a=(t1+t2)|0;}
    H=[a,b2,c,d,e,f,g,h].map((v,i)=>(v+H[i])|0);}
  return H.map(v=>(v>>>0).toString(16).padStart(8,"0")).join("");}
function kfMailIz(s){let [y,a]=String(s||"").trim().toLowerCase().split("@");if(!a)return "";if(a==="gmail.com"||a==="googlemail.com"){y=y.split("+")[0].replace(/\./g,"");a="gmail.com";}return kfSha256(y+"@"+a).slice(0,20);}
/* E-posta: biçim, yazım hatası, uydurma, ofis adresi */
function kfMailHata(v,isim){
  const s=String(v||"").trim().toLowerCase();if(!s)return "";
  if(/[^\x00-\x7f]/.test(s))return "e-postada Türkçe harf (ı, ğ, ü, ş, ö, ç) ya da boşluk olamaz";
  if(!/^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(s)||/\.\.|^\.|\.@|@-/.test(s))return "e-posta biçimi hatalı";
  const [yerel,alan]=s.split("@");
  if(KF_OFIS_ALAN.some(a=>alan===a||alan.endsWith("."+a)))return "ofis / danışman e-postası yazılmış, müşterinin kendi e-postasını yazın";
  {const sahip=KF_EKIP_MAIL[kfMailIz(s)];if(sahip&&!(isim&&kfEkipKendisi(isim,KF_EKIP.find(u=>u.ad===sahip)||{ad:sahip})))return "bu e-posta ekipten "+sahip+" (danışman / ofis e-postası), müşterinin kendi e-postasını yazın";}
  if(KF_YAZIM[alan])return "e-posta yazım hatası: @"+alan+" değil @"+KF_YAZIM[alan]+" olmalı";
  if(KF_GECICI_ALAN.includes(alan))return "geçici (tek kullanımlık) e-posta yazılmış, kalıcı e-posta adresini yazın";
  if(KF_SAHTE_ALAN.includes(alan)||KF_SAHTE_YEREL.test(yerel)||/^(.)\1+$/.test(yerel))return "e-posta uydurma görünüyor (müşterinin gerçek e-postasını yazın)";
  if(alan==="gmail.com"&&yerel.replace(/\./g,"").length<6)return "gmail adresi en az 6 harf olur, e-posta hatalı";
  return "";
}
/* Farklı taraflara aynı TC / telefon / e-posta yazılmış mı. kisiler: [{rol, isim, tc, tel, mail}] */
function kfTekrarHata(kisiler){
  const h=[],gor={};
  kisiler.forEach(k=>{
    [["tc",String(k.tc||"").replace(/\D/g,""),"T.C. no"],["tel",kfTelRakam(k.tel),"telefon"],["mail",String(k.mail||"").trim().toLowerCase(),"e-posta"]].forEach(([t,v,ad])=>{
      if(!v||v.length<5)return;const a=t+":"+v;
      if(gor[a]&&gor[a]!==k.rol)h.push(k.rol+" ile "+gor[a]+" aynı "+ad+" girilmiş, her kişinin kendi bilgisi olmalı");
      else gor[a]=k.rol;
    });
  });
  return h;
}
/* Tek çağrı: hata listesi döner ("• Rol: mesaj") */
function kfKontrol(kisiler,sec){
  const h=[];
  kisiler.forEach(k=>{
    const r=k.rol;let m;
    if((m=kfTcHata(k.tc,k.tcSec||sec)))h.push(r+": "+m);
    if((m=kfTelHata(k.tel,k.isim,k.telSec||sec)))h.push(r+": "+m);
    if((m=kfMailHata(k.mail,k.isim)))h.push(r+": "+m);
  });
  return h.concat(kfTekrarHata(kisiler));
}
