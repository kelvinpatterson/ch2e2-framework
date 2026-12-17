(function () => {
  const DENSITY_STORAGE_KEY = 'ch2e2-shell-compact';

  const SOCIAL_LINKS = [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com',
      iconSrc: 'https://cdn.simpleicons.org/linkedin/1E4F4C',
    },
    {
      label: 'Behance',
      href: 'https://www.behance.net',
      iconSrc: 'https://cdn.simpleicons.org/behance/1E4F4C',
    },
  ];

  function applyShellDensity(isCompact) {
    const shell = document.getElementById('app-shell');
    const header = document.getElementById('app-header');
    const btn = document.getElementById('btn-toggle-shell-density');

    if (shell) {
      shell.classList.toggle('is-compact', isCompact);
    }
    if (header) {
      header.classList.toggle('is-compact', isCompact);
    }
    if (btn) {
      btn.setAttribute('aria-pressed', String(isCompact));
      btn.textContent = isCompact ? 'Full View' : 'Compact View';
    }
  }

  function renderSocialLinks() {
    const container = document.getElementById('social-links-container');
    if (!container) return;

    container.innerHTML = '';
    SOCIAL_LINKS.forEach((item) => {
      const link = document.createElement('a');
      link.href = item.href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'social-link-item';
      link.setAttribute('aria-label', item.label);

      const img = document.createElement('img');
      img.src = item.iconSrc;
      img.alt = `${item.label} icon`;
      img.className = 'social-icon-img';

      const text = document.createElement('span');
      text.textContent = item.label;

      link.appendChild(img);
      link.appendChild(text);
      container.appendChild(link);
    });
  }

  function initIndex() {
    let isCompact = false;
    try {
      isCompact = localStorage.getItem(DENSITY_STORAGE_KEY) === 'true';
    } catch (_) {
      isCompact = false;
    }

    applyShellDensity(isCompact);
    renderSocialLinks();

    const toggleBtn = document.getElementById('btn-toggle-shell-density');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        isCompact = !isCompact;
        try {
          localStorage.setItem(DENSITY_STORAGE_KEY, String(isCompact));
        } catch (_) {
          // Ignore storage quota or privacy mode errors
        }
        applyShellDensity(isCompact);
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initIndex);
  } else {
    initIndex();
  }
})();