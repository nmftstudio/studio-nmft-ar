/* =========================================================
   STUDIO NMFT PRO LAB — Animación, Responsive y Lógica
   ========================================================= */

const CATEGORIES = [
  { id:'retrato',   label:'Retrato',    range:[0,8],   desc:'Personas, luz natural, miradas que sostienen la cámara.' },
  { id:'editorial', label:'Editorial',  range:[9,17],  desc:'Moda y proyectos personales con dirección de arte propia.' },
  { id:'producto',  label:'Producto',   range:[18,25], desc:'Objetos, texturas y detalle técnico para marcas.' },
  { id:'eventos',   label:'Eventos',    range:[26,34], desc:'Cobertura documental de momentos irrepetibles.' },
  { id:'backstage', label:'Backstage',  range:[35,42], desc:'El detrás de escena: proceso, equipo y desarrollo.' }
];

const ORIENTATIONS = ['portrait', 'landscape', 'square', 'portrait', 'landscape', 'square'];
function getOrientation(i) { return ORIENTATIONS[i % ORIENTATIONS.length]; }
function pad(n){ return String(n).padStart(3,'0'); }
const TILTS = [-1.5, 1.2, -0.8, 1.8, -1.2, 0.6, -2, 1.5, -0.5, 2, -1, 0.8];
function tiltFor(i){ return TILTS[i % TILTS.length]; }

const ALL_IMAGES = [];
CATEGORIES.forEach(cat => {
  for(let i = cat.range[0]; i <= cat.range[1]; i++){
    ALL_IMAGES.push({ idx: i, catId: cat.id, catLabel: cat.label });
  }
});

// ---------- CONSTRUCCIÓN DEL DOM ----------
const rollsRoot = document.getElementById('rolls');
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

CATEGORIES.forEach(cat => {
  const count = cat.range[1] - cat.range[0] + 1;
  const section = document.createElement('section');
  section.className = 'roll';
  section.id = cat.id;

  section.innerHTML = `
    <div class="roll-head">
      <div>
        <span class="eyebrow">Serie</span>
        <h2>${cat.label}</h2>
        <p>${cat.desc}</p>
      </div>
      <span class="roll-count mono">${pad(count)} FOTOGRAFÍAS</span>
    </div>
    <div class="line-wrap">
      <div class="rope"></div>
      <div class="line-row" data-cat="${cat.id}"></div>
    </div>
  `;
  rollsRoot.appendChild(section);

  const row = section.querySelector('.line-row');
  for(let i = cat.range[0]; i <= cat.range[1]; i++){
    const baseTilt = tiltFor(i);
    const orientation = getOrientation(i);
    const print = document.createElement('div');
    
    print.className = `print ${orientation}`;
    print.dataset.idx = i;
    print.dataset.basetilt = baseTilt; 
    print.setAttribute('tabindex', '0');
    print.setAttribute('role', 'button');
    
    const frameNum = `${pad(i)}A`;
    print.style.transform = `rotate(${baseTilt}deg)`;

    print.innerHTML = `
      <div class="pin"></div>
      <div class="print-frame" data-frame="${frameNum}">
        <div class="print-photo">
          <img src="img/thumbs/img${pad(i)}.jpg" alt="${cat.label} — img${pad(i)}" loading="lazy"
               style="--dev:0" onerror="this.onerror=null; this.src='img/img${pad(i)}.jpg'; this.classList.add('is-missing')">
          <div class="print-fallback"><span class="mono">${cat.label}</span></div>
        </div>
      </div>
    `;
    row.appendChild(print);

    // Hover Físico Elástico (Desktop only)
    if (!prefersReduced && window.matchMedia("(hover: hover)").matches) {
      print.addEventListener('mouseenter', () => {
        if(document.body.classList.contains('contact-sheet-mode')) return;
        anime.remove(print);
        anime({
          targets: print,
          rotate: 0,
          scale: 1.05,
          translateY: -10,
          duration: 600,
          easing: 'easeOutElastic(1, .6)'
        });
      });
      print.addEventListener('mouseleave', () => {
        if(document.body.classList.contains('contact-sheet-mode')) return;
        anime.remove(print);
        anime({
          targets: print,
          rotate: parseFloat(print.dataset.basetilt),
          scale: 1,
          translateY: 0,
          duration: 800,
          easing: 'easeOutElastic(1, .5)'
        });
      });
    }
  }
});

/* =========================================================
   ANIMACIONES PRO - Carga y Scroll
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  if (prefersReduced) return;

  const tl = anime.timeline({ easing: 'easeOutExpo' });
  
  tl.add({
    targets: '#navBar', translateY: [-50, 0], opacity: [0, 1], duration: 1000
  })
  .add({
    targets: '#heroBeam', scaleY: [0, 1], opacity: [0, 1], duration: 1200
  }, '-=600')
  .add({
    targets: '#heroTray', translateY: [40, 0], opacity: [0, 1], duration: 1000
  }, '-=800')
  .add({
    targets: '.load-anim',
    translateY: [20, 0], opacity: [0, 1],
    delay: anime.stagger(150), duration: 800
  }, '-=800');

  // Revelado químico del Hero
  const heroImg = document.getElementById('heroImg');
  anime({
    targets: heroImg,
    filter: ['invert(1) grayscale(1) contrast(2) brightness(1.2)', 'invert(0) grayscale(0) contrast(1) brightness(1)'],
    duration: 4000, delay: 1200, easing: 'easeInOutSine'
  });

  // Efecto Parallax en el Hero (Solo si hay mouse)
  if (window.matchMedia("(hover: hover)").matches) {
    const heroWrap = document.querySelector('.enlarger');
    const parallaxTargets = document.querySelectorAll('.parallax-target');
    
    heroWrap.addEventListener('mousemove', (e) => {
      const x = (window.innerWidth - e.pageX * 2) / 100;
      const y = (window.innerHeight - e.pageY * 2) / 100;
      
      parallaxTargets.forEach(el => {
        const speed = parseFloat(el.getAttribute('data-speed'));
        anime({ targets: el, translateX: x * speed * 100, translateY: y * speed * 100, duration: 800, easing: 'easeOutSine' });
      });
    });
    heroWrap.addEventListener('mouseleave', () => {
      anime({ targets: parallaxTargets, translateX: 0, translateY: 0, duration: 1000, easing: 'easeOutElastic(1, .8)' });
    });
  }

  // Reveal de fotografías al scrollear
  const printObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const print = entry.target;
        const img = print.querySelector('img');
        const baseTilt = parseFloat(print.dataset.basetilt);
        
        anime({
          targets: print,
          opacity: [0, 1],
          translateY: [40, 0],
          rotate: [baseTilt * 2, baseTilt],
          duration: 1000,
          easing: 'easeOutQuart',
          delay: (parseInt(print.dataset.idx) % 3) * 100 
        });

        if(img) {
          const proxy = { dev: 0 };
          anime({
            targets: proxy, dev: [0, 1], duration: 1800, easing: 'easeOutSine',
            update: () => img.style.setProperty('--dev', proxy.dev)
          });
        }
        printObserver.unobserve(print);
      }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll('.print').forEach(p => {
    p.style.opacity = '0'; 
    printObserver.observe(p);
  });
});

/* =========================================================
   CONTROLES: VISTA GRID / CUERDA
   ========================================================= */
const viewBtn = document.getElementById('viewToggle');
const viewStatus = document.getElementById('viewStatus');

viewBtn.addEventListener('click', () => {
  const isSheet = document.body.classList.toggle('contact-sheet-mode');
  viewStatus.textContent = isSheet ? 'HOJA 35MM' : 'CUERDA';
  
  const prints = document.querySelectorAll('.print');
  if(isSheet && !prefersReduced) {
    anime({
      targets: prints, scale: [0.9, 1], opacity: [0, 1],
      delay: anime.stagger(20, {start: 0}), duration: 500, easing: 'easeOutExpo'
    });
    prints.forEach(p => p.style.transform = 'none');
  } else if (!prefersReduced) {
    prints.forEach(p => {
      anime({ targets: p, rotate: parseFloat(p.dataset.basetilt), duration: 600, easing: 'easeOutElastic(1, .6)' });
    });
  }
});

/* =========================================================
   MESA DE LUZ (LIGHTBOX)
   ========================================================= */
const lt = document.getElementById('lighttable');
const ltImg = document.getElementById('ltImg');
const ltIdx = document.getElementById('ltIdx');
const ltTitle = document.getElementById('ltTitle');
const ltFrame = document.querySelector('.lt-frame');
let currentPos = 0;

function openLighttable(idx){
  currentPos = ALL_IMAGES.findIndex(im => im.idx === idx);
  renderLighttable();
  lt.classList.add('open');
  document.body.style.overflow = 'hidden'; // Bloquear scroll de fondo
  
  if(!prefersReduced){
    anime({ targets: lt, opacity: [0, 1], duration: 300, easing: 'easeOutQuad' });
    anime({ targets: ltFrame, opacity: [0, 1], scale: [0.9, 1], translateY: [20, 0], duration: 600, easing: 'easeOutElastic(1, .8)' });
  } else {
    lt.style.opacity = 1; ltFrame.style.opacity = 1; ltFrame.style.transform = 'none';
  }
}

function renderLighttable(animateSwap){
  const item = ALL_IMAGES[currentPos];
  const applySource = () => {
    ltImg.onerror = () => { ltImg.onerror = null; ltImg.src = `img/img${pad(item.idx)}.jpg`; };
    ltImg.src = `img/full/img${pad(item.idx)}.jpg`;
    ltIdx.textContent = `EXP—${pad(item.idx)}`;
    ltTitle.textContent = `${item.catLabel}`;
  };

  if(animateSwap && !prefersReduced){
    anime({
      targets: ltImg, opacity: [1, 0], scale: 0.98, duration: 200, easing: 'easeInQuad',
      complete: () => {
        applySource();
        anime({ targets: ltImg, opacity: [0, 1], scale: [1.02, 1], duration: 400, easing: 'easeOutCubic' });
      }
    });
  } else {
    applySource();
  }
}

function closeLighttable(){
  document.body.style.overflow = ''; 
  if(!prefersReduced){
    anime({ targets: ltFrame, opacity: 0, scale: 0.95, duration: 200, easing: 'easeInQuad' });
    anime({ targets: lt, opacity: 0, duration: 300, easing: 'easeInQuad', complete: () => lt.classList.remove('open') });
  } else {
    lt.classList.remove('open');
  }
}

rollsRoot.addEventListener('click', e => {
  const print = e.target.closest('.print');
  if(print) openLighttable(Number(print.dataset.idx));
});

document.getElementById('ltClose').addEventListener('click', closeLighttable);
document.getElementById('ltPrev').addEventListener('click', () => { currentPos = (currentPos - 1 + ALL_IMAGES.length) % ALL_IMAGES.length; renderLighttable(true); });
document.getElementById('ltNext').addEventListener('click', () => { currentPos = (currentPos + 1) % ALL_IMAGES.length; renderLighttable(true); });
lt.addEventListener('click', e => { if(e.target === lt) closeLighttable(); });

// Soporte teclado para Lightbox
document.addEventListener('keydown', (e) => {
  if (!lt.classList.contains('open')) return;
  if (e.key === 'Escape') closeLighttable();
  if (e.key === 'ArrowLeft') { currentPos = (currentPos - 1 + ALL_IMAGES.length) % ALL_IMAGES.length; renderLighttable(true); }
  if (e.key === 'ArrowRight') { currentPos = (currentPos + 1) % ALL_IMAGES.length; renderLighttable(true); }
});

// NAV Mobile
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', () => { navLinks.classList.toggle('open'); });
navLinks.addEventListener('click', (e) => { if(e.target.tagName === 'A') navLinks.classList.remove('open'); });

document.getElementById('year').textContent = '© ' + new Date().getFullYear() + ' Studio NMFT';

// Canvas Polvo (Optimizado)
(function initDust(){
  const canvas = document.getElementById('dustCanvas');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const enlarger = document.querySelector('.enlarger');
  let width, height, dpr;

  function resize(){
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = enlarger.clientWidth;
    height = enlarger.clientHeight;
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const COUNT = prefersReduced ? 0 : (window.innerWidth > 768 ? 25 : 10); 
  let motes = [];
  function seed(m, randomY){
    m.x = width/2 + (Math.random() - 0.5) * (0.3 * width);
    m.y = randomY ? Math.random() * height : height + 10;
    m.r = 0.4 + Math.random() * 1.2;
    m.speed = 1.5 + Math.random() * 3;
    m.drift = Math.random() * Math.PI * 2;
    return m;
  }
  for(let i=0; i<COUNT; i++) motes.push(seed({}, true));

  function tick(){
    ctx.clearRect(0, 0, width, height);
    for(const m of motes){
      m.y -= m.speed * 0.016 * 40;
      m.drift += 0.01;
      const x = m.x + Math.sin(m.drift) * 6;
      if(m.y < -10) seed(m, false);
      ctx.beginPath();
      ctx.arc(x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  resize(); 
  window.addEventListener('resize', () => {
    // Debounce resize
    clearTimeout(window.resizeTimer);
    window.resizeTimer = setTimeout(resize, 200);
  });
  tick();
})();