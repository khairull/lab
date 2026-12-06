/* =========================================================================
   LAB FISIKA — REAL 3D WEBGL ENGINE (Three.js r128)
   360° Touch/Mouse Orbit · Zoom · Soft Shadows · 2D/3D Toggle · PBR Studio
   ========================================================================= */
(function () {
  if (window.Lab3D) return;

  const queue = [];
  let threeReady = false;
  let threeLoading = false;

  function loadThree(cb) {
    if (window.THREE) { threeReady = true; cb(); return; }
    queue.push(cb);
    if (threeLoading) return;
    threeLoading = true;

    const urls = [
      'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
    ];
    let idx = 0;
    function tryNext() {
      if (idx >= urls.length) return;
      const s = document.createElement('script');
      s.src = urls[idx++];
      s.onload = function () {
        threeReady = true;
        while (queue.length) { try { queue.shift()(); } catch (e) { console.error(e); } }
      };
      s.onerror = tryNext;
      document.head.appendChild(s);
    }
    tryNext();
  }

  // Inject minimal HUD styles once
  const st = document.createElement('style');
  st.textContent = `
    .lab3d-wrap {
      position: relative;
      width: 100%;
      height: 410px;
      background: radial-gradient(circle at 50% 25%, #162947 0%, #0b1628 65%, #060d18 100%);
      overflow: hidden;
      touch-action: none;
    }
    .canvas-stage > .lab3d-wrap { height: 100%; min-height: 410px; }
    @media (max-width: 600px) { .lab3d-wrap { height: 310px; } }
    .lab3d-wrap canvas { width: 100% !important; height: 100% !important; display: block; cursor: grab; filter: none !important; }
    .lab3d-wrap canvas:active { cursor: grabbing; }
    .lab3d-hud {
      position: absolute; top: 10px; left: 12px; right: 12px;
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      pointer-events: none; z-index: 5; flex-wrap: wrap;
    }
    .lab3d-badge {
      font-size: 11px; font-weight: 800; letter-spacing: 0.04em;
      padding: 5px 11px; border-radius: 999px;
      background: rgba(9, 19, 36, 0.78); backdrop-filter: blur(6px);
      color: #7dd3fc; border: 1px solid rgba(125, 211, 252, 0.35);
      pointer-events: none;
    }
    .lab3d-btns { display: flex; gap: 6px; pointer-events: auto; }
    .lab3d-btn {
      font-family: inherit; font-size: 12px; font-weight: 700;
      padding: 5px 11px; border-radius: 9px;
      background: rgba(15, 23, 42, 0.82); color: #e2e8f0;
      border: 1px solid rgba(148, 163, 184, 0.35);
      cursor: pointer; backdrop-filter: blur(6px);
      transition: all 0.15s ease;
    }
    .lab3d-btn:hover { background: #0284c7; border-color: #38bdf8; color: #fff; }
    canvas.c-main {
      height: 410px !important;
      background: radial-gradient(circle at 50% 18%, #162b4d 0%, #0d1b33 58%, #071020 100%) !important;
      border-radius: 12px;
    }
    @media (max-width: 600px) { canvas.c-main { height: 310px !important; } }
  `;
  document.head.appendChild(st);

  // Helpers
  function val(id, fb) {
    const el = document.getElementById(id);
    if (!el) return fb;
    const v = parseFloat(el.value);
    return isNaN(v) ? fb : v;
  }

  function str(id, fb) {
    const el = document.getElementById(id);
    return el ? String(el.value) : (fb || '');
  }

  function metal(color, metalness, roughness) {
    return new THREE.MeshStandardMaterial({
      color: color,
      metalness: metalness !== undefined ? metalness : 0.65,
      roughness: roughness !== undefined ? roughness : 0.28
    });
  }

  function glass(color, opacity) {
    return new THREE.MeshPhysicalMaterial({
      color: color || 0xbae6fd,
      transparent: true,
      opacity: opacity !== undefined ? opacity : 0.26,
      roughness: 0.08,
      metalness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  function glow(color, intensity) {
    return new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: intensity || 0.7,
      roughness: 0.25,
      metalness: 0.2
    });
  }

  function arrow(color, length, radius) {
    const g = new THREE.Group();
    const r = radius || 0.06;
    const mat = glow(color, 0.45);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 12), mat);
    shaft.position.y = 0.5;
    const head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.4, 0.35, 14), mat);
    head.position.y = 1.15;
    g.add(shaft, head);
    g.setLength = function (L) {
      const len = Math.max(0.01, L);
      g.visible = L > 0.05;
      shaft.scale.y = len;
      shaft.position.y = len / 2;
      head.position.y = len + 0.16;
    };
    g.setLength(length || 1);
    return g;
  }

  function spriteLabel(text, accent) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 88;
    const cx = c.getContext('2d');
    function draw(txt) {
      cx.clearRect(0, 0, 512, 88);
      cx.fillStyle = 'rgba(9, 19, 36, 0.9)';
      cx.strokeStyle = accent || '#38bdf8';
      cx.lineWidth = 4;
      cx.beginPath();
      cx.roundRect(8, 8, 496, 72, 16);
      cx.fill(); cx.stroke();
      cx.fillStyle = '#f8fafc';
      cx.font = 'bold 28px Consolas, Segoe UI, sans-serif';
      cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(txt, 256, 45, 472);
    }
    draw(text);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(3.4, 0.58, 1);
    sp.setText = function (t) { draw(t); tex.needsUpdate = true; };
    return sp;
  }

  function glassCylinder(r, h, matOpt) {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 36, 1, true), matOpt || glass(0xbae6fd, 0.24));
    const rimMat = metal(0xe2e8f0, 0.7, 0.2);
    const topRim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 36), rimMat);
    topRim.rotation.x = Math.PI / 2; topRim.position.y = h / 2;
    const botRim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 10, 36), rimMat);
    botRim.rotation.x = Math.PI / 2; botRim.position.y = -h / 2;
    g.add(wall, topRim, botRim);
    return g;
  }

  const activeStages = [];

  const DARK_MAP = {
    '#0f2942': '#f1f5f9', '#0f172a': '#f1f5f9', '#1e293b': '#f1f5f9',
    '#111827': '#f1f5f9', '#000': '#f1f5f9', '#000000': '#f1f5f9', 'black': '#f1f5f9',
    '#334155': '#cbd5e1', '#475569': '#94a3b8', '#64748b': '#94a3b8',
    '#78350f': '#f59e0b', '#92400e': '#f59e0b'
  };

  function mapDarkColor(v) {
    if (typeof v !== 'string') return v;
    const low = v.trim().toLowerCase();
    if (DARK_MAP[low]) return DARK_MAP[low];
    if (low.indexOf('rgba(15,41,66,') === 0 || low.indexOf('rgba(15, 41, 66,') === 0) {
      return v.replace(/rgba\(\s*15\s*,\s*41\s*,\s*66\s*,/i, 'rgba(148,163,184,');
    }
    if (low.indexOf('rgba(51,65,85,') === 0 || low.indexOf('rgba(51, 65, 85,') === 0) {
      return v.replace(/rgba\(\s*51\s*,\s*65\s*,\s*85\s*,/i, 'rgba(148,163,184,');
    }
    return v;
  }

  function patchDark2D(canvas) {
    const origGetCtx = canvas.getContext;
    const fillDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'fillStyle');
    const strokeDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'strokeStyle');
    canvas.getContext = function (type) {
      const ctx = origGetCtx.apply(this, arguments);
      if (type !== '2d' || !ctx || ctx.__lab2dPatched) return ctx;
      ctx.__lab2dPatched = true;
      if (fillDesc && fillDesc.set) {
        Object.defineProperty(ctx, 'fillStyle', {
          configurable: true,
          get: function () { return fillDesc.get.call(this); },
          set: function (v) { fillDesc.set.call(this, mapDarkColor(v)); }
        });
      }
      if (strokeDesc && strokeDesc.set) {
        Object.defineProperty(ctx, 'strokeStyle', {
          configurable: true,
          get: function () { return strokeDesc.get.call(this); },
          set: function (v) { strokeDesc.set.call(this, mapDarkColor(v)); }
        });
      }
      const origClear = ctx.clearRect;
      ctx.clearRect = function (x, y, w, h) {
        origClear.call(this, x, y, w, h);
        if (x === 0 && y === 0 && w > 80 && h > 80) {
          this.save();
          if (strokeDesc && strokeDesc.set) strokeDesc.set.call(this, 'rgba(56, 189, 248, 0.06)');
          this.lineWidth = 1;
          this.beginPath();
          for (let gx = 40; gx < w; gx += 40) { this.moveTo(gx, 0); this.lineTo(gx, h); }
          for (let gy = 40; gy < h; gy += 40) { this.moveTo(0, gy); this.lineTo(w, gy); }
          this.stroke();
          if (fillDesc && fillDesc.set) fillDesc.set.call(this, 'rgba(7, 16, 32, 0.55)');
          this.fillRect(0, h - 18, w, 18);
          if (strokeDesc && strokeDesc.set) strokeDesc.set.call(this, 'rgba(56, 189, 248, 0.18)');
          this.beginPath(); this.moveTo(0, h - 18); this.lineTo(w, h - 18); this.stroke();
          this.restore();
        }
      };
      return ctx;
    };
  }

  function mount(canvasId, initFn, opts) {
    const preOrig = document.getElementById(canvasId);
    if (preOrig && preOrig.classList.contains('c-main') && !preOrig.dataset.lab2dDark) {
      preOrig.dataset.lab2dDark = '1';
      patchDark2D(preOrig);
    }
    loadThree(function () {
      const orig = document.getElementById(canvasId);
      if (!orig || orig.dataset.lab3dMounted) return;
      orig.dataset.lab3dMounted = '1';

      const parent = orig.parentElement;
      parent.style.position = 'relative';

      const wrap = document.createElement('div');
      wrap.className = 'lab3d-wrap';
      if (opts && opts.height) wrap.style.height = opts.height + 'px';

      const hud = document.createElement('div');
      hud.className = 'lab3d-hud';
      hud.innerHTML =
        '<span class="lab3d-badge">🧊 3D WebGL · Seret putar 360° · Scroll zoom</span>' +
        '<div class="lab3d-btns">' +
          '<button type="button" class="lab3d-btn" data-act="reset">🔄 Reset Sudut</button>' +
          '<button type="button" class="lab3d-btn" data-act="mode">📐 Mode 2D</button>' +
        '</div>';
      wrap.appendChild(hud);

      // Keep original 2D canvas sized behind WebGL stage so 2D draw() never gets w=0,h=0
      const hideOrigCss = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;z-index:-1;';
      orig.style.cssText = hideOrigCss;
      parent.insertBefore(wrap, orig);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color((opts && opts.bg) || 0x0b1628);
      scene.fog = new THREE.FogExp2((opts && opts.bg) || 0x0b1628, 0.018);

      const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 220);
      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      wrap.appendChild(renderer.domElement);

      // Studio Lighting
      const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
      scene.add(hemi);

      const dir = new THREE.DirectionalLight(0xffffff, 1.15);
      dir.position.set(8, 14, 10);
      dir.castShadow = true;
      dir.shadow.mapSize.width = 1024;
      dir.shadow.mapSize.height = 1024;
      dir.shadow.camera.near = 1;
      dir.shadow.camera.far = 45;
      const sc = 14;
      dir.shadow.camera.left = -sc; dir.shadow.camera.right = sc;
      dir.shadow.camera.top = sc; dir.shadow.camera.bottom = -sc;
      scene.add(dir);

      const rim = new THREE.PointLight(0x38bdf8, 0.85, 35);
      rim.position.set(-8, 6, -6);
      scene.add(rim);

      // 3D Lab Floor + Grid (unless opted out)
      if (!opts || opts.floor !== false) {
        const floorY = (opts && opts.floorY !== undefined) ? opts.floorY : 0;
        const floor = new THREE.Mesh(
          new THREE.PlaneGeometry(46, 46),
          new THREE.MeshStandardMaterial({ color: 0x112038, roughness: 0.72, metalness: 0.18 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = floorY;
        floor.receiveShadow = true;
        scene.add(floor);

        const grid = new THREE.GridHelper(32, 32, 0x38bdf8, 0x1e3a5f);
        grid.position.y = floorY + 0.005;
        grid.material.opacity = 0.28;
        grid.material.transparent = true;
        scene.add(grid);
      }

      // Smooth 360° Touch & Mouse Orbit Controller
      const defCam = (opts && opts.cam) || { theta: 0.35, phi: 1.22, dist: 12, tx: 0, ty: 1.8, tz: 0 };
      const orb = Object.assign({}, defCam);
      const target = new THREE.Vector3(orb.tx || 0, orb.ty || 1.5, orb.tz || 0);

      function updateCamera() {
        orb.phi = Math.max(0.18, Math.min(Math.PI * 0.48, orb.phi));
        orb.dist = Math.max(3.2, Math.min(34, orb.dist));
        camera.position.set(
          target.x + orb.dist * Math.sin(orb.phi) * Math.sin(orb.theta),
          target.y + orb.dist * Math.cos(orb.phi),
          target.z + orb.dist * Math.sin(orb.phi) * Math.cos(orb.theta)
        );
        camera.lookAt(target);
      }
      updateCamera();

      let dragging = false, px = 0, py = 0;
      const dom = renderer.domElement;
      dom.addEventListener('pointerdown', (e) => {
        dragging = true; px = e.clientX; py = e.clientY;
        dom.setPointerCapture(e.pointerId);
      });
      dom.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - px, dy = e.clientY - py;
        px = e.clientX; py = e.clientY;
        orb.theta -= dx * 0.009;
        orb.phi -= dy * 0.008;
        updateCamera();
      });
      dom.addEventListener('pointerup', () => { dragging = false; });
      dom.addEventListener('wheel', (e) => {
        e.preventDefault();
        orb.dist += e.deltaY * 0.01;
        updateCamera();
      }, { passive: false });

      // HUD buttons (Reset Camera + 2D/3D Toggle)
      let mode3d = true;
      hud.querySelector('[data-act="reset"]').addEventListener('click', () => {
        Object.assign(orb, defCam);
        target.set(orb.tx || 0, orb.ty || 1.5, orb.tz || 0);
        updateCamera();
      });

      const modeBtn = hud.querySelector('[data-act="mode"]');
      const backTo3dBtn = document.createElement('button');
      backTo3dBtn.type = 'button';
      backTo3dBtn.className = 'lab3d-btn';
      backTo3dBtn.textContent = '🧊 Kembali ke 3D WebGL';
      backTo3dBtn.style.cssText = 'position:absolute;top:10px;right:12px;z-index:8;display:none;';
      parent.appendChild(backTo3dBtn);

      modeBtn.addEventListener('click', () => {
        mode3d = false;
        wrap.style.display = 'none';
        orig.style.cssText = 'display:block;';
        backTo3dBtn.style.display = 'inline-block';
      });
      backTo3dBtn.addEventListener('click', () => {
        mode3d = true;
        orig.style.cssText = hideOrigCss;
        backTo3dBtn.style.display = 'none';
        wrap.style.display = 'block';
        handleResize();
      });

      function handleResize() {
        const w = wrap.clientWidth, h = wrap.clientHeight;
        if (w < 10 || h < 10) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
      }
      if (window.ResizeObserver) {
        new ResizeObserver(handleResize).observe(wrap);
      }
      window.addEventListener('resize', handleResize);
      setTimeout(handleResize, 50);

      const updateFn = initFn({ scene, camera, renderer, target, orb, updateCamera, wrap });
      activeStages.push({ wrap, renderer, scene, camera, updateFn, isMode3d: () => mode3d });
    });
  }

  let lastT = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const t = now / 1000;
    for (let i = 0; i < activeStages.length; i++) {
      const s = activeStages[i];
      if (!s.isMode3d()) continue;
      if (s.wrap.offsetParent === null) continue;
      if (s.wrap.clientWidth > 0 && s.renderer.domElement.width === 0) {
        s.camera.aspect = s.wrap.clientWidth / s.wrap.clientHeight;
        s.camera.updateProjectionMatrix();
        s.renderer.setSize(s.wrap.clientWidth, s.wrap.clientHeight, false);
      }
      if (s.updateFn) s.updateFn(t, dt);
      s.renderer.render(s.scene, s.camera);
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  window.Lab3D = { mount, val, str, metal, glass, glow, arrow, spriteLabel, glassCylinder };
})();
