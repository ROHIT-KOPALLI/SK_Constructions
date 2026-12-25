/* ============================================================
   SK Constructions — script-3d.js
   Scroll progress | Section reveal | 3D tilt | Plot estimator
   ============================================================ */

/* ── SCROLL PROGRESS BAR ── */
(function () {
  const bar = document.createElement('div');
  bar.id = 'scroll-progress';
  document.body.prepend(bar);

  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (scrolled / total * 100).toFixed(2) + '%';
  }, { passive: true });
})();

/* ── HEADER SCROLL CLASS ── */
window.addEventListener('scroll', () => {
  document.getElementById('header')?.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ── SECTION REVEAL (IntersectionObserver) ── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal, .reveal-left, .reveal-scale').forEach(el => {
  revealObserver.observe(el);
});

/* Auto-add reveal classes to key sections */
document.querySelectorAll(
  '.service-card, .contract-card, .step-card, .why-card, .testi-card, .project-card'
).forEach((el, i) => {
  el.classList.add('reveal');
  el.style.transitionDelay = (i % 4) * 0.08 + 's';
  revealObserver.observe(el);
});

document.querySelectorAll('.hero-left').forEach(el => { el.classList.add('reveal-left'); revealObserver.observe(el); });
document.querySelectorAll('.hero-right, .highlight-box, .estimator-board').forEach(el => { el.classList.add('reveal-scale'); revealObserver.observe(el); });

/* ── 3D TILT on service-card & project-card ── */
function addTilt(selector) {
  document.querySelectorAll(selector).forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `perspective(600px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) translateY(-6px) scale(1.03)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
addTilt('.service-card');
addTilt('.project-card');

/* ── MAGNETIC EFFECT on CTA buttons ── */
document.querySelectorAll('.btn-primary, .btn-ghost, .btn-wa-hero').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const r = btn.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width  / 2) * 0.25;
    const y = (e.clientY - r.top  - r.height / 2) * 0.25;
    btn.style.transform = `translate(${x}px, ${y}px) scale(1.05)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});

/* ── PLOT ESTIMATOR ── */
(function () {
  const rates = { basic: 1800, standard: 2400, premium: 3200 };

  function buildEstimator() {
    const section = document.createElement('section');
    section.className = 'estimator-section blueprint-bg';
    section.innerHTML = `
      <div class="container">
        <div class="section-header">
          <span class="section-label">Quick Tool</span>
          <h2 class="section-title">Plot Cost Estimator</h2>
          <p class="section-sub">Get an instant ballpark estimate for your construction project</p>
        </div>
        <div class="estimator-board">
          <div class="est-row">
            <div class="est-group">
              <label>Length (ft)</label>
              <input type="number" id="est-length" placeholder="e.g. 40" min="1"/>
            </div>
            <div class="est-group">
              <label>Width (ft)</label>
              <input type="number" id="est-width" placeholder="e.g. 30" min="1"/>
            </div>
          </div>
          <div class="est-rate-row">
            <label>Construction Grade</label>
            <select id="est-grade">
              <option value="basic">Basic (₹1,800/sq.ft)</option>
              <option value="standard" selected>Standard (₹2,400/sq.ft)</option>
              <option value="premium">Premium (₹3,200/sq.ft)</option>
            </select>
          </div>
          <button class="btn-estimate" onclick="runEstimate()">⚡ Calculate Estimate</button>
          <div class="est-result" id="est-result">
            <span class="est-sqft" id="est-sqft-val"></span>
            <span class="est-label">sq.ft built-up area</span>
            <div class="est-range" id="est-range-val"></div>
            <p class="est-note">*Indicative estimate. Actual cost depends on design, floors & finishes.</p>
          </div>
        </div>
      </div>`;

    const projectsSection = document.getElementById('projects');
    if (projectsSection) projectsSection.before(section);
  }

  window.runEstimate = function () {
    const l = parseFloat(document.getElementById('est-length').value);
    const w = parseFloat(document.getElementById('est-width').value);
    const grade = document.getElementById('est-grade').value;
    const result = document.getElementById('est-result');

    if (!l || !w || l <= 0 || w <= 0) {
      alert('Please enter valid Length and Width values.');
      return;
    }

    const sqft = (l * w).toFixed(0);
    const rate = rates[grade];
    const low  = (sqft * rate * 0.9 / 100000).toFixed(1);
    const high = (sqft * rate * 1.1 / 100000).toFixed(1);

    document.getElementById('est-sqft-val').textContent  = Number(sqft).toLocaleString('en-IN') + ' sq.ft';
    document.getElementById('est-range-val').textContent = `Estimated Cost: ₹${low}L – ₹${high}L`;
    result.classList.add('show');
  };

  buildEstimator();
})();
