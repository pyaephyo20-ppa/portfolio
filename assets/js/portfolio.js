/* ============================================================
   Portfolio — Bubble Canvas + Scroll Reveal
   ============================================================ */

/* ----------------------------------------------------------
   Bubble Animation
   ---------------------------------------------------------- */
(function () {
  'use strict';

  const canvas = document.getElementById('bubble-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const BUBBLE_COUNT = 24;
  let bubbles = [];
  let raf;

  /* Read dark mode from html class (set by the theme toggle) */
  function isDarkMode() {
    return document.documentElement.classList.contains('dark');
  }

  /* Resize canvas to window */
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  /* Bubble color palettes — Black & White */
  const PALETTE_DARK = [
    [220, 220, 220],  /* near white  */
    [180, 180, 180],  /* light gray  */
    [255, 255, 255],  /* white       */
    [150, 150, 150],  /* mid gray    */
  ];
  const PALETTE_LIGHT = [
    [ 80,  80,  80],  /* dark gray   */
    [120, 120, 120],  /* medium gray */
    [ 50,  50,  50],  /* darker gray */
    [100, 100, 100],  /* gray        */
  ];

  /* ---- Bubble class ---- */
  class Bubble {
    constructor(initY) {
      this.init(initY !== undefined ? initY : null);
    }

    init(startY) {
      const W = canvas.width;
      const H = canvas.height;

      this.r          = 18 + Math.random() * 90;
      this.x          = this.r + Math.random() * (W - this.r * 2);
      this.y          = startY !== null
                          ? startY
                          : H + this.r + Math.random() * H * 0.5;
      this.baseX      = this.x;
      this.speedY     = 0.25 + Math.random() * 0.65;
      this.driftX     = (Math.random() - 0.5) * 0.35;
      this.wobble     = Math.random() * Math.PI * 2;
      this.wobbleSpd  = 0.006 + Math.random() * 0.012;
      this.alpha      = 0.05 + Math.random() * 0.10;
      this.colorIdx   = Math.floor(Math.random() * 4);
    }

    update() {
      this.y        -= this.speedY;
      this.wobble   += this.wobbleSpd;
      this.x        += Math.sin(this.wobble) * 0.55 + this.driftX;

      if (this.y < -this.r * 2) this.init(null);
    }

    draw(ctx, dark) {
      const pal = dark ? PALETTE_DARK : PALETTE_LIGHT;
      const [r, g, b] = pal[this.colorIdx];
      const a = this.alpha;

      ctx.save();

      /* Main bubble sphere — radial gradient for depth */
      const grd = ctx.createRadialGradient(
        this.x - this.r * 0.28, this.y - this.r * 0.28, this.r * 0.04,
        this.x,                 this.y,                  this.r
      );
      grd.addColorStop(0,   `rgba(${r},${g},${b},${(a * 1.8).toFixed(3)})`);
      grd.addColorStop(0.5, `rgba(${r},${g},${b},${(a * 0.7).toFixed(3)})`);
      grd.addColorStop(1,   `rgba(${r},${g},${b},0)`);

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();

      /* Rim ring */
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${r},${g},${b},${(a * 1.1).toFixed(3)})`;
      ctx.lineWidth   = 1.2;
      ctx.stroke();

      /* Top-left glare (liquid glass look) */
      const glare = ctx.createRadialGradient(
        this.x - this.r * 0.32, this.y - this.r * 0.32, 0,
        this.x - this.r * 0.32, this.y - this.r * 0.32, this.r * 0.45
      );
      const glareA = dark ? 0.22 : 0.40;
      glare.addColorStop(0, `rgba(255,255,255,${glareA})`);
      glare.addColorStop(1, `rgba(255,255,255,0)`);

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = glare;
      ctx.fill();

      /* Small bottom-right secondary glare */
      const glare2 = ctx.createRadialGradient(
        this.x + this.r * 0.38, this.y + this.r * 0.38, 0,
        this.x + this.r * 0.38, this.y + this.r * 0.38, this.r * 0.22
      );
      glare2.addColorStop(0, `rgba(255,255,255,${(glareA * 0.3).toFixed(3)})`);
      glare2.addColorStop(1, `rgba(255,255,255,0)`);

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = glare2;
      ctx.fill();

      ctx.restore();
    }
  }

  function initBubbles() {
    bubbles = [];
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      /* Spread them across the whole viewport on init */
      const startY = Math.random() * canvas.height * 1.4;
      bubbles.push(new Bubble(startY));
    }
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    bubbles.forEach(b => { b.update(); b.draw(ctx, isDarkMode()); });
    raf = requestAnimationFrame(animate);
  }

  /* Pause when tab is hidden to save battery */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf);
    } else {
      animate();
    }
  });

  initBubbles();
  animate();
})();


/* ----------------------------------------------------------
   Scroll-reveal (Intersection Observer)
   ---------------------------------------------------------- */
(function () {
  'use strict';

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);   /* fire once */
        }
      });
    },
    { threshold: 0.08 }
  );

  /* Observe cards and the hero content (works on both index + project pages) */
  const targets = document.querySelectorAll(
    '.project-card, .skills-container, .experience-card, .edu-card, .certs-card, .contact-card, .hero-content, .pd-stat, .pd-screenshot, .pd-content, .pd-gallery'
  );
  targets.forEach(el => {
    el.classList.add('reveal');
    observer.observe(el);
  });
})();


/* ----------------------------------------------------------
   Theme Toggle
   ---------------------------------------------------------- */
(function () {
  'use strict';

  const btn = document.getElementById('theme-toggle');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const dark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  });
})();


/* ----------------------------------------------------------
   Mobile Nav (Hamburger)
   ---------------------------------------------------------- */
(function () {
  'use strict';

  const hamburger = document.getElementById('nav-hamburger');
  const navLinks  = document.getElementById('nav-links');
  if (!hamburger || !navLinks) return;

  function close() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });

  /* Close when a nav link is tapped */
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

  /* Close when tapping outside the nav */
  document.addEventListener('click', e => {
    if (!e.target.closest('nav')) close();
  });
})();


/* ----------------------------------------------------------
   Active nav link on scroll
   ---------------------------------------------------------- */
(function () {
  'use strict';

  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-links a');

  function setActive() {
    let current = '';
    sections.forEach(s => {
      const top = s.getBoundingClientRect().top;
      if (top <= 100) current = s.id;
    });
    links.forEach(a => {
      a.style.color = a.getAttribute('href') === `#${current}`
        ? 'var(--text)'
        : '';
    });
  }

  window.addEventListener('scroll', setActive, { passive: true });
})();


/* ----------------------------------------------------------
   More Projects (project detail pages)
   ---------------------------------------------------------- */
(function () {
  'use strict';

  /* ✏ Add every project here. Update file + details as you build each page. */
  const PROJECTS = [
    {
      tag:   'E-commerce',
      title: 'Nanit D2C Site',
      desc:  'Nanit.ae is the first direct-to-consumer (D2C) Shopify store for TruCare in the UAE and GCC markets,',
      tags:  ['Shopify', 'E-commerce'],
      file:  'nanit.html'
    },
    {
      tag:   'B2B Website',
      title: 'Mandalay Yoma',
      desc:  'Modern informational B2B website project to showcase B2B services, establish credibility, and generate leads.',
      tags:  ['UI/ UX', 'Framer'],
      file:  'my.html'
    },
    {
      tag:   'Digital Wallet',
      title: 'ONE Cash',
      desc:  'Optimizing campaigns across the entire customer journey, from upper-funnel awareness to lower-funnel conversions and win-back.',
      tags:  ['App Marketing', 'Acquisition'],
      file:  'onecash.html'
    },
    {
      tag:   'SAAS',
      title: 'Better HR',
      desc:  'Establish Better HR as an industry authority while driving qualified leads and fostering meaningful connections with HR professionals.',
      tags:  ['Growth Marketing', 'Lead Gen'],
      file:  'betterhr.html'
    },
  ];

  const grid = document.getElementById('more-projects-grid');
  if (!grid) return;

  const current = window.location.pathname.split('/').pop() || 'index.html';
  const pool    = PROJECTS.filter(p => p.file !== current);

  /* Fisher-Yates shuffle, take first 3 */
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const picks = pool.slice(0, 3);

  grid.innerHTML = picks.map(p => `
    <article class="glass-card project-card">
      <span class="project-tag">${p.tag}</span>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <div class="project-card-footer">
        <div class="project-tech">
          ${p.tags.map(t => `<span class="tech-badge">${t}</span>`).join('')}
        </div>
        <a href="${p.file}" class="project-link">View &nbsp;&#8594;</a>
      </div>
    </article>
  `).join('');
})();
