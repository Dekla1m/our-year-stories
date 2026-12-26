import { stats } from './stats.js';
import { details } from './details.js';

const number = new Intl.NumberFormat('ru-RU');
const decimal = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const dateFormat = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', timeZone: 'UTC' });
export const num = value => number.format(value);
export const sum = values => values.reduce((total, value) => total + value, 0);
export const percent = (part, total) => `${decimal.format(part * 100 / total)}%`;
export const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
const monthLabels = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const weekdayNames = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];
const weekdayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
const hourNames = Array.from({ length: 24 }, (_, hour) => `${String(hour).padStart(2, '0')}:00`);
const hourLabels = hourNames.map((hour, index) => [0, 6, 12, 18, 23].includes(index) ? hour.slice(0, 2) : '');
const intervalNames = Array.from({ length: 8 }, (_, interval) => {
  const first = interval * 3;
  return `${hourNames[first]}–${hourNames[first + 2].replace(':00', ':59')}`;
});
const shortIntervals = intervalNames.map(name => name.slice(0, 2));
export const peakIndex = values => values.indexOf(Math.max(...values));
export const date = value => dateFormat.format(new Date(value));

export function facts(items) {
  return `<dl class="facts">${items.map(([value, label]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}

export function ornament(name, extraClass = '') {
  return `<img class="ornament ${extraClass}" src="./assets/${name}.webp" width="600" height="600" alt="" aria-hidden="true">`;
}

const { me, you } = details.byPerson;
const combinedWeekdays = me.weekdays.map((count, index) => count + you.weekdays[index]);
const combinedStarts = me.starts.map((count, index) => count + you.starts[index]);
const combinedFormats = Object.fromEntries(Object.keys(me.formats).map(key => [key, me.formats[key] + you.formats[key]]));
export const exchange = {
  me: sum(me.months), you: sum(you.months), starts: combinedStarts,
  activeDays: details.activeDays, periodDays: details.periodDays, formats: combinedFormats,
  record: details.busiestDay, otherBusyDays: details.otherBusyDays,
  voiceMedian: details.voiceMedian, voiceLongest: details.voiceLongest,
};

function stackedColumn(sections, maximum) {
  const total = sum(sections);
  const height = total / maximum * 100;
  return `<span class="column-bar" aria-hidden="true">
    <span style="--column-height:${height}%">
      ${sections.map((value, series) => `<i class="series-${series}" style="flex-grow:${value}"></i>`).join('')}
    </span>
  </span>`;
}

export function columns({ values, secondary, names, labels, selected, group, title, labelsHidden = false }) {
  const totals = values.map((value, index) => value + (secondary?.[index] ?? 0));
  const maximum = Math.max(...totals, 1);
  return `<div class="columns${labelsHidden ? ' columns-sparse' : ''}" style="--columns:${values.length}" role="${group ? 'group' : 'img'}" aria-label="${title}">
    ${values.map((value, index) => {
      const bar = stackedColumn(secondary ? [value, secondary[index]] : [value], maximum);
      const label = `<span class="column-label" aria-hidden="true">${labels[index] ?? ''}</span>`;
      return group
        ? `<button type="button" class="column" data-chart="${group}" data-point="${index}" style="--column-order:${index}" aria-pressed="${index === selected}" aria-label="${names[index]}, ${num(totals[index])} сообщ.">${bar}${label}</button>`
        : `<span class="column${index === selected ? ' column-selected' : ''}" style="--column-order:${index}" aria-hidden="true">${bar}${label}</span>`;
    }).join('')}
  </div>`;
}

export function comparison(left, right, label, leftLabel = 'Я', rightLabel = 'Ты') {
  return `<div class="compare">
    <h2>${label}</h2>
    <div class="compare-counts"><div><strong>${num(left)}</strong><span>${leftLabel}</span></div>
      <div><strong>${num(right)}</strong><span>${rightLabel}</span></div></div>
    <div class="compare-track" aria-hidden="true"><i style="--share:${left / (left + right) * 100}%"></i></div>
  </div>`;
}

export function totalDetails() {
  return `<div class="detail-block total-detail">
    ${ornament('double-stars', 'total-ornament')}
    ${comparison(exchange.me, exchange.you, 'Кто сколько написал')}
    <p class="note">Разница всего ${num(exchange.you - exchange.me)} сообщений за год.</p>
  </div>`;
}

export function initiativeDetails() {
  return `<div class="detail-block initiative-detail">
    ${comparison(stats.starts.me, stats.starts.you, 'Разговоров начали')}
    <div class="subchart">
      <h2>Первые сообщения по месяцам</h2>
      ${columns({ values: me.starts, secondary: you.starts, names: monthNames, labels: monthLabels,
        selected: peakIndex(combinedStarts), title: 'Первые сообщения по месяцам, максимум в ' + monthNames[peakIndex(combinedStarts)] })}
    </div>
  </div>`;
}

function monthBreakdown(index) {
  return `<span>${monthNames[index]} <strong>${num(stats.months[index])}</strong></span>
    <span class="readout-note">Я ${num(me.months[index])} · Ты ${num(you.months[index])}</span>`;
}

export function timelineDetails() {
  const peak = peakIndex(stats.months);
  return `<div class="detail-block timeline-detail">
    <p class="chart-report" data-report="timeline" aria-live="polite">${monthBreakdown(peak)}</p>
    ${columns({ values: me.months, secondary: you.months, names: monthNames, labels: monthLabels,
      selected: peak, group: 'timeline', title: 'Сообщения по месяцам. Выбери месяц' })}
    <p class="chart-legend"><span>Я</span><span>Ты</span></p>
  </div>`;
}

export function recordDetails() {
  const record = exchange.record;
  return `<div class="detail-block record-detail">
    <div class="subchart">
      <h2>В этот день по часам</h2>
      ${columns({ values: record.hours, names: hourNames, labels: hourLabels,
        selected: peakIndex(record.hours), labelsHidden: true, title: 'Пик в 02:00: 193 сообщения' })}
    </div>
    ${facts([[num(record.me), 'от меня'], [num(record.you), 'от тебя']])}
    <div class="record-runners"><h2>Ещё два разговорчивых дня</h2>
      <ol>${exchange.otherBusyDays.map(([day, count]) => `<li><span>${date(day)}</span><strong>${num(count)}</strong></li>`).join('')}</ol>
    </div>
  </div>`;
}

export function timeDetails() {
  return `<div class="detail-block hours-detail">
    <div class="subchart">
      <h2>Ритм суток</h2>
      ${columns({ values: stats.hours, names: hourNames, labels: hourLabels,
        selected: peakIndex(stats.hours), labelsHidden: true, title: 'Больше всего сообщений с 22:00 до 23:00' })}
    </div>
    ${facts([
      [num(sum(stats.hours.slice(21))), 'сообщения с 21:00 до полуночи'],
      [percent(sum(stats.hours.slice(21)), stats.total), 'всей переписки за эти три часа'],
    ])}
  </div>`;
}

export function wordDetails() {
  const words = details.words.filter(([word]) => word !== 'хахаха');
  return `<table class="word-table">
    <thead><tr><th scope="col">Слово или фраза</th><th scope="col">Я</th><th scope="col">Ты</th><th scope="col">Всего</th></tr></thead>
    <tbody>${words.map(([word, first, second]) =>
      `<tr><th scope="row">${word}</th><td>${num(first)}</td><td>${num(second)}</td><td><strong>${num(first + second)}</strong></td></tr>`).join('')}</tbody>
  </table>`;
}

export function emojiDetails() {
  return `<ol class="emoji-grid">${details.emoji.map(([symbol, first, second]) =>
    `<li><span class="emoji-art">${symbol}</span><strong>${num(first + second)}</strong>
      <span class="emoji-split" aria-label="Я ${first}, ты ${second}">Я ${num(first)} · Ты ${num(second)}</span></li>`).join('')}</ol>`;
}

export function voiceDetails() {
  const media = [['Голосовые', 'voice'], ['Стикеры', 'sticker'], ['Фото', 'photo'], ['Кружочки', 'circle'], ['Видео и GIF', 'video']];
  const maximum = exchange.formats.voice;
  return `<div class="detail-block media-detail">
    ${ornament('cassette', 'cassette-ornament')}
    <h2>Помимо обычных сообщений</h2>
    <ol class="media-bars">${media.map(([label, key]) => {
      const count = exchange.formats[key];
      return `<li><span>${label}</span><strong>${num(count)}</strong><i aria-hidden="true" style="--media-share:${count / maximum * 100}%"></i></li>`;
    }).join('')}</ol>
  </div>`;
}

const scopes = {
  all: { months: stats.months, hours: stats.hours, weekdays: combinedWeekdays, activeDays: stats.activeDays, formats: combinedFormats, voiceSeconds: stats.voice.seconds },
  me, you,
};
const labelsOfScopes = { all: 'Вместе', me: 'Я', you: 'Ты' };
const chartSpecs = {
  months: { title: 'Сообщения по месяцам', names: monthNames, labels: monthLabels },
  hours: { title: 'Время суток', names: intervalNames, labels: shortIntervals },
  weekdays: { title: 'Дни недели', names: weekdayNames, labels: weekdayLabels },
};

function report(name, values, index) {
  return `<span>${chartSpecs[name].names[index]}</span><strong>${num(values[index])}</strong>`;
}

function chartValues(scope, chart) {
  const values = scopes[scope][chart];
  if (chart !== 'hours') return values;
  return intervalNames.map((_, index) => sum(values.slice(index * 3, index * 3 + 3)));
}

export function dashboard(scope = 'all', points = {}) {
  const active = scopes[scope];
  return `<div class="dashboard" data-dashboard data-scope="${scope}">
    <header class="dashboard-header">
      <div><p class="kicker">1 января — 26 декабря</p><h1 tabindex="-1">Наш 2026</h1></div>
      <div class="dashboard-filters" role="group" aria-label="Чьи сообщения показать">
        ${Object.entries(labelsOfScopes).map(([key, title]) =>
          `<button type="button" data-scope-filter="${key}" aria-pressed="${key === scope}">${title}</button>`).join('')}
      </div>
    </header>
    ${facts([
      [num(sum(active.months)), 'сообщения'],
      [num(active.activeDays), 'дней с сообщениями'],
      [num(active.formats.voice), 'голосовых'],
      [num(Math.round(active.voiceSeconds / 60)), 'минут голоса'],
    ])}
    <div class="dashboard-charts">
      ${Object.entries(chartSpecs).map(([key, { title, ...spec }]) => {
        const values = chartValues(scope, key);
        const selected = points[key] ?? peakIndex(values);
        return `<section class="dashboard-chart chart-${key}">
          <h2>${title}</h2><p class="chart-report" data-report="${key}" aria-live="polite">${report(key, values, selected)}</p>
          ${columns({ ...spec, title, values, selected, group: key })}
        </section>`;
      }).join('')}
    </div>
    <p class="dashboard-hint">Нажми на столбик, чтобы увидеть число.</p>
  </div>`;
}

export function updateColumn(button) {
  const { chart, point } = button.dataset;
  const index = Number(point);
  button.closest('.columns').querySelectorAll('[data-point]').forEach(item =>
    item.setAttribute('aria-pressed', String(item === button)));
  const slide = button.closest('.scene');
  const target = slide.querySelector(`[data-report="${chart}"]`);
  target.innerHTML = chart === 'timeline'
    ? monthBreakdown(index)
    : report(chart, chartValues(button.closest('[data-dashboard]').dataset.scope, chart), index);
}
