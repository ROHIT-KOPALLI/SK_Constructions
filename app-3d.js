/*!
 * SK Constructions — app-3d.js
 * Three.js hero scene · GSAP ScrollTrigger · Counters · Estimator
 * All CDN-loaded; no build step required.
 */

/* ═══════════════════════════════════════════════════
   1. CDN LOADER — inject Three.js + GSAP if absent
   ═══════════════════════════════════════════════════ */
(function loadCDNs(callback) {
  const scripts = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  ];
  let loaded = 0;
  scripts.forEach(src => {
    if (document.querySelector(`script[src="${src}"]`)) { if (++loaded === scripts.length) callback(); return; }
    const s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = () => { if (++loaded === scripts.length) callback(); };
    document.head.appendChild(s);
  });
})(init);

/* ═══════════════════════════════════════════════════
   2. UTILITIES
   ═══════════════════════════════════════════════════ */
const isMobile = () => window.innerWidth < 768;
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);

/* ═══════════════════════════════════════════════════
   3. SCROLL PROGRESS — measuring tape
   ═══════════════════════════════════════════════════ */
function initScrollProgress() {
  let bar = qs('#scroll-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.id = 'scroll-progress';
    document.body.prepend(bar);
  }
  // GSAP-driven smooth update
  gsap.to(bar, {
    scaleX: 0,
    transformOrigin: 'left center',
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3,
      onUpdate: self => {
        bar.style.width = (self.progress * 100).toFixed(2) + '%';
      },
    },
  });
}

function init() {
  gsap.registerPlugin(ScrollTrigger);
  initScrollProgress();
  initHero3D();
  initSectionAnimations();
  initCounters();
  initEstimator();
}

/* ═══════════════════════════════════════════════════
   4. HERO 3D SCENE — Three.js
   ═══════════════════════════════════════════════════ */
function initHero3D() {
  const heroRight = qs('.hero-right');
  if (!heroRight || typeof THREE === 'undefined') return;

  /* ── Canvas container ── */
  const wrap = document.createElement('div');
  wrap.id = 'hero-3d-wrap';
  Object.assign(wrap.style, {
    position: 'relative', width: '100%',
    height: isMobile() ? '260px' : '420px',
    borderRadius: '18px', overflow: 'hidden',
    background: 'rgba(15,23,42,0.7)',
    border: '1px solid rgba(245,158,11,0.2)',
    backdropFilter: 'blur(12px)',
    marginBottom: '16px',
  });
  heroRight.prepend(wrap);

  /* ── Toggle button ── */
  const toggleBtn = document.createElement('button');
  toggleBtn.id = 'house-toggle';
  toggleBtn.innerHTML = '📐 Blueprint View';
  Object.assign(toggleBtn.style, {
    position: 'absolute', bottom: '12px', left: '50%',
    transform: 'translateX(-50%)',
    background: 'linear-gradient(135deg,#F59E0B,#D4AF37)',
    color: '#0F172A', fontWeight: '800', fontSize: '.78rem',
    border: 'none', borderRadius: '99px',
    padding: '7px 18px', cursor: 'pointer', zIndex: '10',
    letterSpacing: '.06em', whiteSpace: 'nowrap',
    boxShadow: '0 4px 16px rgba(245,158,11,.4)',
    transition: 'transform .2s ease, box-shadow .2s ease',
  });
  wrap.appendChild(toggleBtn);

  /* ── Renderer ── */
  const renderer = new THREE.WebGLRenderer({ antialias: !isMobile(), alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile() ? 1.5 : 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.shadowMap.enabled = !isMobile();
  wrap.prepend(renderer.domElement);

  /* ── Scene / Camera ── */
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, wrap.clientWidth / wrap.clientHeight, 0.1, 100);
  camera.position.set(0, 2.5, 7);
  camera.lookAt(0, 1, 0);

  /* ── Lights ── */
  scene.add(new THREE.AmbientLight(0xfff8eb, 0.7));
  const sun = new THREE.DirectionalLight(0xF59E0B, 1.4);
  sun.position.set(5, 8, 5);
  sun.castShadow = true;
  scene.add(sun);
  const fill = new THREE.PointLight(0xD4AF37, 0.6, 20);
  fill.position.set(-4, 3, 2);
  scene.add(fill);

  /* ── Materials ── */
  const matWall   = new THREE.MeshStandardMaterial({ color: 0xFFF8EB, roughness: .6, metalness: .05 });
  const matRoof   = new THREE.MeshStandardMaterial({ color: 0xD4AF37, roughness: .5, metalness: .1 });
  const matGlass  = new THREE.MeshStandardMaterial({ color: 0x93C5FD, roughness: .1, metalness: .3, transparent: true, opacity: .6 });
  const matDoor   = new THREE.MeshStandardMaterial({ color: 0x92400E, roughness: .7 });
  const matGround = new THREE.MeshStandardMaterial({ color: 0x1E293B, roughness: .9 });

  const wireframeMat = new THREE.MeshBasicMaterial({ color: 0xF59E0B, wireframe: true });

  /* ── House group ── */
  const house = new THREE.Group();

  function box(w, h, d, mat, x = 0, y = 0, z = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  // Ground floor
  house.add(box(3.2, 1.1, 2.4, matWall, 0, 0.55, 0));
  // First floor
  house.add(box(3.2, 1.0, 2.4, matWall, 0, 1.6, 0));
  // Second floor (G+2)
  house.add(box(3.0, 0.9, 2.2, matWall, 0, 2.65, 0));
  // Roof (pyramid-ish via cone)
  const roofGeo = new THREE.ConeGeometry(2.4, 1.0, 4);
  const roof = new THREE.Mesh(roofGeo, matRoof);
  roof.position.set(0, 3.65, 0);
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  house.add(roof);
  // Door
  house.add(box(0.5, 0.75, 0.05, matDoor, 0, 0.38, 1.23));
  // Windows GF
  house.add(box(0.55, 0.45, 0.05, matGlass, -0.9, 0.7, 1.23));
  house.add(box(0.55, 0.45, 0.05, matGlass,  0.9, 0.7, 1.23));
  // Windows 1F
  house.add(box(0.55, 0.45, 0.05, matGlass, -0.9, 1.75, 1.23));
  house.add(box(0.55, 0.45, 0.05, matGlass,  0.9, 1.75, 1.23));
  // Windows 2F
  house.add(box(0.5, 0.4, 0.05, matGlass, 0, 2.75, 1.13));
  // Balcony slab 1F
  house.add(box(2.0, 0.08, 0.5, matRoof, 0, 1.1, 1.45));
  // Ground slab
  house.add(box(4.5, 0.12, 3.5, matGround, 0, -0.06, 0));

  house.position.y = -1.2;
  scene.add(house);

  /* ── Floating particles ── */
  const particleCount = isMobile() ? 40 : 90;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount * 3; i++) pPos[i] = (Math.random() - 0.5) * 10;
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0xF59E0B, size: isMobile() ? .06 : .05, transparent: true, opacity: .7 })
  );
  scene.add(particles);

  /* ── Wireframe toggle ── */
  let isWireframe = false;
  const solidMats  = [matWall, matRoof, matGlass, matDoor, matGround];

  toggleBtn.addEventListener('click', () => {
    isWireframe = !isWireframe;
    house.traverse(child => {
      if (child.isMesh) {
        child.material = isWireframe ? wireframeMat : solidMats.find(m => m === child.material) || child.material;
        if (!isWireframe) {
          // restore original material by geometry size heuristic
          const s = child.geometry.parameters;
          if (child.geometry.type === 'ConeGeometry') child.material = matRoof;
          else if (s && s.width === 0.5 && s.height === 0.75) child.material = matDoor;
          else if (s && s.width <= 0.55 && s.height <= 0.45) child.material = matGlass;
          else if (s && s.width === 4.5) child.material = matGround;
          else child.material = matWall;
        }
      }
    });
    toggleBtn.innerHTML = isWireframe ? '🏠 Build It' : '📐 Blueprint View';
    toggleBtn.style.background = isWireframe
      ? 'linear-gradient(135deg,#3B82F6,#1D4ED8)'
      : 'linear-gradient(135deg,#F59E0B,#D4AF37)';
  });

  /* ── Spring-physics mouse rotation ── */
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  const SPRING = isMobile() ? 0.04 : 0.06;

  function onMouseMove(e) {
    const r = wrap.getBoundingClientRect();
    targetX = ((e.clientX - r.left) / r.width  - 0.5) * 0.9;
    targetY = ((e.clientY - r.top)  / r.height - 0.5) * 0.5;
  }
  function onTouch(e) {
    const t = e.touches[0];
    const r = wrap.getBoundingClientRect();
    targetX = ((t.clientX - r.left) / r.width  - 0.5) * 0.6;
    targetY = ((t.clientY - r.top)  / r.height - 0.5) * 0.3;
  }
  wrap.addEventListener('mousemove', onMouseMove, { passive: true });
  wrap.addEventListener('touchmove', onTouch,     { passive: true });
  wrap.addEventListener('mouseleave', () => { targetX = 0; targetY = 0; });

  /* ── Resize ── */
  const ro = new ResizeObserver(() => {
    camera.aspect = wrap.clientWidth / wrap.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  });
  ro.observe(wrap);

  /* ── Render loop ── */
  let frame = 0;
  (function animate() {
    requestAnimationFrame(animate);
    frame++;
    // Spring lerp
    currentX += (targetX - currentX) * SPRING;
    currentY += (targetY - currentY) * SPRING;
    house.rotation.y = currentX + frame * 0.003;
    house.rotation.x = clamp(-currentY * 0.4, -0.25, 0.25);
    // Particle drift
    particles.rotation.y += 0.0015;
    particles.rotation.x += 0.0005;
    renderer.render(scene, camera);
  })();
}

/* ═══════════════════════════════════════════════════
   5. GSAP SECTION ANIMATIONS
   ═══════════════════════════════════════════════════ */
function initSectionAnimations() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  /* ── Helper: stagger reveal ── */
  function staggerReveal(selector, vars = {}) {
    const els = qsa(selector);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: vars.y ?? 40, scale: vars.scale ?? 1 });
    ScrollTrigger.batch(els, {
      start: 'top 88%',
      onEnter: batch => gsap.to(batch, {
        opacity: 1, y: 0, scale: 1,
        duration: vars.dur ?? 0.65,
        stagger: vars.stagger ?? 0.1,
        ease: vars.ease ?? 'back.out(1.4)',
        overwrite: true,
      }),
    });
  }

  /* ── Section headers ── */
  staggerReveal('.section-header', { y: 30, dur: 0.7, stagger: 0.08 });

  /* ── Service cards — spring scale ── */
  staggerReveal('.service-card', { y: 50, scale: 0.88, dur: 0.6, stagger: 0.08, ease: 'back.out(1.7)' });

  /* ── Contract cards ── */
  staggerReveal('.contract-card', { y: 60, dur: 0.7, stagger: 0.12, ease: 'back.out(1.4)' });

  /* ── Process steps — cascade ── */
  staggerReveal('.step-card', { y: 40, scale: 0.9, dur: 0.55, stagger: 0.09, ease: 'back.out(1.6)' });

  /* ── Why-us cards — slide from left ── */
  const whyCards = qsa('.why-card');
  gsap.set(whyCards, { opacity: 0, x: -50 });
  ScrollTrigger.batch(whyCards, {
    start: 'top 88%',
    onEnter: batch => gsap.to(batch, { opacity: 1, x: 0, duration: 0.6, stagger: 0.1, ease: 'power3.out' }),
  });

  /* ── Project cards — 3D flip-in ── */
  const projCards = qsa('.project-card');
  gsap.set(projCards, { opacity: 0, rotateY: -25, scale: 0.9 });
  ScrollTrigger.batch(projCards, {
    start: 'top 88%',
    onEnter: batch => gsap.to(batch, {
      opacity: 1, rotateY: 0, scale: 1,
      duration: 0.7, stagger: 0.12, ease: 'back.out(1.3)',
    }),
  });

  /* ── Testimonial cards — bounce ── */
  staggerReveal('.testi-card', { y: 50, scale: 0.92, dur: 0.65, stagger: 0.13, ease: 'back.out(1.5)' });

  /* ── Legacy images — slide in ── */
  const legImgs = qsa('.legacy-img-wrap');
  gsap.set(legImgs, { opacity: 0, x: -60 });
  ScrollTrigger.batch(legImgs, {
    start: 'top 85%',
    onEnter: batch => gsap.to(batch, { opacity: 1, x: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' }),
  });
  const legContent = qs('.legacy-content');
  if (legContent) {
    gsap.set(legContent, { opacity: 0, x: 60 });
    ScrollTrigger.create({
      trigger: legContent, start: 'top 85%',
      onEnter: () => gsap.to(legContent, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out' }),
    });
  }

  /* ── Trust bar items — slide up ── */
  staggerReveal('.trust-item', { y: 20, dur: 0.45, stagger: 0.07, ease: 'power2.out' });

  /* ── Bouncy icon animation on service cards ── */
  qsa('.sc-icon').forEach(icon => {
    ScrollTrigger.create({
      trigger: icon, start: 'top 90%',
      onEnter: () => gsap.fromTo(icon,
        { scale: 0, rotation: -20 },
        { scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(2.2)' }
      ),
    });
  });

  /* ── Bouncy icon animation on step cards ── */
  qsa('.step-icon').forEach((icon, i) => {
    ScrollTrigger.create({
      trigger: icon, start: 'top 90%',
      onEnter: () => gsap.fromTo(icon,
        { scale: 0, y: -15 },
        { scale: 1, y: 0, duration: 0.5, delay: i * 0.06, ease: 'elastic.out(1.2, 0.5)' }
      ),
    });
  });

  /* ── Parallax floating on hero badge ── */
  const heroBadge = qs('.hero-badge');
  if (heroBadge) {
    gsap.to(heroBadge, {
      y: -20,
      ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.5 },
    });
  }

  /* ── Hero stats counter trigger (handled in initCounters) ── */

  /* ── Contact form slide up ── */
  const contactForm = qs('.contact-form');
  if (contactForm) {
    gsap.set(contactForm, { opacity: 0, y: 50 });
    ScrollTrigger.create({
      trigger: contactForm, start: 'top 85%',
      onEnter: () => gsap.to(contactForm, { opacity: 1, y: 0, duration: 0.8, ease: 'back.out(1.3)' }),
    });
  }

  /* ── Estimator board spring-scale ── */
  const estBoard = qs('.estimator-board');
  if (estBoard) {
    gsap.set(estBoard, { opacity: 0, scale: 0.88, y: 30 });
    ScrollTrigger.create({
      trigger: estBoard, start: 'top 85%',
      onEnter: () => gsap.to(estBoard, { opacity: 1, scale: 1, y: 0, duration: 0.75, ease: 'back.out(1.6)' }),
    });
  }

  /* ── Footer brand slide ── */
  const footerBrand = qs('.footer-brand');
  if (footerBrand) {
    gsap.set(footerBrand, { opacity: 0, y: 30 });
    ScrollTrigger.create({
      trigger: footerBrand, start: 'top 92%',
      onEnter: () => gsap.to(footerBrand, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }),
    });
  }

  /* ── Highlight box pulse on enter ── */
  const hbox = qs('.highlight-box');
  if (hbox) {
    gsap.set(hbox, { opacity: 0, scale: 0.9 });
    ScrollTrigger.create({
      trigger: hbox, start: 'top 85%',
      onEnter: () => gsap.to(hbox, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.5)' }),
    });
  }
}

/* ═══════════════════════════════════════════════════
   6. NUMBER COUNTERS
   ═══════════════════════════════════════════════════ */
function initCounters() {
  const statsEl = qs('.hero-stats');
  if (!statsEl) return;

  const counters = [
    { el: statsEl.querySelectorAll('.stat strong')[0], from: 1980, to: 40,  suffix: '+',  label: 'Years Exp.' },
    { el: statsEl.querySelectorAll('.stat strong')[1], from: 0,   to: 300, suffix: '+',  label: 'Projects Done' },
    { el: statsEl.querySelectorAll('.stat strong')[2], from: 0,   to: 100, suffix: '%',  label: 'Satisfaction' },
  ];

  counters.forEach(c => {
    if (!c.el) return;
    const obj = { val: c.from };
    ScrollTrigger.create({
      trigger: statsEl,
      start: 'top 85%',
      once: true,
      onEnter: () => {
        gsap.to(obj, {
          val: c.to,
          duration: 1.8,
          ease: 'power2.out',
          onUpdate: () => {
            c.el.textContent = Math.round(obj.val) + c.suffix;
          },
        });
        // Bounce the stat block
        gsap.fromTo(c.el.closest('.stat'),
          { scale: 0.7, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.8)', delay: 0.1 }
        );
      },
    });
  });
}

/* ═══════════════════════════════════════════════════
   7. INTERACTIVE PLOT ESTIMATOR
   ═══════════════════════════════════════════════════ */
function initEstimator() {
  /* Inject estimator section before #projects if not already present */
  if (qs('#sk-estimator')) return;

  const rates = { basic: 1800, standard: 2400, premium: 3200 };
  const floorMultiplier = { 'G': 1, 'G+1': 1.95, 'G+2': 2.85 };

  const section = document.createElement('section');
  section.id = 'sk-estimator';
  section.className = 'estimator-section blueprint-bg';
  section.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-label">Quick Tool</span>
        <h2 class="section-title">Plot Cost Estimator</h2>
        <p class="section-sub">Instant ballpark estimate — adjust sliders &amp; get a WhatsApp quote in one tap</p>
      </div>
      <div class="estimator-board" id="est-board">

        <div class="est-row">
          <div class="est-group">
            <label>Length (ft) — <span id="lbl-len">30</span></label>
            <input type="range" id="est-len" min="10" max="120" value="30" step="1" class="est-slider"/>
          </div>
          <div class="est-group">
            <label>Width (ft) — <span id="lbl-wid">50</span></label>
            <input type="range" id="est-wid" min="10" max="120" value="50" step="1" class="est-slider"/>
          </div>
        </div>

        <div class="est-row" style="margin-top:4px">
          <div class="est-group">
            <label>Floors</label>
            <div class="est-floor-btns" id="est-floors">
              <button class="est-floor-btn" data-floor="G">Ground</button>
              <button class="est-floor-btn active" data-floor="G+1">G + 1</button>
              <button class="est-floor-btn" data-floor="G+2">G + 2</button>
            </div>
          </div>
          <div class="est-group">
            <label>Grade</label>
            <select id="est-grade" class="est-select">
              <option value="basic">Basic ₹1,800/sq.ft</option>
              <option value="standard" selected>Standard ₹2,400/sq.ft</option>
              <option value="premium">Premium ₹3,200/sq.ft</option>
            </select>
          </div>
        </div>

        <div class="est-live-result" id="est-live">
          <div class="est-live-row">
            <span class="est-live-label">Plot Area</span>
            <span class="est-live-val" id="est-plot-area">1,500 sq.ft</span>
          </div>
          <div class="est-live-row">
            <span class="est-live-label">Built-up Area</span>
            <span class="est-live-val" id="est-built-area">2,925 sq.ft</span>
          </div>
          <div class="est-live-row highlight-row">
            <span class="est-live-label">Estimated Cost</span>
            <span class="est-live-val gold" id="est-cost">₹70.2L – ₹77.2L</span>
          </div>
        </div>

        <button class="btn-estimate" id="est-wa-btn">
          <i class="fab fa-whatsapp"></i> Send Quote on WhatsApp
        </button>
      </div>
    </div>`;

  const projectsSection = qs('#projects');
  if (projectsSection) projectsSection.before(section);
  else document.querySelector('main')?.appendChild(section);

  /* ── Inject slider + live-result styles ── */
  const style = document.createElement('style');
  style.textContent = `
    .est-slider{width:100%;accent-color:#F59E0B;cursor:pointer;height:6px;border-radius:3px;}
    .est-floor-btns{display:flex;gap:8px;flex-wrap:wrap;}
    .est-floor-btn{flex:1;padding:9px 6px;border:1px solid rgba(245,158,11,.3);background:rgba(255,255,255,.04);
      color:#94A3B8;font-size:.82rem;font-weight:700;border-radius:8px;cursor:pointer;
      transition:background .2s,color .2s,border-color .2s,transform .2s;}
    .est-floor-btn.active{background:rgba(245,158,11,.18);color:#F59E0B;border-color:#F59E0B;transform:scale(1.05);}
    .est-select{width:100%;background:rgba(255,255,255,.05);border:1px solid rgba(245,158,11,.25);
      border-radius:10px;padding:10px 12px;color:#FFF8EB;font-size:.88rem;outline:none;cursor:pointer;}
    .est-select option{background:#1E293B;}
    .est-live-result{background:rgba(245,158,11,.07);border:1px solid rgba(245,158,11,.2);
      border-radius:12px;padding:16px 18px;margin:18px 0;display:flex;flex-direction:column;gap:10px;}
    .est-live-row{display:flex;justify-content:space-between;align-items:center;}
    .est-live-label{font-size:.8rem;color:#94A3B8;font-weight:600;}
    .est-live-val{font-size:.95rem;font-weight:700;color:#FFF8EB;}
    .est-live-val.gold{color:#F59E0B;font-size:1.1rem;}
    .highlight-row{border-top:1px solid rgba(245,158,11,.15);padding-top:10px;margin-top:2px;}
  `;
  document.head.appendChild(style);

  /* ── State ── */
  let len = 30, wid = 50, floor = 'G+1', grade = 'standard';

  function calcAndUpdate(animate = false) {
    const plotArea  = len * wid;
    const builtArea = Math.round(plotArea * floorMultiplier[floor]);
    const rate      = rates[grade];
    const low       = (builtArea * rate * 0.9 / 100000).toFixed(1);
    const high      = (builtArea * rate * 1.1 / 100000).toFixed(1);

    const plotEl  = qs('#est-plot-area');
    const builtEl = qs('#est-built-area');
    const costEl  = qs('#est-cost');

    if (animate && typeof gsap !== 'undefined') {
      const obj = {
        plot:  parseFloat(plotEl.textContent.replace(/,/g, '')) || plotArea,
        built: parseFloat(builtEl.textContent.replace(/,/g, '')) || builtArea,
      };
      gsap.to(obj, {
        plot: plotArea, built: builtArea, duration: 0.5, ease: 'power2.out',
        onUpdate: () => {
          plotEl.textContent  = Math.round(obj.plot).toLocaleString('en-IN')  + ' sq.ft';
          builtEl.textContent = Math.round(obj.built).toLocaleString('en-IN') + ' sq.ft';
        },
      });
      gsap.fromTo(costEl, { scale: 1.15, color: '#fff' }, { scale: 1, color: '#F59E0B', duration: 0.4, ease: 'back.out(1.5)' });
    } else {
      plotEl.textContent  = plotArea.toLocaleString('en-IN')  + ' sq.ft';
      builtEl.textContent = builtArea.toLocaleString('en-IN') + ' sq.ft';
    }
    costEl.textContent = `₹${low}L – ₹${high}L`;

    /* WhatsApp message */
    qs('#est-wa-btn')._quoteData = { plotArea, builtArea, low, high, floor, grade };
  }

  /* ── Event listeners ── */
  qs('#est-len').addEventListener('input', e => {
    len = +e.target.value;
    qs('#lbl-len').textContent = len;
    calcAndUpdate(true);
  });
  qs('#est-wid').addEventListener('input', e => {
    wid = +e.target.value;
    qs('#lbl-wid').textContent = wid;
    calcAndUpdate(true);
  });
  qsa('.est-floor-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      qsa('.est-floor-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      floor = btn.dataset.floor;
      if (typeof gsap !== 'undefined') gsap.fromTo(btn, { scale: 0.9 }, { scale: 1, duration: 0.3, ease: 'back.out(2)' });
      calcAndUpdate(true);
    });
  });
  qs('#est-grade').addEventListener('change', e => { grade = e.target.value; calcAndUpdate(true); });

  qs('#est-wa-btn').addEventListener('click', () => {
    const d = qs('#est-wa-btn')._quoteData || {};
    const msg =
      `*Plot Estimate Request – SK Constructions*\n\n` +
      `📐 *Plot Size:* ${len} × ${wid} ft (${(d.plotArea||0).toLocaleString('en-IN')} sq.ft)\n` +
      `🏢 *Floors:* ${floor}\n` +
      `🧱 *Grade:* ${grade.charAt(0).toUpperCase()+grade.slice(1)}\n` +
      `📏 *Built-up Area:* ${(d.builtArea||0).toLocaleString('en-IN')} sq.ft\n` +
      `💰 *Estimated Cost:* ₹${d.low}L – ₹${d.high}L\n\n` +
      `Please share a detailed quote. Thank you!`;
    window.open('https://wa.me/918074381880?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
  });

  calcAndUpdate(false);
}
