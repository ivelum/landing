// The "before / after" slider on the draft MVP Development page: the idea lies
// over the finished MVP and is cut off at the handle. The position of the
// handle is --p, its starting value comes from the styles. The charts run only
// while the slider is on the screen.
(() => {
  const RING_SHARE = 72;
  const RING_DURATION = 1200;
  // The ring starts to fill when the handle is to the left of this, in percent
  const RING_OPEN = 22;
  const HINT_DURATION = 1800;
  const HINT_SWING = 12;
  // How far a finger has to go before it is clear where it goes, in pixels
  const TOUCH_THRESHOLD = 6;

  const slider = document.querySelector('[data-ba]');
  if (!slider) return;

  const find = (selector) => slider.querySelector(selector);
  const range = find('input[type="range"]');
  const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const startPosition = () =>
    parseFloat(getComputedStyle(slider).getPropertyValue('--p'));
  let start = startPosition();
  let position = start;
  let isTouched = false;
  let isHintRunning = false;
  let isHintDone = false;

  const syncRange = () => {
    const idea = Math.round(position);
    range.value = idea;
    range.setAttribute('aria-valuetext', `${100 - idea}% MVP, ${idea}% idea`);
  };

  const fillRing = () => {
    const number = find('[data-ring]');
    const startedAt = performance.now();
    const step = (now) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / RING_DURATION);
      number.textContent = `${Math.round(RING_SHARE * (1 - (1 - progress) ** 3))}%`;
      if (progress < 1) requestAnimationFrame(step);
    };
    slider.classList.add('is-ring');
    step(startedAt);
  };

  const setPosition = (value) => {
    position = Math.max(0, Math.min(100, value));
    slider.style.setProperty('--p', `${position}%`);
    syncRange();
    if (position < RING_OPEN && !slider.classList.contains('is-ring')) fillRing();
  };

  // The handle. A finger that goes sideways moves it, one that goes down
  // scrolls the page.
  let pointer = null;

  const moveTo = (event) => {
    const { left, width } = slider.getBoundingClientRect();
    isTouched = true;
    setPosition(((event.clientX - left) / width) * 100);
  };

  slider.addEventListener('pointerdown', (event) => {
    if (event.button || pointer) return;
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      isDragging: event.pointerType === 'mouse',
    };
    slider.setPointerCapture(event.pointerId);
    if (pointer.isDragging) moveTo(event);
  });

  slider.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointer?.id) return;
    if (!pointer.isDragging) {
      const dx = Math.abs(event.clientX - pointer.x);
      const dy = Math.abs(event.clientY - pointer.y);
      if (dx < TOUCH_THRESHOLD || dx < dy) return;
      pointer.isDragging = true;
    }
    moveTo(event);
  });

  slider.addEventListener('pointerup', (event) => {
    if (event.pointerId !== pointer?.id) return;
    // A tap
    if (!pointer.isDragging) moveTo(event);
    pointer = null;
  });

  slider.addEventListener('pointercancel', (event) => {
    if (event.pointerId === pointer?.id) pointer = null;
  });

  range.addEventListener('input', () => {
    isTouched = true;
    setPosition(Number(range.value));
  });

  // The charts: x goes from 0 to 1000, y from 0 at the top to 100
  const LINE_STEPS = 80;
  const USERS_END = 900;
  const PULSE_END = 87;
  const PULSE_PERIOD = 50;
  const PULSE_BASE = 66;
  // One beat: the place in the period and the height
  const BEAT = [[0, 0], [14, 0], [17, -16], [20, 0], [28, 0], [32, -62], [37, 30], [41, 0], [50, 0]];
  // Level, height of the wave, phase and speed
  const WAVES = [[0.68, 0.13, 0, 0.9], [0.46, 0.12, 1.6, 0.7], [0.25, 0.09, 3.1, 0.5]];

  const area = find('[data-area]');
  const main = find('[data-main]');
  const second = find('[data-second]');
  const pulse = find('[data-pulse]');
  const usersDot = find('[data-dot-users]');
  const pulseDot = find('[data-dot-pulse]');
  const usersNumber = find('[data-users]');
  const waves = [...slider.querySelectorAll('[data-wave]')];

  const linePath = (points) =>
    points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(2)}`).join('');

  const curve = (fn, end) =>
    Array.from({ length: LINE_STEPS + 1 }, (_, i) => [
      (end * i) / LINE_STEPS,
      fn(i / LINE_STEPS),
    ]);

  // Always grows to the right, and a wave runs along it from left to right
  const growth = (shift, level, wave, frequency, phase) => (u) => {
    const age = (1 - u) * 8;
    return 100 - 100 * level * Math.exp(-0.17 * age)
      * (1 + wave * Math.sin(frequency * (shift + age) + phase));
  };

  const pulseAt = (x) => {
    const place = ((x % PULSE_PERIOD) + PULSE_PERIOD) % PULSE_PERIOD;
    const next = BEAT.findIndex(([end]) => end > place);
    const [x0, y0] = BEAT[next - 1];
    const [x1, y1] = BEAT[next];
    return PULSE_BASE + y0 + ((y1 - y0) * (place - x0)) / (x1 - x0);
  };

  // The dots are HTML, otherwise they would stretch together with the charts
  const boxes = new Map();
  const measure = () => {
    [main, pulse].forEach((path) => {
      const svg = path.ownerSVGElement;
      const box = svg.getBoundingClientRect();
      boxes.set(path, {
        top: box.top - svg.parentNode.getBoundingClientRect().top,
        height: box.height,
      });
    });
  };
  const placeDot = (dot, path, x, y) => {
    const { top, height } = boxes.get(path);
    dot.style.left = `${x / 10}%`;
    dot.style.top = `${top + (height * y) / 100}px`;
  };

  const draw = (time) => {
    const shift = 2.1 + time * 0.42;
    const users = growth(shift, 0.86, 0.13, 2.9, 0);
    const usersPath = linePath(curve(users, USERS_END));
    main.setAttribute('d', usersPath);
    area.setAttribute('d', `${usersPath}V101H0Z`);
    second.setAttribute('d', linePath(curve(growth(shift, 0.5, 0.12, 2.4, 2), USERS_END)));
    placeDot(usersDot, main, USERS_END, users(1));

    WAVES.forEach(([level, height, phase, speed], i) => {
      const wave = (u) =>
        100 - 100 * (level + height * Math.sin(u * 8.5 + phase - time * speed));
      waves[i].setAttribute('d', `${linePath(curve(wave, 1000))}V101H0Z`);
    });

    // Drawn by its corners, so that the peaks stay sharp
    const offset = -time * 16;
    const points = [[0, pulseAt(offset)]];
    const first = Math.floor(offset / PULSE_PERIOD);
    for (let i = first; (i * PULSE_PERIOD) - offset < PULSE_END; i += 1) {
      BEAT.forEach(([place, height]) => {
        const x = i * PULSE_PERIOD + place - offset;
        if (x > 0 && x < PULSE_END) points.push([x * 10, PULSE_BASE + height]);
      });
    }
    const pulseEnd = pulseAt(offset + PULSE_END);
    points.push([PULSE_END * 10, pulseEnd]);
    pulse.setAttribute('d', linePath(points));
    placeDot(pulseDot, pulse, PULSE_END * 10, pulseEnd);

    usersNumber.textContent = (1248 + Math.floor(time / 1.5)).toLocaleString('en-US');
  };

  // Shows once that the picture can be moved
  const showHint = () => {
    if (isHintRunning || isHintDone || isTouched) return;
    isHintRunning = true;
    const startedAt = performance.now();
    const step = (now) => {
      if (isTouched) return;
      const progress = Math.min(1, Math.max(0, now - startedAt) / HINT_DURATION);
      if (progress < 1) {
        const swing = Math.sin(progress * Math.PI * 2) * (1 - progress * 0.4);
        setPosition(start + HINT_SWING * swing);
        requestAnimationFrame(step);
      } else {
        isHintRunning = false;
        isHintDone = true;
        resetPosition();
      }
    };
    requestAnimationFrame(step);
  };

  // Back to the value from the styles, it depends on the width of the screen
  const resetPosition = () => {
    slider.style.removeProperty('--p');
    start = startPosition();
    position = start;
    syncRange();
  };

  let time = 0;
  let lastFrame = 0;
  let frame = null;
  const tick = (now) => {
    time += Math.min(0.05, Math.max(0, now - lastFrame) / 1000);
    lastFrame = now;
    draw(time);
    frame = requestAnimationFrame(tick);
  };

  measure();
  draw(time);
  syncRange();
  // Without the script, and without motion, the ring is full from the start
  slider.classList.add(isCalm ? 'is-ring' : 'is-live');

  new ResizeObserver(() => {
    measure();
    draw(time);
    if (!isTouched && !isHintRunning) resetPosition();
  }).observe(slider);

  // The browser may bring back the value of the range from the previous visit
  window.addEventListener('pageshow', syncRange);

  if (isCalm) return;

  new IntersectionObserver((entries) => {
    const { isIntersecting, intersectionRatio } = entries[entries.length - 1];
    if (isIntersecting && frame === null) {
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!isIntersecting && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
    if (intersectionRatio > 0.6) showHint();
  }, { threshold: [0, 0.6] }).observe(slider);
})();
