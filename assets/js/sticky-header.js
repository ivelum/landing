// Movements shorter than this, in pixels, do not hide or show the header
const SCROLL_THRESHOLD = 5;

// The header scrolls away with the page, and once it is out of sight it becomes
// a fixed bar: hidden on the way down, shown on the way up. At the scroll
// position equal to its own offset from the top of the page, the bar and the
// header in its usual place are at the same point of the screen, so that is
// where one replaces the other.
export function setupStickyHeader(header, { isMenuOpen }) {
  let isFixed = false;
  let isHidden = false;
  let isFramePending = false;
  let lastY = 0;
  let pageWidth;
  // The usual place of the header on the page
  let top;
  let bottom;

  const render = (fixed, hidden, isAnimated) => {
    if (fixed === isFixed && hidden === isHidden) return;
    isFixed = fixed;
    isHidden = hidden;
    header.classList.toggle('is-animated', isAnimated);
    header.classList.toggle('is-fixed', fixed);
    header.classList.toggle('is-hidden', hidden);
  };

  const measure = () => {
    pageWidth = window.innerWidth;
    header.classList.remove('is-fixed');
    top = header.offsetTop;
    bottom = top + header.offsetHeight;
    header.classList.toggle('is-fixed', isFixed);
  };

  const update = () => {
    isFramePending = false;
    // Safari scrolls past both ends of the page and bounces back: that is not
    // a change of direction
    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const y = Math.max(0, Math.min(window.scrollY, maxY));

    if (y <= top) {
      render(false, false, false);
    } else if (isMenuOpen()) {
      render(true, false, isFixed);
    } else if (!isFixed) {
      if (y > bottom) render(true, true, false);
    } else {
      if (Math.abs(y - lastY) < SCROLL_THRESHOLD) return;
      if (y < lastY) render(true, false, true);
      else if (y > bottom) render(true, true, true);
    }
    lastY = y;
  };

  const requestUpdate = () => {
    if (isFramePending) return;
    isFramePending = true;
    requestAnimationFrame(update);
  };

  measure();
  update();

  window.addEventListener('scroll', requestUpdate, { passive: true });

  window.addEventListener('resize', () => {
    // On phones the address bar changes the height all the time
    if (window.innerWidth === pageWidth) return;
    measure();
    requestUpdate();
  });

  // The Tab key can reach the header while it is hidden
  header.addEventListener('focusin', () => {
    if (isHidden) render(true, false, true);
  });

  return {
    // The burger menu is `position: fixed` inside the header, and a header
    // with a transform, animated or not, would become the frame for it
    showAtOnce: () => {
      render(isFixed, false, false);
      header.classList.remove('is-animated');
    },
  };
}
