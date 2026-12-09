const views = document.querySelectorAll('.view');
const links = document.querySelectorAll('[data-link]');
const glow = document.querySelector('.glow');
const bar = document.querySelector('.progress');

/* ---------- Simple hash router: #home, #portfolio, #contact ---------- */
function show() {
    const id = location.hash.slice(1) || 'home';
    const target = document.getElementById(id) ? id : 'home';
    views.forEach(v => v.classList.toggle('active', v.id === target));
    links.forEach(l => l.classList.toggle('active', l.dataset.link === target));
    window.scrollTo({ top: 0, behavior: 'instant' });
    observeReveals();
    if (target === 'portfolio') animateCards(document.querySelectorAll('#gallery .card:not(.hide)'));
}
window.addEventListener('hashchange', show);

/* ---------- Scroll reveal ---------- */
const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
}, { threshold: 0.15 });

function observeReveals() {
    document.querySelectorAll('.view.active [data-reveal]:not(.in)').forEach(el => io.observe(el));
}

/* ---------- Cursor glow + scroll progress ---------- */
window.addEventListener('pointermove', e => {
    glow.style.setProperty('--x', e.clientX + 'px');
    glow.style.setProperty('--y', e.clientY + 'px');
});
window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });

/* ---------- Portfolio filter ---------- */
const chips = document.querySelectorAll('.chip');
const cards = document.querySelectorAll('#gallery .card');
const count = document.querySelector('.count');

function animateCards(list) {
    list.forEach((c, i) => {
        c.classList.remove('pop');
        void c.offsetWidth; // restart animation
        c.style.animationDelay = i * 80 + 'ms';
        c.classList.add('pop');
    });
}

function applyFilter(cat) {
    let n = 0;
    cards.forEach(c => {
        const match = cat === 'all' || c.dataset.cat === cat;
        c.classList.toggle('hide', !match);
        if (match) n++;
    });
    count.textContent = n + (n === 1 ? ' project' : ' projects');
    animateCards(document.querySelectorAll('#gallery .card:not(.hide)'));
}

chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    applyFilter(chip.dataset.filter);
}));

/* ---------- Lightbox ---------- */
const lb = document.querySelector('.lightbox');
const lbImg = lb.querySelector('img');
const lbText = lb.querySelector('p');

document.querySelectorAll('.card').forEach(card => card.addEventListener('click', () => {
    const img = card.querySelector('img');
    lbImg.src = img.src;
    lbImg.alt = card.querySelector('h3').textContent;
    lbText.textContent = card.querySelector('h3').textContent;
    lb.hidden = false;
}));
lb.addEventListener('click', e => { if (e.target !== lbImg) lb.hidden = true; });
window.addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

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
    if (!ok) { status.textContent = 'Please fill in all fields with valid details.'; return; }
    // TODO: connect to a service like Formspree or EmailJS to actually send the message.
    status.style.color = '#7ee08a';
    status.textContent = 'Thanks! Your message has been sent.';
    form.reset();
});

/* ---------- Magnetic buttons ---------- */
document.querySelectorAll('.pill').forEach(btn => {
    btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) * .15}px ${(e.clientY - r.top - r.height / 2) * .25}px`;
    });
    btn.addEventListener('pointerleave', () => (btn.style.translate = ''));
});

document.getElementById('year').textContent = new Date().getFullYear();
applyFilter('all');
show();