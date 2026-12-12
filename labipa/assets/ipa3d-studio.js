/* =========================================================================
   LAB IPA 3D STUDIO — Navigasi Sidebar, Tab, Fullscreen TV, & Modal CP/TP
   ========================================================================= */
(function () {
  var ICON_MAP = {
    dorong: '🧱',
    miring: '📐',
    newton: '⚡',
    konduksi: '🔥',
    konveksi: '🌀',
    radiasi: '☀️',
    rangkaian: '💡',
    ohm: '🎚️',
    komponen: '🔋',
    partikel: '🧊',
    kurva: '📈',
    perubahan: '⚗️',
    pemisahan: '🧪',
    distilasi: '🫧',
    'campuran-mikro': '🔦',
    indikator: '🌈',
    'skala-ph': '📊',
    titrasi: '💧',
    'sel-hewan': '🧬',
    'sel-tumbuhan': '🌿',
    hierarki: '🔬',
    organ: '🫁',
    perjalanan: '🍽️',
    vili: '🩺',
    sawah: '🌾',
    piramida: '🔺',
    jaring: '🕸️',
    orbit: '🪐',
    planet: '🔭',
    musim: '🌍',
    gerhana: '🌒',
    umbra: '🌑',
    fase: '🌊',
    lapisan: '🌋',
    tektonik: '🪨',
    seismik: '📡',
    kuis: '📝'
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

  window.initIpaTabs = function (tabMeta, onSwitch) {
    var topicId = document.body.getAttribute('data-topik');
    if (topicId) {
      try { localStorage.setItem('labipa:terakhir', topicId); } catch (e) {}
    }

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
      window.dispatchEvent(new CustomEvent('ipa3d:tabchange', { detail: { tab: tab } }));
      setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 30);
      if (typeof onSwitch === 'function') onSwitch(tab);
    }

    document.querySelectorAll('.nav-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectTab(btn.getAttribute('data-tab'));
      });
    });

    var first = document.querySelector('.nav-item.active') || document.querySelector('.nav-item');
    if (first) selectTab(first.getAttribute('data-tab'));
  };
})();
