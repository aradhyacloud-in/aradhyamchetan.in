let projectsData = [];
let currentFilter = 'all';

/* ---------- Projects ---------- */
const projectsTrack = document.getElementById('projectsTrack');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const filterWrap = document.getElementById('projectFilters');

async function fetchProjects() {
    try {
        const response = await fetch('projects.json');
        projectsData = await response.json();
        loadProjects();
    } catch (error) {
        console.error('Error loading projects.json:', error);
    }
}

function loadProjects() {
    projectsTrack.innerHTML = '';
    const list = projectsData.filter(p => currentFilter === 'all' || p.category === currentFilter);

    list.forEach((project, i) => {
        const isSF = project.category === 'salesforce';
        const card = document.createElement('div');
        card.className = 'project-card';
        card.dataset.category = project.category || 'aws';
        card.style.animationDelay = `${i * 0.08}s`;
        card.innerHTML = `
            <div>
                <span class="project-tag">
                    <i class="${isSF ? 'fa-brands fa-salesforce' : 'fa-brands fa-aws'}"></i>
                    ${isSF ? 'Salesforce' : 'AWS & DevSecOps'}
                    ${project.status ? `<span class="project-status">• ${project.status}</span>` : ''}
                </span>
                <h3 class="project-title">${project.title}</h3>
                <p class="project-tech"><i class="fa-solid fa-screwdriver-wrench"></i> ${project.tools}</p>
                <p class="project-summary">${project.aim}</p>
            </div>
            <button class="btn-secondary" onclick="openModal(${project.id})">View Project <i class="fa-solid fa-arrow-right"></i></button>
        `;
        projectsTrack.appendChild(card);
    });
    projectsTrack.scrollTo({ left: 0 });
}

filterWrap.addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    filterWrap.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    loadProjects();
});

function scrollStep() {
    const card = projectsTrack.querySelector('.project-card');
    return card ? card.offsetWidth + 28 : 350;
}
nextBtn.addEventListener('click', () => projectsTrack.scrollBy({ left: scrollStep(), behavior: 'smooth' }));
prevBtn.addEventListener('click', () => projectsTrack.scrollBy({ left: -scrollStep(), behavior: 'smooth' }));

/* ---------- Modal ---------- */
const modal = document.getElementById('projectModal');
const closeModal = document.querySelector('.close-modal');
const mTitle = document.getElementById('modalTitle');
const mAim = document.getElementById('modalAim');
const mTools = document.getElementById('modalTools');
const mSuccess = document.getElementById('modalSuccess');
const mTimeline = document.getElementById('modalTimeline');
const mDesc = document.getElementById('modalDesc');

window.openModal = function (id) {
    const project = projectsData.find(p => p.id === id);
    if (!project) return;
    mTitle.innerText = project.title;
    mAim.innerText = project.aim;
    mTools.innerText = project.tools;
    mSuccess.innerText = project.success;
    mTimeline.innerText = project.timeline;
    mDesc.innerText = project.desc;
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
};

function hideModal() {
    modal.classList.remove('show');
    document.body.style.overflow = 'auto';
}
closeModal.addEventListener('click', hideModal);
window.addEventListener('click', (e) => { if (e.target === modal) hideModal(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideModal(); });

/* ---------- Navbar, progress, back-to-top ---------- */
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

/* Active nav link on scroll */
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

/* ---------- Cursor glow ---------- */
const glow = document.getElementById('cursorGlow');
window.addEventListener('mousemove', (e) => {
    glow.classList.add('active');
    glow.style.left = e.clientX + 'px';
    glow.style.top = e.clientY + 'px';
}, { passive: true });
document.addEventListener('mouseleave', () => glow.classList.remove('active'));

/* ---------- Typing effect ---------- */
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

/* ---------- Scroll reveal (with stagger) ---------- */
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
        el.style.transitionDelay = Math.min(siblings.indexOf(el), 6) * 0.09 + 's';
        el.classList.add('visible');
        revealObserver.unobserve(el);
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal, .reveal-right').forEach(el => revealObserver.observe(el));

/* ---------- Counters ---------- */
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
            el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * target) + (p === 1 ? suffix : '');
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        counterObserver.unobserve(el);
    });
}, { threshold: 0.6 });
document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

/* ---------- 3D tilt on cards (desktop only) ---------- */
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

/* ---------- Init ---------- */
fetchProjects();
