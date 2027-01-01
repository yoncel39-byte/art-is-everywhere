/* Görev kabul edilince: artistic.png yaylanır, yıldızlar saçılır, 2 saniye sonra kapanır */
AIE.kutla = function () {
  document.querySelectorAll('.kutlama').forEach(x => x.remove());
  const k = document.createElement('div'); k.className = 'kutlama'; k.setAttribute('role', 'status');
  let y = '';
  for (let i = 0; i < 22; i++) {
    const aci = (i / 22) * Math.PI * 2 + Math.random() * .3, uz = 28 + Math.random() * 30, boy = [18, 26, 38, 54, 76][i % 5] + Math.random() * 8;
    y += `<i class="ky" style="--x:${(Math.cos(aci) * uz).toFixed(1)}vw;--y:${(Math.sin(aci) * uz).toFixed(1)}vh;--d:${(Math.random() < .5 ? -1 : 1) * (200 + Math.random() * 400) | 0}deg;--g:${(Math.random() * .18).toFixed(2)}s;width:${boy | 0}px;height:${boy | 0}px"></i>`;
  }
  k.innerHTML = y + (AIE.eksik && AIE.eksik.has('artistic.png') ? '<b class="kartist">artistic</b>' : '<img class="kartist" src="artistic.png" alt="">') + '<span class="gizli">Görev kabul edildi!</span>';
  document.body.append(k);
  const kapat = () => { if (!k.isConnected || k.classList.contains('bitti')) return; k.classList.add('bitti'); setTimeout(() => k.remove(), AIE.azHareket() ? 0 : 250); };
  k.onclick = kapat; setTimeout(kapat, 2000);
};
