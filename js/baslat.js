/* Sayfa çizilmeden önce çalışır: tema ve günlük açılış bilgisi */
window.AIE = window.AIE || {};
AIE.al = function (k) { try { return localStorage.getItem('aie.' + k); } catch (e) { return null; } };
AIE.koy = function (k, v) { try { v == null ? localStorage.removeItem('aie.' + k) : localStorage.setItem('aie.' + k, v); return true; } catch (e) { return false; } };
AIE.gun = function (d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
AIE.temaUygula = function () {
  var t = AIE.al('tema') || 'oto';
  var koyu = t === 'koyu' || (t === 'oto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.tema = koyu ? 'koyu' : 'acik';
};
AIE.temaUygula();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', AIE.temaUygula);
AIE.azHareket = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
if (AIE.al('acilisGunu') !== AIE.gun()) document.documentElement.classList.add('acilis-var');
