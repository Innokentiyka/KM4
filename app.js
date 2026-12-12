'use strict';

const STORAGE_KEY = `km4.practice.v1:${location.pathname.replace(/index\.html$/, '')}`;
const SECTION_KEYS = Object.keys(SECTIONS);
const $ = id => document.getElementById(id);
const emptyState = () => ({variant: 'I', sections: {}, positions: {}, records: {}});

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && VARIANTS.includes(saved.variant) && saved.sections && saved.positions && saved.records) return saved;
  } catch { /* The trainer also works with browser storage disabled. */ }
  return emptyState();
}

const state = loadState();
let review = null;

function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch { /* Keep progress in memory for this session. */ }
}

function el(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function button(className, label, action) {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function recordKey(section, index, variant = state.variant) {
  return `${variant}:${section}:${index}`;
}

function result(section, index, variant = state.variant) {
  return state.records[recordKey(section, index, variant)]?.result;
}

function current() {
  if (review && review.position < review.tasks.length) return review.tasks[review.position];
  const section = state.sections[state.variant] || 'words';
  const index = state.positions[`${state.variant}:${section}`] || 0;
  return {section, index};
}

function stats(variant, sections) {
  const summary = {total: 0, correct: 0, incorrect: 0};
  for (const section of sections) {
    QUIZ[variant][section].forEach((_, index) => {
      summary.total++;
      const verdict = result(section, index, variant);
      if (verdict === 'correct' || verdict === 'incorrect') summary[verdict]++;
    });
  }
  summary.checked = summary.correct + summary.incorrect;
  return summary;
}

function setProgress(id, max, value) {
  const progress = $(id);
  progress.max = max;
  progress.value = value;
}

function updateOverview() {
  const {section, index} = current();
  const summary = stats(state.variant, SECTION_KEYS);
  for (const variant of VARIANTS) {
    const navButton = $(`variant-${variant}`);
    const status = stats(variant, SECTION_KEYS);
    navButton.setAttribute('aria-current', String(variant === state.variant));
    navButton.lastElementChild.hidden = status.checked !== status.total;
    navButton.setAttribute('aria-label', `Вариант ${variant}, проверено ${status.checked} из ${status.total}`);
  }
  for (const key of SECTION_KEYS) {
    const navButton = $(`section-${key}`);
    const data = stats(state.variant, [key]);
    navButton.setAttribute('aria-current', String(key === section));
    navButton.lastElementChild.textContent = `${data.checked}/${data.total}`;
    navButton.setAttribute('aria-label', `${SECTIONS[key].label}, проверено ${data.checked} из ${data.total}`);
  }
  $('active-variant').textContent = `Вариант ${state.variant}`;
  $('variant-progress-label').textContent = `Вариант ${state.variant}`;
  $('variant-count').textContent = `${summary.checked} / ${summary.total}`;
  $('good-count').textContent = `${summary.correct} верно`;
  $('missed-count').textContent = `${summary.incorrect} к повтору`;
  setProgress('variant-progress', summary.total, summary.checked);
  $('review').disabled = Boolean(review) || summary.incorrect === 0;
  $('review-banner').hidden = !review;

  const group = stats(state.variant, [section]);
  const lastInSection = index === group.total - 1;
  const lastSection = section === SECTION_KEYS.at(-1);
  $('step-label').textContent = review
    ? `${Math.min(review.position + 1, review.tasks.length)} из ${review.tasks.length} · ${SECTIONS[section].label}`
    : `Задание ${index + 1} из ${group.total}`;
  $('previous').disabled = review ? review.position === 0 : section === SECTION_KEYS[0] && index === 0;
  $('next').disabled = Boolean(review && review.position >= review.tasks.length);
  $('next').textContent = review && review.position === review.tasks.length - 1 ? 'Итоги'
    : !review && lastInSection && lastSection ? 'Все задания'
    : !review && lastInSection ? section === 'words' ? 'К переводу' : 'К грамматике'
    : 'Следующее';
  if (review) {
    const checked = review.tasks.filter(task => review.attempted.has(recordKey(task.section, task.index))).length;
    setProgress('section-progress', review.tasks.length, checked);
    $('section-count').textContent = `${checked} из ${review.tasks.length} проверено`;
  } else {
    setProgress('section-progress', group.total, group.checked);
    $('section-count').textContent = `${group.checked} из ${group.total} проверено`;
  }
}

function goto(section, index, focus = true) {
  review = null;
  state.sections[state.variant] = section;
  state.positions[`${state.variant}:${section}`] = index;
  save();
  render(focus);
}

function navigate(direction) {
  if (review) {
    if (review.position + direction < 0 || review.position + direction > review.tasks.length) return;
    review.position += direction;
    render(true);
    return;
  }
  const {section, index} = current();
  const position = SECTION_KEYS.indexOf(section);
  const upcomingIndex = index + direction;
  if (upcomingIndex >= 0 && upcomingIndex < QUIZ[state.variant][section].length) {
    goto(section, upcomingIndex);
    return;
  }
  const upcomingSection = SECTION_KEYS[position + direction];
  if (upcomingSection) {
    goto(upcomingSection, direction > 0 ? 0 : QUIZ[state.variant][upcomingSection].length - 1);
  } else if (direction > 0) {
    openTaskList();
  }
}

function normalize(text) {
  return text.toLocaleLowerCase('ru').replaceAll('ё', 'е')
    .replace(/[‐‑–—-]/g, ' ').replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
}

function addFeedback(form, record, question, section) {
  const feedback = el('div', `feedback${record.result === 'incorrect' ? ' wrong' : ''}`);
  feedback.tabIndex = -1;
  feedback.id = 'feedback';
  const verdict = record.result === 'correct' ? 'Верно' : record.result === 'incorrect' ? 'К повтору' : '';
  const title = section === 'translations' ? 'Образец перевода' : section === 'words' ? 'Возможные переводы' : 'Разбор ответа';
  feedback.append(el('strong', 'feedback-title', verdict ? `${verdict} · ${title}` : title));
  if (section === 'words') feedback.append(el('p', '', question.answers.join(', ')));
  if (section === 'translations') feedback.append(el('p', '', question.sample));
  if (question.explanation) feedback.append(el('p', '', question.explanation));
  form.append(feedback);
}

function renderExercise(section, index, focusTarget) {
  const question = QUIZ[state.variant][section][index];
  const key = recordKey(section, index);
  const saved = state.records[key] || (state.records[key] = {});
  const record = review ? review.inputs.get(key) || {} : saved;
  if (review) review.inputs.set(key, record);
  const visible = record.revealed;

  function assess(verdict) {
    record.revealed = true;
    if (verdict) record.result = verdict;
    if (review) {
      if (verdict) {
        review.attempted.add(key);
        state.records[key] = {...record};
      }
    }
    save();
    render('feedback');
  }

  const header = el('div', `question-block ${section}`);
  const title = el('h2', 'question', question.question);
  title.id = 'question-title';
  title.lang = 'en';
  title.tabIndex = -1;
  header.append(el('p', 'cue', SECTIONS[section].cue), title);

  const form = el('form', 'answer-form');
  form.setAttribute('aria-labelledby', 'question-title');
  const actions = el('div', 'actions');
  const submit = el('button', 'primary', section === 'translations' ? 'Сверить перевод' : 'Проверить ответ');
  submit.type = 'submit';
  submit.disabled = section === 'grammar' ? record.choice === undefined : section === 'words' && !normalize(record.draft || '');

  if (section === 'grammar') {
    const options = el('fieldset', 'options');
    options.setAttribute('aria-label', 'Варианты ответа');
    question.options.forEach((choice, i) => {
      const correct = question.correct.includes(i);
      const selected = record.choice === i;
      const appearance = visible ? correct ? ' answer-key' : selected ? ' answer-error' : '' : '';
      const label = el('label', `option${appearance}`);
      const radio = el('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.checked = selected;
      radio.disabled = Boolean(visible);
      radio.addEventListener('change', () => { record.choice = i; submit.disabled = false; save(); });
      const text = el('span', '', `${String.fromCharCode(97 + i)}) ${choice}`);
      text.lang = 'en';
      label.append(radio, text);
      options.append(label);
    });
    form.append(options);
  } else {
    const label = el('label', 'input-label', SECTIONS[section].prompt);
    label.htmlFor = 'answer';
    const input = el(section === 'words' ? 'input' : 'textarea', 'answer-input');
    input.id = 'answer';
    input.placeholder = section === 'words' ? 'Напишите слово или словосочетание' : 'Запишите перевод и сравните его с образцом';
    input.value = record.draft || '';
    input.maxLength = section === 'words' ? 240 : 4000;
    input.readOnly = Boolean(visible);
    input.spellcheck = section === 'translations';
    input.autocomplete = 'off';
    input.addEventListener('input', () => {
      record.draft = input.value;
      if (section === 'words') submit.disabled = !normalize(input.value);
      save();
    });
    form.append(label, input);
  }

  if (visible) {
    addFeedback(form, record, question, section);
    if (section === 'translations') {
      actions.append(
        button('assessment', 'Перевод верен', () => assess('correct')),
        button('assessment', 'Нужно повторить', () => assess('incorrect')),
      );
    }
    if (section === 'words' && record.result === 'incorrect' && normalize(record.draft || '')) {
      actions.append(button('assessment', 'Засчитать мой перевод', () => assess('correct')));
    }
    actions.append(button('text-button', 'Ответить заново', () => {
      record.revealed = false;
      delete record.result;
      delete record.choice;
      delete record.draft;
      if (review) {
        review.attempted.delete(key);
        state.records[key] = {result: 'incorrect'};
      }
      save();
      render('answer');
    }));
  } else {
    actions.append(submit);
    if (section === 'words') actions.append(button('text-button', 'Показать перевод', () => assess('incorrect')));
  }
  form.append(actions);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (visible || submit.disabled) return;
    if (section === 'translations') {
      assess();
      return;
    }
    const correct = section === 'grammar' ? question.correct.includes(record.choice)
      : record.draft.split(/[,;\/\n]+/).map(normalize).filter(Boolean)
        .every(part => question.answers.some(answer => part === normalize(answer)));
    assess(correct ? 'correct' : 'incorrect');
  });
  $('exercise').replaceChildren(header, form);
  if (focusTarget === 'feedback') $('feedback')?.focus();
  else if (focusTarget === 'answer') (form.querySelector('input, textarea') || title).focus();
  else if (focusTarget) title.focus();
}

function render(focus = false) {
  updateOverview();
  if (review && review.position === review.tasks.length) {
    const correct = review.tasks.filter(task => result(task.section, task.index) === 'correct').length;
    const summary = el('div', 'empty-state');
    const title = el('h2', '', 'Итоги повторения');
    title.tabIndex = -1;
    summary.append(title, el('p', '', `Исправлено ${correct} из ${review.tasks.length}.`),
      button('primary', 'Вернуться к варианту', endReview));
    $('exercise').replaceChildren(summary);
    if (focus) title.focus();
    return;
  }
  const {section, index} = current();
  renderExercise(section, index, focus);
}

function startReview() {
  const tasks = SECTION_KEYS.flatMap(section => QUIZ[state.variant][section]
    .map((_, index) => ({section, index})).filter(task => result(section, task.index) === 'incorrect'));
  if (!tasks.length) return;
  review = {tasks, position: 0, inputs: new Map(), attempted: new Set()};
  render(true);
}

function endReview() {
  review = null;
  render(true);
}

function openTaskList() {
  const selected = current();
  const list = $('list-content');
  list.replaceChildren();
  $('list-title').textContent = `Все задания · Вариант ${state.variant}`;
  for (const section of SECTION_KEYS) {
    list.append(el('h3', '', SECTIONS[section].label));
    const grid = el('div', 'task-grid');
    QUIZ[state.variant][section].forEach((_, index) => {
      const status = result(section, index);
      const item = button(status || '', String(index + 1), () => {
        $('task-list').close();
        goto(section, index);
      });
      const label = status === 'correct' ? 'верно' : status === 'incorrect' ? 'к повтору' : 'без оценки';
      item.setAttribute('aria-label', `${SECTIONS[section].label}, ${index + 1}, ${label}`);
      if (selected.section === section && selected.index === index) item.setAttribute('aria-current', 'true');
      grid.append(item);
    });
    list.append(grid);
  }
  $('task-list').showModal();
}

for (const variant of VARIANTS) {
  const navButton = button('variant', '', () => {
    review = null;
    state.variant = variant;
    save();
    render(false);
  });
  navButton.id = `variant-${variant}`;
  const tick = el('span', 'variant-complete', '✓');
  tick.setAttribute('aria-hidden', 'true');
  navButton.append(el('span', 'variant-index', variant), el('span', 'variant-label', `Вариант ${variant}`), tick);
  $('variants').append(navButton);
}
for (const section of SECTION_KEYS) {
  const navButton = button('section-button', SECTIONS[section].label, () =>
    goto(section, state.positions[`${state.variant}:${section}`] || 0, false));
  navButton.id = `section-${section}`;
  navButton.append(el('small'));
  $('sections').append(navButton);
}
$('previous').addEventListener('click', () => navigate(-1));
$('next').addEventListener('click', () => navigate(1));
$('review').addEventListener('click', startReview);
$('exit-review').addEventListener('click', endReview);
$('open-list').addEventListener('click', openTaskList);
$('open-theory').addEventListener('click', () => $('theory').showModal());
render();
