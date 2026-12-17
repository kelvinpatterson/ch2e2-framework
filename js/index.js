(function () {
  try {
    const GAP_PX = 24;
    const header = document.getElementById('site-header');
    const headerNav = document.getElementById('site-header-nav');
    const btnToggleHeader = document.getElementById('btn-toggle-header');
    const btnToggleHeaderCollapsed = document.getElementById('btn-toggle-header-collapsed');
    const sectionIds = ['research', 'pentad', 'about', 'writing'];
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    let manualLockUntil = 0;
    let headerExpanded = true;

    const SOCIAL_ICON_SOURCES = {
      linkedin:
        'data:image/svg+xml;utf8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#0A66C2">' +
            '<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>' +
          '</svg>'
        ),
      behance:
        'data:image/svg+xml;utf8,' +
        encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1769FF">' +
            '<path d="M22 7h-7V5h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z"/>' +
          '</svg>'
        ),
    };

    function renderSocialBadgeIcons() {
      document.querySelectorAll('[data-social-badge]').forEach((badge) => {
        const key = badge.getAttribute('data-social-badge');
        const src = SOCIAL_ICON_SOURCES[key];
        const slot = badge.querySelector('.social-icon-slot');
        if (!src || !slot) return;
        const img = document.createElement('img');
        img.src = src;
        img.alt = '';
        img.className = 'social-badge-icon';
        img.width = 14;
        img.height = 14;
        img.decoding = 'async';
        slot.textContent = '';
        slot.appendChild(img);
      });
    }

    function getHeaderHeight() {
      return header ? Math.ceil(header.getBoundingClientRect().height) : 76;
    }

    function syncHeaderToken() {
      document.documentElement.style.setProperty('--header-height', `${getHeaderHeight()}px`);
    }

    function setHeaderExpanded(expanded) {
      headerExpanded = !!expanded;
      if (headerNav) {
        headerNav.classList.toggle('hidden', !headerExpanded);
      }
      if (btnToggleHeaderCollapsed) {
        btnToggleHeaderCollapsed.classList.toggle('hidden', headerExpanded);
        btnToggleHeaderCollapsed.setAttribute('aria-expanded', String(headerExpanded));
        btnToggleHeaderCollapsed.textContent = 'Full View';
      }
      if (btnToggleHeader) {
        btnToggleHeader.setAttribute('aria-expanded', String(headerExpanded));
        btnToggleHeader.textContent = headerExpanded ? 'Compact View' : 'Full View';
      }
      syncHeaderToken();
    }

    if (btnToggleHeader) {
      btnToggleHeader.addEventListener('click', () => {
        setHeaderExpanded(!headerExpanded);
      });
    }
    if (btnToggleHeaderCollapsed) {
      btnToggleHeaderCollapsed.addEventListener('click', () => {
        setHeaderExpanded(true);
      });
    }

    function setActiveLink(activeId) {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute('data-nav-target') === activeId;
        link.classList.toggle('nav-link-active', isMatch);
        if (isMatch) {
          link.setAttribute('aria-current', 'location');
        } else {
          link.removeAttribute('aria-current');
        }
      });
    }

    function scrollToSectionExact(targetId, smooth = true) {
      if (targetId === 'top') {
        manualLockUntil = Date.now() + 700;
        setActiveLink('');
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
        return;
      }
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      manualLockUntil = Date.now() + 700;
      setActiveLink(targetId);
      const headerHeight = getHeaderHeight();
      const cardTopInDoc = targetEl.getBoundingClientRect().top + window.scrollY;
      const destinationY = Math.max(0, Math.round(cardTopInDoc - headerHeight - GAP_PX));
      window.scrollTo({
        top: destinationY,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const targetId = href.slice(1);
        if (targetId === 'top' || document.getElementById(targetId)) {
          event.preventDefault();
          history.replaceState(null, '', href);
          scrollToSectionExact(targetId, true);
        }
      });
    });

    function updateActiveOnScroll() {
      if (Date.now() < manualLockUntil) return;
      const headerHeight = getHeaderHeight();
      const probeLine = window.scrollY + headerHeight + GAP_PX + 24;
      let currentId = '';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (probeLine >= top) {
          currentId = id;
        }
      }
      setActiveLink(currentId);
    }

    renderSocialBadgeIcons();

    if (header && 'ResizeObserver' in window) {
      new ResizeObserver(syncHeaderToken).observe(header);
    }
    window.addEventListener('resize', syncHeaderToken, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(syncHeaderToken, 120), { passive: true });
    window.addEventListener('scroll', updateActiveOnScroll, { passive: true });

    syncHeaderToken();
    if (window.location.hash && window.location.hash.length > 1) {
      const initialId = window.location.hash.slice(1);
      requestAnimationFrame(() => scrollToSectionExact(initialId, false));
    } else {
      updateActiveOnScroll();
    }
  } catch (err) {
    console.error('Navigation initialization error:', err);
  }
})();