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

  // Keep footer year current
  const yearElement = document.getElementById('current-year');
  if (yearElement) {
    yearElement.textContent = String(new Date().getFullYear());
  }
})();
