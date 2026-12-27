/* ================= ЛОГИКА ПРИЛОЖЕНИЯ ================= */
/* Версия sw.js: my-work-v15 */

let view = { level: 'splash', categoryId: null, objectId: null };
let currentTab = 'workspace';

// «Настройки» исключены из свайп-навигации — вход только вручную
const tabsOrder = ['workspace', 'activeTasks', 'deadlines', 'archive', 'analytics'];

const appContent = document.getElementById('app-content');
const appHeader = document.getElementById('app-header');

/* ---------- Рендер ---------- */
function render() {
  appHeader.innerHTML = getHeader() + renderCrumbs();
  bindHeader();

  let content = '';
  if (view.level === 'splash') {
    content = renderSplash();
  } else if (view.level === 'categories') {
    content = renderCategories();
  } else if (view.level === 'objects') {
    content = renderObjects();
  } else if (view.level === 'tasks') {
    content = renderTasksList();
  } else if (currentTab === 'workspace') {
    content = renderWorkspace();
  } else if (currentTab === 'activeTasks') {
    content = renderActiveTasks();
  } else if (currentTab === 'analytics') {
    content = renderTasksAnalytics();
  } else if (currentTab === 'deadlines') {
    content = renderDeadlines();
  } else if (currentTab === 'archive') {
    content = renderArchive();
  } else if (currentTab === 'settings') {
    if (view.level === 'theme') {
      content = renderThemeSettings();
    } else {
      content = renderSettings();
    }
  }

  appContent.innerHTML = content;
  bindContent();
}

/* ---------- Шапка ---------- */
function getHeader() {
  if (view.level === 'splash') return '';

  const titleMap = {
    workspace: 'Моя работа',
    activeTasks: 'Задачи',
    analytics: 'Аналитика',
    deadlines: 'Дедлайны',
    archive: 'Архив',
    settings: 'Настройки'
  };

  let title = titleMap[currentTab] || 'Моя работа';
  let showBack = false;

  if (view.level === 'categories') { title = 'Мои категории'; showBack = true; }
  else if (view.level === 'objects') {
    title = getCategory(view.categoryId)?.name || '';
    showBack = true;
  }
  else if (view.level === 'tasks') {
    title = getObject(view.categoryId, view.objectId)?.name || '';
    showBack = true;
  }
  else if (view.level === 'theme') {
    title = 'Тема и цвета';
    showBack = true;
  }
  else if (currentTab !== 'workspace') { showBack = true; }

  const showBackButton = showBack && !settings.swipeNav;

  return `
    <div class="topbar">
      ${showBackButton ? '<button class="icon-btn" id="btnBack">←</button>' : ''}
      <div class="topbar-title">${title}</div>
    </div>
  `;
}

function bindHeader() {
  const back = document.getElementById('btnBack');
  if (back) back.onclick = goBack;

  // Клики по хлебным крошкам
  document.querySelectorAll('[data-crumb]').forEach(el => {
    el.onclick = () => {
      const action = el.getAttribute('data-crumb');
      if (action === 'home') {
        view = { level: 'workspace', categoryId: null, objectId: null };
        currentTab = 'workspace';
      } else if (action === 'categories') {
        view = { level: 'categories', categoryId: null, objectId: null };
        currentTab = 'workspace';
      } else if (action === 'objects') {
        view = { level: 'objects', categoryId: view.categoryId, objectId: null };
        currentTab = 'workspace';
      } else if (action === 'tasks') {
        view = { level: 'tasks', categoryId: view.categoryId, objectId: view.objectId };
        currentTab = 'workspace';
      } else if (action === 'settings') {
        view = { level: 'workspace', categoryId: null, objectId: null };
        currentTab = 'settings';
      } else if (action === 'theme') {
        view = { level: 'theme', categoryId: null, objectId: null };
        currentTab = 'settings';
      } else {
        view = { level: 'workspace', categoryId: null, objectId: null };
        currentTab = action;
      }
      render();
    };
  });
}

/* ---------- Привязка обработчиков ---------- */
function bindContent() {
  const btnCat = document.getElementById('btnAddCat');
  if (btnCat) btnCat.onclick = (e) => {
    e.stopPropagation();
    const name = prompt('Название категории:');
    if (!name) return;
    state.categories.push({ id: uid(), name, objects: [] });
    saveState(); render();
  };

  const btnObj = document.getElementById('btnAddObj');
  if (btnObj) btnObj.onclick = (e) => {
    e.stopPropagation();
    const name = prompt('Название объекта:');
    if (!name) return;
    const cat = getCategory(view.categoryId);
    if (cat) {
      cat.objects.push({ id: uid(), name, tasks: [] });
      saveState(); render();
    }
  };

  const btnTask = document.getElementById('btnAddTask');
  if (btnTask) btnTask.onclick = (e) => {
    e.stopPropagation();
    const title = prompt('Название задачи:');
    if (!title) return;
    const date = prompt('Дата (ГГГГ-ММ-ДД):') || '';
    const desc = prompt('Описание:') || '';
    const obj = getObject(view.categoryId, view.objectId);
    if (obj) {
      obj.tasks.push({ id: uid(), title, date, desc, done: false });
      saveState(); render();
    }
  };

  // Тумблер свайпов
  const swipeRow = document.getElementById('swipeRow');
  if (swipeRow) swipeRow.onclick = () => {
    settings.swipeNav = !settings.swipeNav;
    saveSettings(); render();
  };

  // Переход в «Тема и цвета»
  document.querySelectorAll('[data-settings-tab]').forEach(el => {
    el.onclick = () => {
      const tab = el.getAttribute('data-settings-tab');
      if (tab === 'theme') {
        view.level = 'theme';
        currentTab = 'settings';
        render();
      }
    };
  });

  // Тумблер темы
  const themeRow = document.getElementById('themeRow');
  if (themeRow) themeRow.onclick = () => {
    settings.theme = settings.theme === 'light' ? 'dark' : 'light';
    saveSettings();
    document.body.classList.toggle('light', settings.theme === 'light');
    render();
  };

  // Палитра акцента
  document.querySelectorAll('[data-accent]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      settings.accent = btn.getAttribute('data-accent');
      saveSettings();
      document.documentElement.style.setProperty('--accent', settings.accent);
      render();
    };
  });

  // Экспорт JSON
  const exportRow = document.getElementById('exportRow');
  if (exportRow) exportRow.onclick = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-work-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Импорт JSON
  const importRow = document.getElementById('importRow');
  if (importRow) importRow.onclick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data && data.categories) {
            state = data;
            saveState();
            render();
            alert('Данные успешно импортированы');
          } else {
            alert('Некорректный файл');
          }
        } catch (err) {
          alert('Ошибка чтения файла');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  document.querySelectorAll('[data-tab]').forEach(el => {
    el.onclick = () => {
      const tab = el.getAttribute('data-tab');
      if (tab === 'categories') {
        view.level = 'categories';
        view.categoryId = null;
        view.objectId = null;
        currentTab = 'workspace';
      } else if (tab === 'settings') {
        view.level = 'workspace';
        currentTab = 'settings';
      } else {
        view.level = 'workspace';
        currentTab = tab;
      }
      render();
    };
  });

  document.querySelectorAll('[data-summary]').forEach(el => {
    el.onclick = () => {
      const tab = el.getAttribute('data-summary');
      currentTab = tab;
      view.level = 'workspace';
      render();
    };
  });

  document.querySelectorAll('[data-cat]').forEach(card => {
    card.onclick = (e) => {
      const id = card.getAttribute('data-cat');
      if (e.target.closest('[data-edit]')) {
        const cat = getCategory(id);
        const name = prompt('Новое название:', cat.name);
        if (name) { cat.name = name; saveState(); render(); }
        return;
      }
      if (e.target.closest('[data-del]')) {
        if (confirm('Удалить категорию?')) {
          state.categories = state.categories.filter(c => c.id !== id);
          saveState(); render();
        }
        return;
      }
      view.level = 'objects';
      view.categoryId = id;
      view.objectId = null;
      render();
    };
  });

  document.querySelectorAll('[data-obj]').forEach(card => {
    card.onclick = (e) => {
      const id = card.getAttribute('data-obj');
      const cat = getCategory(view.categoryId);
      if (!cat) return;

      if (e.target.closest('[data-edit]')) {
        const obj = cat.objects.find(o => o.id === id);
        const name = prompt('Новое название:', obj.name);
        if (name) { obj.name = name; saveState(); render(); }
        return;
      }
      if (e.target.closest('[data-del]')) {
        if (confirm('Удалить объект?')) {
          cat.objects = cat.objects.filter(o => o.id !== id);
          saveState(); render();
        }
        return;
      }
      view.level = 'tasks';
      view.objectId = id;
      render();
    };
  });

  document.querySelectorAll('[data-task]').forEach(card => {
    card.onclick = (e) => {
      const id = card.getAttribute('data-task');
      const obj = getObject(view.categoryId, view.objectId);
      if (!obj) return;
      const task = obj.tasks.find(t => t.id === id);
      if (!task) return;

      if (e.target.closest('[data-toggle]')) {
        task.done = !task.done;
        saveState(); render();
        return;
      }
      if (e.target.closest('[data-edit]')) {
        const title = prompt('Название:', task.title);
        if (title) {
          const date = prompt('Дата:', task.date) || '';
          const desc = prompt('Описание:', task.desc) || '';
          task.title = title; task.date = date; task.desc = desc;
          saveState(); render();
        }
        return;
      }
      if (e.target.closest('[data-del]')) {
        if (confirm('Удалить задачу?')) {
          obj.tasks = obj.tasks.filter(t => t.id !== id);
          saveState(); render();
        }
        return;
      }
    };
  });
}

/* ---------- Навигация ---------- */
function goBack() {
  if (view.level === 'theme') {
    view.level = 'workspace';
    render();
    return;
  }
  if (view.level === 'tasks') {
    view.level = 'objects';
    view.objectId = null;
    render();
    return;
  }
  if (view.level === 'objects') {
    view.level = 'categories';
    view.categoryId = null;
    render();
    return;
  }
  if (view.level === 'categories') {
    view.level = 'workspace';
    render();
    return;
  }
  currentTab = 'workspace';
  view.level = 'workspace';
  render();
}

function switchTab(direction) {
  const idx = tabsOrder.indexOf(currentTab);
  let next = idx + direction;
  if (next < 0) next = tabsOrder.length - 1;
  if (next >= tabsOrder.length) next = 0;
  currentTab = tabsOrder[next];
  view.level = 'workspace';
  render();
}

/* ---------- Свайпы ---------- */
let touchStartX = 0, touchStartY = 0, touchActive = false;

window.addEventListener('touchstart', (e) => {
  if (!settings.swipeNav) return;
  if (e.touches.length !== 1) return;
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
  touchActive = true;
}, { passive: true });

window.addEventListener('touchend', (e) => {
  if (!touchActive) return;
  touchActive = false;
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;

  if (Math.abs(dx) < Math.abs(dy) || Math.abs(dx) < 60) return;

  if (view.level !== 'workspace' && view.level !== 'splash') {
    if (dx < 0) goBack();
    return;
  }

  if (dx < 0) switchTab(1);
  else switchTab(-1);
}, { passive: true });

/* ---------- Старт ---------- */
function init() {
  document.body.classList.toggle('light', settings.theme === 'light');
  document.documentElement.style.setProperty('--accent', settings.accent);

  view = { level: 'splash', categoryId: null, objectId: null };
  render();

  setTimeout(() => {
    view.level = 'workspace';
    currentTab = 'workspace';
    render();
  }, 1500);
}

init();

/* ---------- Регистрация Service Worker ---------- */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(console.warn);
  });
}
