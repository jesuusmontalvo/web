/* =========================================================================
   1. Tema claro / oscuro (original + accesible y persistente)
   ========================================================================= */
const body = document.body;
body.dataset.theme = "dark";

const toggleButton = document.getElementById('theme-toggle-btn');
const slicer = document.getElementById('slicer');
const moon_icon = document.getElementById("moon_icon");
const themeMeta = document.querySelector('meta[name="theme-color"]');
slicer.classList.add('dark');
toggleButton.classList.add('dark');
moon_icon.style.color = 'black';

function applyTheme(theme) {
  const isDark = theme === "dark";
  body.dataset.theme = theme;
  slicer.classList.toggle('dark', isDark);
  toggleButton.classList.toggle('dark', isDark);
  toggleButton.setAttribute('aria-pressed', String(isDark));
  if (themeMeta) themeMeta.setAttribute('content', isDark ? '#000000' : '#ffffff');
}

// Tema por defecto: claro. Si el visitante ya eligió uno, se respeta.
let initialTheme = 'light';
try {
  const saved = localStorage.getItem('theme');
  if (saved === 'light' || saved === 'dark') initialTheme = saved;
} catch (e) { /* almacenamiento no disponible */ }
applyTheme(initialTheme);

toggleButton.addEventListener('click', () => {
  const next = body.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem('theme', next); } catch (e) { /* noop */ }
});


/* =========================================================================
   2. HERO — red neuronal en canvas (ZONA PROTEGIDA)
   El código de nodos y conexiones es el original. Solo se añadió:
   - pausa cuando el hero no está visible (ahorro de CPU, sin cambio visual);
   - prefers-reduced-motion: se dibuja un fotograma estático de la red.
   ========================================================================= */
const canvas = document.getElementById('background');
const contexto = canvas.getContext('2d');
const nodos = [];
const maxnodos = 100;
const maxDistancia = 100;
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

class Star {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.radio = Math.random() * 2 + 2;
    this.dx = (Math.random() - 0.5) * 1.5;
    this.dy = (Math.random() - 0.5) * 1.5;
    this.opacidad = Math.random();
  }

  draw() {
    contexto.beginPath();
    contexto.arc(this.x, this.y, this.radio, 0, Math.PI * 10, false);
    contexto.fillStyle = `rgba(135, 206, 250, ${this.opacidad})`;
    contexto.fill();
  }

  update() {
    this.x += this.dx;
    this.y += this.dy;

    if (this.x < 0 || this.x > canvas.width) this.dx *= -1;
    if (this.y < 0 || this.y > canvas.height) this.dy *= -1;

    this.draw();
  }
}

for (let i = 0; i < maxnodos; i++) {
  nodos.push(new Star());
}

function conectarNodos() {
  for (let i = 0; i < nodos.length; i++) {
    for (let j = i + 1; j < nodos.length; j++) {
      const dx = nodos[i].x - nodos[j].x;
      const dy = nodos[i].y - nodos[j].y;
      const distancia = Math.sqrt(dx * dx + dy * dy);

      if (distancia < maxDistancia) {
        contexto.beginPath();
        contexto.moveTo(nodos[i].x, nodos[i].y);
        contexto.lineTo(nodos[j].x, nodos[j].y);
        contexto.strokeStyle = `rgba(135, 206, 250, ${1 - distancia / maxDistancia})`;
        contexto.lineWidth = 0.8;
        contexto.stroke();
        contexto.closePath();
      }
    }
  }
}

/* control de reproducción (añadido) */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let heroVisible = true;
let rafId = null;

function animate() {
  contexto.clearRect(0, 0, canvas.width, canvas.height);

  nodos.forEach(star => star.update());
  conectarNodos();

  rafId = (heroVisible && !reduceMotion.matches) ? requestAnimationFrame(animate) : null;
}

function dibujarEstatico() {
  contexto.clearRect(0, 0, canvas.width, canvas.height);
  nodos.forEach(star => star.draw());
  conectarNodos();
}

function iniciarAnimacion() {
  if (reduceMotion.matches) { dibujarEstatico(); return; }
  if (rafId === null) rafId = requestAnimationFrame(animate);
}

canvas.addEventListener('click', (e) => {
  nodos.forEach(star => {
    const dx = star.x - e.clientX;
    const dy = star.y - e.clientY;
    const distancia = Math.sqrt(dx * dx + dy * dy);

    if (distancia < 50) {
      star.opacidad = 1;
    }
  });
  if (reduceMotion.matches) dibujarEstatico();
});

window.addEventListener('resize', () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  if (rafId === null) dibujarEstatico();
});

const hero = document.querySelector('.section-with-canvas');
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    if (heroVisible) iniciarAnimacion();
  }).observe(hero);
}
reduceMotion.addEventListener?.('change', iniciarAnimacion);

iniciarAnimacion();


/* =========================================================================
   3. Navegación: scroll suave (original), menú móvil, enlace activo
   ========================================================================= */
const navWrap = document.querySelector('.nav_1_wrap');
const navLinks = document.getElementById('nav-links');
const menuToggle = document.querySelector('.menu-toggle');

function smoothScroll(target, duration) {
  const targetElement = document.querySelector(target);
  if (!targetElement) return;

  const startPosition = window.pageYOffset;
  const targetPosition = targetElement.getBoundingClientRect().top + startPosition;
  const offset = target === '#top' ? 0 : navWrap.offsetHeight;
  const finalPosition = Math.max(0, targetPosition - offset);

  if (reduceMotion.matches) {
    window.scrollTo(0, finalPosition);
    return;
  }

  let startTime = null;

  function animationScroll(currentTime) {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const run = ease(timeElapsed, startPosition, finalPosition - startPosition, duration);
    window.scrollTo(0, run);

    if (timeElapsed < duration) {
      requestAnimationFrame(animationScroll);
    } else {
      window.scrollTo(0, finalPosition);
    }
  }

  function ease(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return (c / 2) * t * t + b;
    t--;
    return (-c / 2) * (t * (t - 2) - 1) + b;
  }

  requestAnimationFrame(animationScroll);
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', function (e) {
    const hash = this.getAttribute('href');
    if (hash.length < 2 || !document.querySelector(hash)) return;
    e.preventDefault();
    smoothScroll(hash, 1000);
    history.replaceState(null, '', hash === '#top' ? location.pathname : hash);
    const target = document.querySelector(hash);
    if (hash !== '#top') {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    closeMenu();
  });
});

function closeMenu() {
  navLinks.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}
menuToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

if ('IntersectionObserver' in window) {
  // fondo de la barra al salir del hero
  new IntersectionObserver(([entry]) => {
    navWrap.classList.toggle('is-scrolled', !entry.isIntersecting);
  }, { rootMargin: '-60px 0px 0px 0px' }).observe(hero);

  // enlace activo según la sección visible
  const sectionSpy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const link = navLinks.querySelector(`a[href="#${entry.target.id}"]`);
      navLinks.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('is-active', l === link));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main > section').forEach(s => sectionSpy.observe(s));
}


/* =========================================================================
   4. Experiencia: pestañas (original) con ARIA y teclado
   ========================================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const contents = document.querySelectorAll('.tab-section-content');

  function activate(tab, focus) {
    tabs.forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
      t.setAttribute('tabindex', '-1');
    });
    contents.forEach(c => {
      c.classList.remove('active');
      c.hidden = true;
    });
    tab.classList.add('active');
    tab.setAttribute('aria-selected', 'true');
    tab.removeAttribute('tabindex');
    const target = document.getElementById(tab.dataset.tab);
    target.classList.add('active');
    target.hidden = false;
    if (focus) tab.focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab, false));
    tab.addEventListener('keydown', e => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in keys) {
        e.preventDefault();
        activate(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === 'Home') {
        e.preventDefault(); activate(tabs[0], true);
      } else if (e.key === 'End') {
        e.preventDefault(); activate(tabs[tabs.length - 1], true);
      }
    });
  });
});

/* duración de cada puesto, calculada a partir de las fechas */
document.querySelectorAll('.duration').forEach(el => {
  const [sy, sm] = el.dataset.start.split('-').map(Number);
  const now = new Date();
  const [ey, em] = el.dataset.end ? el.dataset.end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  const months = (ey - sy) * 12 + (em - sm);
  const y = Math.floor(months / 12), m = months % 12;
  const parts = [];
  if (y) parts.push(`${y} yr${y > 1 ? 's' : ''}`);
  if (m) parts.push(`${m} mo${m > 1 ? 's' : ''}`);
  el.textContent = parts.join(' ') || '1 mo';
});


/* =========================================================================
   5. Proyectos: diagrama interactivo y contadores
   ========================================================================= */
document.querySelectorAll('[data-arch]').forEach(arch => {
  const detail = arch.querySelector('.arch-detail');
  const nodes = arch.querySelectorAll('.node');
  const show = node => {
    nodes.forEach(n => n.classList.toggle('is-active', n === node));
    detail.textContent = node.dataset.detail;
  };
  nodes.forEach(node => {
    node.setAttribute('aria-pressed', 'false');
    node.addEventListener('click', () => {
      show(node);
      nodes.forEach(n => n.setAttribute('aria-pressed', String(n === node)));
    });
    node.addEventListener('mouseenter', () => show(node));
    node.addEventListener('focus', () => show(node));
  });
});

function countUp(el) {
  const target = Number(el.dataset.count);
  const fmt = n => n.toLocaleString('en-US');
  if (reduceMotion.matches) { el.textContent = fmt(target); return; }
  const start = performance.now(), dur = 1400;
  const step = now => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3))));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}


/* =========================================================================
   6. Aparición progresiva de secciones
   ========================================================================= */
if ('IntersectionObserver' in window) {
  const revealer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      entry.target.querySelectorAll('[data-count]').forEach(countUp);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealer.observe(el));
} else {
  document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
}


/* =========================================================================
   7. CV: si el PDF aún no está subido, se ocultan sus botones
   ========================================================================= */
(function checkCv() {
  const cvLinks = document.querySelectorAll('[data-cv]');
  if (!cvLinks.length) return;
  const hide = () => cvLinks.forEach(a => (a.closest('li') || a).classList.add('cv-missing'));
  fetch(cvLinks[0].getAttribute('href'), { method: 'HEAD' })
    .then(r => { if (!r.ok) hide(); })
    .catch(hide);
})();

document.getElementById('year').textContent = new Date().getFullYear();
