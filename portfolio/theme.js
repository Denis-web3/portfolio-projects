(() => {
  const key = 'portfolio-theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;
  let button;
  try { preference = localStorage.getItem(key); } catch {}
  function render() {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]').content = dark ? '#0b0d24' : '#dce5ff';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
    }
  }
  render();
  system.addEventListener('change', render);
  window.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-toggle');
    render();
    button.addEventListener('click', () => {
      preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(key, preference); } catch {}
      render();
    });
  });
})();
