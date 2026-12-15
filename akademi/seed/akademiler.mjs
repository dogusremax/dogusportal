import m1 from './m1.mjs'; import m2 from './m2.mjs'; import m3 from './m3.mjs';
export const aktif = {
  slug:'gayrimenkul-pazarlama-fotografcilik', sira:1, yayinda:true,
  baslik:'Gayrimenkul Pazarlama ve Fotoğrafçılık Akademisi',
  slogan:'Her ilan bir kartvizit, her sunum bir marka değeridir.',
  aciklama:'Telefonla profesyonel fotoğraf, ilan hazırlama, kat planı, bölge uzmanlığı ve yayın öncesi kalite kontrolü.',
  moduller:[...m1,...m2,...m3]
};
const taslak=(slug,sira,baslik,aciklama)=>({slug,sira,baslik,aciklama,slogan:'',yayinda:false,moduller:[]});
export const taslaklar=[
  taslak('portfoy-kazanma',2,'Portföy Kazanma Akademisi','Yeni portföy bulma ve mülk sahibini kazanma.'),
  taslak('satis-muzakere',3,'Satış ve Müzakere Akademisi','Satış süreci ve müzakere teknikleri.'),
  taslak('musteri-yonetimi',4,'Müşteri Yönetimi Akademisi','Müşteri ilişkileri ve takip.'),
  taslak('degerleme',5,'Gayrimenkul Değerleme Akademisi','Doğru fiyatlandırma ve değerleme.'),
  taslak('bolge-uzmanligi',6,'Bölge Uzmanlığı Akademisi','Bölgeyi tanıma ve uzmanlık oluşturma.'),
  taslak('sosyal-medya',7,'Sosyal Medya Akademisi','Danışmanlar için sosyal medya kullanımı.')
];
export const hepsi=[aktif,...taslaklar];
