document.addEventListener('DOMContentLoaded', () => {
    // Theme toggle setup
    const themeToggle = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    
    // Check saved theme or system preference
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme ? savedTheme : (prefersDark ? 'dark' : 'light');
    
    htmlElement.setAttribute('data-theme', initialTheme);

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });

    // Infinite scroll track cloning for seamless loop
    const track = document.querySelector('.feedback-track');
    if (track) {
        const cards = Array.from(track.children);
        // Clone cards to make the loop seamless
        cards.forEach(card => {
            const clone = card.cloneNode(true);
            track.appendChild(clone);
        });
    }

    // Parallax effect on hero image
    const heroImage = document.querySelector('.hero-image');
    if (heroImage) {
        window.addEventListener('scroll', () => {
            const scrollPos = window.scrollY;
            if (scrollPos < window.innerHeight) {
                heroImage.style.transform = `scale(${1 + scrollPos * 0.0005}) translateY(${scrollPos * 0.1}px)`;
            }
        });
    }

    // Intersection Observer for scroll animations
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = "1";
                entry.target.style.transform = "translateY(0)";
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply fade-up to elements based on their class
    const elementsToAnimate = document.querySelectorAll('.stat-card, .vision-text, .bento-item, .feedback-card, .subject-card');
    
    elementsToAnimate.forEach(el => {
        el.style.opacity = "0";
        el.style.transform = "translateY(30px)";
        el.style.transition = "opacity 0.8s ease-out, transform 0.8s ease-out";
        observer.observe(el);
    });

    // ========== Live Notification Popup Logic ==========
    const notificationContainer = document.getElementById('liveNotifications');
    
    // Function to dynamically create and trigger a popup.
    // In production, you would call this function via WebSocket/Firebase events when the Python script inserts new data.
    window.showLiveNotification = function(title, message, iconType = 'bell') {
        if (!notificationContainer) return;

        const toast = document.createElement('div');
        toast.className = 'toast-popup';

        toast.innerHTML = `
            <div class="toast-icon">
                <i data-lucide="${iconType}"></i>
            </div>
            <div class="toast-content">
                <span class="toast-title">${title}</span>
                <span class="toast-message">${message}</span>
            </div>
            <div class="toast-progress"></div>
        `;

        notificationContainer.appendChild(toast);
        lucide.createIcons();

        // Trigger slide-in animation
        setTimeout(() => toast.classList.add('show'), 100);

        // Slide out and remove after 5 seconds
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 500); // wait for transition
        }, 5000);
    }

    // SIMULATION: Demoing how the new worldwide subjects will pop up as they are added by AI
    const demoNotifications = [
        { title: 'New Course Added', message: 'Quantum Computing by Dr. Alan Turing is now live!', icon: 'sparkles' },
        { title: 'Trending Subject', message: 'Over 50,000 students enrolled in UI/UX Mastery today.', icon: 'trending-up' },
        { title: 'AI Update', message: 'New AI masterclasses imported flawlessly from the data engine.', icon: 'database' }
    ];

    let delay = 3000;
    demoNotifications.forEach((notification) => {
        setTimeout(() => {
            showLiveNotification(notification.title, notification.message, notification.icon);
        }, delay);
        delay += 6000; // Show a new notification every 6 seconds to demo
    });

    // ========== Home Page AI Search Integration ==========
    const homeSearchInput = document.getElementById('vocaHomeSearch');
    const homeSearchBtn = document.getElementById('vocaSearchBtn');

    if (homeSearchInput && homeSearchBtn) {
        
        function navigateToSearch() {
            const query = homeSearchInput.value.trim();
            if (query) {
                // Redirect user to the search page, passing the specific text in the URL
                window.location.href = `search.html?q=${encodeURIComponent(query)}`;
            } else {
                homeSearchInput.focus();
            }
        }

        homeSearchBtn.addEventListener('click', navigateToSearch);
        
        homeSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                navigateToSearch();
            }
        });
    }

});
