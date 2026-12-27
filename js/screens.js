/* ================= РЕНДЕР ЭКРАНОВ ================= */
/* Версия sw.js: my-work-v22 */

function renderSplash() {
  return `
    <div class="splash">
      <div class="splash-expand"></div>
      <div class="splash-cat">
        <img src="${getCatIcon()}" alt="Логотип" class="splash-logo-img">
      </div>
    </div>
  `;
}

function renderCrumbs() {
  if (view.level === 'splash' || view.level === 'workspace') return '';

  const parts = [{ label: 'Главная', action: 'home' }];

  if (view.level === 'categories') {
    parts.push({ label: 'Категории', action: 'categories', current: true });
  } else if (view.level === 'objects') {
    const cat = getCategory(view.categoryId);
    parts.push({ label: 'Категории', action: 'categories' });
    parts.push({ label: cat ? cat.name : '…', action: 'objects', current: true });
  } else if (view.level === 'allObjects') {
    parts.push({ label: 'Объекты', action: 'allObjects', current: true });
  } else if (view.level === 'tasks') {
    const cat = getCategory(view.categoryId);
    const obj = getObject(view.categoryId, view.objectId);
    parts.push({ label: 'Категории', action: 'categories' });
    parts.push({ label: cat ? cat.name : '…', action: 'objects' });
    parts.push({ label: obj ? obj.name : '…', action: 'tasks', current: true });
  } else if (view.level === 'theme') {
    parts.push({ label: 'Настройки', action: 'settings' });
    parts.push({ label: 'Тема и цвета', action: 'theme', current: true });
  } else if (view.level === 'placeholder') {
    parts.push({ label: 'Настройки', action: 'settings' });
    parts.push({ label: view.placeholderTitle || '…', action: 'placeholder', current: true });
  } else {
    const tabTitles = {
      activeTasks: 'Задачи',
      analytics: 'Аналитика',
      deadlines: 'Дедлайны',
      archive: 'Архив',
      settings: 'Настройки'
    };
    parts.push({ label: tabTitles[currentTab] || '', action: currentTab, current: true });
  }

  const html = parts.map((p, i) => {
    const sep = i > 0 ? '<span class="crumb-sep">›</span>' : '';
    const cls = 'crumb' + (p.current ? ' current' : '');
    return `${sep}<button class="${cls}" data-crumb="${p.action}">${esc(p.label)}</button>`;
  }).join('');

  return `<div class="crumbs">${html}</div>`;
}

function renderWorkspace() {
  const totalCats = state.categories.length;
  const totalObjs = state.categories.reduce((s,c)=>s+c.objects.length,0);
  const totalTasks = state.categories.reduce((s,c)=>s+countTasks(c),0);
  const activeTasks = state.categories.reduce((s,c)=>s+countActiveTasks(c),0);
  const catIcon = getCatIcon();

  return `
    <div class="workspace">
      <div class="ws-title">Моя работа</div>
      <div class="grid">
        <div class="tile" data-tab="categories">
          <div class="tile-icon"><img src="${catIcon}" alt=""></div>
          <div><div class="tile-name">Категории</div><div class="tile-sub">${totalCats} категорий</div></div>
        </div>
        <div class="tile" data-tab="objects">
          <div class="tile-icon"><img src="${catIcon}" alt=""></div>
          <div><div class="tile-name">Объекты</div><div class="tile-sub">${totalObjs} объектов</div></div>
        </div>
        <div class="tile" data-tab="activeTasks">
          <div class="tile-icon"><img src="${catIcon}" alt=""></div>
          <div><div class="tile-name">Задачи</div><div class="tile-sub">${activeTasks} активных</div></div>
        </div>
        <div class="tile" data-tab="deadlines">
          <div class="tile-icon"><img src="${catIcon}" alt=""></div>
          <div><div class="tile-name">Сроки</div><div class="tile-sub">ближайшие даты</div></div>
        </div>
        <div class="tile" data-tab="analytics">
          <div class="tile-icon"><img src="${catIcon}" alt=""></div>
          <div><div class="tile-name">Аналитика</div><div class="tile-sub">${totalTasks} задач</div></div>
        </div>
        <div class="tile" data-tab="settings">
          <div class="tile-icon"><img src="${catIcon}" alt=""></div>
          <div><div class="tile-name">Настройки</div><div class="tile-sub">тема и цвета</div></div>
        </div>
      </div>
    </div>
  `;
}

function renderAllObjects() {
  const items = [];
  state.categories.forEach(cat => {
    cat.objects.forEach(obj => {
      items.push({
        catId: cat.id, objId: obj.id, name: obj.name, catName: cat.name,
        tasks: obj.tasks.length, active: obj.tasks.filter(t=>!t.done).length
      });
    });
  });

  const rows = items.map(item => `
    <div class="card" data-all-obj="${item.catId}:${item.objId}">
      <div class="card-main">
        <div class="card-title">${esc(item.name)}</div>
        <div class="card-sub">${esc(item.catName)} · ${item.tasks} задач · ${item.active} активных</div>
      </div>
    </div>
  `).join('');

  return `
    <div class="list-wrap">
      ${rows || '<div class="empty">Нет объектов</div>'}
    </div>
  `;
}

function renderCategories() {
  const cats = state.categories.map(cat => `
    <div class="card" data-cat="${cat.id}">
      <div class="card-main">
        <div class="card-title">${esc(cat.name)}</div>
        <div class="card-sub">${cat.objects.length} объектов · ${countTasks(cat)} задач</div>
      </div>
      <div class="actions">
        <button class="act" data-edit>✎</button>
        <button class="act del" data-del>🗑</button>
      </div>
    </div>
  `).join('');
  return `
    <div class="list-wrap">
      ${cats || '<div class="empty">Нет категорий</div>'}
      <button class="list-btn" id="btnAddCat">Добавить категорию</button>
    </div>
  `;
}

function renderObjects() {
  const cat = getCategory(view.categoryId);
  if (!cat) return '<div class="empty">Категория не найдена</div>';

  const objs = cat.objects.map(obj => `
    <div class="card" data-obj="${obj.id}">
      <div class="card-main">
        <div class="card-title">${esc(obj.name)}</div>
        <div class="card-sub">${obj.tasks.length} задач · ${obj.tasks.filter(t=>!t.done).length} активных</div>
      </div>
      <div class="actions">
        <button class="act" data-edit>✎</button>
        <button class="act del" data-del>🗑</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="list-wrap">
      ${objs || '<div class="empty">Нет объектов</div>'}
      <button class="list-btn" id="btnAddObj">Добавить объект</button>
    </div>
  `;
}

function renderTasksList() {
  const obj = getObject(view.categoryId, view.objectId);
  if (!obj) return '<div class="empty">Объект не найден</div>';

  const tasks = obj.tasks.map(task => `
    <div class="card" data-task="${task.id}">
      <div class="checkbox ${task.done ? 'done' : ''}" data-toggle>${task.done ? '✓' : ''}</div>
      <div class="card-main">
        <div class="card-title task-title ${task.done ? 'done' : ''}">${esc(task.title)}</div>
        <div class="card-sub">${esc(task.date || '')}${task.desc ? ' · ' + esc(task.desc) : ''}</div>
      </div>
      <div class="actions">
        <button class="act" data-edit>✎</button>
        <button class="act del" data-del>🗑</button>
      </div>
    </div>
  `).join('');

  return `
    <div class="list-wrap">
      ${tasks || '<div class="empty">Нет задач</div>'}
      <button class="list-btn" id="btnAddTask">Добавить задачу</button>
    </div>
  `;
}

function renderActiveTasks() {
  const items = [];
  state.categories.forEach(cat => {
    cat.objects.forEach(obj => {
      obj.tasks.forEach(task => {
        if (!task.done) {
          items.push({
            title: task.title, date: task.date || '',
            desc: task.desc || '', cat: cat.name, obj: obj.name
          });
        }
      });
    });
  });

  const rows = items.map(item => `
    <div class="card">
      <div class="card-main">
        <div class="card-title">${esc(item.title)}</div>
        <div class="card-sub">${esc(item.date || 'без даты')} · ${esc(item.cat)} / ${esc(item.obj)}</div>
      </div>
    </div>
  `).join('');

  return `
    <div class="list-wrap">
      ${rows || '<div class="empty">Активных задач нет</div>'}
    </div>
  `;
}

function renderTasksAnalytics() {
  const total = state.categories.reduce((s,c)=>s+countTasks(c),0);
  const done = state.categories.reduce((s,c)=>s+c.objects.reduce((o,obj)=>o+obj.tasks.filter(t=>t.done).length,0),0);
  const active = total - done;
  const pct = total ? Math.round(done / total * 100) : 0;
  const catIcon = getCatIcon();

  const rows = state.categories.map(cat => {
    const cTotal = countTasks(cat);
    const cDone = cat.objects.reduce((o,obj)=>o+obj.tasks.filter(t=>t.done).length,0);
    const cPct = cTotal ? Math.round(cDone / cTotal * 100) : 0;
    return `
      <div class="an-row">
        <div class="an-thumb"><img src="${catIcon}" alt=""></div>
        <div class="an-lines">
          <div class="an-line-title">${esc(cat.name)}</div>
          <div class="line w80"></div>
          <div class="line w55"></div>
        </div>
        <div class="an-pill">${cPct}%</div>
      </div>
    `;
  }).join('');

  return `
    <div class="an-wrap">
      <div class="ring" style="background: conic-gradient(var(--accent) 0 ${pct}%, var(--card2) ${pct}% 100%)">
        <div class="ring-inner">
          <div class="ring-pct">${pct}%</div>
          <div class="ring-lbl">выполнено</div>
        </div>
      </div>
      <div class="an-stats">
        <div class="stat"><div class="stat-num">${total}</div><div class="stat-lbl">Всего задач</div></div>
        <div class="stat"><div class="stat-num">${done}</div><div class="stat-lbl">Выполнено</div></div>
        <div class="stat"><div class="stat-num">${active}</div><div class="stat-lbl">Осталось</div></div>
      </div>
      <div class="an-section-title">По категориям</div>
      ${rows || '<div class="empty">Нет данных</div>'}
    </div>
  `;
}

function renderDeadlines() {
  const items = [];
  state.categories.forEach(cat => {
    cat.objects.forEach(obj => {
      obj.tasks.forEach(task => {
        if (task.date && !task.done) {
          items.push({ title: task.title, date: task.date, cat: cat.name, obj: obj.name });
        }
      });
    });
  });

  items.sort((a,b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const rows = items.slice(0, 20).map(item => `
    <div class="dash-row">
      <div class="dash-circle"></div>
      <div class="dash-lines">
        <div class="dash-title">${esc(item.title)}</div>
        <div class="dash-sub">${esc(item.cat)} / ${esc(item.obj)}</div>
      </div>
      <div class="dash-pill">${esc(item.date)}</div>
    </div>
  `).join('');

  return `
    <div class="dash-wrap">
      <div class="dash-card">
        <div class="dash-block"></div>
        <div class="dash-lines">
          <div class="dash-title">Ближайшие сроки</div>
          <div class="dash-sub">${items.length} активных задач с датой</div>
        </div>
        <div class="dash-pill">${items.length}</div>
      </div>
      ${rows || '<div class="empty">Нет задач с датами</div>'}
    </div>
  `;
}

function renderArchive() {
  const items = [];
  state.categories.forEach(cat => {
    cat.objects.forEach(obj => {
      obj.tasks.forEach(task => {
        if (task.done) {
          items.push({
            title: task.title, date: task.date || '',
            desc: task.desc || '', cat: cat.name, obj: obj.name
          });
        }
      });
    });
  });

  const cards = items.map(item => `
    <div class="arch-card">
      <div class="arch-icon">✅</div>
      <div class="arch-lines">
        <div class="arch-title">${esc(item.title)}</div>
        <div class="arch-line w80"></div>
        <div class="arch-line w55"></div>
      </div>
      <div class="arch-date">${esc(item.date)}</div>
    </div>
  `).join('');

  return `
    <div class="archive-grid">
      ${cards || '<div class="empty">Пока ничего не выполнено</div>'}
    </div>
    <div class="arch-footer">Всего в архиве: ${items.length} задач</div>
  `;
}

function renderSettings() {
  return `
    <div class="settings-panels">
      <div class="panel" data-settings-tab="theme">
        <div class="panel-icon">🎨</div>
        <div class="panel-text">Тема и цвета</div>
        <div class="row-arrow">›</div>
      </div>
    </div>

    <div class="settings-list">
      <div class="row" data-placeholder="updates">
        <div class="row-ico">🔔</div>
        <div class="row-main"><div class="row-title">Обновления</div><div class="row-sub">Что нового</div></div>
        <div class="row-arrow">›</div>
      </div>
      <div class="row" data-placeholder="bug">
        <div class="row-ico">🐞</div>
        <div class="row-main"><div class="row-title">Сообщение о баге</div><div class="row-sub">Рассказать о проблеме</div></div>
        <div class="row-arrow">›</div>
      </div>
      <div class="row" data-placeholder="feedback">
        <div class="row-ico">✉️</div>
        <div class="row-main"><div class="row-title">Отзыв</div><div class="row-sub">Поделиться мнением</div></div>
        <div class="row-arrow">›</div>
      </div>

      <div class="row" id="exportRow">
        <div class="row-ico">📤</div>
        <div class="row-main"><div class="row-title">Экспорт JSON</div><div class="row-sub">Сохранить копию данных</div></div>
        <div class="row-arrow">›</div>
      </div>
      <div class="row" id="importRow">
        <div class="row-ico">📥</div>
        <div class="row-main"><div class="row-title">Импорт JSON</div><div class="row-sub">Загрузить из файла</div></div>
        <div class="row-arrow">›</div>
      </div>
    </div>
  `;
}

function renderThemeSettings() {
  const themeIsDark = settings.theme !== 'light';

  const accentDots = ACCENT_COLORS.map(c => `
    <button class="color-dot ${settings.accent === c.value ? 'active' : ''}"
            data-accent="${c.value}" title="${c.name}"
            style="background:${c.value}"></button>
  `).join('');

  const blockDots = BLOCK_COLORS.map(c => `
    <button class="color-dot ${settings.blockColor === c.value ? 'active' : ''}"
            data-block-color="${c.value}" title="${c.name}"
            style="background:${c.value}"></button>
  `).join('');

  const iconDots = ICON_COLORS.map(c => `
    <button class="color-dot ${settings.iconColor === c.value ? 'active' : ''}"
            data-icon-color="${c.value}" title="${c.name}"
            style="background:${c.value}"></button>
  `).join('');

  return `
    <div class="settings-list" style="padding-top:8px;">
      <div class="row" id="themeRow">
        <div class="row-ico">🌙</div>
        <div class="row-main">
          <div class="row-title">Тёмная тема</div>
          <div class="row-sub">${themeIsDark ? 'Включена' : 'Выключена (светлая)'}</div>
        </div>
        <div class="toggle ${themeIsDark ? 'on' : ''}"></div>
      </div>

      <div class="row" style="flex-direction:column; align-items:flex-start; gap:12px;">
        <div class="row-ico">🎯</div>
        <div class="row-main">
          <div class="row-title">Цвет акцента</div>
          <div class="row-sub">Кнопки, кольцо, плашки</div>
        </div>
        <div class="color-palette">${accentDots}</div>
      </div>

      <div class="row" style="flex-direction:column; align-items:flex-start; gap:12px;">
        <div class="row-ico">🧱</div>
        <div class="row-main">
          <div class="row-title">Цвет панелей</div>
          <div class="row-sub">Плитки, архив, миниатюры</div>
        </div>
        <div class="color-palette">${blockDots}</div>
      </div>

      <div class="row" style="flex-direction:column; align-items:flex-start; gap:12px;">
        <div class="row-ico">🐱</div>
        <div class="row-main">
          <div class="row-title">Цвет иконки</div>
          <div class="row-sub">Иконка приложения, splash, плитки</div>
        </div>
        <div class="icon-preview"><img id="iconPreview" src="${getCatIcon()}" alt="Иконка"></div>
        <div class="color-palette">${iconDots}</div>
      </div>
    </div>
  `;
}

function renderPlaceholder() {
  const title = esc(view.placeholderTitle || 'Скоро');
  return `
    <div class="list-wrap">
      <div class="empty">Раздел «${title}» в разработке.</div>
      <div class="placeholder-note">Эта заглушка временная. Функция появится в одном из следующих обновлений.</div>
    </div>
  `;
}
