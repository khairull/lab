/* =========================================================================
   LAB FISIKA 3D STUDIO — Sidebar Thematic Icons & Smooth UX Enhancer
   ========================================================================= */
(function () {
  var ICON_MAP = {
    jangka: '📏', mikro: '🔬', berulang: '⏱️', akurasi: '🎯',
    air: '💧', surya: '☀️', angin: '🌬️', hemat: '🏠',
    rumahkaca: '🌍', data: '📈', es: '🧊', jejak: '👣',
    glbb: '🏎️', vertikal: '🚀', parabola: '⚽', melingkar: '🎡',
    newton: '📦', gesek: '🛞', miring: '📐', katrol: '⚙️',
    usaha: '💪', bandul: '🕰️', impuls: '💥', tumbukan: '🎱',
    torsi: '🔧', gelinding: '🛞', setimbang: '⚖️', titikberat: '📍',
    muai: '🌡️', kalor: '🔥', black: '☕', termo: '♨️',
    berjalan: '〰️', stasioner: '🎸', doppler: '🚑', intensitas: '🔊',
    coulomb: '⚡', kapasitor: '🔋', rangkaian: '🔌',
    lorentz: '🌀', induksi: '⚡', generator: '🔄',
    ohm: '💡', hambatan: '➰', kirchhoff: '🔀', daya: '⚡',
    cermin: '🪞', bias: '🌈', lensa: '🔍', mata: '👓',
    foto: '☀️', relativitas: '🛸', peluruhan: '☢️', ikat: '⚛️',
    kuis: '📝'
  };

  var isMagnet = /\/magnet(\/|$)/i.test(location.pathname);

  document.querySelectorAll('.nav-item').forEach(function (btn) {
    var numEl = btn.querySelector('.nav-num');
    if (!numEl) return;
    var tab = btn.getAttribute('data-tab') || '';
    var icon = ICON_MAP[tab];
    if (tab === 'medan') icon = isMagnet ? '🧲' : '✨';
    if (icon) {
      numEl.textContent = icon;
      numEl.setAttribute('aria-hidden', 'true');
    }
  });

  var bp = document.querySelector('.brand-text p');
  if (bp && !/3D/i.test(bp.textContent)) {
    bp.textContent = bp.textContent.replace('Topik ', '') + ' · 3D Lab';
  }
})();
