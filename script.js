/* =========================================================
   STUDIO NMFT — cuarto oscuro (v2)
   Las imágenes se cargan desde /img/imgNNN.jpg (000 a 050).
   Si el archivo no existe todavía, se muestra un placeholder
   con el nombre esperado — no hay que tocar el código al ir
   subiendo las fotos reales, solo poner el archivo con el
   nombre correcto en la carpeta /img.
   ========================================================= */

const CATEGORIES = [
  { id:'retrato',   label:'Retrato',    range:[0,8],
    desc:'Personas, luz natural, miradas que sostienen la cámara.' },
  { id:'editorial', label:'Editorial',  range:[9,17],
    desc:'Moda y proyectos personales con dirección de arte propia.' },
  { id:'producto',  label:'Producto',   range:[18,25],
    desc:'Objetos, texturas y detalle técnico para marcas y comercios.' },
  { id:'eventos',   label:'Eventos',    range:[26,34],
    desc:'Cobertura documental de bodas, presentaciones y encuentros.' },
  { id:'backstage', label:'Backstage',  range:[35,42],
    desc:'El detrás de escena: proceso, equipo, lo que no se ve en el resultado final.' },
  { id:'motion',    label:'Motion',     range:[43,50],
    desc:'Fotogramas y stills extraídos de piezas audiovisuales.' },
];

function pad(n){ return String(n).padStart(3,'0'); }

// tilt fijo por índice (no random en cada carga) para que las fotos
// "recién colgadas" se vean siempre igual, consistentes entre visitas
const TILTS = [-1.4, 1, -0.7, 1.6, -1.1, 0.5, -1.8, 1.2, -0.5, 1.8, -0.9, 0.7];
function tiltFor(i){ return TILTS[i % TILTS.length]; }

// lista plana de imágenes con su categoría, para navegar la mesa de luz
const ALL_IMAGES = [];
CATEGORIES.forEach(cat=>{
  for(let i=cat.range[0]; i<=cat.range[1]; i++){
    ALL_IMAGES.push({ idx:i, catId:cat.id, catLabel:cat.label });
  }
});

const rollsRoot = document.getElementById('rolls');

CATEGORIES.forEach(cat=>{
  const count = cat.range[1]-cat.range[0]+1;
  const section = document.createElement('section');
  section.className = 'roll';
  section.id = cat.id;

  section.innerHTML = `
    <div class="roll-head">
      <div>
        <span class="eyebrow">Rollo</span>
        <h2>${cat.label}</h2>
        <p>${cat.desc}</p>
      </div>
      <span class="roll-count mono">${pad(count)} IMÁGENES</span>
    </div>
    <div class="line-wrap">
      <div class="rope"></div>
      <div class="line-row" data-cat="${cat.id}"></div>
    </div>
  `;
  rollsRoot.appendChild(section);

  const row = section.querySelector('.line-row');
  for(let i=cat.range[0]; i<=cat.range[1]; i++){
    const tilt = tiltFor(i);
    const swayDelay = (i % 5) * 0.4;
    const print = document.createElement('div');
    print.className = 'print';
    print.dataset.idx = i;
    print.style.setProperty('--tilt', `${tilt}deg`);
    print.style.setProperty('--sway-delay', `${swayDelay}s`);
    print.innerHTML = `
      <div class="pin"></div>
      <div class="print-frame">
        <div class="print-photo">
          <img src="img/img${pad(i)}.jpg" alt="${cat.label} — img${pad(i)}" loading="lazy"
               style="--dev:0" onerror="this.classList.add('is-missing')">
          <div class="print-fallback">
            <span class="fn mono">img${pad(i)}.jpg</span>
            <span class="fc mono">${cat.label}</span>
          </div>
        </div>
        <div class="print-cap">
          <span class="idx mono">IMG—${pad(i)}</span>
          <span class="ttl">Título — completar</span>
        </div>
      </div>
    `;
    row.appendChild(print);
  }
});

// ---------- mesa de luz (lightbox) ----------
const lt = document.getElementById('lighttable');
const ltImg = document.getElementById('ltImg');
const ltIdx = document.getElementById('ltIdx');
const ltTitle = document.getElementById('ltTitle');
let currentPos = 0;

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasAnime = typeof anime !== 'undefined';

function openLighttable(idx){
  currentPos = ALL_IMAGES.findIndex(im => im.idx === idx);
  renderLighttable();
  lt.classList.add('open');
  if(hasAnime && !prefersReduced){
    anime({targets:lt, opacity:[0,1], duration:250, easing:'easeOutQuad'});
    anime({targets:'.lt-frame', opacity:[0,1], translateY:[16,0], duration:400, delay:50, easing:'easeOutQuad'});
  }
}
function renderLighttable(animateSwap){
  const item = ALL_IMAGES[currentPos];
  const src = `img/img${pad(item.idx)}.jpg`;
  if(animateSwap && hasAnime && !prefersReduced){
    anime({targets:ltImg, opacity:[1,0], duration:150, easing:'linear', complete:()=>{
      ltImg.src = src;
      anime({targets:ltImg, opacity:[0,1], duration:250, easing:'easeOutQuad'});
    }});
  } else {
    ltImg.src = src;
  }
  ltIdx.textContent = `IMG—${pad(item.idx)}`;
  ltTitle.textContent = `${item.catLabel} · Título — completar`;
}
function closeLighttable(){
  if(hasAnime && !prefersReduced){
    anime({targets:lt, opacity:[1,0], duration:200, easing:'easeInQuad', complete:()=>{
      lt.classList.remove('open');
      lt.style.opacity = '';
    }});
  } else {
    lt.classList.remove('open');
  }
}

rollsRoot.addEventListener('click', e=>{
  const print = e.target.closest('.print');
  if(print) openLighttable(Number(print.dataset.idx));
});
document.getElementById('ltClose').addEventListener('click', closeLighttable);
document.getElementById('ltPrev').addEventListener('click', ()=>{
  currentPos = (currentPos - 1 + ALL_IMAGES.length) % ALL_IMAGES.length;
  renderLighttable(true);
});
document.getElementById('ltNext').addEventListener('click', ()=>{
  currentPos = (currentPos + 1) % ALL_IMAGES.length;
  renderLighttable(true);
});
lt.addEventListener('click', e=>{ if(e.target === lt) closeLighttable(); });
document.addEventListener('keydown', e=>{
  if(!lt.classList.contains('open')) return;
  if(e.key === 'Escape') closeLighttable();
  if(e.key === 'ArrowLeft') document.getElementById('ltPrev').click();
  if(e.key === 'ArrowRight') document.getElementById('ltNext').click();
});

// ---------- nav mobile toggle ----------
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
navToggle.addEventListener('click', ()=> navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a=>{
  a.addEventListener('click', ()=> navLinks.classList.remove('open'));
});

// ---------- nav highlight activo ----------
const navAnchors = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('section.roll');
const navObserver = new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      navAnchors.forEach(a=>a.classList.remove('active'));
      const link = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
      if(link) link.classList.add('active');
    }
  });
}, { rootMargin:'-45% 0px -50% 0px' });
sections.forEach(s=>navObserver.observe(s));

// ---------- año footer ----------
document.getElementById('year').textContent = '© ' + new Date().getFullYear() + ' Studio NMFT';

/* =========================================================
   REVELADO: negativo → positivo
   Cada foto arranca invertida/desaturada/alto contraste
   (--dev:0, ver style.css) y --dev sube a 1 con anime.js
   a medida que entra en pantalla: es el mismo lenguaje
   visual que la bandeja del ampliador, aplicado a cada
   copia colgada en la cuerda.
   ========================================================= */

function developPrints(prints, { staggerMs=140, duration=1500, delay=0 } = {}){
  const imgs = [...prints].map(p => p.querySelector('img')).filter(Boolean);
  prints.forEach(p => p.classList.add('developing'));
  // anime.js no puede animar custom properties CSS escribiendo
  // directo sobre el objeto style (necesita setProperty()), así que
  // animamos un proxy numérico por imagen y aplicamos el valor a mano.
  imgs.forEach((img, i)=>{
    const proxy = { dev:0 };
    anime({
      targets:proxy,
      dev:[0,1],
      duration,
      delay:delay + i*staggerMs,
      easing:'easeOutSine',
      update: ()=> img.style.setProperty('--dev', proxy.dev)
    });
  });
}

if(hasAnime && !prefersReduced){

  // nav: el wordmark y cada link entran con un pequeño desfasaje
  anime.timeline({ easing:'easeOutQuad' })
    .add({ targets:'.nav-logo', translateY:[-14,0], opacity:[0,1], duration:700 })
    .add({ targets:'.nav-links li', translateY:[-10,0], opacity:[0,1], duration:500,
           delay:anime.stagger(60) }, '-=500');

  // hero: eyebrow → título → bajada → indicador
  anime.timeline({ easing:'easeOutExpo', delay:350 })
    .add({ targets:'.hero-text .eyebrow', translateY:[16,0], opacity:[0,1], duration:650 })
    .add({ targets:'.hero-text h1', translateY:[24,0], opacity:[0,1], duration:900 }, '-=350')
    .add({ targets:'.hero-text p', translateY:[16,0], opacity:[0,1], duration:650, easing:'easeOutQuad' }, '-=550')
    .add({ targets:'.hero-scroll', opacity:[0,1], duration:650, easing:'easeOutQuad' }, '-=500');

  // bandeja del ampliador: la copia principal se revela lento, con pausa
  const heroImg = document.getElementById('heroImg');
  anime({
    targets:heroImg,
    filter:['invert(1) grayscale(1) contrast(2.1) brightness(1.35)', 'invert(0) grayscale(0) contrast(1) brightness(1)'],
    duration:3200, delay:900, easing:'easeInOutSine'
  });

  // encabezado de cada rollo: fade + conteo animado
  const headObserver = new IntersectionObserver((entries, obs)=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting) return;
      const head = entry.target;
      anime({ targets:head, translateY:[26,0], opacity:[0,1], duration:900, easing:'easeOutQuart' });

      const countEl = head.querySelector('.roll-count');
      const target = parseInt(countEl.textContent, 10);
      const counter = { val:0 };
      anime({
        targets:counter, val:target, duration:1100, delay:200, easing:'easeOutQuart', round:1,
        update: () => { countEl.textContent = String(counter.val).padStart(3,'0') + ' IMÁGENES'; }
      });
      obs.unobserve(head);
    });
  }, { threshold:0.25, rootMargin:'0px 0px -10% 0px' });
  document.querySelectorAll('.roll-head').forEach(h=>{
    h.style.opacity = '0';
    headObserver.observe(h);
  });

  // cada cuerda revela sus copias en cascada al entrar en pantalla
  const rowObserver = new IntersectionObserver((entries, obs)=>{
    entries.forEach(entry=>{
      if(!entry.isIntersecting) return;
      const prints = entry.target.querySelectorAll('.print');
      developPrints(prints, { staggerMs:150, duration:1400, delay:150 });
      obs.unobserve(entry.target);
    });
  }, { threshold:0.15, rootMargin:'0px 0px -8% 0px' });
  document.querySelectorAll('.line-row').forEach(r=>rowObserver.observe(r));

  // revelado horizontal: las copias que ya estaban visibles al hacer
  // scroll lateral dentro de una cuerda también se revelan una vez
  document.querySelectorAll('.line-row').forEach(row=>{
    row.addEventListener('scroll', ()=>{
      const prints = row.querySelectorAll('.print:not(.developing)');
      const rowRect = row.getBoundingClientRect();
      prints.forEach(p=>{
        const r = p.getBoundingClientRect();
        if(r.left < rowRect.right && r.right > rowRect.left){
          developPrints([p], { duration:1200 });
        }
      });
    }, { passive:true });
  });

} else {
  // sin animación (reduced-motion o sin anime.js): todo en positivo directo
  document.querySelectorAll('.print-photo img').forEach(img=>{ img.style.setProperty('--dev', 1); });
  const heroImg = document.getElementById('heroImg');
  if(heroImg) heroImg.style.filter = 'invert(0) grayscale(0) contrast(1) brightness(1)';
}

/* =========================================================
   POLVO EN EL HAZ DE LUZ (canvas 2D)
   Antes usaba three.js (WebGL completo) para ~160 puntos —
   overkill, y el resultado se veía duro y genérico. Esta
   versión dibuja motas sueltas en un <canvas> 2D, pocas,
   con tamaños y opacidades variables y un tono cálido tenue,
   confinadas al cono del beam para que lean como polvo real
   suspendido en la luz, no como "partículas" decorativas.
   ========================================================= */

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
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const COUNT = prefersReduced ? 0 : 46;
  let motes = [];

  function seed(m, randomY){
    // el haz es angosto arriba y se abre hacia abajo (ver .beam clip-path)
    const t = Math.random();
    const spread = (0.09 + t * 0.28) * width;
    m.x = width/2 + (Math.random() - 0.5) * spread;
    m.y = randomY ? Math.random() * height : height + 10;
    m.r = 0.5 + Math.random() * 1.3;
    m.baseAlpha = 0.12 + Math.random() * 0.22;
    m.speed = 4 + Math.random() * 7;
    m.driftPhase = Math.random() * Math.PI * 2;
    m.driftAmp = 4 + Math.random() * 10;
    m.twinklePhase = Math.random() * Math.PI * 2;
    return m;
  }

  for(let i=0; i<COUNT; i++) motes.push(seed({}, true));

  let raf = null, last = 0;
  function tick(now){
    raf = requestAnimationFrame(tick);
    if(!last) last = now;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    ctx.clearRect(0, 0, width, height);
    for(const m of motes){
      m.y -= m.speed * dt;
      m.driftPhase += dt * 0.5;
      m.twinklePhase += dt * 0.8;
      const x = m.x + Math.sin(m.driftPhase) * m.driftAmp;
      if(m.y < -10) seed(m, false);

      const twinkle = 0.75 + 0.25 * Math.sin(m.twinklePhase);
      ctx.beginPath();
      ctx.arc(x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 214, 168, ${(m.baseAlpha * twinkle).toFixed(3)})`;
      ctx.fill();
    }
  }

  function start(){ if(!raf && COUNT > 0) raf = requestAnimationFrame(tick); }
  function stop(){ if(raf){ cancelAnimationFrame(raf); raf = null; last = 0; } }

  resize();
  window.addEventListener('resize', resize);

  const visObserver = new IntersectionObserver(entries=>{
    entries.forEach(entry=> entry.isIntersecting ? start() : stop());
  }, { threshold:0.01 });
  visObserver.observe(enlarger);

  document.addEventListener('visibilitychange', ()=>{
    if(document.visibilityState === 'hidden') stop(); else start();
  });

  if(document.visibilityState !== 'hidden') start();
})();
