if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.add('enter'); observer.unobserve(entry.target);
    }
  }, {threshold:0.1});
  document.querySelectorAll('.glass-panel h2,.stack li').forEach(node=>observer.observe(node));
}

// Measure the stationary wrapper while rotating the icon inside it.
const logoAnchor = document.querySelector('.brand-mark');
const logo = logoAnchor.firstElementChild;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let logoFrame;
let pointerX = 0;
let pointerY = 0;

function tiltLogo() {
  logoFrame = undefined;
  const box = logoAnchor.getBoundingClientRect();
  const dx = pointerX - (box.left + box.width / 2);
  const dy = pointerY - (box.top + box.height / 2);
  const distance = Math.hypot(dx, dy, 48);
  logo.style.setProperty('--tilt-x', `${-30 * dy / distance}deg`);
  logo.style.setProperty('--tilt-y', `${36 * dx / distance}deg`);
}

function resetLogo() {
  if (logoFrame !== undefined) cancelAnimationFrame(logoFrame);
  logoFrame = undefined;
  logo.style.removeProperty('--tilt-x');
  logo.style.removeProperty('--tilt-y');
}

window.addEventListener('pointermove', event => {
  if (reducedMotion.matches || event.pointerType === 'touch') return;
  pointerX = event.clientX;
  pointerY = event.clientY;
  if (logoFrame === undefined) logoFrame = requestAnimationFrame(tiltLogo);
}, { capture: true, passive: true });
document.documentElement.addEventListener('pointerleave', resetLogo);
window.addEventListener('blur', resetLogo);
reducedMotion.addEventListener('change', resetLogo);

const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');
const headerBar = menuToggle.closest('.bar');
const mobileMenu = matchMedia('(max-width: 760px)');

function setMenuOpen(open) {
  headerBar.classList.toggle('menu-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

const themeControl = headerBar.querySelector('.theme-toggle');
function positionThemeControl() {
  const focused = document.activeElement === themeControl;
  if (mobileMenu.matches) menuToggle.before(themeControl);
  else navigation.append(themeControl);
  if (focused) themeControl.focus({preventScroll: true});
}
positionThemeControl();
mobileMenu.addEventListener('change', positionThemeControl);
headerBar.classList.add('has-menu');
menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
});
navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (!link || !mobileMenu.matches) return;
  setMenuOpen(false);
  if (event.detail === 0) {
    document.querySelector(link.hash).focus({ preventScroll: true });
  }
});
document.addEventListener('click', event => {
  if (!headerBar.contains(event.target)) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
mobileMenu.addEventListener('change', () => {
  const focusInNavigation = navigation.contains(document.activeElement);
  const focusOnToggle = document.activeElement === menuToggle;
  setMenuOpen(false);
  if (mobileMenu.matches && focusInNavigation) menuToggle.focus();
  if (!mobileMenu.matches && focusOnToggle) navigation.querySelector('a').focus();
});

const contactForm = document.querySelector('#contact-form');
const submitButton = contactForm.querySelector('button');
const formStatus = contactForm.querySelector('[role="status"]');
const submitLabel = submitButton.textContent;
const initialStatus = formStatus.textContent;

contactForm.addEventListener('submit', event => {
  if (submitButton.disabled) {
    event.preventDefault();
    return;
  }
  const redirect = new URL(window.location.pathname, window.location.origin);
  redirect.searchParams.set('contact', 'sent');
  redirect.hash = 'contact';
  contactForm.elements.namedItem('_next').value = redirect.href;
  submitButton.disabled = true;
  submitButton.textContent = 'Отправляем…';
  formStatus.textContent = 'Отправляем сообщение.';
});

window.addEventListener('pageshow', () => {
  submitButton.disabled = false;
  submitButton.textContent = submitLabel;

  const page = new URL(window.location.href);
  if (page.searchParams.get('contact') === 'sent') {
    contactForm.reset();
    formStatus.textContent = 'Спасибо! Сообщение отправлено.';
    page.searchParams.delete('contact');
    history.replaceState(history.state, '', page);
  } else {
    formStatus.textContent = initialStatus;
  }
});
