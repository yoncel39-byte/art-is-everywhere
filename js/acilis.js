/* Açılış: CIAO! → ART IS EVERYWHERE → perdeler */
AIE.acilis = function (zorla) {
  const a = document.getElementById('acilis'), kok = document.documentElement, site = document.getElementById('site');
  if (!zorla && !kok.classList.contains('acilis-var')) return;
  AIE.koy('acilisGunu', AIE.gun());
  kok.classList.add('acilis-var'); a.className = 'k1'; site.inert = true;
  const buton = document.getElementById('atolye'), az = AIE.azHareket();
  let bitti = false;
  const sayac = setTimeout(ikinci, 1500);
  function ikinci() { clearTimeout(sayac); if (bitti || a.className !== 'k1') return; a.className = 'k2'; buton.focus({ preventScroll: true }); }
  function kapat() {
    if (bitti) return; bitti = true; clearTimeout(sayac);
    kok.classList.remove('acilis-var'); a.className = ''; site.inert = false;
    a.onclick = null; document.removeEventListener('keydown', tus);
  }
  function perde() {
    if (a.classList.contains('perde')) return;
    if (az) return kapat();
    a.classList.add('perde');                                   // perdeler ortada buluşur
    setTimeout(() => { site.inert = false; a.classList.add('acil'); }, 520);   // poster kalkar, perdeler iki yana açılır
    setTimeout(kapat, 2050);
  }
  const tus = e => { if (e.key === 'Escape') kapat(); };
  document.addEventListener('keydown', tus);
  a.onclick = e => {
    if (e.target.closest('#atolye')) return perde();
    if (a.classList.contains('perde')) return kapat();
    if (a.className === 'k1') return ikinci();
    kapat();
  };
};
