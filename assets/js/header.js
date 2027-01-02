import { isPlainClick } from './modal.js';
import { setupStickyHeader } from './sticky-header.js';

const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;
// A click right after the menu opened on hover comes from someone who was
// already on the way to press the chevron: it must not close the menu.
const HOVER_CLICK_GRACE = 400;

const mediaLg = window.matchMedia('(min-width: 992px)');
const mediaNoHover = window.matchMedia('(hover: none)');

let scrollLockPromise;

const getScrollLock = () => {
  scrollLockPromise ||= import('scroll-lock').then(({ default: scrollLock }) => {
    scrollLock.addScrollableSelector('.header--menu-inner');
    return scrollLock;
  });
  return scrollLockPromise;
};

// Is the point inside the triangle abc?
const isInTriangle = (point, a, b, c) => {
  const side = (p, q) =>
    (point.x - q.x) * (p.y - q.y) - (p.x - q.x) * (point.y - q.y);
  const sides = [side(a, b), side(b, c), side(c, a)];
  return sides.every((s) => s >= 0) || sides.every((s) => s <= 0);
};

// The dropdowns of the header. On desktop they open on hover, on a click on
// the chevron and from the keyboard, one at a time; in the burger menu the same
// items are sections that open and close independently of each other.
const setupSubmenus = (header) => {
  const items = header.querySelector('.header--menu-items');
  const submenus = [...header.querySelectorAll('.header--submenu')].map((root) => ({
    root,
    trigger: root.querySelector('.header--submenu-trigger'),
    link: root.querySelector('a.header--menu-item'),
    toggle: root.querySelector('.header--submenu-toggle'),
    // On desktop the first panel is the one on show
    panel: root.querySelector('.header--submenu-panel'),
    isDefault: root.hasAttribute('data-submenu-default'),
  }));

  // The open menu on desktop. The burger menu does not use it.
  let current = null;
  let hovered = null;
  let hoverOpenedAt = -Infinity;
  let openTimer;
  let closeTimer;
  let exitPoint = null;
  let isInSafeZone = false;
  // Has the cursor been over the open menu? A menu opened from the keyboard
  // must not close because the mouse has moved somewhere else on the page.
  let wasUnderCursor = false;

  const leaveSafeZone = () => {
    exitPoint = null;
    isInSafeZone = false;
  };

  const cancelClose = () => {
    clearTimeout(closeTimer);
    closeTimer = undefined;
  };

  const setOpen = ({ root, toggle }, isOpen) => {
    root.classList.toggle('is-open', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    // While it fades out, a closed panel is still visible to the Tab key
    root.querySelectorAll('.header--submenu-panel').forEach((panel) => {
      panel.inert = !isOpen;
    });
  };

  const show = (submenu) => {
    clearTimeout(openTimer);
    cancelClose();
    leaveSafeZone();
    wasUnderCursor = false;
    items.classList.toggle('is-switching', Boolean(current && submenu));
    current = submenu;
    submenus.forEach((item) => setOpen(item, item === submenu));
  };

  const close = () => show(null);

  const openOnHover = (submenu) => {
    // On the way to the open panel the cursor can cross other menu items.
    // They have to wait until it is clear that it has stopped there.
    if (current && isInSafeZone) {
      scheduleOpen(submenu);
      return;
    }
    hoverOpenedAt = performance.now();
    show(submenu);
    wasUnderCursor = true;
  };

  const scheduleOpen = (submenu) => {
    clearTimeout(openTimer);
    openTimer = setTimeout(() => openOnHover(submenu), OPEN_DELAY);
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimer = setTimeout(() => {
      closeTimer = undefined;
      // The cursor has stopped on another item on its way: now it is its turn.
      // The open menu stays until then, otherwise there would be a blink.
      if (hovered && hovered !== current && hovered.trigger.matches(':hover')) {
        leaveSafeZone();
        scheduleOpen(hovered);
      } else {
        close();
      }
    }, CLOSE_DELAY);
  };

  // The safe zone for a diagonal move across the header: a triangle between the
  // point where the cursor left the menu item and the top edge of the panel.
  // While the cursor keeps moving inside it, the countdown to closing starts
  // over.
  const updateSafeZone = (event) => {
    if (!exitPoint) return;
    const panel = current.panel.getBoundingClientRect();
    isInSafeZone = isInTriangle(
      { x: event.clientX, y: event.clientY },
      exitPoint,
      { x: panel.left, y: panel.top },
      { x: panel.right, y: panel.top },
    );
    if (isInSafeZone) scheduleClose();
  };

  // `pointerleave` is not reliable on its own: when the cursor quickly leaves
  // the window, the browser may not send it, and the menu would stay open for
  // good. So any movement outside an open menu starts the countdown as well.
  document.addEventListener('pointermove', (event) => {
    if (!current || event.pointerType !== 'mouse' || !mediaLg.matches) return;
    if (current.root.contains(event.target)) {
      wasUnderCursor = true;
      cancelClose();
      leaveSafeZone();
      return;
    }
    if (!wasUnderCursor) return;
    updateSafeZone(event);
    if (!closeTimer) scheduleClose();
  });

  // The cursor has left the page, or the person has switched to another window
  const onPageLeave = () => {
    hovered = null;
    clearTimeout(openTimer);
    if (mediaLg.matches && current && wasUnderCursor) scheduleClose();
  };
  document.documentElement.addEventListener('mouseleave', onPageLeave);
  window.addEventListener('blur', onPageLeave);

  // Back in history: the browser can restore the page with the menu still open
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && mediaLg.matches) close();
  });

  submenus.forEach((submenu) => {
    const { root, trigger, link, toggle, panel } = submenu;
    let pointerType = '';

    const isTouch = (event) =>
      event.detail !== 0 && (pointerType === 'touch' || mediaNoHover.matches);

    const onEnter = (event) => {
      if (event.pointerType !== 'mouse' || !mediaLg.matches) return;
      if (current === submenu) {
        wasUnderCursor = true;
        cancelClose();
        clearTimeout(openTimer);
        leaveSafeZone();
      }
    };

    const onLeave = (event) => {
      if (event.pointerType !== 'mouse' || !mediaLg.matches) return;
      if (current !== submenu) return;
      leaveSafeZone();
      if (event.clientY < panel.getBoundingClientRect().top) {
        // A few pixels of slack for a hand that does not move in a straight line
        exitPoint = { x: event.clientX, y: event.clientY - 6 };
        isInSafeZone = true;
      }
      scheduleClose();
    };

    // The whole submenu: the item, the panel and the gap between them, which
    // is covered by pseudo-elements (see `--submenu.is-open` in _menu.scss)
    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointerleave', onLeave);

    trigger.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse' || !mediaLg.matches) return;
      hovered = submenu;
      if (current !== submenu) scheduleOpen(submenu);
    });

    trigger.addEventListener('pointerleave', () => {
      if (hovered !== submenu) return;
      hovered = null;
      clearTimeout(openTimer);
    });

    root.addEventListener('pointerdown', (event) => {
      pointerType = event.pointerType;
    });

    const toggleSubmenu = () => {
      if (!mediaLg.matches) setOpen(submenu, !root.classList.contains('is-open'));
      else if (current === submenu) close();
      else show(submenu);
    };

    toggle.addEventListener('click', (event) => {
      const openedJustNow = current === submenu &&
        performance.now() - hoverOpenedAt < HOVER_CLICK_GRACE;
      if (mediaLg.matches && openedJustNow && event.detail !== 0) return;
      toggleSubmenu();
      wasUnderCursor = event.detail !== 0 && pointerType === 'mouse';
      // `detail` is 0 when the button is pressed from the keyboard
      if (mediaLg.matches && current === submenu && event.detail === 0) {
        const focusFirst = () => panel.querySelector('a, button')?.focus();
        const styles = document.getElementById('deferred-styles');
        if (styles?.media === 'print') {
          // A hidden panel cannot take focus. Don't steal it if the user moved on.
          styles.addEventListener('load', () => {
            if (current === submenu && document.activeElement === toggle) focusFirst();
          }, { once: true });
        } else {
          focusFirst();
        }
      }
    });

    link?.addEventListener('click', (event) => {
      clearTimeout(openTimer);
      if (!mediaLg.matches || !isTouch(event)) return;
      event.preventDefault();
      toggleSubmenu();
    });

    panel.addEventListener('click', (event) => {
      if (mediaLg.matches && isPlainClick(event) && event.target.closest('a')) close();
    });

    root.addEventListener('focusout', (event) => {
      if (!mediaLg.matches || current !== submenu) return;
      if (event.relatedTarget && !root.contains(event.relatedTarget)) close();
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (mediaLg.matches && current && !current.root.contains(event.target)) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !mediaLg.matches || !current) return;
    const { root, toggle } = current;
    const hadFocus = root.contains(document.activeElement);
    close();
    if (hadFocus) toggle.focus();
  });

  return {
    close,
    isOpen: () => Boolean(current),
    showDefault: () => submenus.forEach((item) => setOpen(item, item.isDefault)),
  };
};

document.querySelectorAll('.header').forEach((header) => {
  const logo = header.querySelector('.header--logo');
  const menu = header.querySelector('.header--menu');
  const burger = header.querySelector('.header--burger');
  const submenus = setupSubmenus(header);
  let isMenuOpen = false;
  let wasMenuOpened = false;
  const stickyHeader = setupStickyHeader(header, {
    isMenuOpen: () => isMenuOpen || submenus.isOpen(),
  });

  const renderMenu = () => {
    logo.classList.toggle('is-open', isMenuOpen);
    menu.classList.toggle('is-open', isMenuOpen);
    burger.classList.toggle('is-open', isMenuOpen);
    burger.setAttribute('aria-expanded', String(isMenuOpen));
  };

  const closeMenu = () => {
    isMenuOpen = false;
    renderMenu();
    scrollLockPromise?.then((scrollLock) => {
      scrollLock.enablePageScroll();
    });
  };

  const openMenu = async () => {
    isMenuOpen = true;
    if (!wasMenuOpened) submenus.showDefault();
    wasMenuOpened = true;
    stickyHeader.showAtOnce();
    renderMenu();
    const scrollLock = await getScrollLock();
    if (isMenuOpen) scrollLock.disablePageScroll();
  };

  burger.addEventListener('click', () => {
    isMenuOpen ? closeMenu() : openMenu();
  });

  // The burger menu and the desktop one share the state of the submenus
  mediaLg.addEventListener('change', (event) => {
    if (event.matches) closeMenu();
    submenus.close();
    wasMenuOpened = false;
  });

  header.querySelectorAll('[data-contact-open]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (isPlainClick(event)) closeMenu();
    });
  });
});
