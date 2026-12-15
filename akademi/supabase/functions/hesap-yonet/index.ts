// Yönetici hesap işlemleri: oluştur / şifre sıfırla / aktif-pasif / sil.
// Yalnızca aktif bir "admin" profilinin oturum jetonuyla çalışır. Servis anahtarı Supabase tarafından ortama verilir (koda yazılmaz).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

function yeniSifre(): string {
  const set = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const b = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(b, (x) => set[x % set.length]).join("");
}
const DOMAIN = "akademi.dogusportal.com"; // kullanıcı adı -> iç e-posta (kimse e-posta almaz/göndermez)

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const url = Deno.env.get("SUPABASE_URL")!;
    const svc = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const token = (req.headers.get("Authorization") || "").replace("Bearer ", "");
    const { data: u } = await svc.auth.getUser(token);
    if (!u?.user) return json({ hata: "Oturum yok" }, 401);
    const { data: p } = await svc.from("profiles").select("rol,aktif").eq("id", u.user.id).single();
    if (!p || p.rol !== "admin" || !p.aktif) return json({ hata: "Yetkisiz" }, 403);

    const b = await req.json();
    if (b.islem === "olustur") {
      const kadi = String(b.kullanici_adi || "").toLowerCase().trim();
      const ad = String(b.ad || "").trim();
      const rol = b.rol === "admin" ? "admin" : "danisman";
      if (!/^[a-z0-9._-]{3,30}$/.test(kadi)) return json({ hata: "Kullanıcı adı 3-30 karakter, küçük harf/rakam/nokta/tire olmalı" }, 400);
      if (ad.length < 2) return json({ hata: "Ad soyad gerekli" }, 400);
      const sifre = yeniSifre();
      const { data, error } = await svc.auth.admin.createUser({ email: `${kadi}@${DOMAIN}`, password: sifre, email_confirm: true });
      if (error) return json({ hata: error.message.includes("already") ? "Bu kullanıcı adı zaten var" : error.message }, 400);
      const { error: e2 } = await svc.from("profiles").insert({ id: data.user.id, kullanici_adi: kadi, ad, rol });
      if (e2) { await svc.auth.admin.deleteUser(data.user.id); return json({ hata: e2.message }, 400); }
      return json({ ok: true, kullanici_adi: kadi, sifre });
    }
    if (b.islem === "sifirla") {
      const sifre = yeniSifre();
      const { error } = await svc.auth.admin.updateUserById(b.user_id, { password: sifre });
      if (error) return json({ hata: error.message }, 400);
      await svc.from("profiles").update({ sifre_degistir: true }).eq("id", b.user_id);
      return json({ ok: true, sifre });
    }
    if (b.islem === "durum") {
      if (b.user_id === u.user.id) return json({ hata: "Kendi hesabınızı pasif yapamazsınız" }, 400);
      const aktif = !!b.aktif;
      const { error } = await svc.auth.admin.updateUserById(b.user_id, { ban_duration: aktif ? "none" : "876000h" });
      if (error) return json({ hata: error.message }, 400);
      await svc.from("profiles").update({ aktif }).eq("id", b.user_id);
      return json({ ok: true });
    }
    if (b.islem === "sil") {
      if (b.user_id === u.user.id) return json({ hata: "Kendi hesabınızı silemezsiniz" }, 400);
      const { data: hedef } = await svc.from("profiles").select("rol").eq("id", b.user_id).single();
      if (!hedef) return json({ hata: "Hesap bulunamadı" }, 404);
      if (hedef.rol === "admin") return json({ hata: "Yönetici hesabı buradan silinemez" }, 400);
      const { error } = await svc.auth.admin.deleteUser(b.user_id);
      if (error) return json({ hata: error.message }, 400);
      return json({ ok: true });
    }
    return json({ hata: "Bilinmeyen işlem" }, 400);
  } catch (e) {
    return json({ hata: String(e) }, 500);
  }
});
