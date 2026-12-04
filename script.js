document.addEventListener('DOMContentLoaded', () => {
    const snapContainer = document.querySelector('.snap-container');

    // 1. DARK MODE / LIGHT MODE TOGGLE
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;

    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    }

    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        themeToggle.textContent = isDark ? '☀️' : '🌙';
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });


    // 2. SCROLL REVEAL ANIMATION
    const revealElements = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: window.innerWidth <= 768 ? null : snapContainer,
        threshold: 0.15
    });

    revealElements.forEach(el => revealObserver.observe(el));


    // 3. ACTIVE NAVBAR SCROLL SPY
    const sections = document.querySelectorAll('.snap-section');
    const navItems = document.querySelectorAll('.nav-item');

    const scrollTarget = window.innerWidth <= 768 ? window : snapContainer;

    scrollTarget.addEventListener('scroll', () => {
        let currentSection = '';
        const scrollPos = window.innerWidth <= 768 ? window.scrollY : snapContainer.scrollTop;

        sections.forEach(section => {
            const sectionTop = section.offsetTop - 160;
            const sectionHeight = section.offsetHeight;
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('id');
            }
        });

        navItems.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    });


    // 4. MENU CATEGORY FILTER
    const filterButtons = document.querySelectorAll('.filter-btn');
    const menuItems = document.querySelectorAll('.menu-item');

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            const filterValue = button.getAttribute('data-filter');

            menuItems.forEach(item => {
                const itemCategory = item.getAttribute('data-category');
                if (filterValue === 'all' || filterValue === itemCategory) {
                    item.classList.remove('hide');
                } else {
                    item.classList.add('hide');
                }
            });
        });
    });


    // 5. SEND MESSAGE TO EMAIL VIA PYTHON BACKEND (/send-email)
    const contactForm = document.getElementById('contact-form');
    const submitBtn = document.getElementById('submit-btn');
    const formFeedback = document.getElementById('form-feedback');

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('name').value;
        const emailInput = document.getElementById('email').value;
        const messageInput = document.getElementById('message').value;

        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Sending...';
        submitBtn.disabled = true;
        formFeedback.className = 'form-feedback hidden';

        try {
            const response = await fetch('/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: nameInput,
                    email: emailInput,
                    message: messageInput
                })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                formFeedback.textContent = `✓ Thank you, ${nameInput}! Your message has been sent directly to Joel's email.`;
                formFeedback.className = 'form-feedback';
                contactForm.reset();
            } else {
                throw new Error(result.message || 'Failed to send');
            }
        } catch (error) {
            formFeedback.textContent = '✕ Something went wrong while sending your message. Please try again.';
            formFeedback.className = 'form-feedback error';
        } finally {
            submitBtn.textContent = originalBtnText;
            submitBtn.disabled = false;
        }
    });


    // 6. LOGO NAZAJAGO CLICK -> SHOW "Welcome to my profile"
    const brandLogo = document.querySelector('.brand');
    const welcomeBanner = document.getElementById('welcome-banner');
    const closeWelcome = document.getElementById('close-welcome');
    let welcomeTimeout;

    function hideWelcomeBanner() {
        welcomeBanner.classList.add('hidden');
    }

    if (brandLogo && welcomeBanner) {
        brandLogo.addEventListener('click', () => {
            welcomeBanner.classList.remove('hidden');
            clearTimeout(welcomeTimeout);

            welcomeTimeout = setTimeout(() => {
                hideWelcomeBanner();
            }, 4000);
        });
    }

    if (closeWelcome) {
        closeWelcome.addEventListener('click', () => {
            clearTimeout(welcomeTimeout);
            hideWelcomeBanner();
        });
    }


    // 7. BASIC INSPECT / DEVTOOLS DETERRENT
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });

    document.addEventListener('keydown', (e) => {
        const key = e.key.toUpperCase();
        const isDevToolsShortcut =
            e.key === 'F12' ||
            (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(key)) ||
            (e.ctrlKey && key === 'U');

        if (isDevToolsShortcut) {
            e.preventDefault();
        }
    });
});