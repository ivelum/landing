// The price calculator on the draft MVP Development page. The discount is 20%,
// but not more than $2,000. The markup already has the numbers for the starting
// price.
(() => {
  const DISCOUNT = 0.2;
  const MAX_SAVING = 2000;

  const calc = document.querySelector('[data-calc]');
  if (!calc) return;

  const range = calc.querySelector('input[type="range"]');
  const barsBox = calc.querySelector('[data-bars]');
  const bars = [...barsBox.children];
  const pay = calc.querySelector('[data-pay]');
  const regular = calc.querySelector('[data-price]');
  const saving = calc.querySelector('[data-save]');
  const min = Number(range.min);
  const max = Number(range.max);
  const lastBar = bars.length - 1;

  const usd = (amount) => `$${Math.round(amount).toLocaleString('en-US')}`;

  const update = () => {
    const price = Number(range.value);
    const save = Math.min(MAX_SAVING, price * DISCOUNT);
    const share = (price - min) / (max - min);
    const chosen = Math.round(share * lastBar);

    pay.textContent = usd(price - save);
    regular.textContent = usd(price);
    saving.textContent = usd(save);
    range.setAttribute('aria-valuetext', usd(price));
    range.style.setProperty('--share', share);
    bars.forEach((bar, i) => {
      bar.classList.toggle('is-past', i < chosen);
      bar.classList.toggle('is-on', i === chosen);
    });
  };

  range.addEventListener('input', update);

  // A click on a bar, or between two of them, sets the price of the nearest one
  barsBox.addEventListener('click', (event) => {
    const centers = bars.map((bar) => {
      const { left, width } = bar.getBoundingClientRect();
      return left + width / 2;
    });
    const nearest = Math.round(
      ((event.clientX - centers[0]) / (centers[lastBar] - centers[0])) * lastBar,
    );
    const index = Math.min(lastBar, Math.max(0, nearest));
    range.value = min + ((max - min) * index) / lastBar;
    update();
  });

  // The browser may bring back the price from the previous visit, and Chrome
  // does it only after this script has run
  update();
  window.addEventListener('pageshow', update);
})();
