/**
 * AI Smart Crop Disease Detection - Global Application Controller
 * Handles navigation, auth guards, mobile menus, and UI state across all pages.
 */

import { api, isAuthenticated, getUserData } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  initAuthGuard();
  initNavbarScroll();
  initMobileMenu();
  initSidebarDrawer();
  highlightActiveLinks();
  initLogoutHandlers();
  updateNavAuthState();
  initScrollAnimations();
});

/**
 * Route protection: Redirect unauthenticated users away from protected pages
 */
function initAuthGuard(): void {
  const protectedPages = ['dashboard.html', 'detect.html', 'history.html'];
  const currentPath = window.location.pathname;

  const isProtected = protectedPages.some(page => currentPath.endsWith(page));

  if (isProtected && !isAuthenticated()) {
    const isInsidePagesDir = currentPath.includes('/pages/');
    const redirectUrl = isInsidePagesDir ? 'login.html' : 'pages/login.html';
    window.location.href = redirectUrl;
  }
}

/**
 * Update Navbar buttons based on Authentication status
 */
function updateNavAuthState(): void {
  const user = getUserData();
  const authActionsContainer = document.getElementById('nav-auth-actions');
  const isInsidePages = window.location.pathname.includes('/pages/');

  if (!authActionsContainer) return;

  if (isAuthenticated() && user) {
    const dashboardUrl = isInsidePages ? 'dashboard.html' : 'pages/dashboard.html';
    const detectUrl = isInsidePages ? 'detect.html' : 'pages/detect.html';

    authActionsContainer.innerHTML = `
      <a href="${detectUrl}" class="btn btn-primary btn-sm">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="16"></line>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        Detect Leaf
      </a>
      <div class="user-menu">
        <a href="${dashboardUrl}" class="user-avatar-btn" title="Go to Dashboard">
          <div class="user-avatar-circle">${user.name.charAt(0).toUpperCase()}</div>
          <span style="font-size: 0.88rem; font-weight: 600; color: #fff;">${user.name.split(' ')[0]}</span>
        </a>
      </div>
    `;
  }
}

/**
 * Navbar background blur and border on scroll
 */
function initNavbarScroll(): void {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 30) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/**
 * Mobile Hamburger Menu Toggle
 */
function initMobileMenu(): void {
  const hamburger = document.getElementById('nav-hamburger-btn');
  const navMenu = document.getElementById('nav-menu-drawer');

  if (!hamburger || !navMenu) return;

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navMenu.classList.toggle('open');
  });

  // Close when clicking nav links
  const links = navMenu.querySelectorAll('a');
  links.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navMenu.classList.remove('open');
    });
  });
}

/**
 * Mobile Sidebar Drawer (for Dashboard & Protected Layouts)
 */
function initSidebarDrawer(): void {
  const toggleBtn = document.getElementById('mobile-sidebar-toggle-btn');
  const sidebar = document.getElementById('app-sidebar');
  const overlay = document.getElementById('sidebar-overlay');

  if (!toggleBtn || !sidebar || !overlay) return;

  const openSidebar = () => {
    sidebar.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeSidebar = () => {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  };

  toggleBtn.addEventListener('click', openSidebar);
  overlay.addEventListener('click', closeSidebar);
}

/**
 * Highlight active link in Navbar and Sidebar
 */
function highlightActiveLinks(): void {
  const currentPath = window.location.pathname;

  // Header Nav Links
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav-link');
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && (currentPath.endsWith(href) || (href === 'index.html' && (currentPath.endsWith('/') || currentPath === '')))) {
      link.classList.add('active');
    }
  });

  // Sidebar Links
  const sidebarLinks = document.querySelectorAll<HTMLAnchorElement>('.sidebar-link');
  sidebarLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && currentPath.endsWith(href)) {
      link.classList.add('active');
    }
  });
}

/**
 * Setup Logout Button Handlers
 */
function initLogoutHandlers(): void {
  const logoutButtons = document.querySelectorAll<HTMLElement>('.action-logout');
  const isInsidePages = window.location.pathname.includes('/pages/');
  const homeRedirect = isInsidePages ? '../index.html' : 'index.html';

  logoutButtons.forEach(btn => {
    btn.addEventListener('click', async (e: Event) => {
      e.preventDefault();
      try {
        await api.logout();
      } finally {
        window.location.href = homeRedirect;
      }
    });
  });
}

/**
 * Scroll Animations using IntersectionObserver
 */
function initScrollAnimations(): void {
  const targets = document.querySelectorAll('.reveal-on-scroll');
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach(el => observer.observe(el));
}
