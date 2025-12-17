/**
 * Arvo Website - Main JavaScript
 * Handles dynamic content loading, navigation, and interactions
 */

// ===================================
// DOM Content Loaded Event
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    initPage();
});

async function initPage() {
    await loadSharedLayout();
    // Initialize all functionality that depends on shared layout
    initNavigation();
    loadMenuItems();
    loadFooterContent();
    initMobileMenu();
    initSmoothScrolling();
    initHeaderScroll();
    setCurrentYear();
}

/**
 * Load shared header and footer partials
 */
async function loadSharedLayout() {
    await Promise.all([
        loadPartial('headerContainer', 'partials/header.html'),
        loadPartial('footerContainer', 'partials/footer.html')
    ]);
}

/**
 * Utility to fetch and inject partials
 */
async function loadPartial(containerId, partialPath) {
    const container = document.getElementById(containerId);
    if (!container) return;

    try {
        const response = await fetch(partialPath);
        if (!response.ok) throw new Error(`Failed to load ${partialPath}`);
        const html = await response.text();
        container.innerHTML = html;
    } catch (error) {
        console.error(`Error loading partial ${partialPath}:`, error);
        const fallbackHtml = getFallbackPartial(partialPath);
        if (fallbackHtml) {
            container.innerHTML = fallbackHtml;
        }
    }
}

/**
 * Provide inline fallback markup when partial files cannot be fetched
 */
function getFallbackPartial(partialPath) {
    if (partialPath.includes('header')) {
        return `
            <header class="header" id="home">
                <div class="container">
                    <div class="header-content">
                        <div class="logo">
                            <a href="index.html#home">
                                <img src="Assets/ArvoLogoBlackTransparent.png" alt="Arvo Logo" class="logo-img">
                            </a>
                        </div>
                        <nav class="nav">
                            <ul class="nav-menu" id="navMenu"></ul>
                            <button class="mobile-menu-toggle" id="mobileMenuToggle" aria-label="Toggle menu">
                                <span></span>
                                <span></span>
                                <span></span>
                            </button>
                        </nav>
                    </div>
                </div>
            </header>
        `;
    }

    if (partialPath.includes('footer')) {
        return `
            <footer class="footer">
                <div class="container">
                    <div class="footer-content">
                        <div class="footer-brand">
                            <img src="Assets/ArvoLogoColor.png" alt="Arvo Logo" class="footer-logo">
                            <div class="footer-section" id="footerCompany"></div>
                        </div>
                        <div class="footer-section" id="footerFounder"></div>
                        <div class="footer-section" id="footerLinks"></div>
                    </div>
                    <div class="footer-bottom">
                        <p>&copy; <span id="currentYear"></span> Arvo GmbH. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        `;
    }

    return '';
}

// ===================================
// Navigation Menu Loading
// ===================================

/**
 * Load navigation menu items from menu.json
 */
async function loadMenuItems() {
    try {
        const response = await fetch('menu.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        const navMenu = document.getElementById('navMenu');
        
        if (!navMenu) {
            console.warn('Navigation menu element not found');
            return;
        }
        
        // Clear existing menu items
        navMenu.innerHTML = '';
        
        // Create menu items
        data.menuItems.forEach(item => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            
            a.href = item.href;
            a.textContent = item.label;
            a.setAttribute('aria-label', `Navigate to ${item.label}`);
            
            li.appendChild(a);
            navMenu.appendChild(li);
        });
        
    } catch (error) {
        console.error('Error loading menu items:', error);
        // Fallback: Create default menu if JSON fails to load
        createFallbackMenu();
    }
}

/**
 * Create fallback menu if JSON loading fails
 */
function createFallbackMenu() {
    const navMenu = document.getElementById('navMenu');
    if (!navMenu) return;
    
    const defaultItems = [
        { label: 'Home', href: '#home' },
        { label: 'About', href: '#about' },
        { label: 'Contact', href: '#contact' }
    ];
    
    navMenu.innerHTML = '';
    
    defaultItems.forEach(item => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        
        a.href = item.href;
        a.textContent = item.label;
        
        li.appendChild(a);
        navMenu.appendChild(li);
    });
}

// ===================================
// Footer Content Loading
// ===================================

/**
 * Load footer content from footer.json
 */
async function loadFooterContent() {
    try {
        const response = await fetch('footer.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Load company information
        loadCompanyInfo(data.company);
        
        // Load founder information
        loadFounderInfo(data.founder, data.contact);
        
        // Load footer links
        loadFooterLinks(data.links);
        
    } catch (error) {
        console.error('Error loading footer content:', error);
        // Fallback: Create default footer if JSON fails to load
        createFallbackFooter();
    }
}

/**
 * Load company information section
 */
function loadCompanyInfo(company) {
    const footerCompany = document.getElementById('footerCompany');
    if (!footerCompany || !company) return;
    
    footerCompany.innerHTML = `
        <h3>Company</h3>
        <p>${company.name}</p>
        <p>${company.address.street}<br>
        ${company.address.city}<br>
        ${company.address.country}</p>
    `;
}

/**
 * Load founder information section
 */
function loadFounderInfo(founder, contact) {
    const footerFounder = document.getElementById('footerFounder');
    if (!footerFounder || !founder) return;
    
    footerFounder.innerHTML = `
        <h3>${founder.role}</h3>
        <p>${founder.name}</p>
        ${contact ? `<p><a href="mailto:${contact.email}">${contact.email}</a></p>` : ''}
    `;
}

/**
 * Load footer links section
 */
function loadFooterLinks(links) {
    const footerLinks = document.getElementById('footerLinks');
    if (!footerLinks || !links) return;
    
    const linksList = links.map(link => 
        `<li><a href="${link.href}">${link.label}</a></li>`
    ).join('');
    
    footerLinks.innerHTML = `
        <h3>Legal</h3>
        <ul>
            ${linksList}
        </ul>
    `;
}

/**
 * Create fallback footer if JSON loading fails
 */
function createFallbackFooter() {
    const footerCompany = document.getElementById('footerCompany');
    const footerFounder = document.getElementById('footerFounder');
    const footerLinks = document.getElementById('footerLinks');
    
    if (footerCompany) {
        footerCompany.innerHTML = `
            <h3>Company</h3>
            <p>Arvo GmbH</p>
            <p>Arsenal 12<br>1030 Vienna<br>Austria</p>
        `;
    }
    
    if (footerFounder) {
        footerFounder.innerHTML = `
            <h3>Founder</h3>
            <p>Benedikt Fleischhacker</p>
            <p><a href="mailto:ben@myarvo.com">ben@myarvo.com</a></p>
        `;
    }
    
    if (footerLinks) {
        footerLinks.innerHTML = `
            <h3>Legal</h3>
            <ul>
                <li><a href="impress.html">Impress</a></li>
            </ul>
        `;
    }
}

// ===================================
// Mobile Menu Functionality
// ===================================

/**
 * Initialize mobile menu toggle
 */
function initMobileMenu() {
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (!mobileMenuToggle || !navMenu) return;
    
    // Toggle menu on button click
    mobileMenuToggle.addEventListener('click', () => {
        mobileMenuToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
        
        // Update ARIA attribute for accessibility
        const isExpanded = navMenu.classList.contains('active');
        mobileMenuToggle.setAttribute('aria-expanded', isExpanded);
    });
    
    // Close menu when clicking on a menu item
    navMenu.addEventListener('click', (e) => {
        if (e.target.tagName === 'A') {
            mobileMenuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        }
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
            mobileMenuToggle.classList.remove('active');
            navMenu.classList.remove('active');
            mobileMenuToggle.setAttribute('aria-expanded', 'false');
        }
    });
}

// ===================================
// Smooth Scrolling
// ===================================

/**
 * Initialize smooth scrolling for anchor links
 */
function initSmoothScrolling() {
    // Get all anchor links that start with #
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    
    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            
            // Skip if href is just "#"
            if (href === '#') return;
            
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                // Calculate offset for sticky header
                const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                const targetPosition = targetElement.offsetTop - headerHeight;
                
                // Smooth scroll to target
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Update URL hash without jumping
                history.pushState(null, null, href);
            }
        });
    });
}

// ===================================
// Header Scroll Effect
// ===================================

/**
 * Add shadow to header on scroll
 */
function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;
    
    let lastScrollTop = 0;
    
    window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        // Add 'scrolled' class when scrolled down
        if (scrollTop > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        lastScrollTop = scrollTop;
    }, { passive: true });
}

// ===================================
// Navigation Active State
// ===================================

/**
 * Initialize navigation and update active states
 */
function initNavigation() {
    // Update active navigation item based on scroll position
    const sections = document.querySelectorAll('section[id]');
    
    if (sections.length === 0) return;
    
    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.pageYOffset + 100;
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        // Update active class on navigation links
        const navLinks = document.querySelectorAll('.nav-menu a');
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });
}

// ===================================
// Utility Functions
// ===================================

/**
 * Set current year in footer
 */
function setCurrentYear() {
    const yearElement = document.getElementById('currentYear');
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
}

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ===================================
// Error Handling
// ===================================

/**
 * Global error handler for unhandled errors
 */
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

/**
 * Global handler for unhandled promise rejections
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
