/* ============ Projects (accordion) ============ */
let projectsData = [];
let currentFilter = 'all';

const list = document.getElementById('projectsList');
const filterWrap = document.getElementById('projectFilters');

// Works even if "category" is missing or named "aws" in an older JSON
const SF_RE = /salesforce|apex|lightning|lwc|sfdx|revenue cloud|cpq|trailhead/i;
function getCategory(p) {
    const c = (p.category || '').toLowerCase().trim();
    if (c === 'salesforce') return 'salesforce';
    if (c === 'devsecops' || c === 'aws' || c === 'devops') return 'devsecops';
    return SF_RE.test(`${p.title} ${p.tools}`) ? 'salesforce' : 'devsecops';
}

async function fetchProjects() {
    try {
        const response = await fetch('projects.json', { cache: 'no-store' });
        projectsData = await response.json();
        renderProjects();
    } catch (error) {
        console.error('Error loading projects.json:', error);
        list.innerHTML = '<p class="acc-empty">Projects could not be loaded. If testing locally, open the site through a local server (e.g. VS Code Live Server) instead of double-clicking the file.</p>';
    }
}

function renderProjects() {
    list.innerHTML = '';
    const items = projectsData.filter(p => currentFilter === 'all' || getCategory(p) === currentFilter);

    if (!items.length) {
        list.innerHTML = '<p class="acc-empty">No projects in this category yet.</p>';
        return;
    }

    items.forEach((p, i) => {
        const cat = getCategory(p);
        const isSF = cat === 'salesforce';
        const tools = String(p.tools || '').split(',').map(t => t.trim()).filter(Boolean);

        const el = document.createElement('div');
        el.className = 'acc-item';
        el.dataset.category = cat;
        el.style.animationDelay = `${i * 0.08}s`;
        el.innerHTML = `
            <button class="acc-head" aria-expanded="false">
                <span class="acc-num">${String(i + 1).padStart(2, '0')}</span>
                <span class="acc-main">
                    <span class="acc-title">${p.title}</span>
                    <span class="acc-sub">${p.aim}</span>
                </span>
                <span class="acc-tag">
                    <i class="${isSF ? 'fa-brands fa-salesforce' : 'fa-brands fa-aws'}"></i>
                    ${isSF ? 'Salesforce' : 'DevSecOps'}
                    ${p.status ? `<span class="acc-status">&bull; ${p.status}</span>` : ''}
                </span>
                <span class="acc-chevron"><i class="fa-solid fa-chevron-down"></i></span>
            </button>
            <div class="acc-panel">
                <div class="acc-panel-inner">
                    <div class="acc-body">
                        <div class="acc-tools">${tools.map(t => `<span>${t}</span>`).join('')}</div>
                        <div class="acc-grid">
                            <div class="acc-field"><span>Outcome</span><p>${p.success}</p></div>
                            <div class="acc-field"><span>Timeline</span><p>${p.timeline}</p></div>
                        </div>
                        <p class="acc-desc">${p.desc}</p>
                    </div>
                </div>
            </div>
        `;
        list.appendChild(el);
    });

    // Open the first project by default
    const first = list.querySelector('.acc-item');
    if (first) toggleItem(first, true);
}

function toggleItem(item, forceOpen) {
    const wasOpen = item.classList.contains('open');
    list.querySelectorAll('.acc-item.open').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
    });
    if (forceOpen || !wasOpen) {
        item.classList.add('open');
        item.querySelector('.acc-head').setAttribute('aria-expanded', 'true');
    }
}

list.addEventListener('click', (e) => {
    const head = e.target.closest('.acc-head');
    if (head) toggleItem(head.parentElement);
});

filterWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterWrap.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderProjects();
});

/* ============ Navbar, progress, back-to-top ============ */
const navbar = document.getElementById('navbar');
const progress = document.getElementById('scrollProgress');
const backToTop = document.getElementById('backToTop');
const navLinks = document.getElementById('navLinks');
const navToggle = document.getElementById('navToggle');

window.addEventListener('scroll', () => {
    const y = window.scrollY;
    navbar.classList.toggle('scrolled', y > 50);
    backToTop.classList.toggle('show', y > 600);
    const h = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
}, { passive: true });

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    navToggle.innerHTML = navLinks.classList.contains('open')
        ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
}));

/* Active nav link */
const sections = document.querySelectorAll('section[id]');
const linkEls = document.querySelectorAll('.nav-links a:not(.btn-primary)');
const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            linkEls.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
        }
    });
}, { rootMargin: '-45% 0px -50% 0px' });
sections.forEach(s => spy.observe(s));

/* ============ Cursor glow ============ */
const glow = document.getElementById('cursorGlow');
window.addEventListener('mousemove', (e) => {
    glow.classList.add('active');
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
}, { passive: true });
document.addEventListener('mouseleave', () => glow.classList.remove('active'));

/* ============ Typing effect ============ */
(function typeEffect() {
    const el = document.getElementById('typedText');
    if (!el) return;
    let roles = [];
    try { roles = JSON.parse(el.dataset.roles); } catch (e) { return; }
    let r = 0, c = 0, deleting = false;

    function tick() {
        const word = roles[r];
        el.textContent = word.substring(0, c);
        let delay = deleting ? 40 : 85;
        if (!deleting && c === word.length) { delay = 1800; deleting = true; }
        else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
        c += deleting ? -1 : 1;
        setTimeout(tick, delay);
    }
    tick();
})();

/* ============ Scroll reveal (staggered) ============ */
document.querySelectorAll('.chips').forEach(group => {
    group.querySelectorAll('span').forEach((s, i) => s.style.setProperty('--i', i));
});

const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains('reveal')) {
            const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
            el.style.setProperty('--d', Math.min(siblings.indexOf(el), 6) * 0.09 + 's');
        }
        el.classList.add('visible');
        revealObserver.unobserve(el);
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, .reveal-right').forEach(el => revealObserver.observe(el));

/* ============ Counters ============ */
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = +el.dataset.count;
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        const duration = 1600;
        function step(now) {
            const p = Math.min((now - start) / duration, 1);
            const val = Math.floor((1 - Math.pow(1 - p, 3)) * target);
            el.textContent = p === 1 ? target + suffix : val;
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
    });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

/* ============ 3D tilt (desktop only) ============ */
if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mousemove', (e) => {
        const card = e.target.closest('.pillar, .cert-card');
        if (!card) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-6px)`;
    });
    document.addEventListener('mouseout', (e) => {
        const card = e.target.closest('.pillar, .cert-card');
        if (card) card.style.transform = '';
    });
}

/* ============ Init ============ */
fetchProjects();
