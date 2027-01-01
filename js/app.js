/* Art Is Everywhere: sayfalar ve akış */
(function () {
  const $ = (s, k) => (k || document).querySelector(s);
  const ana = $('#ana'), uyari = $('#uyari'), detay = $('#detay');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  AIE.APP = { ps: { ad: 'Photoshop' }, ai: { ad: 'Illustrator' }, anim: { ad: 'Animasyon' }, psai: { ad: 'Photoshop + Illustrator' } };
  AIE.eksik = new Set();

  /* {File > New} → File › New (Dosya › Yeni)   **kalın** → kalın */
  AIE.bicim = m => String(m).split(/(\{[^{}]+\})/).map(p => {
    if (!/^\{[^{}]+\}$/.test(p)) return esc(p).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    const s = p.slice(1, -1).split('>').map(x => x.trim()), t = s.map(x => AIE.SOZLUK[x] || x);
    return '<span class="menu">' + s.map(esc).join(' › ') + '</span>' + (t.join() === s.join() ? '' : ' <span class="tr">(' + t.map(esc).join(' › ') + ')</span>');
  }).join('');
  const bicim = AIE.bicim;
  const liste = (d, c = '') => `<ul class="liste ${c}">${d.map(x => `<li>${bicim(x)}</li>`).join('')}</ul>`;
  const adimlar = d => `<ol class="liste adim">${d.map(x => `<li>${bicim(x)}</li>`).join('')}</ol>`;
  const tarih = z => new Date(z).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });

  const D = { ilerleme: null, isler: [], mesgul: new Map(), hata: new Map(), sonKabul: null, uretildi: false };
  let urller = [];
  const url = b => { const u = URL.createObjectURL(b); urller.push(u); return u; };
  const urlTemizle = () => { urller.forEach(u => URL.revokeObjectURL(u)); urller = []; };
  const duyur = m => { $('#canli').textContent = ''; setTimeout(() => { $('#canli').textContent = m; }, 30); };

  /* ---- İlerleme ---- */
  const gorevler = () => AIE.GOREVLER.concat(D.ilerleme.uretilen);
  const gecerli = () => gorevler().find(g => !D.ilerleme.bitti[g.id]);
  const gorevBul = id => gorevler().find(g => g.id === id);
  const sirali = () => [...D.isler].sort((a, b) => b.zaman - a.zaman);
  const sonIs = (tur, id) => sirali().find(i => i.tur === tur && i.hedefId === id);
  function seri() {
    const g = new Set(D.ilerleme.gunler), d = new Date(); d.setHours(12, 0, 0, 0);
    if (!g.has(AIE.gun(d))) d.setDate(d.getDate() - 1);
    let n = 0; while (g.has(AIE.gun(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function seriCiz() { const n = seri(); $('#seri').innerHTML = `<b>${n}</b> gün<span class="gizli"> üst üste görev yaptın</span>`; $('#seri').title = n ? `Üst üste ${n} gün görev yaptın` : 'Bir görev bitir, sayaç başlasın'; }
  async function tazele() { D.ilerleme = await AIE.depo.ilerleme(); D.isler = await AIE.depo.hepsi('isler'); seriCiz(); }

  /* ---- Ortak parçalar ---- */
  const onizle = (is, buyuk) => is.mime === 'video/mp4' ? `<video src="${url(is.dosya)}" ${buyuk ? 'controls loop' : 'muted loop controls'} playsinline preload="metadata" aria-label="${esc(is.baslik)} videosu"></video>` : `<img src="${url(is.dosya)}" alt="${esc(is.baslik)} için yüklediğin görsel" loading="lazy">`;
  const hatalarHTML = (h, b) => h && h.length ? `<h4>${b}</h4><ul class="liste">${h.map(x => `<li><b>${esc(x.hata)}</b>${x.nasil ? `<br>Nasıl düzeltirsin: ${bicim(x.nasil)}` : ''}</li>`).join('')}</ul>` : '';
  const iyiHTML = d => d && d.length ? `<h4>İyi yaptıkların</h4>${liste(d)}` : '';
  function sonucHTML(is) {
    const s = is.sonuc; if (!s) return '';
    if (is.tur === 'gorev') return `<p class="neden">${esc(s.neden)}</p>${s.eksikler && s.eksikler.length ? `<h4>Kabul için eksik olanlar</h4>${liste(s.eksikler)}` : ''}${hatalarHTML(s.hatalar, is.app === 'anim' ? 'En önemli ' + (s.hatalar || []).length + ' nokta' : 'Geliştirebileceğin yerler')}${iyiHTML(s.iyi)}`;
    if (!s.ilgili) return `<p class="neden"><b>Bu iş projeyle ilgili görünmediği için puanlanmadı.</b> ${esc(s.aciklama)}</p>${hatalarHTML(s.hatalar, 'Ne yapmalısın')}`;
    const cubuk = (ad, p) => p ? `<div class="puan"><span>${ad}</span><b>${Number(p.puan)}</b><i class="cubuk"><i style="width:${Number(p.puan)}%"></i></i><p>${esc(p.yorum)}</p></div>` : `<div class="puan"><span>${ad}</span><p>Bu işte yazı yok, puana katılmadı.</p></div>`;
    return `<div class="puanlar"><p class="genel"><b>${Number(s.genel)}</b><span>/ 100</span></p><div>${cubuk('Kompozisyon', s.kompozisyon)}${cubuk('Renk', s.renk)}${cubuk('Tipografi', s.tipografi)}</div></div><p>${esc(s.aciklama)}</p>${hatalarHTML(s.hatalar, 'Hataların ve çözümleri')}${iyiHTML(s.iyi)}`;
  }

  /* Yükleme alanı: tur = gorev | proje */
  function yukleHTML(tur, hedef) {
    const k = tur + ':' + hedef.id, video = hedef.app === 'anim', is = sonIs(tur, hedef.id), mesgul = D.mesgul.get(k), hata = D.hata.get(k);
    const bekliyor = is && is.durum === 'bekliyor', S = AIE.SINIR;
    const secici = (yazi, kucuk) => `<label class="${kucuk ? 'dugme ince' : 'birak'}" data-birak="${k}"><input type="file" class="gizli" data-yukle="${k}" accept="${video ? 'video/mp4,.mp4' : 'image/png,image/jpeg,.png,.jpg,.jpeg'}">${yazi}</label>`;
    let h = `<h2>İşini yükle</h2>`;
    if (bekliyor) {
      const ayar = hata && /^(anahtar|anahtarYok|izin|model|limit)$/.test(hata.kod);
      h += `<div class="bekleyen"><div class="onizleme">${onizle(is)}</div><p class="ad">${esc(is.ad)}</p>` +
        (mesgul ? `<p class="durum donen" role="status">${esc(mesgul)}</p>` :
          `<p class="durum ${hata ? 'kotu' : ''}" role="alert">${hata ? esc(hata.mesaj) : 'Bu dosya henüz değerlendirilmedi.'}</p><p class="kucuk">Dosyan kaydedildi, kaybolmaz.</p><div class="dugmeler"><button type="button" class="dugme" data-is="tekrar" data-id="${esc(is.id)}">Tekrar dene</button>${ayar ? '<a class="dugme ince" href="#/ayarlar">Ayarlar’ı aç</a>' : ''}${secici('Başka dosya seç', true)}</div>`) + `</div>`;
    } else {
      if (hata) h += `<p class="durum kotu" role="alert">${esc(hata.mesaj)}</p>`;
      if (mesgul) h += `<p class="durum donen" role="status">${esc(mesgul)}</p>`;
      else h += secici(`<b>${video ? 'MP4 dosyanı' : 'PNG veya JPG dosyanı'} seç</b><span>ya da buraya sürükleyip bırak</span>`);
      h += `<p class="kucuk sinir">${video ? `MP4 · en fazla ${S.videoMB} MB · en fazla ${S.videoSn} saniye` : `PNG veya JPG · en fazla ${S.gorselMB} MB`}</p>`;
      if (!AIE.gemini.anahtar()) h += `<p class="kucuk">Kontrol için Gemini anahtarı gerekiyor. <a href="#/ayarlar">Anahtarını ekle</a></p>`;
      if (tur === 'gorev' && is && is.durum === 'ret') h += `<div class="geri ret"><h3>Henüz kabul edilmedi</h3>${sonucHTML(is)}<p class="kucuk">Düzeltip yeniden yükle. Deneme sınırı yok.</p></div>`;
    }
    return h;
  }

  /* ---- Ana sayfa ---- */
  const kunye = g => `<p class="kunye"><span>${AIE.APP[g.app].ad}</span><span>${g.dk} dakika</span></p>`;
  function gorevAlani() {
    const g = gecerli(), hepsi = gorevler(), biten = hepsi.filter(x => D.ilerleme.bitti[x.id]).length, k = D.sonKabul;
    let h = k ? `<details class="geri kabul"><summary>“${esc(k.baslik)}” kabul edildi. Notlarını oku</summary>${sonucHTML(k)}</details>` : '';
    if (!g) {
      const m = D.mesgul.get('uret'), e = D.hata.get('uret');
      return h + `<article class="gorev"><header class="boya"><p class="sira">${biten} görev tamamlandı</p><h1>Bütün görevler bitti</h1><p>Gemini, şimdiye kadarki işlerine bakıp sana göre yenilerini hazırlayacak.</p></header><div class="tek">${m ? `<p class="durum donen" role="status">${esc(m)}</p>` : `${e ? `<p class="durum kotu" role="alert">${esc(e.mesaj)}</p>` : ''}<button type="button" class="dugme" data-is="uret">${e ? 'Tekrar dene' : 'Yeni görevler hazırla'}</button>`}</div></article>`;
    }
    const no = hepsi.indexOf(g) + 1;
    const bas = `<p class="sira">Görev ${no} / ${hepsi.length}</p><progress max="${hepsi.length}" value="${biten}" aria-label="Tamamlanan görevler">${biten}</progress>`;
    if (g.app === 'anim' && !D.ilerleme.dersOkundu)
      return h + `<article class="gorev"><header class="boya">${bas}<h1>Önce kısa bir ders</h1><p>Sıradaki görev ilk animasyonun. Başlamadan önce dört kelimeyi öğren; iki dakika sürer.</p></header><div class="tek">${AIE.ders()}<button type="button" class="dugme" data-is="ders-bitti">Okudum, göreve geç</button></div></article>`;
    return h + `<article class="gorev"><header class="boya">${bas}<h1>${esc(g.baslik)}</h1><p>${bicim(g.hedef)}</p>${kunye(g)}</header>
      <div class="iki"><div class="anlatim">${g.app === 'anim' ? AIE.demo(g.demo) : ''}
        <h2>Ölçü</h2><p>${bicim(g.olcu)}</p><h2>Adımlar</h2>${adimlar(g.adimlar)}<h2>Kabul için</h2>${liste(g.kriterler)}
        <details><summary>Dosyamı nasıl dışa aktarırım?</summary>${adimlar(AIE.TESLIM[g.app])}</details>
        ${g.app === 'anim' ? `<details><summary>Kare, fps, keyframe neydi?</summary>${AIE.ders()}</details>` : ''}</div>
      <div class="yukle">${yukleHTML('gorev', g)}<p class="kilit">Sıradaki görev, bu işin kabul edilince açılır.</p></div></div></article>`;
  }
  const enIyi = id => Math.max(-1, ...D.isler.filter(i => i.tur === 'proje' && i.hedefId === id && i.sonuc && i.sonuc.ilgili).map(i => Number(i.sonuc.genel)));
  const kutular = () => `<div class="kutular">${AIE.PROJELER.map((p, i) => { const b = enIyi(p.id); return `<a class="kutu boya" href="#/projeler/${p.id}"><span class="no">${i + 1}</span><h3>${esc(p.baslik)}</h3><p>${esc(p.ozet)}</p><p class="kunye"><span>${AIE.APP[p.app].ad}</span><span>${p.zorluk}</span><span>${p.sure}</span></p>${b >= 0 ? `<p class="enpuan">En iyi puanın: <b>${b}</b></p>` : ''}</a>`; }).join('')}</div>`;
  function anaSayfa() { ana.innerHTML = `<section id="gorevAlani">${gorevAlani()}</section><section class="bolum"><h2 class="buyuk">Projeler</h2><p class="giris">Kolaydan zora yedi proje. İstediğinden başlayabilirsin.</p>${kutular()}</section>`; otoUret(); }
  function projelerSayfasi() { ana.innerHTML = `<section class="bolum ilk"><h1>Projeler</h1><p class="giris">Her biri gerçek bir iş gibi: brief, ölçüler, adımlar ve teslim kriterleri. Sırayla zorlaşır, ama istediğinden başlayabilirsin.</p>${kutular()}</section>`; }

  /* ---- Proje sayfası ---- */
  const mesajBicim = m => esc(m).split(/\n{2,}/).map(b => '<p>' + b.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^\s*[*-]\s+/gm, '• ').replace(/^#+\s*/gm, '').replace(/\n/g, '<br>') + '</p>').join('');
  let sohbet = null;
  function sohbetMesajlari(id) {
    const m = (sohbet && sohbet.mesajlar) || [], w = D.mesgul.get('sohbet:' + id), e = D.hata.get('sohbet:' + id);
    return (m.length ? m.map(x => `<div class="msj ${x.kim === 'sen' ? 'sen' : 'ai'}"><span class="gizli">${x.kim === 'sen' ? 'Sen' : 'Gemini'}:</span>${mesajBicim(x.metin)}</div>`).join('') : '<p class="kucuk">Takıldığın yeri yaz. Örneğin: “Maske ekledim ama nesne kayboldu, neden?”</p>') +
      (w ? '<p class="durum donen">Gemini yazıyor…</p>' : '') + (e ? `<p class="durum kotu" role="alert">${esc(e.mesaj)}</p>` : '') +
      (!w && m.length && m[m.length - 1].kim === 'sen' ? `<button type="button" class="dugme ince" data-is="sohbet-tekrar" data-id="${id}">${e ? 'Tekrar dene' : 'Cevap iste'}</button>` : '');
  }
  function sohbetCiz(id) { const k = $('#mesajlar'); if (k && k.dataset.id === id) { k.innerHTML = sohbetMesajlari(id); k.scrollTop = k.scrollHeight; } }
  function projeYukle(p) {
    const s = sirali().find(i => i.tur === 'proje' && i.hedefId === p.id && i.sonuc);
    return yukleHTML('proje', p) + (s ? `<div class="geri"><h3>Son değerlendirmen</h3><p class="kucuk">${tarih(s.zaman)}</p>${sonucHTML(s)}</div>` : '');
  }
  async function projeSayfasi(id, sira) {
    const p = AIE.PROJELER.find(x => x.id === id); if (!p) { location.hash = '#/projeler'; return; }
    const s = (await AIE.depo.al('sohbet', id)) || { id, mesajlar: [] }; if (sira !== cizim) return; sohbet = s;
    ana.innerHTML = `<article class="proje"><header class="boya"><p class="sira">Proje ${AIE.PROJELER.indexOf(p) + 1} / 7</p><h1>${esc(p.baslik)}</h1><p>${esc(p.ozet)}</p><p class="kunye"><span>${AIE.APP[p.app].ad}</span><span>${p.zorluk}</span><span>${p.sure}</span></p></header>
      <div class="iki"><div class="anlatim"><h2>Brief</h2><p>${bicim(p.brief)}</p><h2>Ölçüler</h2>${liste(p.olculer)}<h2>Araçlar</h2>${liste(p.araclar)}<h2>Adım adım</h2>${adimlar(p.adimlar)}<h2>Teslim kriterleri</h2>${liste(p.kriterler)}</div>
      <div class="yan"><section class="yukle" id="projeYukle">${projeYukle(p)}</section>
      <section class="sohbet"><h2>Bu projeyi sor</h2><div id="mesajlar" data-id="${id}" aria-live="polite" tabindex="0" aria-label="Sohbet"></div><form id="soru" data-id="${id}"><label class="gizli" for="soruMetni">Sorun</label><textarea id="soruMetni" rows="2" maxlength="2000" placeholder="Sorunu yaz"></textarea><button class="dugme">Gönder</button></form></section></div></div></article>`;
    sohbetCiz(id);
  }
  async function sohbetGonder(id, metin) {
    const k = 'sohbet:' + id, p = AIE.PROJELER.find(x => x.id === id); if (D.mesgul.has(k) || !p) return;
    const s = (sohbet && sohbet.id === id) ? sohbet : ((await AIE.depo.al('sohbet', id)) || { id, mesajlar: [] });
    D.mesgul.set(k, '1'); D.hata.delete(k);
    try {
      if (metin) { const sonra = s.mesajlar[s.mesajlar.length - 1]; if (sonra && sonra.kim === 'sen') sonra.metin += '\n' + metin; else s.mesajlar.push({ kim: 'sen', metin }); await AIE.depo.yaz('sohbet', s); }
      sohbetCiz(id);
      const c = await AIE.gemini.sohbet(p, s.mesajlar);
      s.mesajlar.push({ kim: 'ai', metin: c }); await AIE.depo.yaz('sohbet', s);
    } catch (e) { D.hata.set(k, { mesaj: e.message, kod: e.kod }); }
    D.mesgul.delete(k); if (sohbet && sohbet.id === id) sohbet = s; sohbetCiz(id);
  }

  /* ---- Portfolyo ---- */
  let suzgec = 'hepsi';
  const DURUM = { kabul: 'Kabul edildi', ret: 'Tekrar çalışılacak', bekliyor: 'Değerlendirme bekliyor', puanli: 'Puanlandı' };
  const SUZ = { hepsi: ['Hepsi', () => true], gorev: ['Görevler', i => i.tur === 'gorev' && i.app !== 'anim'], anim: ['Animasyonlar', i => i.app === 'anim'], proje: ['Projeler', i => i.tur === 'proje'], bekleyen: ['Bekleyenler', i => i.durum === 'bekliyor'] };
  const etiket = i => i.durum === 'puanli' ? (i.sonuc.ilgili ? i.sonuc.genel + ' / 100' : 'Puanlanmadı') : DURUM[i.durum] || '';
  function portfolyo() {
    const l = sirali().filter(SUZ[suzgec][1]), n = Object.keys(D.ilerleme.bitti).length;
    ana.innerHTML = `<figure class="kapak"><img src="sehir.png" alt="Pastel renkli şehir çizimi"></figure><section class="bolum"><h1>Art Is Everywhere</h1><p class="giris">Portfolyom: ${n} görev tamamlandı, ${D.isler.length} iş kayıtlı.</p>
      <div class="suz" role="group" aria-label="Süz">${Object.entries(SUZ).map(([k, v]) => `<button type="button" data-is="suz" data-id="${k}" aria-pressed="${k === suzgec}">${v[0]}</button>`).join('')}</div>
      ${l.length ? `<div class="isler">${l.map(i => `<article class="is"><div class="onizleme">${onizle(i)}</div><h3>${esc(i.baslik)}</h3><p class="kucuk">${esc((AIE.APP[i.app] || {}).ad)} · ${tarih(i.zaman)}</p><p class="rozet r-${esc(i.durum)}">${esc(etiket(i))}</p><button type="button" class="dugme ince" data-is="detay" data-id="${esc(i.id)}">Değerlendirmeyi gör</button></article>`).join('')}</div>`
        : `<p class="bos">${D.isler.length ? 'Bu bölümde iş yok.' : 'Burada yüklediğin işler duracak. <a href="#/">İlk görevine başla</a>'}</p>`}</section>`;
  }
  function detayAc(id) {
    const i = D.isler.find(x => x.id === id); if (!i) return; const u = url(i.dosya);
    detay.innerHTML = `<button type="button" class="dugme ince kapat" data-is="detay-kapat">Kapat</button><h2>${esc(i.baslik)}</h2><p class="kucuk">${esc((AIE.APP[i.app] || {}).ad)} · ${tarih(i.zaman)} · ${esc(etiket(i))}</p><div class="onizleme buyuk">${onizle(i, true)}</div>
      ${i.sonuc ? sonucHTML(i) : `<p>Bu iş henüz değerlendirilmedi. <a href="${i.tur === 'proje' ? '#/projeler/' + esc(i.hedefId) : '#/'}">Sayfasına gidip tekrar dene</a></p>`}<div class="dugmeler"><a class="dugme ince" href="${u}" download="${esc(i.ad)}">Dosyayı indir</a><button type="button" class="dugme ince tehlike" data-is="sil" data-id="${esc(i.id)}">İşi sil</button></div>`;
    detay.showModal();
  }

  /* ---- Ayarlar ---- */
  function ayarlar() {
    const t = AIE.al('tema') || 'oto';
    ana.innerHTML = `<section class="bolum ilk dar"><h1>Ayarlar</h1>
      <section class="panel"><h2>Gemini bağlantısı</h2>
        <p>İşlerini Google’ın yapay zekâsı Gemini değerlendirir. Ücretsiz bir anahtar gerekir:</p>
        <ol class="liste adim"><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a> sayfasını aç ve Google hesabınla gir.</li><li><b>Create API key</b> düğmesine bas, çıkan anahtarı kopyala.</li><li>Aşağıdaki kutuya yapıştır, sonra bağlantıyı test et.</li></ol>
        <label for="anahtar">API anahtarı</label><input id="anahtar" type="password" autocomplete="off" spellcheck="false" value="${esc(AIE.gemini.anahtar())}">
        <label class="tik"><input type="checkbox" id="goster"> Anahtarı göster</label>
        <label for="model">Model adı</label><input id="model" list="modeller" autocomplete="off" spellcheck="false" value="${esc(AIE.gemini.model())}"><datalist id="modeller"><option value="gemini-3.8-flash"><option value="gemini-3.5-flash-lite"><option value="gemini-helium"></datalist>
        <p class="kucuk">Önerilen: ${AIE.VARSAYILAN_MODEL}. Limitin dolarsa gemini-3.5-flash-lite dene.</p>
        <div class="dugmeler"><button type="button" class="dugme" data-is="sina">Kaydet ve bağlantıyı test et</button><button type="button" class="dugme ince" data-is="modeller">Modelleri listele</button><button type="button" class="dugme ince" data-is="anahtar-sil">Anahtarı sil</button></div>
        <p id="sinaSonuc" class="durum" role="status"></p><div id="modelListe" class="dugmeler"></div>
        <p class="kucuk">Anahtar yalnız bu tarayıcıda saklanır ve yalnız Google’a gönderilir; yedek dosyasına girmez. Ortak bilgisayarda kullanma. Ücretsiz katmanda Google, gönderdiğin içerikleri ürünlerini geliştirmek için kullanabilir; özel fotoğraflarını yükleme.</p></section>
      <section class="panel"><h2>Görünüm</h2><div class="suz" role="group" aria-label="Tema">${[['oto', 'Cihaza uy'], ['acik', 'Açık'], ['koyu', 'Koyu']].map(([k, a]) => `<button type="button" data-is="tema" data-id="${k}" aria-pressed="${k === t}">${a}</button>`).join('')}</div><button type="button" class="dugme ince" data-is="acilis">Açılışı yeniden izle</button></section>
      <section class="panel"><h2>Yedek</h2><p>İlerlemen, işlerin ve sohbetlerin bu tarayıcıda durur. Tarayıcı verilerini silersen kaybolur; arada bir yedek al.</p><div class="dugmeler"><button type="button" class="dugme" data-is="yedek">Yedeği indir</button><label class="dugme ince"><input type="file" class="gizli" id="yedekDosya">Yedekten geri yükle</label></div><p id="yedekSonuc" class="durum" role="status"></p></section></section>`;
  }

  /* ---- Yükleme ve değerlendirme ---- */
  const hedefBul = (tur, id) => tur === 'gorev' ? gorevBul(id) : AIE.PROJELER.find(p => p.id === id);
  async function yukle(k, dosya) {
    const [tur, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)], h = hedefBul(tur, id);
    if (!h || !dosya || D.mesgul.has(k)) return;
    if (tur === 'gorev' && (gecerli() || {}).id !== id) return ciz();
    D.hata.delete(k); D.mesgul.set(k, 'Dosya kontrol ediliyor…'); bolumCiz(k);
    let is;
    try {
      const o = await AIE.gemini.dosyaIncele(dosya, h.app === 'anim');
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      const eski = sonIs(tur, id);
      is = { id: 'is-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7), tur, hedefId: id, baslik: h.baslik, app: h.app, ad: dosya.name, dosya: new Blob([await dosya.arrayBuffer()], { type: o.mime }), ...o, zaman: Date.now(), durum: 'bekliyor', sonuc: null };
      await AIE.depo.yaz('isler', is);                                  // önce kaydet, sonra Gemini’ye sor
      if (eski && eski.durum === 'bekliyor') await AIE.depo.sil('isler', eski.id);
      await tazele();
    } catch (e) { D.hata.set(k, { mesaj: e.message || 'Dosya kaydedilemedi.', kod: e.kod }); D.mesgul.delete(k); return bolumCiz(k); }
    D.mesgul.delete(k); return degerlendir(is);
  }
  async function degerlendir(is) {
    const k = is.tur + ':' + is.hedefId, h = hedefBul(is.tur, is.hedefId); if (!h || D.mesgul.has(k)) return;
    const bilgi = m => { D.mesgul.set(k, m); const d = $('.donen', $('[data-alan="' + k + '"]') || ana); if (d && yolda(k)) d.textContent = m; };
    D.hata.delete(k); D.mesgul.set(k, 'Dosya hazırlanıyor…'); bolumCiz(k);
    try {
      if (is.tur === 'gorev') {
        const s = await AIE.gemini.gorevDegerlendir(h, is, bilgi), yeni = { ...is, sonuc: s, durum: s.kabul ? 'kabul' : 'ret' };
        if (s.kabul) {
          const gun = AIE.gun();
          await AIE.depo.ilerlemeDegistir(p => { if (!p.bitti[is.hedefId]) p.bitti[is.hedefId] = { gun, isId: is.id, zaman: Date.now() }; if (!p.gunler.includes(gun)) p.gunler.push(gun); }, yeni);
          D.sonKabul = yeni;
        } else { await AIE.depo.yaz('isler', yeni); duyur('Henüz kabul edilmedi. ' + s.neden); }
        D.mesgul.delete(k); await tazele();
        if (s.kabul) { AIE.kutla(); const r = rota()[0]; if (r === '' || r === 'portfolyo') ciz(); if (r === '') scrollTo({ top: 0, behavior: AIE.azHareket() ? 'auto' : 'smooth' }); return; }
      } else {
        const s = await AIE.gemini.projePuanla(h, is, bilgi);
        await AIE.depo.yaz('isler', { ...is, sonuc: s, durum: 'puanli' }); duyur(s.ilgili ? 'Puanın ' + s.genel : 'Bu iş puanlanmadı');
        D.mesgul.delete(k); await tazele();
      }
    } catch (e) { if (!e.kod) console.error(e); D.hata.set(k, { mesaj: e.kod || e instanceof Error && !(e instanceof TypeError) ? e.message : 'Beklenmeyen bir sorun oldu. Tekrar dene.', kod: e.kod }); D.mesgul.delete(k); }
    bolumCiz(k);
  }
  async function uret() {
    if (D.mesgul.has('uret') || gecerli()) return;
    D.hata.delete('uret'); D.mesgul.set('uret', 'Gemini sana göre yeni görevler hazırlıyor…'); bolumCiz('gorev:');
    try {
      const son = sirali().filter(i => i.tur === 'gorev' && i.sonuc).slice(0, 15);
      const gecmis = son.map(i => `- ${i.baslik} (${AIE.APP[i.app].ad}, ${i.durum === 'kabul' ? 'kabul' : 'ret'}): ${i.sonuc.neden} Gelişim: ${(i.sonuc.hatalar || []).map(x => x.hata).join('; ') || 'yok'}`).join('\n') || 'Kayıt yok.';
      const yeni = await AIE.gemini.gorevUret(gecmis, gorevler().map(g => g.baslik));
      await AIE.depo.ilerlemeDegistir(p => { const acik = p.uretilen.some(g => !p.bitti[g.id]); if (!acik) p.uretilen.push(...yeni); }); await tazele();
    } catch (e) { D.hata.set('uret', { mesaj: e.message, kod: e.kod }); }
    D.mesgul.delete('uret'); bolumCiz('gorev:');
  }
  function otoUret() { if (!gecerli() && !D.uretildi && AIE.gemini.anahtar()) { D.uretildi = true; uret().then(() => { D.uretildi = D.hata.has('uret'); }); } }

  /* ---- Yönlendirme ---- */
  const rota = () => { const p = location.hash.replace(/^#\/?/, '').split('/'); return [p[0] || '', p[1]]; };
  const yolda = k => { const [r, id] = rota(); return k.startsWith('gorev:') ? r === '' : r === 'projeler' && k === 'proje:' + id; };
  function bolumCiz(k) {
    if (!yolda(k)) return;
    if (k.startsWith('gorev:')) { const a = $('#gorevAlani'); if (!a) return; const acik = [...a.querySelectorAll('.anlatim details')].map(d => d.open); a.innerHTML = gorevAlani(); [...a.querySelectorAll('.anlatim details')].forEach((d, i) => { d.open = !!acik[i]; }); }
    else { const a = $('#projeYukle'); if (a) a.innerHTML = projeYukle(AIE.PROJELER.find(p => 'proje:' + p.id === k)); }
  }
  let cizim = 0;
  function ciz() {
    const n = ++cizim, [r, id] = rota(); urlTemizle(); if (detay.open) detay.close();
    const b = { '': 'Ana sayfa', projeler: 'Projeler', portfolyo: 'Portfolyo', ayarlar: 'Ayarlar' };
    document.title = r && b[r] ? b[r] + ' · Art Is Everywhere' : 'Art Is Everywhere';
    document.querySelectorAll('.ust nav a').forEach(a => { a.getAttribute('href') === '#/' + r ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (r === 'projeler') return id ? projeSayfasi(id, n) : projelerSayfasi();
    if (r === 'portfolyo') return portfolyo();
    if (r === 'ayarlar') return ayarlar();
    anaSayfa();
  }
  addEventListener('hashchange', async () => { if (rota()[0] === '') D.sonKabul = D.sonKabul && D.sonKabul.goruldu ? null : D.sonKabul; await ciz(); scrollTo(0, 0); ana.focus({ preventScroll: true }); if (D.sonKabul) D.sonKabul.goruldu = true; });

  /* ---- Olaylar ---- */
  const ayarKaydet = () => { AIE.koy('anahtar', $('#anahtar').value.trim() || null); const m = $('#model').value.trim(); AIE.koy('model', m && m !== AIE.VARSAYILAN_MODEL ? m : null); if (!m) $('#model').value = AIE.VARSAYILAN_MODEL; };
  const yaz = (s, m, iyi) => { const e = $(s); if (e) { e.textContent = m; e.className = 'durum' + (iyi === true ? ' iyi' : iyi === false ? ' kotu' : iyi === 'don' ? ' donen' : ''); } };
  const ISLER = {
    'demo-oynat': b => { const d = b.closest('.demo'); d.classList.toggle('oynat'); b.textContent = d.classList.contains('oynat') ? 'Örneği durdur' : 'Örneği oynat'; },
    'ders-bitti': async () => { await AIE.depo.ilerlemeDegistir(p => { p.dersOkundu = true; }); await tazele(); ciz(); scrollTo(0, 0); },
    tekrar: b => { const i = D.isler.find(x => x.id === b.dataset.id); if (i) degerlendir(i); },
    uret, 'sohbet-tekrar': b => sohbetGonder(b.dataset.id),
    suz: b => { suzgec = b.dataset.id; ciz(); const y = $(`[data-is=suz][data-id=${suzgec}]`); if (y) y.focus(); },
    detay: b => detayAc(b.dataset.id), 'detay-kapat': () => detay.close(),
    sil: async b => { if (!confirm('Bu iş portfolyodan silinsin mi? Görev tamamlanmış sayılmaya devam eder.')) return; await AIE.depo.sil('isler', b.dataset.id); await tazele(); detay.close(); ciz(); },
    tema: b => { AIE.koy('tema', b.dataset.id); AIE.temaUygula(); document.querySelectorAll('[data-is=tema]').forEach(x => x.setAttribute('aria-pressed', x === b)); },
    acilis: () => AIE.acilis(true),
    sina: async b => { ayarKaydet(); b.disabled = true; yaz('#sinaSonuc', 'Gemini’ye bağlanılıyor…', 'don'); try { const m = await AIE.gemini.sina(); yaz('#sinaSonuc', 'Bağlantı çalışıyor. ' + m + ' cevap verdi.', true); } catch (e) { yaz('#sinaSonuc', e.message, false); } b.disabled = false; },
    modeller: async b => { ayarKaydet(); b.disabled = true; yaz('#sinaSonuc', 'Modeller alınıyor…', 'don'); try { const l = await AIE.gemini.modeller(); yaz('#sinaSonuc', l.length ? 'Kullanmak istediğin modele tıkla. Adında flash geçenler ücretsiz kullanıma en uygun olanlardır.' : 'Kullanılabilir model bulunamadı.', l.length > 0); const d = $('#modelListe'); if (d) d.innerHTML = l.map(m => `<button type="button" class="dugme ince" data-is="model-sec" data-id="${esc(m)}">${esc(m)}</button>`).join(''); } catch (e) { yaz('#sinaSonuc', e.message, false); } b.disabled = false; },
    'model-sec': b => { $('#model').value = b.dataset.id; ayarKaydet(); yaz('#sinaSonuc', b.dataset.id + ' seçildi ve kaydedildi. Şimdi bağlantıyı test et.', true); },
    'anahtar-sil': () => { AIE.koy('anahtar', null); $('#anahtar').value = ''; yaz('#sinaSonuc', 'Anahtar bu tarayıcıdan silindi.', true); },
    yedek: async () => { yaz('#yedekSonuc', 'Yedek hazırlanıyor…', 'don'); try { const b = await AIE.depo.yedekle(), a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = 'art-is-everywhere-yedek-' + AIE.gun() + '.aie'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); yaz('#yedekSonuc', 'Yedek indirildi. API anahtarın dosyada yok.', true); } catch (e) { yaz('#yedekSonuc', 'Yedek alınamadı. ' + e.message, false); } }
  };
  document.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b && ISLER[b.dataset.is]) ISLER[b.dataset.is](b); else if (e.target === detay) detay.close(); });
  document.addEventListener('submit', e => { if (e.target.id !== 'soru') return; e.preventDefault(); const t = $('#soruMetni'), m = t.value.trim(), id = e.target.dataset.id; if (!m || D.mesgul.has('sohbet:' + id)) return; t.value = ''; sohbetGonder(id, m); });
  document.addEventListener('keydown', e => { if (e.target.id === 'soruMetni' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); } });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset.yukle) { const d = t.files[0]; if (d) yukle(t.dataset.yukle, d); }
    else if (t.id === 'goster') $('#anahtar').type = t.checked ? 'text' : 'password';
    else if (t.id === 'anahtar' || t.id === 'model') ayarKaydet();
    else if (t.id === 'yedekDosya' && t.files[0]) {
      const d = t.files[0]; t.value = ''; yaz('#yedekSonuc', 'Yedek okunuyor…', 'don');
      try {
        const v = await AIE.depo.yedekOku(d);
        if (!confirm(`${tarih(v.tarih)} tarihli yedekte ${Object.keys(v.ilerleme.bitti).length} tamamlanmış görev ve ${v.isler.length} iş var. Şu anki kayıtların bunlarla değiştirilsin mi?`)) return yaz('#yedekSonuc', 'Geri yükleme iptal edildi. Hiçbir şey değişmedi.');
        await AIE.depo.yedekYukle(v); D.sonKabul = null; D.hata.clear(); await tazele(); yaz('#yedekSonuc', 'Yedek geri yüklendi.', true);
      } catch (h) { yaz('#yedekSonuc', h.message, false); }
    }
  });
  ['dragover', 'dragleave', 'drop'].forEach(o => document.addEventListener(o, e => {
    const b = e.target.closest && e.target.closest('[data-birak]'); if (o !== 'dragleave') e.preventDefault();
    if (b) b.classList.toggle('ustunde', o === 'dragover');
    if (b && o === 'drop' && e.dataTransfer.files[0]) yukle(b.dataset.birak, e.dataTransfer.files[0]);
  }));

  /* ---- Başlangıç ---- */
  const notlar = new Map();
  function uyar(k, m) { notlar.set(k, m); uyari.innerHTML = [...notlar.values()].map(x => `<p>${esc(x)}</p>`).join(''); }
  ['monet.png', 'perde.png', 'sehir.png', 'yildiz.png', 'artistic.png'].forEach(ad => {
    const r = new Image(); r.onerror = () => { AIE.eksik.add(ad); document.documentElement.classList.add('eksik-' + ad.split('.')[0]); uyar('gorsel', `Eksik görsel: ${[...AIE.eksik].join(', ')}. Site çalışmaya devam ediyor; dosyayı deponun ana dizinine ekleyince düzelir.`); }; r.src = ad;
  });
  AIE.acilis();
  (async () => {
    if (!await AIE.depo.baslat()) uyar('depo', 'Tarayıcın kayıt yapmaya izin vermiyor (gizli pencere olabilir). Sayfayı kapatırsan ilerlemen kaybolur.');
    await tazele(); await ciz();
  })().catch(e => { console.error(e); ana.innerHTML = '<p class="bos">Kayıtların açılamadı. Sayfayı yenile; sorun sürerse sitenin açık olduğu diğer sekmeleri kapat.</p>'; });
})();
