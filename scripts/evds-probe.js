#!/usr/bin/env node
/** EVDS teşhis: TÜFE serilerini (2025=100 dahil) evds3 üzerinde listeler. */
const KEY = process.env.EVDS_API_KEY || '';
const B = 'https://evds3.tcmb.gov.tr/igmevdsms-dis/';
async function al(yol) {
  try {
    const r = await fetch(B + yol, { headers: { key: KEY, Accept: 'application/json' }, signal: AbortSignal.timeout(25000) });
    const t = await r.text();
    try { return JSON.parse(t); } catch (e) { console.log(`${yol} -> HTTP ${r.status} JSON değil: ${t.replace(/\s+/g,' ').slice(0,150)}`); return null; }
  } catch (e) { console.log(`${yol} -> bağlantı hatası ${e.message}`); return null; }
}
(async () => {
  const kat = await al('categories/type=json');
  const katlar = (Array.isArray(kat) ? kat : []).filter(k => k.CATEGORY_ID === 2005 || k.UST_CATEGORY_ID === 2005);
  for (const k of katlar) {
    console.log('KATEGORI', k.CATEGORY_ID, k.TOPIC_TITLE_TR);
    const dg = await al(`datagroups/mode=2&code=${k.CATEGORY_ID}&type=json`);
    for (const g of (Array.isArray(dg) ? dg : [])) {
      const kod = g.DATAGROUP_CODE;
      console.log('GRUP', kod, '|', g.DATAGROUP_NAME, '|', g.START_DATE, '-', g.END_DATE);
      const sl = await al(`serieList/type=json&code=${kod}`);
      for (const x of (Array.isArray(sl) ? sl : []).slice(0, 3))
        console.log('   SERI', x.SERIE_CODE, '|', String(x.SERIE_NAME).slice(0, 80), '|', x.START_DATE, '-', x.END_DATE);
    }
  }
})();
