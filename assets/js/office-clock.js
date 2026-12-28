// The clocks of the offices in the footer. They show the time of the office,
// not of the visitor. Time zones go by their IANA names, so that daylight
// saving time needs no care, neither for the hands nor for the "GMT-8" label.

const MINUTE = 60 * 1000;

const read = (timeZone, options) => Object.fromEntries(
  new Intl.DateTimeFormat('en-US', { timeZone, ...options })
    .formatToParts(new Date())
    .map(({ type, value }) => [type, value]),
);

const clocks = [...document.querySelectorAll('.site-footer--office')].map((root) => ({
  timeZone: root.dataset.tz,
  city: root.dataset.city,
  face: root.querySelector('.site-footer--clock'),
  hands: root.querySelector('[data-clock-hands]'),
  hourHand: root.querySelector('[data-clock-hour]'),
  minuteHand: root.querySelector('[data-clock-minute]'),
  label: root.querySelector('[data-clock-label]'),
}));

const update = ({ timeZone, city, face, hands, hourHand, minuteHand, label }) => {
  const { hour, minute } = read(timeZone, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const hours = Number(hour);
  const minutes = Number(minute);
  hourHand.setAttribute('transform', `rotate(${(hours % 12) * 30 + minutes / 2} 20 20)`);
  minuteHand.setAttribute('transform', `rotate(${minutes * 6} 20 20)`);
  hands.setAttribute('visibility', 'visible');
  face.setAttribute('aria-label', `Local time in ${city}: ${hour}:${minute}`);

  try {
    const { timeZoneName } = read(timeZone, { timeZoneName: 'shortOffset' });
    label.textContent = `${city} · ${timeZoneName}`;
  } catch {
    // An older browser without `shortOffset` keeps the label from the HTML
  }
};

let timer;

const tick = () => {
  clearTimeout(timer);
  clocks.forEach(update);
  // Next time at the start of the next minute
  timer = setTimeout(tick, MINUTE - (Date.now() % MINUTE));
};

if (clocks.length) {
  tick();
  // Browsers slow down the timers of hidden tabs
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) tick();
  });
}
