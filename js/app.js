(() => {
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeToggle = document.getElementById('theme-toggle');

  function getEffectiveScheme() {
    return colorSchemeMeta?.content === 'dark' ? 'dark' : 'light';
  }

  function applyScheme(scheme) {
    if (!colorSchemeMeta) {
      return;
    }
    colorSchemeMeta.content = scheme === 'dark' ? 'dark' : 'light';
  }

  themeToggle?.addEventListener('click', () => {
    const target = getEffectiveScheme() === 'dark' ? 'light' : 'dark';
    applyScheme(target);

    try {
      localStorage.setItem('color-scheme', target);
    } catch {
      // Ignore storage restrictions (e.g. strict file:// privacy settings)
    }
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
      applyScheme(event.newValue);
    }
  });

  // Skill category filtering
  const filterButtons = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('#skills-grid .skill-card');

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selectedFilter = button.dataset.filter ?? 'all';

      filterButtons.forEach((btn) => {
        btn.setAttribute('aria-pressed', String(btn === button));
      });

      skillCards.forEach((card) => {
        const matches = selectedFilter === 'all' || card.dataset.category === selectedFilter;
        card.hidden = !matches;
      });
    });
  });

  // Accessible form validation sync (:user-invalid <-> aria-invalid / aria-describedby)
  const contactForm = document.getElementById('contact-form');
  const contactSubmit = document.getElementById('contact-submit');
  const contactStatus = document.getElementById('contact-status');

  if (contactForm) {
    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncAria = (el) => {
      if (!el.matches?.('input, select, textarea') || el.type === 'hidden' || el.name === 'botcheck') {
        return;
      }
      const invalid = el.matches(':user-invalid');
      el.setAttribute('aria-invalid', invalid ? 'true' : 'false');
      linkError(el, invalid);
    };

    contactForm.querySelectorAll('input, select, textarea').forEach(syncAria);

    contactForm.addEventListener('blur', (e) => syncAria(e.target), true);
    contactForm.addEventListener('input', (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    });
    contactForm.addEventListener('change', (e) => syncAria(e.target), true);
    contactForm.addEventListener('invalid', (e) => syncAria(e.target), true);
    contactForm.addEventListener('reset', () => {
      setTimeout(() => contactForm.querySelectorAll('input, select, textarea').forEach(syncAria));
    });

    const showStatus = (state, message) => {
      if (!contactStatus) return;
      contactStatus.dataset.state = state;
      contactStatus.textContent = message;
      contactStatus.hidden = false;
    };

    contactForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) {
        return;
      }

      const formData = new FormData(contactForm);
      if (formData.get('access_key') === 'YOUR_WEB3FORMS_ACCESS_KEY') {
        showStatus('error', 'Add your Web3Forms access key in index.html to activate form delivery.');
        return;
      }

      if (contactSubmit) {
        contactSubmit.disabled = true;
        contactSubmit.textContent = 'Sending...';
      }
      if (contactStatus) {
        contactStatus.hidden = true;
      }

      try {
        const response = await fetch(contactForm.action, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
        });
        const result = await response.json();

        if (response.ok && result.success) {
          showStatus('success', 'Thank you! Your message has been sent.');
          contactForm.reset();
        } else {
          showStatus('error', result.message || 'Unable to send message right now. Please try again.');
        }
      } catch {
        showStatus('error', 'Network error while sending. Please check your connection and try again.');
      } finally {
        if (contactSubmit) {
          contactSubmit.disabled = false;
          contactSubmit.textContent = 'Send Message';
        }
      }
    });
  }

  // Keep footer year current
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
})();
