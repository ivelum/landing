// Tooltips (see tooltip.html): on hover with a mouse, on focus from the
// keyboard, on tap where there is no hover.

const mediaHover = window.matchMedia('(hover: hover)');

document.querySelectorAll('.tooltip').forEach((root) => {
  const trigger = root.querySelector('.tooltip--trigger');
  let pointerType = '';
  let isHovered = false;
  let isKeyboardFocus = false;

  const setOpen = (isOpen) => root.classList.toggle('is-open', isOpen);

  // A finger can also touch the screen of a laptop that has a mouse
  const isTouch = (type) => type === 'touch' || !mediaHover.matches;

  // The card and the gap above it are inside the root, so the cursor does not
  // leave it on the way from the pill to the card
  root.addEventListener('pointerenter', (event) => {
    if (isTouch(event.pointerType)) return;
    isHovered = true;
    setOpen(true);
  });

  root.addEventListener('pointerleave', (event) => {
    if (isTouch(event.pointerType)) return;
    isHovered = false;
    if (!isKeyboardFocus) setOpen(false);
  });

  // A tap or a mouse click moves focus as well, but is not `:focus-visible`:
  // otherwise the same tap would open the tooltip here and close it on click
  trigger.addEventListener('focus', () => {
    isKeyboardFocus = trigger.matches(':focus-visible');
    if (isKeyboardFocus) setOpen(true);
  });

  // A tap or a click on the card takes focus away from the button too, but
  // gives it to nothing: that is not a reason to close
  trigger.addEventListener('blur', (event) => {
    if (!isHovered && (isKeyboardFocus || event.relatedTarget)) setOpen(false);
    isKeyboardFocus = false;
  });

  root.addEventListener('pointerdown', (event) => {
    pointerType = event.pointerType;
  });

  trigger.addEventListener('click', (event) => {
    // `detail` is 0 when the button is pressed from the keyboard
    if (event.detail === 0) setOpen(true);
    else if (isTouch(pointerType)) setOpen(!root.classList.contains('is-open'));
  });

  document.addEventListener('pointerdown', (event) => {
    if (!root.contains(event.target)) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
});
