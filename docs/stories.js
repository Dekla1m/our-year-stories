import { stats } from './stats.js';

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
const namesOfMonths = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const shortMonths = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const peakMonth = stats.months.indexOf(Math.max(...stats.months));
const peakHour = stats.hours.indexOf(Math.max(...stats.hours));
const voiceHours = Math.floor(stats.voice.seconds / 3600);
const voiceMinutes = Math.floor((stats.voice.seconds % 3600) / 60);
const colors = { wine: '#280d18', paper: '#f1ded5', rose: '#fed0cb', night: '#231521', red: '#a82942' };

function heading(kicker, title, extra = '') {
  return `<header class="slide-heading">
    <p class="kicker">${kicker}</p><h1 tabindex="-1">${title}</h1>${extra}
  </header>`;
}

function note(text) {
  return `<p class="note">${text}</p>`;
}

function graphicStat(value, label) {
  return `<p class="measure"><span class="big-number">${value}</span><span class="measure-label">${label}</span></p>`;
}

function chatGraphic() {
  return `<div class="chat-graphic" aria-hidden="true"><div class="chat-orbit"></div>
    <div class="bubble bubble-first"><i></i><i></i><i></i></div>
    <div class="bubble bubble-second"><span>♥</span></div>
  </div>`;
}

function startsGraphic() {
  const { me, you } = stats.starts;
  const ratio = (me / (me + you)) * 100;
  return `<div class="starts-graphic">
    <div class="starts-values">
      <div><span class="big-number">${me}</span><span class="measure-label">я</span></div>
      <div><span class="big-number">${you}</span><span class="measure-label">ты</span></div>
    </div>
    <div class="starts-bar" style="--mine: ${ratio}%" aria-hidden="true"><span></span><span></span></div>
  </div>`;
}

function monthGraph() {
  const maximum = stats.months[peakMonth];
  const bars = stats.months.map((count, index) => {
    const height = count / maximum * 100;
    return `<button class="month" type="button" data-month="${index}" aria-pressed="${index === peakMonth}"
      aria-label="${namesOfMonths[index]}, ${number(count)} сообщ." style="--value: ${height}%; --order: ${index}">
      <span class="month-bar" aria-hidden="true"><i></i></span>
      <span class="month-label" aria-hidden="true">${shortMonths[index]}</span>
    </button>`;
  }).join('');
  return `<div class="month-chart">
    <p class="chart-readout" id="chart-readout" aria-live="polite">
      <span>${namesOfMonths[peakMonth]}</span><strong>${number(maximum)}</strong>
    </p>
    <div class="month-grid" aria-label="Количество сообщений по месяцам">${bars}</div>
  </div>`;
}

function calendarGraphic() {
  const dayCells = Array.from({ length: 34 }, (_, index) => {
    const day = index - 2;
    return day > 0
      ? `<span${day === stats.record.day ? ' class="record-mark"' : ''}>${day}</span>`
      : '<span></span>';
  }).join('');
  return `<div class="calendar-graphic" aria-hidden="true">
    <div class="calendar-top"><span>Январь</span><span>2026</span></div>
    <div class="calendar-grid">${dayCells}</div>
  </div>`;
}

function streakGraphic() {
  const dots = Array.from({ length: stats.streak.days }, (_, index) =>
    `<i style="--order: ${index % 13}; --row: ${Math.floor(index / 13)}"></i>`).join('');
  return `<div class="streak-graphic" aria-hidden="true">
    <div class="streak-grid">${dots}</div>
    <div class="streak-caption"><span>${stats.streak.from}</span><span>${stats.streak.to}</span></div>
  </div>`;
}

function hourGraph() {
  const maximum = stats.hours[peakHour];
  const bars = stats.hours.map((count, index) =>
    `<i class="${index === peakHour ? 'peak' : ''}" style="--value: ${100 * count / maximum}%; --order: ${index}"></i>`).join('');
  return `<div class="hour-chart" aria-hidden="true">
    <div class="hour-grid">${bars}</div>
    <div class="hour-labels"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
  </div>`;
}

function ranking(entries, type) {
  return `<ol class="ranking ranking-${type}">${entries.map(([value, count]) =>
    `<li><span class="ranking-value">${value}</span><strong>${number(count)}</strong></li>`).join('')}</ol>`;
}

function waveform() {
  const shape = [10, 16, 23, 50, 29, 65, 81, 46, 22, 38, 48, 77, 100, 57, 35, 83, 91, 62, 33, 54, 72, 39, 50, 26, 17, 10];
  return `<div class="waveform" aria-hidden="true">${shape.map((height, index) =>
    `<i style="--value: ${height}%; --order: ${index}"></i>`).join('')}</div>`;
}

function summary() {
  const rows = [
    [number(stats.total), 'сообщения'],
    [number(stats.activeDays), 'дней на связи'],
    [number(stats.streak.days), 'дня подряд'],
    [number(stats.voice.count), 'голосовых'],
  ];
  return `<dl class="summary">${rows.map(([value, label]) =>
    `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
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
      ${note(`Переписывались ${number(stats.activeDays)} дней.`)}
    </div>${chatGraphic()}`,
  },
  {
    id: 'starts', theme: 'night', title: 'Кто писал первым?',
    content: () => `<div class="slide-copy">
      ${heading('Инициатива', 'Кто писал <br>первым?')}
      ${note(`Считаем, кто написал первым после паузы от ${stats.starts.gap} часов.`)}
    </div>${startsGraphic()}`,
  },
  {
    id: 'timeline', theme: 'rose', title: 'Год по месяцам',
    content: () => `<div class="slide-copy">
      ${heading('Таймлайн', 'Год по <br>месяцам')}
      ${note('Больше всего сообщений было в октябре. Декабрь посчитан по 26-е.')}
    </div>${monthGraph()}`,
  },
  {
    id: 'record', theme: 'red', title: 'Самый разговорчивый день',
    content: () => `<div class="slide-copy">
      ${heading('Рекорд дня', '26 января')}
      ${graphicStat(number(stats.record.count), 'сообщений за один день')}
    </div>${calendarGraphic()}`,
  },
  {
    id: 'streak', theme: 'paper', title: 'Каждый день',
    content: () => `<div class="slide-copy">
      ${heading('Самая длинная серия', 'Каждый <br>день')}
      ${graphicStat(number(stats.streak.days), 'дня подряд на связи')}
    </div>${streakGraphic()}`,
  },
  {
    id: 'hour', theme: 'night', title: 'Наш час',
    content: () => `<div class="slide-copy">
      ${heading('Ритм переписки', 'Наш час')}
      ${graphicStat(`${pad(peakHour)}:00`, 'самый разговорчивый час')}
      ${note(`${number(stats.hours[peakHour])} сообщения с ${pad(peakHour)}:00 до ${pad(peakHour + 1)}:00 (UTC+3).`)}
    </div>${hourGraph()}`,
  },
  {
    id: 'words', theme: 'paper', title: 'Наш словарь',
    content: () => `<div class="slide-copy">
      ${heading('Слова года', 'Наш словарь')}
      ${note('Три знакомые фразы из переписки.')}
    </div>${ranking(stats.words, 'words')}`,
  },
  {
    id: 'emoji', theme: 'rose', title: 'Эмоции в эмодзи',
    content: () => `<div class="slide-copy">
      ${heading('Настроение чата', 'Эмоции <br>в эмодзи')}
      ${note('Самые частые эмодзи в тексте сообщений.')}
    </div>${ranking(stats.emoji, 'emoji')}`,
  },
  {
    id: 'voice', theme: 'wine', title: 'Услышать тебя',
    content: () => `<div class="slide-copy">
      ${heading('Голосовые', 'Услышать <br>тебя')}
      ${graphicStat(`${voiceHours}<small>ч</small> ${voiceMinutes}<small>мин</small>`, 'голоса за год')}
      ${note(`Всего ${number(stats.voice.count)} голосовых.`)}
    </div>${waveform()}`,
  },
  {
    id: 'summary', theme: 'paper', title: 'Наш 2026',
    content: () => `<div class="slide-copy">
      ${heading('Главное за год', 'Наш <br>2026')}
    </div>${summary()}`,
  },
  {
    id: 'finale', theme: 'wine', title: 'С Новым годом!',
    content: () => `<div class="final-copy">
      <h1 tabindex="-1">Я тебя очень сильно люблю, солнышко.</h1>
      <p>С Новым годом!</p>
    </div>`,
  },
];

const sceneDuration = 7200;
const finalIndex = slides.length - 1;
let current = -1;
let playing = false;
let timer;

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
  backdrop.innerHTML = slide.id === 'finale' ? snow() : '';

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
  const month = event.target.closest('[data-month]');
  if (!month) return;
  const selected = Number(month.dataset.month);
  stage.querySelectorAll('[data-month]').forEach(button => button.setAttribute('aria-pressed', String(button === month)));
  const readout = stage.querySelector('#chart-readout');
  readout.firstElementChild.textContent = namesOfMonths[selected];
  readout.lastElementChild.textContent = number(stats.months[selected]);
});

let touchStart;
stage.addEventListener('touchstart', event => {
  if (event.touches.length !== 1 || event.target.closest('button')) {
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
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault();
    showSlide(current + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
document.addEventListener('visibilitychange', updateTimer);
window.addEventListener('hashchange', () => showSlide(readHash(), { writeHash: false }));
showSlide(readHash(), { writeHash: false });
