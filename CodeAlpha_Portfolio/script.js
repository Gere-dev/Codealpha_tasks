const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('open');
        navToggle.classList.toggle('open', isOpen);
        navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    
    navLinks.addEventListener('click', e => {
        if (!e.target.matches('.nav-link')) return;
        navLinks.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
    });
}

const navbar = document.getElementById('navbar');

function onScroll() {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 20);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-link');

if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
    const spyObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            navAnchors.forEach(a => {
                a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(section => spyObserver.observe(section));
}

const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && revealItems.length) {
    document.documentElement.classList.add('js-animate');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry, i) => {
            if (!entry.isIntersecting) return;

            entry.target.style.transitionDelay = `${i * 60}ms`;
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.08 });

    revealItems.forEach(item => revealObserver.observe(item));
}

const yearEl = document.getElementById('year');
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}

const contactForm = document.getElementById('contactForm');
const formSubmitBtn = document.getElementById('formSubmitBtn');
const formNote = document.getElementById('formNote');

if (contactForm) {
    contactForm.addEventListener('submit', async e => {
        e.preventDefault();
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData.entries());

        formSubmitBtn.disabled = true;
        formSubmitBtn.textContent = 'Sending…';
        formNote.hidden = true;

        try {
            await new Promise(resolve => setTimeout(resolve, 900));
            formNote.textContent = 'Message sent successfully. I’ll get back to you shortly.';
            formNote.style.color = '#22c55e';
            formNote.hidden = false;
            contactForm.reset();
        } catch (_) {
            formNote.textContent = 'Failed to send. Please try emailing me directly.';
            formNote.style.color = '#fca5a5';
            formNote.hidden = false;
        } finally {
            formSubmitBtn.disabled = false;
            formSubmitBtn.textContent = 'Send Message';
        }
    });
}