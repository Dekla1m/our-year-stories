import { stats } from './stats.js';
import {
  dashboard, emojiDetails, exchange, facts, initiativeDetails, num, ornament, percent, recordDetails,
  sum, timeDetails, timelineDetails, totalDetails, updateColumn, voiceDetails, wordDetails,
} from './details-view.js';

const root = document.querySelector('#stories');
const stage = document.querySelector('#stage');
const backdrop = document.querySelector('#backdrop');
const steps = document.querySelector('#steps');
const position = document.querySelector('#position');
const previous = document.querySelector('#previous');
const next = document.querySelector('#next');
const playback = document.querySelector('#playback');
const announcement = document.querySelector('#announcement');
const themeColor = document.querySelector('meta[name="theme-color"]');

const formatNumber = new Intl.NumberFormat('ru-RU');
const number = value => formatNumber.format(value);
const pad = value => String(value).padStart(2, '0');
const peakMonth = stats.months.indexOf(Math.max(...stats.months));
const peakHour = stats.hours.indexOf(Math.max(...stats.hours));
const voiceHours = Math.floor(stats.voice.seconds / 3600);
const voiceMinutes = Math.floor((stats.voice.seconds % 3600) / 60);
const colors = { wine: '#280d18', paper: '#f1ded5', rose: '#fed0cb', night: '#231521', red: '#a82942' };

function heading(kicker, title) {
  return `<header class="slide-heading">
    <p class="kicker">${kicker}</p><h1 tabindex="-1">${title}</h1>
  </header>`;
}

function note(text) {
  return `<p class="note">${text}</p>`;
}

function graphicStat(value, label) {
  return `<p class="measure"><span class="big-number">${value}</span><span class="measure-label">${label}</span></p>`;
}

function streakGraphic() {
  const dots = Array.from({ length: stats.streak.days }, (_, index) =>
    `<i style="--order: ${index % 13}; --row: ${Math.floor(index / 13)}"></i>`).join('');
  return `<div class="detail-block streak-detail">
    <figure class="streak-graphic">
      <div class="streak-grid" aria-hidden="true">${dots}</div>
      <figcaption class="streak-caption"><span>${stats.streak.from}</span><span>${stats.streak.to}</span></figcaption>
    </figure>
    ${facts([
      [num(exchange.activeDays), 'дней с сообщениями за год'],
      [num(exchange.periodDays - exchange.activeDays), 'дней без сообщений'],
    ])}
  </div>`;
}

function loveMeter() {
  return `<div class="love-meter">
    <div class="love-copy"><label for="love-range">Насколько сильно ты меня любишь?</label>
      <output for="love-range" aria-hidden="true" id="love-value">50%</output></div>
    <input id="love-range" type="range" min="0" max="100" step="1" value="50" aria-valuetext="50 процентов" style="--fill:50%">
    <div class="love-scale" aria-hidden="true"><span>0%</span><span>100%</span></div>
    <p class="love-result" role="status" id="love-result"></p>
  </div>`;
}

const slides = [
  {
    id: 'cover', theme: 'wine', title: 'Итоги для пары',
    content: () => `<div class="cover-copy">
      <p class="kicker">Наш год в переписке</p>
      <h1 tabindex="-1">Итоги
        <span>для пары</span>
      </h1>
      <button class="button button-primary start" type="button" data-action="start">
        Смотреть итоги <span class="arrow" aria-hidden="true">→</span>
      </button>
    </div>`,
  },
  {
    id: 'total', theme: 'paper', title: 'Сколько мы написали',
    content: () => `<div class="slide-copy">
      ${heading('Вся переписка', 'Сколько мы <br>написали')}
      ${graphicStat(number(stats.total), 'сообщения')}
      ${facts([[num(Math.round(stats.total / exchange.periodDays)), 'сообщений в среднем за день'],
        [percent(exchange.activeDays, exchange.periodDays), 'дней на связи']])}
    </div>${totalDetails()}`,
  },
  {
    id: 'starts', theme: 'night', title: 'Кто писал первым?',
    content: () => `<div class="slide-copy">
      ${heading('Инициатива', 'Кто писал <br>первым?')}
      ${graphicStat(num(stats.starts.me + stats.starts.you), 'раз начали разговор после паузы')}
      ${note(`Считаем, кто написал первым после паузы от ${stats.starts.gap} часов.`)}
    </div>${initiativeDetails()}`,
  },
  {
    id: 'timeline', theme: 'rose', title: 'Год по месяцам',
    content: () => `<div class="slide-copy">
      ${heading('Таймлайн', 'Год по <br>месяцам')}
      ${graphicStat(num(stats.months[peakMonth]), 'сообщений в октябре')}
      ${note(`${percent(sum(stats.months.slice(9)), stats.total)} всей переписки пришлось на последние три месяца. Декабрь посчитан по 26-е.`)}
    </div>${timelineDetails()}`,
  },
  {
    id: 'record', theme: 'red', title: 'Самый разговорчивый день',
    content: () => `<div class="slide-copy">
      ${heading('Рекорд дня', '26 января')}
      ${graphicStat(number(stats.record.count), 'сообщений за один день')}
      ${note(`${num(sum(exchange.record.hours.slice(1, 3)))} из них отправили с часу до трёх ночи.`)}
    </div>${recordDetails()}`,
  },
  {
    id: 'streak', theme: 'paper', title: 'Каждый день',
    content: () => `<div class="slide-copy">
      ${heading('Самая длинная серия', 'Каждый <br>день')}
      ${graphicStat(number(stats.streak.days), 'дня подряд на связи')}
      ${note('Серия продолжалась до самого конца выгрузки.')}
    </div>${streakGraphic()}`,
  },
  {
    id: 'hour', theme: 'night', title: 'Наш час',
    content: () => `<div class="slide-copy">
      ${heading('Ритм переписки', 'Наш час')}
      ${graphicStat(`${pad(peakHour)}:00`, 'самый разговорчивый час')}
      ${note(`${number(stats.hours[peakHour])} сообщения с ${pad(peakHour)}:00 до ${pad(peakHour + 1)}:00 (UTC+3).`)}
    </div>${timeDetails()}`,
  },
  {
    id: 'words', theme: 'paper', title: 'Наш словарь',
    content: () => `<div class="slide-copy">
      ${heading('Слова года', 'Наш словарь')}
      ${graphicStat('151', 'раз написали «ахах»')}
      ${note('И 150 из них были твоими.')}
    </div>${wordDetails()}`,
  },
  {
    id: 'emoji', theme: 'rose', title: 'Эмоции в эмодзи',
    content: () => `<div class="slide-copy">
      ${heading('Настроение чата', 'Эмоции <br>в эмодзи')}
      ${graphicStat(num(stats.emoji[0][1]), 'красных сердечка в сообщениях')}
      ${note('Зато все 262 котика отправила ты.')}
      ${ornament('snowflake', 'emoji-ornament')}
    </div>${emojiDetails()}`,
  },
  {
    id: 'voice', theme: 'wine', title: 'Услышать тебя',
    content: () => `<div class="slide-copy">
      ${heading('Голосовые', 'Услышать <br>тебя')}
      ${graphicStat(`${voiceHours}<small>ч</small> ${voiceMinutes}<small>мин</small>`, 'голоса за год')}
      ${facts([[num(exchange.voiceMedian) + ' с', 'медиана голосового'],
        [`${Math.floor(exchange.voiceLongest / 60)} мин ${exchange.voiceLongest % 60} с`, 'самое длинное голосовое']])}
    </div>${voiceDetails()}`,
  },
  {
    id: 'summary', theme: 'paper', title: 'Наш 2026',
    content: () => dashboard(dashboardScope, dashboardPoints),
  },
  {
    id: 'finale', theme: 'wine', title: 'С Новым годом!',
    content: () => `<div class="final-copy">
      <h1 tabindex="-1">Я тебя очень сильно люблю, солнышко.</h1>
      <p>С Новым годом!</p>
    </div>${loveMeter()}`,
  },
];

const sceneDuration = 10500;
const finalIndex = slides.length - 1;
let current = -1;
let playing = false;
let timer;
let dashboardScope = 'all';
const dashboardPoints = {};

const stepButtons = slides.map(({ title }, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-label', `${index + 1}. ${title}`);
  button.addEventListener('click', () => showSlide(index));
  steps.append(button);
  return button;
});

function snow() {
  const flakes = [
    [4, 6, 10], [11, 19, 16], [15, 11, 13], [22, 3, 17], [28, 16, 14], [34, 8, 18],
    [39, 14, 17], [46, 4, 12], [51, 10, 16], [58, 1, 14], [64, 15, 12], [69, 7, 18],
    [73, 2, 10], [79, 12, 16], [83, 5, 13], [89, 11, 20], [95, 4, 17], [98, 9, 15],
  ];
  return `<div class="snow">${flakes.map(([x, offset, duration], index) =>
    `<i style="--x: ${x}%; --delay: -${offset}s; --duration: ${duration}s; --size: ${2 + index % 4}px"></i>`).join('')}</div>`;
}

function stars() {
  const positions = [[7, 23], [12, 72], [25, 16], [36, 83], [51, 10], [66, 73], [78, 20], [88, 65], [94, 29]];
  return `<div class="festive-sparks">${positions.map(([x, y], index) =>
    `<i style="--x:${x}%;--y:${y}%;--delay:${index * 0.39}s;--size:${10 + index % 4 * 4}px"></i>`).join('')}</div>`;
}

function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelector('.celebration')?.remove();
  const display = document.createElement('div');
  display.className = 'celebration';
  display.setAttribute('aria-hidden', 'true');
  const colors = ['#ffccaf', '#fff3df', '#ff819d', '#fab56b', '#e14270', '#e6d4ff'];

  for (let index = 0; index < 60; index++) {
    const piece = document.createElement('i');
    const angle = index * 2.39996;
    const radius = 145 + (index * 27 % 275);
    piece.style.setProperty('--dx', `${Math.cos(angle) * radius}px`);
    piece.style.setProperty('--dy', `${Math.sin(angle) * radius}px`);
    piece.style.setProperty('--turn', `${130 + index * 17 % 570}deg`);
    piece.style.setProperty('--delay', `${index % 7 * 22}ms`);
    piece.style.setProperty('--piece', colors[index % colors.length]);
    display.append(piece);
  }
  root.append(display);
  setTimeout(() => display.remove(), 2200);
}

function updateTimer() {
  clearTimeout(timer);
  stepButtons[current]?.classList.remove('filling');
  if (!playing || document.hidden || current === finalIndex) return;
  const currentStep = stepButtons[current];
  currentStep.classList.add('filling');
  timer = setTimeout(() => showSlide(current + 1), sceneDuration);
}

function setPlayback(value) {
  playing = value;
  playback.setAttribute('aria-pressed', String(playing));
  updateTimer();
}

function readHash() {
  const match = /^#slide-(\d+)$/.exec(location.hash);
  if (!match) return 0;
  return Math.min(finalIndex, Math.max(0, Number(match[1]) - 1));
}

function showSlide(index, { writeHash = true } = {}) {
  if (index < 0 || index > finalIndex || index === current) return;
  const from = current;
  const preserveStageFocus = stage.contains(document.activeElement);
  const slide = slides[index];
  const changeDirection = index < from ? 'back' : 'forward';
  current = index;
  root.dataset.scene = slide.id;
  root.dataset.theme = slide.theme;
  root.dataset.direction = changeDirection;
  themeColor.content = colors[slide.theme];
  stage.innerHTML = `<section class="scene scene-${slide.id}">${slide.content()}</section>`;
  root.querySelector('.celebration')?.remove();
  backdrop.innerHTML = stars() + (['cover', 'finale'].includes(slide.id) ? snow() : '');

  stepButtons.forEach((button, step) => {
    button.classList.toggle('seen', step < index);
    button.classList.remove('filling');
    if (step === index) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  position.textContent = `${pad(index + 1)} / ${pad(slides.length)}`;
  announcement.textContent = from < 0 ? '' : `Слайд ${index + 1} из ${slides.length}. ${slide.title}`;
  previous.disabled = !index;
  next.innerHTML = index === finalIndex
    ? 'Сначала <span class="arrow" aria-hidden="true">↻</span>'
    : 'Дальше <span class="arrow" aria-hidden="true">→</span>';
  if (index === finalIndex || !index) setPlayback(false);
  else updateTimer();

  if (writeHash && from >= 0) {
    history.replaceState(null, '', index ? `#slide-${index + 1}` : location.pathname + location.search);
  }
  if (window.scrollY > 0) window.scrollTo(0, 0);
  if (preserveStageFocus || (!index && (document.activeElement === previous || document.activeElement === next))) {
    stage.querySelector('h1')?.focus({ preventScroll: true });
  }
}

root.style.setProperty('--scene-duration', `${sceneDuration}ms`);
previous.addEventListener('click', () => showSlide(current - 1));
next.addEventListener('click', () => showSlide(current === finalIndex ? 0 : current + 1));
playback.addEventListener('click', () => {
  if (!current || current === finalIndex) showSlide(1);
  setPlayback(!playing);
});
document.querySelector('.brand').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  showSlide(0);
});

stage.addEventListener('click', event => {
  if (event.target.closest('[data-action="start"]')) {
    showSlide(1);
    return;
  }
  const filter = event.target.closest('[data-scope-filter]');
  if (filter && filter.dataset.scopeFilter !== dashboardScope) {
    setPlayback(false);
    dashboardScope = filter.dataset.scopeFilter;
    stage.querySelector('[data-dashboard]').outerHTML = dashboard(dashboardScope, dashboardPoints);
    stage.querySelector(`[data-scope-filter="${dashboardScope}"]`).focus({ preventScroll: true });
    return;
  }
  const point = event.target.closest('[data-chart][data-point]');
  if (point) {
    setPlayback(false);
    if (point.dataset.chart !== 'timeline') {
      dashboardPoints[point.dataset.chart] = Number(point.dataset.point);
    }
    updateColumn(point);
  }
});

stage.addEventListener('input', event => {
  if (event.target.id !== 'love-range') return;
  const range = event.target;
  const meter = range.closest('.love-meter');
  const result = meter.querySelector('#love-result');
  const reached = Number(range.value) === 100;
  const alreadyReached = meter.classList.contains('love-reached');
  range.style.setProperty('--fill', `${range.value}%`);
  range.setAttribute('aria-valuetext', `${range.value}%`);
  meter.querySelector('#love-value').value = `${range.value}%`;
  meter.classList.toggle('love-reached', reached);
  if (reached && !alreadyReached) {
    result.textContent = 'Я тебя тоже!';
    confetti();
  } else if (!reached && alreadyReached) {
    result.textContent = '';
  }
});

let touchStart;
stage.addEventListener('touchstart', event => {
  if (event.touches.length !== 1 || event.target.closest('button, input, label')) {
    touchStart = undefined;
    return;
  }
  const { clientX: x, clientY: y } = event.touches[0];
  touchStart = { x, y };
}, { passive: true });
stage.addEventListener('touchend', event => {
  if (!touchStart) return;
  const { clientX: x, clientY: y } = event.changedTouches[0];
  const dx = x - touchStart.x;
  const dy = y - touchStart.y;
  touchStart = undefined;
  if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
    showSlide(current + (dx < 0 ? 1 : -1));
  }
}, { passive: true });
stage.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.target instanceof HTMLInputElement) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    if (event.target.matches('button[data-point]')) {
      const sibling = direction === 1 ? event.target.nextElementSibling : event.target.previousElementSibling;
      sibling?.focus({ preventScroll: true });
      sibling?.click();
      return;
    }
    showSlide(current + direction);
  }
});
document.addEventListener('visibilitychange', updateTimer);
window.addEventListener('hashchange', () => showSlide(readHash(), { writeHash: false }));
showSlide(readHash(), { writeHash: false });
