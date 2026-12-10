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


/* ---------- Gejusteerd raster: homepage en galerij ---------- */
const boxes = [document.querySelector('#home .mosaic'), document.getElementById('gallery')];


// probeer meerdere rijhoogtes, kies de indeling met de gelijkste rijen
const lo = W < 700 ? 60 : 160, hi = W < 700 ? 130 : 380;
let best = null, bestSpread = Infinity;
for (let t = lo; t <= hi; t += 10) {
    const rows = build(t);
    const hs = rows.map(r => r.h);
    const spread = Math.max(...hs) - Math.min(...hs);
    if (spread < bestSpread) { bestSpread = spread; best = rows; }
}

const last = best[best.length - 1];
best.forEach(r => {
    const n = r.row.length;
    const short = r === last && r.h > hi * 1.25;   // te weinig foto's voor een volle rij
    r.row.forEach(i => {
        const t = tiles[i];
        t.style.height = 'auto';
        t.style.aspectRatio = ars[i];
        t.style.width = short
            ? Math.round(ars[i] * hi * 1.25) + 'px'
            : `calc((100% - ${(n - 1) * gap + 0.05}px) * ${ars[i] / r.sum})`;
        function justify(box) {
            const W = Math.floor(box.clientWidth);
            if (!W) return;                                   // pagina niet zichtbaar
            const gap = 10;
            const tiles = [...box.querySelectorAll('.tile:not(.hide)')];
            if (!tiles.length) return;
            const ars = tiles.map(t => parseFloat(t.dataset.ar) || 1.5);
            const small = W < 700;
            const lo = small ? 70 : 160, hi = small ? 150 : 380;   // rijhoogte-bereik

            const build = target => {
                const rows = [];
                let row = [], sum = 0;
                ars.forEach((a, i) => {
                    row.push(i); sum += a;
                    if (sum * target + gap * (row.length - 1) >= W) {
                        rows.push({ row, sum, full: true }); row = []; sum = 0;
                    }
                });
                if (row.length) rows.push({ row, sum, full: false });
                rows.forEach(r => r.h = (W - gap * (r.row.length - 1)) / r.sum);
                return rows;
            };

            // kies de indeling waarvan de volle rijen het meest op elkaar lijken
            let best = null, bestSpread = Infinity;
            for (let t = lo; t <= hi; t += 5) {
                const rows = build(t);
                const hs = rows.filter(r => r.full).map(r => r.h);
                const spread = hs.length ? Math.max(...hs) - Math.min(...hs) : 0;
                if (spread < bestSpread) { bestSpread = spread; best = rows; }
            }

            const fullH = best.filter(r => r.full).map(r => r.h);
            const refH = fullH.length ? fullH.reduce((a, b) => a + b) / fullH.length : hi;

            best.forEach(r => {
                const n = r.row.length;
                if (r.full) {
                    // volle rij: loopt van rand tot rand, de laatste foto krijgt de afrondingsrest
                    const h = Math.round(r.h);
                    let used = 0;
                    r.row.forEach((i, k) => {
                        const w = k === n - 1 ? W - gap * (n - 1) - used : Math.floor(ars[i] * r.h);
                        used += w;
                        setSize(tiles[i], w, h);
                    });
                } else {
                    // onvolledige laatste rij: niet groter dan de andere rijen, links uitgelijnd
                    const h = Math.round(Math.min(r.h, refH));
                    r.row.forEach(i => setSize(tiles[i], Math.floor(ars[i] * h), h));
                }
            });
        }

        function setSize(tile, w, h) {
            tile.style.flex = 'none';
            tile.style.aspectRatio = 'auto';
            tile.style.width = w + 'px';
            tile.style.height = h + 'px';
        }

        function relayoutAll() {
            try { boxes.forEach(b => b && justify(b)); }
            catch (e) { console.error('Indeling mislukt:', e); }
        }

        boxes.forEach(box => box && box.querySelectorAll('img').forEach(img => {
            img.loading = 'eager';
            const set = () => {
                if (img.naturalWidth) img.closest('.tile').dataset.ar = img.naturalWidth / img.naturalHeight;
                relayoutAll();
            };
            img.complete ? set() : img.addEventListener('load', set);
        }));

        window.addEventListener('resize', relayoutAll);
        window.addEventListener('load', relayoutAll);
        window.addEventListener('hashchange', () => requestAnimationFrame(relayoutAll));
        // Herbereken zodra de breedte van een raster verandert (ook op gsm)
        const lastW = new WeakMap();
        const ro = new ResizeObserver(entries => {
            entries.forEach(e => {
                const w = Math.round(e.contentRect.width);
                if (lastW.get(e.target) !== w) { lastW.set(e.target, w); relayoutAll(); }
            });
        });
        boxes.forEach(b => b && ro.observe(b));

        if (document.fonts) document.fonts.ready.then(relayoutAll);
        window.addEventListener('orientationchange', () => setTimeout(relayoutAll, 300));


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