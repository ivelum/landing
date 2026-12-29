// The animation of "Our MVP development process" on the draft MVP Development
// page. A runner with an arrow goes along the line, and the drawing of each
// step grows out of the line when the runner comes to it. The cycle: steps
// 1-2-3-4-5, the return line, 3-4-5, the drawings fold, step 1 again.
// Without the script and without motion the block is static, with all the
// drawings visible.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  // The length of the light trail, the bright one is half as long
  const TRAIL = 170;
  const FIRST = 0;
  // The return line comes back to step 3
  const BACK_TO = 2;
  const LAST = 4;

  const section = document.querySelector('.mvp-process');
  const flow = section?.querySelector('.mvp-process__flow');
  if (!flow || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const steps = [...flow.querySelectorAll('.mvp-process__step')];
  const numbers = steps.map((step) => step.querySelector('.mvp-process__num'));
  const loop = flow.querySelector('.mvp-process__loop');
  const caption = flow.querySelector('.mvp-process__next');

  const add = (parent, name, attributes = {}) => {
    const element = document.createElementNS(NS, name);
    Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
    parent.appendChild(element);
    return element;
  };

  const svg = add(flow, 'svg', { class: 'mvp-process__run', 'aria-hidden': 'true' });
  // The mask hides the runner and the trail under the caption
  const mask = add(add(svg, 'defs'), 'mask', {
    id: 'mvp-run-mask', maskUnits: 'userSpaceOnUse', x: -60, y: -60,
  });
  const shown = add(mask, 'rect', { x: -60, y: -60, fill: '#fff' });
  const hole = add(mask, 'rect', { fill: '#000', rx: 12 });
  const group = add(svg, 'g', { mask: 'url(#mvp-run-mask)' });
  const tail = add(group, 'path', { class: 'is-tail' });
  const line = add(group, 'path');
  const runner = add(group, 'g');
  add(runner, 'circle', { r: 14 });
  add(runner, 'path', { class: 'is-arrow', d: 'M-5 0H5M1-4.5 5.5 0 1 4.5' });

  // The path repeats the lines drawn with CSS
  let length = 0;
  let stops = [];
  let gap = null;
  let isWide = false;

  const measure = () => {
    const origin = flow.getBoundingClientRect();
    const boxOf = (element) => {
      const box = element.getBoundingClientRect();
      return { x: box.left - origin.left, y: box.top - origin.top, w: box.width, h: box.height };
    };
    // The numbers are scaled, but their centers stay in place
    const centers = numbers.map((number) => {
      const box = boxOf(number);
      return [box.x + box.w / 2, box.y + box.h / 2];
    });
    const box = boxOf(loop);
    // The middle of the line, which is 1.5px wide
    const left = box.x + 0.75;
    const right = box.x + box.w - 0.75;
    const top = box.y + 0.75;
    const bottom = box.y + box.h - 0.75;
    const style = getComputedStyle(loop.firstElementChild);
    const radius = (corner) => parseFloat(style[`border${corner}Radius`]) || 0;
    const tl = radius('TopLeft');
    const tr = radius('TopRight');
    const br = radius('BottomRight');
    const bl = radius('BottomLeft');
    const arc = (r, x, y) => `A${r} ${r} 0 0 1 ${x} ${y}`;
    const [x, y] = centers[FIRST];
    const end = centers[BACK_TO][0];

    isWide = Math.abs(y - centers[LAST][1]) < 4;
    const path = isWide
      ? `M${x} ${y}H${right - tr}${arc(tr, right, y + tr)}V${bottom - br}${arc(br, right - br, bottom)}`
        + `H${left + bl}${arc(bl, left, bottom - bl)}V${y + tl}${arc(tl, left + tl, y)}H${end}`
      : `M${x} ${y}V${bottom - br}${arc(br, x - br, bottom)}`
        + `H${left + bl}${arc(bl, left, bottom - bl)}V${top + tl}${arc(tl, left + tl, top)}H${end}`;
    line.setAttribute('d', path);
    tail.setAttribute('d', path);
    length = line.getTotalLength();
    stops = centers.map((center) => (isWide ? center[0] - x : center[1] - y));

    [shown, mask].forEach((element) => {
      element.setAttribute('width', origin.width + 120);
      element.setAttribute('height', origin.height + 120);
    });
    gap = null;
    hole.setAttribute('width', 0);
    if (!isWide) return;
    const text = boxOf(caption.firstElementChild);
    const padding = 14;
    hole.setAttribute('x', text.x - padding);
    hole.setAttribute('y', bottom - 20);
    hole.setAttribute('width', text.w + padding * 2);
    hole.setAttribute('height', 40);
    // Where on the path the caption starts and ends
    const corner = (right - tr - x) + tr * 1.5708 + (bottom - br - y - tr) + br * 1.5708;
    gap = [corner + (right - br - (text.x + text.w)), corner + (right - br - text.x)];
  };

  let lap = 1;
  let from = FIRST;
  let to = 1;
  let phase = 'wait';
  let time = 0;
  let duration = 1;
  let lastDistance = 0;

  const place = (distance, trail) => {
    const before = line.getPointAtLength(Math.max(0, distance - 1));
    const after = line.getPointAtLength(Math.min(length, distance + 1));
    const point = line.getPointAtLength(distance);
    const angle = Math.atan2(after.y - before.y, after.x - before.x) * 57.296;
    runner.setAttribute(
      'transform',
      `translate(${point.x} ${point.y}) rotate(${angle})${isWide ? '' : ' scale(.82)'}`,
    );
    // On the second lap the trail does not go back beyond step 3
    const start = lap > 1 ? stops[BACK_TO] : 0;
    [[tail, trail], [line, trail * 0.5]].forEach(([path, size]) => {
      const visible = Math.min(size, distance - start);
      path.style.strokeDasharray = `${Math.max(0, visible)} ${length * 2}`;
      path.style.strokeDashoffset = -(distance - visible);
      path.style.visibility = visible > 1 ? 'visible' : 'hidden';
    });
  };

  const arrive = (index) => {
    const step = steps[index];
    const isAgain = step.classList.contains('is-in');
    steps.forEach((other, i) => other.classList.toggle('is-on', i === index));
    step.classList.toggle('is-again', isAgain);
    // Restarts the CSS animations inside the drawing
    step.classList.remove('is-run');
    step.getBoundingClientRect();
    step.classList.add('is-in', 'is-run');
  };

  const paintCaption = (share) => caption.style.setProperty('--s', share);

  const fadeCaption = () => {
    const startedAt = performance.now();
    const step = (now) => {
      const progress = Math.min(1, Math.max(0, now - startedAt) / 500);
      paintCaption(1 - progress);
      if (progress < 1) requestAnimationFrame(step);
    };
    step(startedAt);
  };

  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

  // The return trip ends at the end of the path, which is step 3 too
  const trip = () => [stops[from], to > from ? stops[to] : length];

  const setPhase = (name, seconds) => {
    phase = name;
    duration = seconds;
    time = 0;
  };

  // The drawings fold from right to left
  const fold = (progress) => {
    steps.forEach((step, i) => {
      if (time > (LAST - i) * 0.09) step.classList.remove('is-in', 'is-run');
    });
    if (progress < 1) return;
    arrive(FIRST);
    setPhase('wait', 1);
  };

  const wait = (progress) => {
    if (progress === 1 && from === LAST && lap === 2) {
      steps[LAST].classList.remove('is-on');
      lap = 1;
      from = FIRST;
      to = 1;
      lastDistance = 0;
      place(0, 0);
      setPhase('fold', 1.05);
      return;
    }
    place(from === FIRST ? 0 : lastDistance, TRAIL * Math.max(0, 1 - progress * 2.2));
    if (progress < 1) return;
    const [start, end] = trip();
    steps[from].classList.remove('is-on');
    if (to > from) setPhase('go', isWide ? 0.85 : 0.75);
    else setPhase('go', Math.max(2.2, (end - start) / (isWide ? 400 : 300)));
  };

  const go = (progress) => {
    const [start, end] = trip();
    const isReturn = to < from;
    const eased = ease(progress);
    lastDistance = start + (end - start) * eased;
    place(lastDistance, TRAIL * Math.min(1, progress * 4) * (isWide ? 1 : 0.6));
    if (isReturn) {
      const share = gap ? (lastDistance - gap[0]) / (gap[1] - gap[0]) : eased * 1.4;
      paintCaption(Math.max(0, Math.min(1, share)));
    }
    if (progress < 1) return;
    from = to;
    to = from === LAST ? BACK_TO : from + 1;
    if (isReturn) {
      lap = 2;
      fadeCaption();
    }
    arrive(from);
    if (from === LAST) setPhase('wait', 1.7);
    else setPhase('wait', lap > 1 ? 1.15 : 0.8);
  };

  const phases = { wait, go, fold };
  let frame = null;
  let lastFrame = 0;
  const tick = (now) => {
    time += Math.min(0.05, Math.max(0, now - lastFrame) / 1000);
    lastFrame = now;
    phases[phase](Math.min(1, time / duration));
    frame = requestAnimationFrame(tick);
  };

  section.classList.add('is-anim');
  measure();
  place(0, 0);
  new ResizeObserver(() => {
    measure();
    if (phase === 'wait') lastDistance = stops[from];
  }).observe(flow);
  document.fonts?.ready.then(measure);

  // Starts when a good part of the block is on the screen, and then runs only
  // while it is there. On a low screen, such as a phone on its side, 30% of the
  // block may never fit, so half of the screen is enough too.
  let isStarted = false;
  new IntersectionObserver((entries) => {
    const { isIntersecting, intersectionRatio, intersectionRect } = entries[entries.length - 1];
    const isEnough = intersectionRatio > 0.3 || intersectionRect.height > window.innerHeight / 2;
    if (isIntersecting && (isStarted || isEnough)) {
      if (frame !== null) return;
      if (!isStarted) {
        isStarted = true;
        arrive(FIRST);
      }
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }, { threshold: [0, 0.1, 0.15, 0.2, 0.25, 0.31] }).observe(flow);
})();
