/* =========================================================================
   LAB KIMIA 3D STUDIO — Navigasi Sidebar, Tab, Fullscreen TV, & Modal CP/TP
   ========================================================================= */
(function () {
  var ICON_MAP = {
    'alat-k3': '🥽',
    'ghs': '☣️',
    'prinsip-hijau': '🌿',
    'siklus-karbon': '♻️',
    'model-atom': '⚛️',
    'orbital': '🫧',
    'konfigurasi': '🔢',
    'spu': '📊',
    'kristal': '💎',
    'ikatan': '🔗',
    'vsepr': '🧬',
    'antar-molekul': '💧',
    'lavoisier': '⚖️',
    'penyetaraan': '⚗️',
    'mol': '🧪',
    'rumus-empiris': '📐',
    'daya-hantar': '💡',
    'ionisasi': '⚡',
    'biloks': '🔄',
    'redoks': '🔋',
    'hibridisasi': '🧬',
    'hidrokarbon': '⛽',
    'distilasi': '🏭',
    'oktan': '🔥',
    'eksoterm': '🌡️',
    'kalorimeter': '🔥',
    'hess': '📈',
    'energi-ikatan': '⚡',
    'tumbukan': '💥',
    'faktor-laju': '⏱️',
    'aktivasi': '⛰️',
    'orde-laju': '📉',
    'dinamis': '⚖️',
    'le-chatelier': '🔁',
    'kc-kp': '🧮',
    'haber-bosch': '🏭',
    'teori-ab': '⚗️',
    'indikator': '🌈',
    'titrasi': '🧪',
    'kekuatan-ab': '🔬',
    'garam': '🧂',
    'hidrolisis': '💧',
    'buffer': '🛡️',
    'buffer-darah': '🩸',
    'kelarutan': '🧊',
    'qsp-ksp': '⚖️',
    'ion-senama': '🧪',
    'pengendapan': '⬇️',
    'tekanan-uap': '💨',
    'titik-didih': '🌡️',
    'osmosis': '🫧',
    'diagram-fase': '📊',
    'sel-volta': '🔋',
    'deret-volta': '⚡',
    'elektrolisis': '🔌',
    'korosi': '🛡️',
    'uji-nyala': '🔥',
    'halogen': '🧪',
    'transisi': '💎',
    'kompleks': '💠',
    'gugus-fungsi': '🧬',
    'isomer': '🪞',
    'uji-organik': '🧪',
    'aplikasi-org': '💊',
    'resonansi': '⬡',
    'tata-nama-bz': '🏷️',
    'substitusi': '⚗️',
    'turunan-bz': '🧴',
    'polimer': '⛓️',
    'plastik': '♻️',
    'biomolekul': '🧬',
    'uji-bio': '🧪',
    'kuis': '📝'
  };

  document.querySelectorAll('.nav-item').forEach(function (btn) {
    var numEl = btn.querySelector('.nav-num');
    if (!numEl) return;
    var tab = btn.getAttribute('data-tab') || '';
    var icon = ICON_MAP[tab];
    if (icon) {
      numEl.textContent = icon;
      numEl.setAttribute('aria-hidden', 'true');
    }
  });

  window.toggleMenu = function (open) {
    var app = document.getElementById('app');
    if (app) app.classList.toggle('menu-open', !!open);
  };

  window.toggleCollapse = function () {
    var app = document.getElementById('app');
    var ico = document.getElementById('collapse-ico');
    if (!app) return;
    var c = app.classList.toggle('collapsed');
    if (ico) ico.textContent = c ? '▶' : '◀';
    setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 260);
  };

  window.toggleFullscreen = function () {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen && document.exitFullscreen();
    }
  };
  document.addEventListener('fullscreenchange', function () {
    var lbl = document.getElementById('fs-label');
    if (lbl) lbl.textContent = document.fullscreenElement ? 'Keluar Layar Penuh' : 'Layar Penuh (TV)';
  });

  window.openCP = function (show) {
    var m = document.getElementById('cp-modal');
    if (m) m.classList.toggle('open', !!show);
  };

  window.initChemTabs = function (tabMeta, onSwitch) {
    var topTitle = document.getElementById('top-title');
    var topTp = document.getElementById('top-tp');
    function selectTab(tab) {
      document.querySelectorAll('.nav-item').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tab') === tab);
      });
      document.querySelectorAll('.panel').forEach(function (p) {
        p.classList.toggle('active', p.id === 'panel-' + tab);
      });
      if (tabMeta && tabMeta[tab]) {
        if (topTitle) topTitle.textContent = tabMeta[tab].title;
        if (topTp) topTp.textContent = tabMeta[tab].tp;
      }
      window.toggleMenu(false);
      window.dispatchEvent(new CustomEvent('chem3d:tabchange', { detail: { tab: tab } }));
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 30);
      if (typeof onSwitch === 'function') onSwitch(tab);
    }

    document.querySelectorAll('.nav-item[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        selectTab(b.getAttribute('data-tab'));
      });
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') window.openCP(false);
    });
  };
})();
