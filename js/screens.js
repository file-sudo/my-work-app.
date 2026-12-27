/* ================= РЕНДЕР ЭКРАНОВ ================= */

function renderSplash() {
  return `
    <div class="splash">
      <div class="splash-logo">★</div>
      <div class="splash-line w1"></div>
      <div class="splash-line w2"></div>
      <div class="splash-line w3"></div>
      <div class="dots"><span></span><span class="active"></span><span></span></div>
      <div class="waves">
        <svg viewBox="0 0 390 150" preserveAspectRatio="none">
          <path d="M0,90 C90,30 180,130 270,80 C330,50 370,70 390,60 L390,150 L0,150 Z" fill="var(--wave2)" opacity="0.55"/>
          <path d="M0,115 C80,65 170,150 260,105 C330,70 370,95 390,85 L390,150 L0,150 Z" fill="var(--wave1)"/>
        </svg>
      </div>
    </div>
  `;
}

function renderWorkspace() {
  const totalCats = state.categories.length;
  const totalObjs = state.categories.reduce((s,c)=>s+c.objects.length,0);
  const totalTasks = state.categories.reduce((s,c)=>s+countTasks(c),0);
  const activeTasks = state.categories.reduce((s,c)=>s+countActiveTasks(c),0);

  return `
    <div class="workspace">
      <div class="ws-title">Моя работа</div>
      <div class="grid">
        <div class="tile" data-tab="categories">
          <div class="tile-icon">📁</div>
          <div><div class="tile-name">Категории</div><div class="tile-sub">${totalCats} категорий</div></div>
        </div>
        <div class="tile" data-tab="workspace">
          <div class="tile-icon">🏠</div>
          <div><div class="tile-name">Объекты</div><div class="tile-sub">${totalObjs} объектов</div></div>
        </div>
        <div class="tile" data-tab="tasks">
          <div class="tile-icon">✅</div>
          <div><div class="tile-name">Задачи</div><div class="tile-sub">${totalTasks} задач</div></div>
        </div>
        <div class="tile" data-tab="deadlines">
          <div class="tile-icon">⏰</div>
          <div><div class="tile-name">Сроки</div><div class="tile-sub">ближайшие даты</div></div>
        </div>
        <div class="tile" data-tab="tasks">
          <div class="tile-icon">📊</div>
          <div><div class="tile-name">Аналитика</div><div class="tile-sub">скоро</div></div>
        </div>
        <div class="tile" data-tab="settings">
          <div class="tile-icon">⚙️</div>
          <div><div class="tile-name">Настройки</div><div class="tile-sub">тема и цвета</div></div>
        </div>
      </div>
      <div class="summary">
        <div class="summary-card" data-summary="deadlines">
          <div class="summary-ico">⏳</div>
          <div class="summary-main">
            <div class="summary-title">Ближайшие дедлайны</div>
            <div class="summary-sub">задачи со сроком на этой неделе</div>
          </div>
          <div class="summary-arrow">›</div>
        </div>
        <div class="summary-card" data-summary="tasks">
          <div class="summary-ico">🔥</div>
          <div class="summary-main">
            <div class="summary-title">Активные задачи</div>
            <div class="summary-sub">${activeTasks} активных</div>
          </div>
          <div class="summary-arrow">›</div>
        </div>
      </div>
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

function renderTasksAnalytics() {
  const total = state.categories.reduce((s,c)=>s+countTasks(c),0);
  const done = state.categories.reduce((s,c)=>s+c.objects.reduce((o,obj)=>o+obj.tasks.filter(t=>t.done).length,0),0);
  const active = total - done;
  const pct = total ? Math.round(done / total * 100) : 0;

  const rows = state.categories.map(cat => {
    const cTotal = countTasks(cat);
    const cDone = cat.objects.reduce((o,obj)=>o+obj.tasks.filter(t=>t.done).length,0);
    const cPct = cTotal ? Math.round(cDone / cTotal * 100) : 0;
    return `
      <div class="an-row">
        <div class="an-thumb"></div>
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
  // Собираем все задачи с датой
  const items = [];
  state.categories.forEach(cat => {
    cat.objects.forEach(obj => {
      obj.tasks.forEach(task => {
        if (task.date) {
          items.push({
            title: task.title,
            date: task.date,
            done: task.done,
            cat: cat.name,
            obj: obj.name
          });
        }
      });
    });
  });

  // Сортировка по дате
  items.sort((a,b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const activeItems = items.filter(i => !i.done);
  const rows = activeItems.slice(0, 20).map(item => `
    <div class="dash-row">
      <div class="dash-circle ${item.done ? 'done' : ''}"></div>
      <div class="dash-lines">
        <div class="dash-title">${esc(item.title)}</div>
        <div class="dash-sub">${esc(item.date)} · ${esc(item.cat)} / ${esc(item.obj)}</div>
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
          <div class="dash-sub">${activeItems.length} активных задач с датой</div>
        </div>
        <div class="dash-pill">${activeItems.length}</div>
      </div>
      ${rows || '<div class="empty">Нет задач с датами</div>'}
    </div>
  `;
}

function renderArchive() {
  // Собираем выполненные задачи
  const items = [];
  state.categories.forEach(cat => {
    cat.objects.forEach(obj => {
      obj.tasks.forEach(task => {
        if (task.done) {
          items.push({
            title: task.title,
            date: task.date || '',
            desc: task.desc || '',
            cat: cat.name,
            obj: obj.name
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
      <div class="panel"><div class="panel-icon">🎨</div><div class="panel-text">Тема и цвета</div></div>
      <div class="panel"><div class="panel-icon">🗂</div><div class="panel-text">Рабочие пространства</div></div>
    </div>
    <div class="settings-list">
      <div class="row"><div class="row-ico">🔔</div><div class="row-main"><div class="row-title">Обновления</div><div class="row-sub">Что нового</div></div><div class="row-arrow">›</div></div>
      <div class="row"><div class="row-ico">🐞</div><div class="row-main"><div class="row-title">Сообщение о баге</div><div class="row-sub">Рассказать о проблеме</div></div><div class="row-arrow">›</div></div>
      <div class="row"><div class="row-ico">✉️</div><div class="row-main"><div class="row-title">Отзыв</div><div class="row-sub">Поделиться мнением</div></div><div class="row-arrow">›</div></div>
      <div class="row" id="swipeRow">
        <div class="row-ico">👆</div>
        <div class="row-main"><div class="row-title">Навигация свайпом</div><div class="row-sub">Свайп влево/вправо</div></div>
        <div class="toggle ${settings.swipeNav ? 'on' : ''}" id="swipeToggle"></div>
      </div>
    </div>
  `;
}
