/* =========================================================================
   LAB KIMIA — Shared Stimulus-Based Quiz Engine (PG & PG Kompleks B/S)
   ========================================================================= */
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  window.initChemQuiz = function (cfg) {
    var STIM = cfg.stim || {};
    var QUIZ = cfg.quiz || [];
    var targetId = cfg.targetId || 'quiz-root';
    var title = cfg.title || 'Uji Pemahaman';
    var qi = 0;
    var ANS = QUIZ.map(function () { return null; });
    var DONE = QUIZ.map(function () { return false; });
    var showRecap = false;

    function isRight(i) {
      var q = QUIZ[i], a = ANS[i];
      if (!DONE[i]) return null;
      return q.type === 'pg'
        ? a === q.ans
        : q.items.every(function (it, k) { return a[k] === it[1]; });
    }

    window.pickPG = function (k) { ANS[qi] = k; DONE[qi] = true; renderQuiz(); };
    window.pickBS = function (k, v) { var a = ANS[qi] || []; a[k] = v; ANS[qi] = a; renderQuiz(); };
    window.checkBS = function () { DONE[qi] = true; renderQuiz(); };
    window.goQ = function (k) { qi = Math.max(0, Math.min(QUIZ.length - 1, k)); showRecap = false; renderQuiz(); };
    window.showQuizRecap = function () { showRecap = true; renderQuiz(); };
    window.resetQuiz = function () { ANS.fill(null); DONE.fill(false); qi = 0; showRecap = false; renderQuiz(); };

    function renderRecap(root) {
      var score = QUIZ.reduce(function (n, _, k) { return n + (isRight(k) ? 1 : 0); }, 0);
      var nil = Math.round((score / Math.max(1, QUIZ.length)) * 100);
      var levels = {};
      QUIZ.forEach(function (q, k) {
        var L = (q.lv || 'C3').split(' · ')[0];
        levels[L] = levels[L] || [0, 0];
        levels[L][1]++;
        if (isRight(k)) levels[L][0]++;
      });
      var pesan = nil >= 80
        ? 'Sangat baik! Pemahaman konsep struktur kimia 3D dan analisis kuantitatifmu sudah kuat.'
        : nil >= 60
        ? 'Cukup baik. Tinjau kembali simulasi 3D pada subbab yang masih keliru.'
        : 'Ayo jelajahi lagi model molekul dan praktikum 3D tiap subbab, lalu coba kembali.';

      root.innerHTML =
        '<div class="recap"><h3 style="margin:0">' + esc(title) + '</h3>' +
        '<div class="big">' + nil + '</div>' +
        '<p>' + score + ' dari ' + QUIZ.length + ' soal benar · ' + pesan + '</p>' +
        '<table><tr><th>Level kognitif</th><th>Benar</th></tr>' +
        Object.keys(levels).sort().map(function (L) {
          return '<tr><td>' + esc(L) + '</td><td>' + levels[L][0] + ' / ' + levels[L][1] + '</td></tr>';
        }).join('') + '</table>' +
        '<div style="margin-top:18px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
        '<button class="btn" onclick="goQ(0)">Tinjau soal</button>' +
        '<button class="btn primary" onclick="resetQuiz()">Ulangi dari awal</button></div></div>';
    }

    function renderQuiz() {
      var root = document.getElementById(targetId);
      if (!root) return;
      if (showRecap) return renderRecap(root);
      var q = QUIZ[qi], s = STIM[q.s], done = DONE[qi], body = '';
      if (q.type === 'pg') {
        body = '<div class="opts">' + q.opts.map(function (o, k) {
          var cls = 'opt';
          if (done) { if (k === q.ans) cls += ' ok'; else if (k === ANS[qi]) cls += ' no'; }
          else if (ANS[qi] === k) cls += ' ok';
          return '<button class="' + cls + '" ' + (done ? 'disabled' : '') + ' onclick="pickPG(' + k + ')"><span class="k">' + 'ABCD'[k] + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>';
      } else {
        var a = ANS[qi] || [];
        body = '<table class="bs">' + q.items.map(function (it, k) {
          function tfBtn(val, txt) {
            var c = 'tf';
            if (done) { if (it[1] === val) c += ' ok'; else if (a[k] === val) c += ' no'; }
            else if (a[k] === val) c += ' sel';
            return '<button class="' + c + '" ' + (done ? 'disabled' : '') + ' onclick="pickBS(' + k + ',' + val + ')">' + txt + '</button>';
          }
          return '<tr><td>' + esc(it[0]) + '</td><td>' + tfBtn(true, 'Benar') + tfBtn(false, 'Salah') + '</td></tr>';
        }).join('') + '</table>';
        if (!done) {
          var full = q.items.every(function (_, k) { return typeof a[k] === 'boolean'; });
          body += '<button class="btn primary" style="margin-top:8px" ' + (full ? '' : 'disabled') + ' onclick="checkBS()">Periksa jawaban</button>';
        }
      }
      var r = isRight(qi);
      var fb = done ? '<div class="feedback show ' + (r ? 'good' : 'bad') + '"><b>' + (r ? 'Tepat!' : 'Belum tepat.') + '</b> ' + esc(q.exp) + '</div>' : '';
      var dots = QUIZ.map(function (_, k) {
        var rr = isRight(k);
        return '<button class="dot' + (k === qi ? ' cur' : '') + (rr === true ? ' ok' : rr === false ? ' no' : '') + '" onclick="goQ(' + k + ')" aria-label="Soal ' + (k + 1) + '">' + (k + 1) + '</button>';
      }).join('');
      root.innerHTML =
        '<div class="quiz"><div class="stim"><span class="stim-badge">' + esc(s.badge) + '</span><h3>' + esc(s.title) + '</h3><p>' + s.text + '</p>' + (s.html || '') + '</div>' +
        '<div class="qcard"><div class="q-meta"><span>Soal ' + (qi + 1) + ' dari ' + QUIZ.length + ' · ' + (q.type === 'pg' ? 'Pilihan ganda' : 'Pilihan ganda kompleks (Benar/Salah)') + '</span><span>' + esc(q.lv) + '</span></div>' +
        '<div class="q-text">' + esc(q.q) + '</div>' + body + fb +
        '<div class="q-nav"><div class="dots">' + dots + '</div><div style="display:flex;gap:8px"><button class="btn" ' + (qi === 0 ? 'disabled' : '') + ' onclick="goQ(' + (qi - 1) + ')">← Sebelumnya</button>' +
        (qi < QUIZ.length - 1 ? '<button class="btn primary" onclick="goQ(' + (qi + 1) + ')">Berikutnya →</button>' : '<button class="btn primary" onclick="showQuizRecap()">Lihat Hasil</button>') +
        '</div></div></div></div>';
    }

    renderQuiz();
  };
})();
