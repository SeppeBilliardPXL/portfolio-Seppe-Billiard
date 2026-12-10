const views = document.querySelectorAll('.view');
const links = document.querySelectorAll('[data-link]');
const topo = document.querySelector('.topo');

/* ---------- Hash router: #home, #portfolio, #contact ---------- */
function show() {
    const id = location.hash.slice(1) || 'home';
    const target = document.getElementById(id) ? id : 'home';
    views.forEach(v => v.classList.toggle('active', v.id === target));
    links.forEach(l => l.classList.toggle('active', l.dataset.link === target));
    window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
    if (target === 'portfolio') animateTiles();
}
window.addEventListener('hashchange', show);

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
}, { threshold: 0.12 });

function observeReveals() {
    document.querySelectorAll('.view.active [data-reveal]:not(.in)').forEach(el => io.observe(el));
}

/* ---------- Topographic background parallax ---------- */
window.addEventListener('scroll', () => topo.style.setProperty('--s', scrollY), { passive: true });

/* ---------- Portfolio filter ---------- */
const gallery = document.getElementById('gallery');
const tiles = [...gallery.querySelectorAll('.tile')];
const chips = document.querySelectorAll('.chip');
const count = document.querySelector('.count');

function visibleTiles() { return tiles.filter(t => !t.classList.contains('hide')); }

function animateTiles() {
    visibleTiles().forEach((t, i) => {
        t.classList.remove('pop');
        void t.offsetWidth; // restart animation
        t.style.animationDelay = i * 80 + 'ms';
        t.classList.add('pop');
    });
}

function applyFilter(cat) {
    tiles.forEach(t => t.classList.toggle('hide', cat !== 'all' && t.dataset.cat !== cat));
    gallery.classList.toggle('flat', cat !== 'all'); // uniform grid when filtered
    const n = visibleTiles().length;
    count.textContent = n + (n === 1 ? ' project' : ' project');
    animateTiles();
}

function setFilter(cat) {
    chips.forEach(c => c.classList.toggle('active', c.dataset.filter === cat));
    applyFilter(cat);
}
document.querySelectorAll('.poster[data-cat]').forEach(poster => {
    poster.addEventListener('click', () => setFilter(poster.dataset.cat));
});

// De filterknoppen
chips.forEach(chip => chip.addEventListener('click', () => setFilter(chip.dataset.filter)));

// Alles buiten de knoppen met een data-filter (zoals de uitgelichte kaarten)
document.querySelectorAll('[data-filter]:not(.chip)').forEach(link => {
    link.addEventListener('click', () => setFilter(link.dataset.filter));
});

/* ---------- Lightbox with previous / next ---------- */
const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('img');
const lbText = lb.querySelector('p');
let current = 0;

function openAt(i) {
    const list = visibleTiles();
    current = (i + list.length) % list.length;
    const t = list[current];
    lbImg.src = t.querySelector('img').src;
    lbText.textContent = t.querySelector('span').textContent;
    lbImg.alt = lbText.textContent;
    lb.hidden = false;
}

tiles.forEach(t => t.addEventListener('click', e => {
    e.preventDefault();
    openAt(visibleTiles().indexOf(t));
}));
lb.querySelector('.prev').addEventListener('click', e => { e.stopPropagation(); openAt(current - 1); });
lb.querySelector('.next').addEventListener('click', e => { e.stopPropagation(); openAt(current + 1); });
lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('x')) lb.hidden = true; });
window.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') lb.hidden = true;
    if (e.key === 'ArrowLeft') openAt(current - 1);
    if (e.key === 'ArrowRight') openAt(current + 1);
});

/* ---------- Contact form ---------- */
const form = document.getElementById('form');
const status = form.querySelector('.status');

form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('input,select,textarea').forEach(f => {
        f.classList.remove('invalid');
        const bad = !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        if (bad) { ok = false; void f.offsetWidth; f.classList.add('invalid'); }
    });
    if (!ok) { status.style.color = '#ff8a80'; status.textContent = 'Please fill in all fields with valid details.'; return; }
    // TODO: connect to a service like Formspree or EmailJS to actually send the message.
    status.style.color = '#d6ff3b';
    status.textContent = 'Thanks! Your message has been sent.';
    form.reset();
});

document.getElementById('year').textContent = new Date().getFullYear();
applyFilter('all');
show();