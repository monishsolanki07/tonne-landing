/* Tonne landing page — no dependencies, no build step. */

/* Edit the timetable here. Session types: basics | strength | oly | open */
const TIMETABLE = [
  { day: 'Monday',    sessions: [['06:00', 'strength'], ['07:30', 'basics'], ['12:00', 'open'], ['18:00', 'strength'], ['19:30', 'oly']] },
  { day: 'Tuesday',   sessions: [['06:00', 'open'], ['07:30', 'strength'], ['18:00', 'basics'], ['19:30', 'strength']] },
  { day: 'Wednesday', sessions: [['06:00', 'strength'], ['07:30', 'basics'], ['12:00', 'open'], ['18:00', 'strength'], ['19:30', 'oly']] },
  { day: 'Thursday',  sessions: [['06:00', 'open'], ['07:30', 'strength'], ['18:00', 'basics'], ['19:30', 'strength']] },
  { day: 'Friday',    sessions: [['06:00', 'strength'], ['07:30', 'basics'], ['12:00', 'open'], ['18:00', 'strength']] },
  { day: 'Saturday',  sessions: [['08:00', 'oly'], ['09:30', 'basics'], ['11:00', 'open']] },
];

const SESSION_NAMES = {
  basics: 'Barbell basics',
  strength: 'Strength',
  oly: 'Olympic lifting',
  open: 'Open platform',
};

const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/* Pointer-driven and scroll-linked extras only run with a mouse on a wide screen: phones get the light page */
const desktop = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches;
const fancy = desktop && !reducedMotion;
const hasIO = 'IntersectionObserver' in window;
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const today = new Date().toLocaleDateString('en-GB', { weekday: 'long' });

const sessionRow = ([time, type]) =>
  `<li data-type="${type}"><time>${time}</time><span class="chip chip--${type}">${SESSION_NAMES[type]}</span></li>`;

/* Desktop: the whole week side by side */
function renderWeek() {
  const week = document.getElementById('week');
  if (!week) return;
  week.innerHTML = TIMETABLE.map(({ day, sessions }) => {
    const isToday = day === today;
    return `<div class="day${isToday ? ' is-today' : ''}"><h3>${day}${isToday ? '<span class="day__tag">Today</span>' : ''}</h3><ul>${sessions.map(sessionRow).join('')}</ul></div>`;
  }).join('');
}

/* Phones: one day at a time */
function renderDayPicker() {
  const picker = document.getElementById('daypicker');
  if (!picker) return;
  const tabs = picker.querySelector('.daypicker__tabs');
  const title = picker.querySelector('.daypicker__day');
  const list = picker.querySelector('.daypicker__list');

  // Open on today if the gym runs sessions today, otherwise Monday
  let selected = Math.max(0, TIMETABLE.findIndex(({ day }) => day === today));

  tabs.innerHTML = TIMETABLE.map(
    ({ day }, i) => `<button type="button" data-day="${i}" aria-label="${day}">${day.slice(0, 3)}</button>`
  ).join('');

  const show = (index) => {
    selected = index;
    tabs.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === selected)));
    title.textContent = TIMETABLE[selected].day;
    list.innerHTML = TIMETABLE[selected].sessions.map(sessionRow).join('');
  };

  tabs.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-day]');
    if (button) show(Number(button.dataset.day));
  });

  show(selected);
}

/* Timetable: the session chips above the week highlight one kind of session */
function initFilters() {
  const section = document.getElementById('timetable');
  const status = document.getElementById('tt-status');
  if (!section || !status) return;
  const buttons = section.querySelectorAll('button[data-filter]');
  const count = (type) => TIMETABLE.reduce((sum, { sessions }) => sum + sessions.filter(([, t]) => !type || t === type).length, 0);

  const apply = (type) => {
    if (type) section.dataset.filter = type; else delete section.dataset.filter;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.filter === type)));
    status.textContent = type
      ? `${count(type)} ${SESSION_NAMES[type]} sessions this week`
      : `${count()} sessions this week`;
  };

  buttons.forEach((button) => button.addEventListener('click', () => {
    apply(section.dataset.filter === button.dataset.filter ? '' : button.dataset.filter);
  }));
  apply('');
}

/* Ticker bands: repeat each track so the loop is seamless at any screen width */
function loopMarquees() {
  document.querySelectorAll('[data-marquee]').forEach((track) => {
    track.innerHTML = track.innerHTML.repeat(4);
  });
}

/* Pause looping animations (spinning plates, tickers) while they're off screen */
function pauseOffscreen() {
  if (!hasIO || reducedMotion) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
  }, { rootMargin: '80px' });
  document.querySelectorAll('.hero, .bands, .plan, .book__cta').forEach((el) => observer.observe(el));
}

/* Fade sections up as they arrive. Without IntersectionObserver, just show everything. */
function initReveals() {
  const items = document.querySelectorAll('[data-reveal]');
  if (!hasIO || reducedMotion) { items.forEach((el) => el.classList.add('is-in')); return; }
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.forEach((el) => observer.observe(el));
}

/* Plates roll in with scroll where CSS scroll timelines exist; elsewhere, reveal them once */
function revealFallback() {
  const supportsScrollTimeline = window.CSS && CSS.supports('animation-timeline: view()');
  if (supportsScrollTimeline || reducedMotion || !hasIO) return;

  root.classList.add('no-scroll-timeline');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('.plan__disc').forEach((disc) => observer.observe(disc));
}

/* Hero stats count up once, when they first appear */
function initCounters() {
  const counters = document.querySelectorAll('[data-count]');
  if (!hasIO || reducedMotion || !counters.length) return;
  const format = (value, decimals) => value.toLocaleString('en-GB', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const run = (el) => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const start = performance.now() + 700; // let the hero settle first
    const duration = 1400;
    el.textContent = format(0, decimals);
    const tick = (now) => {
      const t = clamp((now - start) / duration);
      el.textContent = format(target * (1 - Math.pow(1 - t, 4)), decimals);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      run(entry.target);
      observer.unobserve(entry.target);
    });
  });
  counters.forEach((el) => observer.observe(el));
}

/* "Load the bar": work out which plates go on each side for the chosen weight */
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;
  const range = loader.querySelector('.loader__range');
  const num = loader.querySelector('.loader__num');
  const side = loader.querySelector('.loader__side');
  const quip = loader.querySelector('.loader__quip');
  const stacks = loader.querySelectorAll('.bar__plates');
  const PLATES = [25, 20, 15, 10, 5, 2.5];
  const BAR = 20;
  let previous = [];

  const quipFor = (kg) => {
    if (kg <= 20) return 'The empty bar. Everyone starts here.';
    if (kg < 60) return 'Warm-ups, eventually.';
    if (kg < 100) return 'Getting somewhere.';
    if (kg === 100) return 'Three figures. Ring the bell.';
    if (kg < 140) return 'Proper weight.';
    if (kg < 180) return 'Three plates a side lives around here.';
    return 'The bar is starting to bend. Chalk up.';
  };

  const update = () => {
    const total = Number(range.value);
    let left = (total - BAR) / 2;
    const plates = [];
    PLATES.forEach((plate) => { while (left >= plate) { plates.push(plate); left -= plate; } });

    const html = plates.map((plate, i) =>
      `<span class="bp bp--${Math.floor(plate)}${previous[i] === plate ? '' : ' is-new'}"></span>`
    ).join('');
    stacks.forEach((stack) => { stack.innerHTML = html; });
    previous = plates;

    num.textContent = total;
    side.textContent = plates.length ? `Each side: ${plates.join(' + ')}` : 'Nothing on it yet';
    quip.textContent = quipFor(total);
    range.style.setProperty('--fill', `${((total - range.min) / (range.max - range.min)) * 100}%`);
    range.setAttribute('aria-valuetext', `${total} kilograms`);
  };

  range.addEventListener('input', update);
  update();
}

/* Manifesto: wrap each word so it can light up as the paragraph scrolls past */
function splitWords() {
  const el = document.querySelector('[data-words]');
  if (!el || reducedMotion) return null;
  let index = 0;
  const wrap = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part.trim()) { fragment.append(part); return; }
          const span = document.createElement('span');
          span.className = 'w';
          span.style.setProperty('--i', index++);
          span.textContent = part;
          fragment.append(span);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        wrap(child);
      }
    });
  };
  wrap(el);
  el.style.setProperty('--n', index);
  return el;
}

/* Hero: "heavy" puts on weight letter by letter (desktop only: it animates the font's axes) */
function splitHeavy() {
  const el = document.querySelector('[data-heavy]');
  if (!el || !fancy) return;
  const text = el.textContent;
  el.innerHTML = `<span class="sr-only">${text}</span><span aria-hidden="true">${
    [...text].map((letter, i) => `<span class="heavy-l${letter === '.' ? ' stop' : ''}" style="--i:${i}">${letter}</span>`).join('')
  }</span>`;
}

/* One scroll listener drives everything scroll-linked, batched into animation frames */
function initScroll(words) {
  const nav = document.getElementById('nav');
  const hero = document.querySelector('.hero');
  const steps = fancy ? [...document.querySelectorAll('.step')] : [];
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const max = root.scrollHeight - vh;

    root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    nav.classList.toggle('is-stuck', y > 24);

    if (words) {
      const rect = words.getBoundingClientRect();
      if (rect.top < vh && rect.bottom > -vh) {
        words.style.setProperty('--p', clamp((vh * 0.9 - rect.top) / (rect.height + vh * 0.4)).toFixed(3));
      }
    }

    if (!fancy) return;

    // Hero plate drifts and rolls with the page
    if (y < hero.offsetHeight) hero.style.setProperty('--sy', y.toFixed(0));

    // Stacked step cards: each one sinks back as the next slides over it; numerals gain weight on the way in
    const rects = steps.map((step) => step.getBoundingClientRect());
    steps.forEach((step, i) => {
      const height = step.offsetHeight;
      step.style.setProperty('--in', clamp((vh - rects[i].top) / (vh * 0.6)).toFixed(3));
      if (rects[i + 1]) step.style.setProperty('--cover', (1 - clamp((rects[i + 1].top - rects[i].top) / height)).toFixed(3));
    });
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
}

/* Desktop pointer effects: tilting plate, magnetic buttons, card spotlights, a footer word that reacts */
function initPointer() {
  if (!fancy) return;

  const hero = document.querySelector('.hero');
  const tilt = hero.querySelector('.plate-tilt');
  hero.addEventListener('pointermove', (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    tilt.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    tilt.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`);
    tilt.style.setProperty('--lx', `${(30 + x * 50).toFixed(1)}%`);
    tilt.style.setProperty('--ly', `${(22 + y * 40).toFixed(1)}%`);
  });
  hero.addEventListener('pointerleave', () => {
    ['--rx', '--ry', '--lx', '--ly'].forEach((name) => tilt.style.removeProperty(name));
  });

  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${((event.clientX - rect.left - rect.width / 2) * 0.22).toFixed(1)}px`);
      el.style.setProperty('--my', `${((event.clientY - rect.top - rect.height / 2) * 0.3).toFixed(1)}px`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--mx');
      el.style.removeProperty('--my');
    });
  });

  document.querySelectorAll('[data-spot]').forEach((group) => {
    group.addEventListener('pointermove', (event) => {
      const cell = event.target.closest('.cell');
      if (!cell) return;
      const rect = cell.getBoundingClientRect();
      cell.style.setProperty('--x', `${event.clientX - rect.left}px`);
      cell.style.setProperty('--y', `${event.clientY - rect.top}px`);
    });
  });

  // Footer word: letters slim down under the cursor
  const word = document.querySelector('.footer__word');
  if (word) {
    const letters = [...word.children];
    word.addEventListener('pointermove', (event) => {
      letters.forEach((letter) => {
        const rect = letter.getBoundingClientRect();
        const distance = Math.abs(event.clientX - (rect.left + rect.width / 2)) / window.innerWidth;
        letter.style.setProperty('--wt', Math.round(900 - 750 * clamp(1 - distance * 3.2)));
      });
    });
    word.addEventListener('pointerleave', () => letters.forEach((letter) => letter.style.removeProperty('--wt')));
  }
}

/* Each piece is independent: if one fails, the rest of the page still works */
const safely = (fn) => { try { return fn(); } catch (error) { console.error(error); return null; } };

safely(initReveals);
safely(renderWeek);
safely(renderDayPicker);
safely(initFilters);
safely(loopMarquees);
safely(pauseOffscreen);
safely(revealFallback);
safely(initCounters);
safely(initLoader);
safely(splitHeavy);
const manifesto = safely(splitWords);
safely(() => initScroll(manifesto));
safely(initPointer);
