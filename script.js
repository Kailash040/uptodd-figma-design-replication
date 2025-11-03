// Carousel Functionality
class Carousel {
    constructor(container, track, prevBtn, nextBtn) {
        this.container = container;
        this.wrapper = container.querySelector('.carousel-wrapper') || container;
        this.track = track;
        this.prevBtn = prevBtn;
        this.nextBtn = nextBtn;
        this.cards = track.querySelectorAll('.card');
        this.currentIndex = 0;
        this.cardWidth = 0;
        this.gap = 24; // Gap between cards in pixels
        this.visibleCards = this.getVisibleCards();
        
        // Initialize
        this.init();
        this.setupEventListeners();
        this.handleResize();
    }
    
    init() {
        // Calculate card width including gap
        if (this.cards.length > 0) {
            const card = this.cards[0];
            const cardStyle = window.getComputedStyle(card);
            const cardWidth = card.offsetWidth;
            this.cardWidth = cardWidth + this.gap;
        }
        this.updateCarousel();
    }
    
    getVisibleCards() {
        const containerWidth = this.wrapper.offsetWidth;
        const cardWidth = this.cards.length > 0 ? this.cards[0].offsetWidth : 360;
        const gap = this.gap;
        
        // Calculate how many cards can fit in the container
        let visible = Math.floor(containerWidth / (cardWidth + gap));
        
        // Ensure at least 1 card is visible
        return Math.max(1, Math.min(visible, this.cards.length));
    }
    
    updateCarousel() {
        const maxIndex = Math.max(0, this.cards.length - this.visibleCards);
        let translateX;
        
        // Calculate translation to prevent extra space at the end
        if (this.currentIndex >= maxIndex) {
            // At last position - calculate exact position to align last card properly
            const containerWidth = this.wrapper.offsetWidth;
            const trackWidth = this.track.scrollWidth;
            const maxTranslate = Math.max(0, trackWidth - containerWidth);
            translateX = -maxTranslate;
        } else {
            translateX = -this.currentIndex * this.cardWidth;
        }
        
        this.track.style.transform = `translateX(${translateX}px)`;
        
        // Update button states - Hide completely when disabled
        if (this.currentIndex === 0) {
            this.prevBtn.style.display = 'none';
            this.prevBtn.style.opacity = '0';
            this.prevBtn.style.pointerEvents = 'none';
        } else {
            this.prevBtn.style.display = 'flex';
            this.prevBtn.style.opacity = '1';
            this.prevBtn.style.pointerEvents = 'auto';
        }
        
        if (this.currentIndex >= maxIndex) {
            this.nextBtn.style.display = 'none';
            this.nextBtn.style.opacity = '0';
            this.nextBtn.style.pointerEvents = 'none';
        } else {
            this.nextBtn.style.display = 'flex';
            this.nextBtn.style.opacity = '1';
            this.nextBtn.style.pointerEvents = 'auto';
        }
    }
    
    next() {
        const maxIndex = Math.max(0, this.cards.length - this.visibleCards);
        if (this.currentIndex < maxIndex) {
            this.currentIndex++;
            // Cap at maxIndex to prevent going beyond
            if (this.currentIndex > maxIndex) {
                this.currentIndex = maxIndex;
            }
            this.updateCarousel();
        }
    }
    
    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.updateCarousel();
        }
    }
    
    setupEventListeners() {
        // Button click events
        this.nextBtn.addEventListener('click', () => this.next());
        this.prevBtn.addEventListener('click', () => this.prev());
        
        // Touch events for mobile swipe
        let startX = 0;
        let currentX = 0;
        let isDragging = false;
        
        this.track.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            isDragging = true;
        }, { passive: true });
        
        this.track.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            currentX = e.touches[0].clientX;
        }, { passive: true });
        
        this.track.addEventListener('touchend', (e) => {
            if (!isDragging) return;
            isDragging = false;
            
            const diffX = startX - currentX;
            const threshold = 50; // Minimum swipe distance
            
            if (Math.abs(diffX) > threshold) {
                if (diffX > 0) {
                    // Swiped left - go to next
                    this.next();
                } else {
                    // Swiped right - go to previous
                    this.prev();
                }
            }
        });
        
        // Mouse drag support for desktop
        let mouseStartX = 0;
        let mouseCurrentX = 0;
        let isMouseDragging = false;
        
        this.track.addEventListener('mousedown', (e) => {
            mouseStartX = e.clientX;
            isMouseDragging = true;
            this.track.style.cursor = 'grabbing';
        });
        
        document.addEventListener('mousemove', (e) => {
            if (!isMouseDragging) return;
            mouseCurrentX = e.clientX;
        });
        
        document.addEventListener('mouseup', () => {
            if (!isMouseDragging) return;
            isMouseDragging = false;
            this.track.style.cursor = 'grab';
            
            const diffX = mouseStartX - mouseCurrentX;
            const threshold = 50;
            
            if (Math.abs(diffX) > threshold) {
                if (diffX > 0) {
                    this.next();
                } else {
                    this.prev();
                }
            }
        });
        
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            if (this.container.contains(document.activeElement) || 
                document.activeElement === this.nextBtn || 
                document.activeElement === this.prevBtn) {
                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    this.prev();
                } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    this.next();
                }
            }
        });
    }
    
    handleResize() {
        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                // Recalculate on resize
                this.cardWidth = this.cards.length > 0 ? this.cards[0].offsetWidth + this.gap : 0;
                this.visibleCards = this.getVisibleCards();
                this.updateCarousel();
            }, 250);
        });
    }
}

// Initialize carousel when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const carouselContainer = document.querySelector('.carousel-container');
    const carouselTrack = document.getElementById('carouselTrack');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (carouselContainer && carouselTrack && prevBtn && nextBtn) {
        new Carousel(carouselContainer, carouselTrack, prevBtn, nextBtn);
    }
    
    // Mobile nav toggle
    const navToggle = document.getElementById('navToggle');
    const primaryNav = document.getElementById('primaryNav');
    if (navToggle && primaryNav) {
        const closeMenu = () => {
            navToggle.setAttribute('aria-expanded', 'false');
            primaryNav.classList.remove('open');
        };
        const openMenu = () => {
            navToggle.setAttribute('aria-expanded', 'true');
            primaryNav.classList.add('open');
        };
        navToggle.addEventListener('click', () => {
            const expanded = navToggle.getAttribute('aria-expanded') === 'true';
            if (expanded) closeMenu(); else openMenu();
        });
        // Close on link click
        primaryNav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
        // Close on escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
        // Close on resize to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 992) closeMenu();
        });
    }
    
    // Add smooth scroll behavior for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Add click handlers for buttons (can be extended for actual functionality)
    const demoButton = document.querySelector('.btn-demo');
    if (demoButton) {
        demoButton.addEventListener('click', () => {
            alert('Thank you for your interest! Demo booking functionality would be implemented here.');
        });
    }
    
    const seeAllButton = document.querySelector('.btn-see-all');
    if (seeAllButton) {
        seeAllButton.addEventListener('click', () => {
            alert('See All button clicked. This would show all success stories.');
        });
    }
    
    const exploreButton = document.querySelector('.btn-explore');
    if (exploreButton) {
        exploreButton.addEventListener('click', () => {
            alert('Explore the Details button clicked. This would show program details.');
        });
    }
    
    // Add hover effect for cards
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 8px 12px rgba(0, 0, 0, 0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
            this.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
        });
        
        // Add transition for smooth hover effect
        card.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
    });

    // Collapsible pillars (e.g., 4 Creativity Pillars)
    const collapsiblePillars = document.querySelectorAll('.pillar-item.collapsible');
    collapsiblePillars.forEach((item) => {
        const subitems = item.querySelector('.pillar-subitems');
        if (subitems) {
            // Ensure hidden by default (CSS also hides)
            subitems.style.display = 'none';
        }
        item.addEventListener('click', () => {
            const isOpen = item.classList.toggle('open');
            if (subitems) subitems.style.display = isOpen ? '' : 'none';
        });
    });
});

