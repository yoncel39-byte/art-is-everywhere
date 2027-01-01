/* Animasyon görevlerinin küçük örnekleri (SVG + CSS) ve kısa ders */
(function () {
  const yildiz = (x, y, r) => { let p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .45 : r; p.push((x + Math.cos(a) * k).toFixed(1) + ',' + (y + Math.sin(a) * k).toFixed(1)); } return p.join(' '); };
  const bulut = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="10" cy="12" r="8"/><circle cx="21" cy="8" r="10"/><circle cx="32" cy="12" r="8"/><rect x="8" y="11" width="26" height="9" rx="4.5"/></g>`;
  const ev = (d, c, p) => `<rect y="66" width="160" height="24" fill="${c}"/><path d="M58 66V46l18-14 18 14v20z" fill="${d}"/><rect x="70" y="50" width="12" height="16" fill="${p}"/>`;
  const S = {
    blink: `<rect width="160" height="90" fill="#2d2350"/><polygon class="a" points="${yildiz(80, 46, 26)}" fill="#ffe08a"/>`,
    sign: `<rect width="160" height="90" fill="#241b3d"/><rect x="28" y="24" width="104" height="42" rx="8" fill="none" stroke="#5b4f78" stroke-width="2"/><text x="80" y="56" text-anchor="middle" class="ya" fill="#62577c">AÇIK</text><text x="80" y="56" text-anchor="middle" class="ya a" fill="#ff9ec4">AÇIK</text>`,
    walk: `<rect width="160" height="90" fill="#f4e8d6"/><path d="M14 62H146" stroke="#b9a7cf" stroke-width="2" stroke-dasharray="1 13.6" stroke-linecap="round"/><circle class="a" cx="18" cy="48" r="9" fill="#c4527f"/>`,
    flower: `<rect width="160" height="90" fill="#cfe3f4"/><path d="M80 86V46" stroke="#4f8a68" stroke-width="4" stroke-linecap="round"/><path d="M80 72q12-2 15-11-13 0-15 11z" fill="#4f8a68"/><g class="a">${[0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="80" cy="26" rx="7" ry="13" fill="#ef9fbd" transform="rotate(${a} 80 38)"/>`).join('')}<circle cx="80" cy="38" r="7" fill="#ffe08a"/></g>`,
    slide: `<rect width="160" height="90" fill="#f6cfdc"/><rect class="a" x="12" y="32" width="28" height="28" rx="5" fill="#5a3a8c"/>`,
    parallax: `<rect width="160" height="90" fill="#9fc6e8"/><g class="a" fill="#d7e8f6">${bulut(20, 16, .8)}</g><g class="b" fill="#fff">${bulut(4, 42, 1.4)}</g>`,
    fade: `<rect width="160" height="90" fill="#dcd2f3"/><text x="80" y="55" text-anchor="middle" class="ya a" fill="#2b2140">Merhaba</text>`,
    daynight: `<g><rect width="160" height="90" fill="#bfe0f5"/><circle cx="124" cy="22" r="11" fill="#ffd66b"/>${ev('#f2b8a0', '#9ccf9f', '#7a5a4a')}</g><g class="a"><rect width="160" height="90" fill="#201a45"/><circle cx="124" cy="22" r="10" fill="#f3efd9"/><circle cx="30" cy="18" r="1.5" fill="#fff"/><circle cx="52" cy="30" r="1.2" fill="#fff"/><circle cx="92" cy="14" r="1.5" fill="#fff"/>${ev('#4d3c63', '#22395a', '#ffd66b')}</g>`,
    bounce: `<rect width="160" height="90" fill="#f4e8d6"/><rect y="78" width="160" height="12" fill="#d9c3a5"/><circle class="a" cx="80" cy="68" r="10" fill="#c4527f"/>`,
    bounceEase: `<rect width="160" height="90" fill="#f4e8d6"/><rect y="78" width="160" height="12" fill="#d9c3a5"/><ellipse class="b" cx="80" cy="79" rx="10" ry="2" fill="#a98f6d"/><circle class="a" cx="80" cy="68" r="10" fill="#c4527f"/>`,
    settle: `<rect width="160" height="90" fill="#cfe3f4"/><text x="80" y="55" text-anchor="middle" class="ya a" fill="#2b2140">Başlık</text>`,
    scene: `<rect width="160" height="90" fill="#2d2350"/><rect y="76" width="160" height="14" fill="#4b3c78"/><circle cx="134" cy="18" r="8" fill="#f3efd9"/><g class="b"><circle class="a" cx="34" cy="66" r="10" fill="#ff9ec4"/></g><text x="98" y="50" text-anchor="middle" class="ya c" fill="#ffe08a">SON</text>`
  };
  AIE.demo = function (id) {
    const ad = AIE.DEMO_ADLARI[id] ? id : 'slide';
    return `<figure class="demo d-${ad}"><svg viewBox="0 0 160 90" role="img" aria-label="Örnek animasyon: ${AIE.DEMO_ADLARI[ad]}">${S[ad]}</svg><figcaption>Hedef: ${AIE.DEMO_ADLARI[ad]}<button type="button" class="dugme ince demo-oynat" data-is="demo-oynat">Örneği oynat</button></figcaption></figure>`;
  };
  const baklava = (x, y, c) => `<rect x="${x - 4}" y="${y - 4}" width="8" height="8" transform="rotate(45 ${x} ${y})" fill="${c}"/>`;
  AIE.ders = function () {
    return `<div class="ders">
      <section><h3>1. Kare</h3><figure class="demo"><svg viewBox="0 0 160 60" role="img" aria-label="Yan yana dört kare; top her karede biraz ilerliyor">${[0, 1, 2, 3].map(i => `<rect x="${4 + i * 39}" y="8" width="35" height="44" rx="3" fill="#fff" stroke="#8a78ab"/><circle cx="${12 + i * 39 + i * 6}" cy="${40 - i * 6}" r="5" fill="#c4527f"/>`).join('')}</svg></figure>
      <p>Animasyon, arka arkaya gösterilen resimlerdir. Her bir resme <b>kare</b> (frame) denir. Resimler hızlı değişince göz bunu hareket sanır. Sayfa kenarına çizip hızla çevirdiğin defter gibi.</p></section>
      <section><h3>2. Kare hızı</h3><figure class="demo d-hiz"><svg viewBox="0 0 160 60" role="img" aria-label="Üç top: saniyede 4, 12 ve 24 kare ile ilerliyor"><rect width="160" height="60" fill="#f4e8d6"/>${[4, 12, 24].map((f, i) => `<text x="6" y="${16 + i * 18}" font-size="8" fill="#2b2140">${f} fps</text><circle class="h${f}" cx="42" cy="${13 + i * 18}" r="5" fill="#5a3a8c"/>`).join('')}</svg><figcaption><span>Üstteki kesik, alttaki akıcı</span><button type="button" class="dugme ince demo-oynat" data-is="demo-oynat">Örneği oynat</button></figcaption></figure>
      <p>Bir saniyede kaç kare gösterildiğidir; <b>fps</b> ile yazılır. 4 fps kesik kesik durur, 24 fps film gibi akar. İlk görevlerde az kare kullanacaksın, bu normal.</p></section>
      <section><h3>3. Keyframe</h3><figure class="demo"><svg viewBox="0 0 160 60" role="img" aria-label="Başta ve sonda iki keyframe, arası bilgisayar tarafından dolduruluyor"><rect width="160" height="60" fill="#dcd2f3"/><path d="M24 24H136" stroke="#8a78ab" stroke-dasharray="3 3"/>${[52, 80, 108].map(x => `<circle cx="${x}" cy="24" r="8" fill="#5a3a8c" opacity=".22"/>`).join('')}<circle cx="24" cy="24" r="8" fill="#5a3a8c"/><circle cx="136" cy="24" r="8" fill="#5a3a8c"/>${baklava(24, 47, '#9a6b00')}${baklava(136, 47, '#9a6b00')}</svg></figure>
      <p><b>Anahtar kare</b> demektir. “Başta burada, sonda şurada olsun” dersin; aradaki kareleri Photoshop doldurur. Timeline’da küçük bir baklava (◆) olarak görünür.</p></section>
      <section><h3>4. Zaman çizelgesi</h3><figure class="demo"><svg viewBox="0 0 160 60" role="img" aria-label="İki katman şeridi ve oynatma çizgisi"><rect width="160" height="60" fill="#2d2350"/>${[0, 1, 2, 3].map(i => `<text x="${40 + i * 32}" y="10" font-size="7" fill="#dcd2f3">${i} sn</text>`).join('')}<text x="5" y="28" font-size="7" fill="#fff">Top</text><text x="5" y="47" font-size="7" fill="#fff">Zemin</text><rect x="38" y="18" width="96" height="14" rx="2" fill="#b79be6"/><rect x="38" y="37" width="96" height="14" rx="2" fill="#b79be6"/>${baklava(46, 25, '#ffe08a')}${baklava(112, 25, '#ffe08a')}<path d="M78 12V56" stroke="#8fd0ff" stroke-width="2"/><path d="M74 12h8l-4 5z" fill="#8fd0ff"/></svg></figure>
      <p>Photoshop’ta adı <b>Timeline</b>. Soldan sağa zaman akar. Her katmanın bir şeridi vardır; mavi çizgi o an baktığın yeri gösterir. ${AIE.bicim('{Window > Timeline}')} ile açılır.</p></section></div>`;
  };
})();
