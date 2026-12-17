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
      }
      if (btnToggleHeader) {
        btnToggleHeader.setAttribute('aria-expanded', String(headerExpanded));
        btnToggleHeader.textContent = headerExpanded ? 'Collapse Header' : 'Expand Header';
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
