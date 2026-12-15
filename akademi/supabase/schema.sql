-- Doğuş Akademi · veritabanı şeması (Supabase / Postgres)
-- Canlı projede 4 geçişle uygulandı: akademi_temel_sema, akademi_sinav_adim_adim, modul_tamamla_duzelt, medya_admin_oku.
-- Bu dosya hepsinin birleşik, son halidir; boş bir projeye bir kez çalıştırılabilir.
create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  kullanici_adi text not null unique check (kullanici_adi ~ '^[a-z0-9._-]{3,30}$'),
  ad text not null,
  rol text not null default 'danisman' check (rol in ('admin','danisman')),
  aktif boolean not null default true,
  sifre_degistir boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.akademiler (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, baslik text not null, slogan text, aciklama text,
  sira int not null default 0, yayinda boolean not null default true, created_at timestamptz not null default now()
);
create table public.moduller (
  id uuid primary key default gen_random_uuid(),
  akademi_id uuid not null references public.akademiler(id) on delete cascade,
  sira int not null, baslik text not null, aciklama text, hedef text, mesaj text,
  sure_dk int not null default 15, gorsel_url text,
  icerik jsonb not null default '{"bloklar":[],"yapilacaklar":[],"kacinilacaklar":[]}',
  kontrol jsonb not null default '[]', kontrol_baslik text,
  yayinda boolean not null default true, created_at timestamptz not null default now(),
  unique (akademi_id, sira)
);
create table public.sorular (
  id uuid primary key default gen_random_uuid(),
  modul_id uuid not null references public.moduller(id) on delete cascade,
  sira int not null, soru text not null, secenekler jsonb not null, dogru int not null, aciklama text not null,
  unique (modul_id, sira)
);
create table public.ilerleme (
  user_id uuid not null references public.profiles(id) on delete cascade,
  modul_id uuid not null references public.moduller(id) on delete cascade,
  ders_okundu boolean not null default false, kontrol jsonb not null default '[]',
  tamamlandi_at timestamptz, ilk_erisim timestamptz not null default now(), son_erisim timestamptz not null default now(),
  primary key (user_id, modul_id)
);
create table public.sinav_sonuclari (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  modul_id uuid not null references public.moduller(id) on delete cascade,
  dogru_sayisi int not null default 0, toplam int not null, puan int not null default 0,
  gecti boolean not null default false, cevaplar jsonb not null default '{}',
  bitti boolean not null default true, created_at timestamptz not null default now()
);
create index on public.sinav_sonuclari (user_id, modul_id);
create table public.ayarlar (anahtar text primary key, deger jsonb not null, updated_at timestamptz not null default now());

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select rol = 'admin' and aktif from public.profiles where id = auth.uid()), false) $$;
create or replace function public.is_aktif() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select aktif from public.profiles where id = auth.uid()), false) $$;
revoke all on function public.is_admin(), public.is_aktif() from public, anon;
grant execute on function public.is_admin(), public.is_aktif() to authenticated;

alter table public.profiles enable row level security; alter table public.akademiler enable row level security;
alter table public.moduller enable row level security; alter table public.sorular enable row level security;
alter table public.ilerleme enable row level security; alter table public.sinav_sonuclari enable row level security;
alter table public.ayarlar enable row level security;

create policy profiles_sel on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy profiles_adm on public.profiles for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy akademiler_sel on public.akademiler for select to authenticated using (public.is_admin() or (public.is_aktif() and yayinda));
create policy akademiler_adm on public.akademiler for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy moduller_sel on public.moduller for select to authenticated using (public.is_admin() or (public.is_aktif() and yayinda));
create policy moduller_adm on public.moduller for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy sorular_adm on public.sorular for all to authenticated using (public.is_admin()) with check (public.is_admin());  -- doğru cevaplar yalnızca yöneticide
create policy ilerleme_sel on public.ilerleme for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy sinav_sel on public.sinav_sonuclari for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy ayarlar_sel on public.ayarlar for select to authenticated using (public.is_aktif());
create policy ayarlar_adm on public.ayarlar for all to authenticated using (public.is_admin()) with check (public.is_admin());
-- ilerleme ve sinav_sonuclari'na kullanıcı yazamaz: yalnızca aşağıdaki fonksiyonlar (security definer) yazar.

create or replace function public.ders_ac(p_modul uuid) returns public.ilerleme language plpgsql security definer set search_path = public as $$
declare r public.ilerleme;
begin
  if not public.is_aktif() then raise exception 'Hesap pasif veya oturum yok'; end if;
  if not exists (select 1 from moduller where id = p_modul and (yayinda or public.is_admin())) then raise exception 'Modül bulunamadı'; end if;
  insert into ilerleme (user_id, modul_id) values (auth.uid(), p_modul)
  on conflict (user_id, modul_id) do update set son_erisim = now() returning * into r;
  return r;
end $$;
create or replace function public.ders_okundu(p_modul uuid) returns public.ilerleme language plpgsql security definer set search_path = public as $$
declare r public.ilerleme;
begin
  perform public.ders_ac(p_modul);
  update ilerleme set ders_okundu = true, son_erisim = now() where user_id = auth.uid() and modul_id = p_modul returning * into r;
  return r;
end $$;
create or replace function public.kontrol_isaretle(p_modul uuid, p_madde text, p_deger boolean) returns public.ilerleme
language plpgsql security definer set search_path = public as $$
declare r public.ilerleme; k jsonb;
begin
  perform public.ders_ac(p_modul);
  select kontrol into k from moduller where id = p_modul;
  if not exists (select 1 from jsonb_array_elements(k) e where e->>'id' = p_madde) then raise exception 'Geçersiz madde'; end if;
  if p_deger then
    update ilerleme set kontrol = case when kontrol ? p_madde then kontrol else kontrol || to_jsonb(p_madde) end, son_erisim = now()
     where user_id = auth.uid() and modul_id = p_modul returning * into r;
  else
    update ilerleme set kontrol = coalesce((select jsonb_agg(x) from jsonb_array_elements(kontrol) x where x #>> '{}' <> p_madde), '[]'::jsonb),
      tamamlandi_at = null, son_erisim = now() where user_id = auth.uid() and modul_id = p_modul returning * into r;
  end if;
  return r;
end $$;
create or replace function public.sorulari_getir(p_modul uuid) returns table (id uuid, sira int, soru text, secenekler jsonb)
language sql stable security definer set search_path = public as $$
  select s.id, s.sira, s.soru, s.secenekler from sorular s join moduller m on m.id = s.modul_id
   where s.modul_id = p_modul and public.is_aktif() and (m.yayinda or public.is_admin()) order by s.sira $$;
create or replace function public.sinav_baslat(p_modul uuid) returns uuid language plpgsql security definer set search_path = public as $$
declare n int; yid uuid;
begin
  perform public.ders_ac(p_modul);
  select count(*) into n from sorular where modul_id = p_modul;
  if n = 0 then raise exception 'Bu modülde sınav yok'; end if;
  insert into sinav_sonuclari (user_id, modul_id, toplam, bitti) values (auth.uid(), p_modul, n, false) returning sinav_sonuclari.id into yid;
  return yid;
end $$;
create or replace function public.soru_cevapla(p_deneme uuid, p_soru uuid, p_secim int) returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.sinav_sonuclari; s public.sorular; ok boolean;
begin
  select * into d from sinav_sonuclari where id = p_deneme and user_id = auth.uid();
  if not found or d.bitti then raise exception 'Geçersiz sınav'; end if;
  select * into s from sorular where id = p_soru and modul_id = d.modul_id;
  if not found then raise exception 'Geçersiz soru'; end if;
  if d.cevaplar ? p_soru::text then raise exception 'Bu soru zaten cevaplandı'; end if;
  ok := p_secim = s.dogru;
  update sinav_sonuclari set cevaplar = cevaplar || jsonb_build_object(p_soru::text, jsonb_build_object('s', p_secim, 'd', ok)) where id = p_deneme;
  return jsonb_build_object('dogru_mu', ok, 'dogru_index', s.dogru, 'aciklama', s.aciklama);
end $$;
create or replace function public.sinav_bitir(p_deneme uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare d public.sinav_sonuclari; dogru int; p int; g boolean;
begin
  select * into d from sinav_sonuclari where id = p_deneme and user_id = auth.uid();
  if not found then raise exception 'Geçersiz sınav'; end if;
  if d.bitti then return jsonb_build_object('dogru', d.dogru_sayisi, 'toplam', d.toplam, 'puan', d.puan, 'gecti', d.gecti); end if;
  if (select count(*) from jsonb_object_keys(d.cevaplar)) < d.toplam then raise exception 'Tüm soruları cevaplamalısınız'; end if;
  select count(*) into dogru from jsonb_each(d.cevaplar) e where (e.value->>'d')::boolean;
  p := round(100.0 * dogru / d.toplam); g := p >= 70;   -- geçme puanı %70
  update sinav_sonuclari set bitti = true, dogru_sayisi = dogru, puan = p, gecti = g where id = p_deneme;
  return jsonb_build_object('dogru', dogru, 'toplam', d.toplam, 'puan', p, 'gecti', g);
end $$;
create or replace function public.modul_tamamla(p_modul uuid) returns jsonb language plpgsql security definer set search_path = public as $$
declare ip public.ilerleme; m public.moduller; eksik jsonb := '[]'; kt int; isaretli int; soru_var boolean; gecti_mi boolean;
begin
  perform public.ders_ac(p_modul);
  select * into m from moduller where id = p_modul;
  select * into ip from ilerleme where user_id = auth.uid() and modul_id = p_modul;
  if not ip.ders_okundu then eksik := eksik || '"Dersi okuyup \"Dersi bitirdim\" düğmesine basmalısınız"'::jsonb; end if;
  kt := jsonb_array_length(m.kontrol);
  if kt > 0 then
    select count(*) into isaretli from jsonb_array_elements(m.kontrol) e where ip.kontrol ? (e->>'id');
    if isaretli < kt then eksik := eksik || to_jsonb('Kontrol listesinde ' || (kt - isaretli) || ' madde tamamlanmadı'); end if;
  end if;
  select exists(select 1 from sorular where modul_id = p_modul) into soru_var;
  if soru_var then
    select exists(select 1 from sinav_sonuclari s where s.user_id = auth.uid() and s.modul_id = p_modul and s.bitti and s.gecti) into gecti_mi;
    if not gecti_mi then eksik := eksik || '"Değerlendirmeyi en az %70 ile geçmelisiniz"'::jsonb; end if;
  end if;
  if jsonb_array_length(eksik) > 0 then return jsonb_build_object('tamam', false, 'eksik', eksik); end if;
  update ilerleme i set tamamlandi_at = coalesce(i.tamamlandi_at, now()), son_erisim = now() where i.user_id = auth.uid() and i.modul_id = p_modul;
  return jsonb_build_object('tamam', true, 'eksik', '[]'::jsonb);
end $$;
create or replace function public.sifre_degistirildi() returns void language sql security definer set search_path = public as $$
  update profiles set sifre_degistir = false where id = auth.uid(); $$;
create or replace function public.sinav_gonder(p_modul uuid, p_cevaplar jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
begin raise exception 'Kullanımdan kaldırıldı: sinav_baslat / soru_cevapla / sinav_bitir kullanın'; end $$;

create or replace function public.rapor_ozet() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare sonuc jsonb;
begin
  if not public.is_admin() then raise exception 'Yetkisiz'; end if;
  select coalesce(jsonb_agg(x order by x->>'ad'), '[]') into sonuc from (
    select jsonb_build_object('id', p.id, 'ad', p.ad, 'kullanici_adi', p.kullanici_adi, 'aktif', p.aktif,
      'tamamlanan', (select count(*) from ilerleme i join moduller m on m.id = i.modul_id join akademiler a on a.id = m.akademi_id where i.user_id = p.id and i.tamamlandi_at is not null and m.yayinda and a.yayinda),
      'devam', (select count(*) from ilerleme i join moduller m on m.id = i.modul_id join akademiler a on a.id = m.akademi_id where i.user_id = p.id and i.tamamlandi_at is null and m.yayinda and a.yayinda),
      'toplam', (select count(*) from moduller m join akademiler a on a.id = m.akademi_id where m.yayinda and a.yayinda),
      'sinav_ort', (select round(avg(puan)) from (select distinct on (modul_id) puan from sinav_sonuclari where user_id = p.id and bitti order by modul_id, created_at desc) q),
      'son_erisim', (select max(son_erisim) from ilerleme where user_id = p.id)) as x
    from profiles p where p.rol = 'danisman') t;
  return sonuc;
end $$;
create or replace function public.rapor_modul() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare sonuc jsonb;
begin
  if not public.is_admin() then raise exception 'Yetkisiz'; end if;
  select coalesce(jsonb_agg(x order by x->>'akademi', (x->>'sira')::int), '[]') into sonuc from (
    select jsonb_build_object('id', m.id, 'akademi', a.baslik, 'sira', m.sira, 'baslik', m.baslik,
      'tamamlayan', (select count(*) from ilerleme i join profiles p on p.id = i.user_id where i.modul_id = m.id and i.tamamlandi_at is not null and p.rol = 'danisman' and p.aktif),
      'baslayan', (select count(*) from ilerleme i join profiles p on p.id = i.user_id where i.modul_id = m.id and i.tamamlandi_at is null and p.rol = 'danisman' and p.aktif),
      'sinav_ort', (select round(avg(puan)) from sinav_sonuclari s join profiles p on p.id = s.user_id where s.modul_id = m.id and s.bitti and p.rol = 'danisman')) as x
    from moduller m join akademiler a on a.id = m.akademi_id where m.yayinda and a.yayinda) t;
  return sonuc;
end $$;

revoke all on function public.ders_ac(uuid), public.ders_okundu(uuid), public.kontrol_isaretle(uuid,text,boolean), public.sorulari_getir(uuid),
  public.sinav_baslat(uuid), public.soru_cevapla(uuid,uuid,int), public.sinav_bitir(uuid), public.modul_tamamla(uuid),
  public.sifre_degistirildi(), public.rapor_ozet(), public.rapor_modul(), public.sinav_gonder(uuid,jsonb) from public, anon;
grant execute on function public.ders_ac(uuid), public.ders_okundu(uuid), public.kontrol_isaretle(uuid,text,boolean), public.sorulari_getir(uuid),
  public.sinav_baslat(uuid), public.soru_cevapla(uuid,uuid,int), public.sinav_bitir(uuid), public.modul_tamamla(uuid),
  public.sifre_degistirildi(), public.rapor_ozet(), public.rapor_modul() to authenticated;

insert into storage.buckets (id, name, public) values ('akademi-medya', 'akademi-medya', true) on conflict (id) do nothing;
create policy medya_yaz on storage.objects for insert to authenticated with check (bucket_id = 'akademi-medya' and public.is_admin());
create policy medya_guncelle on storage.objects for update to authenticated using (bucket_id = 'akademi-medya' and public.is_admin());
create policy medya_sil on storage.objects for delete to authenticated using (bucket_id = 'akademi-medya' and public.is_admin());
create policy medya_oku_admin on storage.objects for select to authenticated using (bucket_id = 'akademi-medya' and public.is_admin());
