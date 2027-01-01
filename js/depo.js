/* Kayıt: IndexedDB. İlerleme, yüklenen işler ve sohbetler burada durur. API anahtarı burada DEĞİLDİR. */
(function () {
  const AD = 'art-is-everywhere', DEPOLAR = ['durum', 'isler', 'sohbet'];
  let vt = null;
  const bellek = { durum: new Map(), isler: new Map(), sohbet: new Map() };
  const bosIlerleme = () => ({ id: 'ilerleme', bitti: {}, uretilen: [], dersOkundu: false, gunler: [] });

  function ac() {
    return new Promise((tamam, hata) => {
      let i;
      try { i = indexedDB.open(AD, 1); } catch (e) { return hata(e); }
      i.onupgradeneeded = () => {
        i.result.createObjectStore('durum', { keyPath: 'id' });
        i.result.createObjectStore('isler', { keyPath: 'id' });
        i.result.createObjectStore('sohbet', { keyPath: 'id' });
      };
      i.onsuccess = () => { vt = i.result; vt.onversionchange = () => vt.close(); tamam(); };
      i.onerror = () => hata(i.error);
      i.onblocked = () => hata(new Error('engellendi'));
    });
  }
  function anlat(e) {
    if (e && e.name === 'QuotaExceededError') return new Error('Tarayıcıda yer kalmadı. Portfolyodan eski işleri silip tekrar dene.');
    return e || new Error('Kayıt yapılamadı.');
  }
  /* is(depolar) istekleri başlatır; dönüş değeri işlem bitince verilir */
  function islem(adlar, tur, is) {
    return new Promise((tamam, hata) => {
      const t = vt.transaction(adlar, tur); const sonuc = {};
      t.oncomplete = () => tamam(sonuc.deger);
      t.onerror = t.onabort = () => hata(anlat(t.error));
      try { is(t, d => { sonuc.deger = d; }); } catch (e) { hata(anlat(e)); try { t.abort(); } catch (_) {} }
    });
  }
  const al = (d, id) => vt ? islem([d], 'readonly', (t, ver) => { const i = t.objectStore(d).get(id); i.onsuccess = () => ver(i.result); }) : Promise.resolve(bellek[d].get(id));
  const hepsi = d => vt ? islem([d], 'readonly', (t, ver) => { const i = t.objectStore(d).getAll(); i.onsuccess = () => ver(i.result); }) : Promise.resolve([...bellek[d].values()]);
  const yaz = (d, n) => vt ? islem([d], 'readwrite', t => { t.objectStore(d).put(n); }) : (bellek[d].set(n.id, n), Promise.resolve());
  const sil = (d, id) => vt ? islem([d], 'readwrite', t => { t.objectStore(d).delete(id); }) : (bellek[d].delete(id), Promise.resolve());

  /* Oku-değiştir-yaz tek işlemde: iki sekme açıkken bile ilerleme ezilmez. is verilirse aynı anda kaydedilir. */
  function ilerlemeDegistir(fn, is) {
    if (!vt) {
      const p = bellek.durum.get('ilerleme') || bosIlerleme(); fn(p); bellek.durum.set('ilerleme', p);
      if (is) bellek.isler.set(is.id, is); return Promise.resolve(p);
    }
    return islem(['durum', 'isler'], 'readwrite', (t, ver) => {
      const d = t.objectStore('durum'), i = d.get('ilerleme');
      i.onsuccess = () => { const p = Object.assign(bosIlerleme(), i.result); fn(p); d.put(p); ver(p); };
      if (is) t.objectStore('isler').put(is);
    });
  }

  /* ---- Yedek ---- Biçim: "AIEYEDEK1" + 10 haneli JSON uzunluğu + JSON + dosyalar art arda */
  const IMZA = 'AIEYEDEK1';
  async function yedekle() {
    const [durum, isler, sohbet] = await Promise.all(DEPOLAR.map(hepsi));
    const dosyalar = [];
    const liste = isler.map(x => { const { dosya, ...gerisi } = x; dosyalar.push(dosya); return { ...gerisi, boyut: dosya.size }; });
    const json = new Blob([JSON.stringify({ uygulama: 'art-is-everywhere', surum: 1, tarih: new Date().toISOString(), durum, isler: liste, sohbet })]);
    return new Blob([IMZA, String(json.size).padStart(10, '0'), json, ...dosyalar], { type: 'application/octet-stream' });
  }
  async function yedekOku(dosya) {
    const bozuk = () => new Error('Bu dosya bir Art Is Everywhere yedeği değil veya bozulmuş.');
    const bas = await dosya.slice(0, 19).text();
    if (!bas.startsWith(IMZA)) throw bozuk();
    const boy = Number(bas.slice(9)); if (!Number.isInteger(boy) || boy <= 0) throw bozuk();
    let v; try { v = JSON.parse(await dosya.slice(19, 19 + boy).text()); } catch (e) { throw bozuk(); }
    if (v.uygulama !== 'art-is-everywhere' || !Array.isArray(v.isler) || !Array.isArray(v.durum) || !Array.isArray(v.sohbet)) throw bozuk();
    let yer = 19 + boy;
    const isler = [];
    for (const k of v.isler) {
      const { boyut, ...x } = k;
      if (typeof x.id !== 'string' || !(boyut >= 0) || yer + boyut > dosya.size) throw bozuk();
      /* Kopyasını al: seçilen dosya sonradan silinse de iş kaybolmasın */
      x.dosya = new Blob([await dosya.slice(yer, yer + boyut).arrayBuffer()], { type: ['image/png', 'image/jpeg', 'video/mp4'].includes(x.mime) ? x.mime : 'application/octet-stream' });
      yer += boyut; isler.push(x);
    }
    const p = v.durum.find(d => d && d.id === 'ilerleme') || {};
    const temiz = bosIlerleme();
    if (p.bitti && typeof p.bitti === 'object') temiz.bitti = p.bitti;
    if (Array.isArray(p.uretilen)) temiz.uretilen = p.uretilen.map(AIE.gorevDogrula).filter(Boolean);
    if (Array.isArray(p.gunler)) temiz.gunler = p.gunler.filter(g => /^\d{4}-\d\d-\d\d$/.test(g));
    temiz.dersOkundu = p.dersOkundu === true;
    return { tarih: v.tarih, ilerleme: temiz, isler, sohbet: v.sohbet.filter(s => s && typeof s.id === 'string' && Array.isArray(s.mesajlar)) };
  }
  function yedekYukle(v) {
    if (!vt) {
      DEPOLAR.forEach(d => bellek[d].clear()); bellek.durum.set('ilerleme', v.ilerleme);
      v.isler.forEach(x => bellek.isler.set(x.id, x)); v.sohbet.forEach(x => bellek.sohbet.set(x.id, x)); return Promise.resolve();
    }
    return islem(DEPOLAR, 'readwrite', t => {       // tek işlem: yarıda kalırsa eski kayıtlar aynen durur
      DEPOLAR.forEach(d => t.objectStore(d).clear());
      t.objectStore('durum').put(v.ilerleme);
      v.isler.forEach(x => t.objectStore('isler').put(x));
      v.sohbet.forEach(x => t.objectStore('sohbet').put(x));
    });
  }

  AIE.depo = {
    async baslat() { try { await ac(); } catch (e) { console.warn('IndexedDB açılamadı', e); } return !!vt; },
    al, hepsi, yaz, sil, ilerlemeDegistir, yedekle, yedekOku, yedekYukle,
    ilerleme: async () => Object.assign(bosIlerleme(), await al('durum', 'ilerleme'))
  };
})();
