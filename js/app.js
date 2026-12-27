/* ================= ЛОГИКА ПРИЛОЖЕНИЯ ================= */

let view = { level: 'splash', categoryId: null, objectId: null };
let currentTab = 'workspace';
const tabsOrder = ['workspace', 'tasks', 'deadlines', 'archive', 'settings'];

const appContent = document.getElementById('app-content');
const appHeader = document.getElementById('app-header');

/* ---------- Рендер ---------- */
function render() {
  appHeader.innerHTML = getHeader();
  bindHeader();

  let content = '';
  if (view.level === 'splash') {
    content = renderSplash();
  } else if (currentTab === 'workspace') {
    if (view.level === 'categories') content = renderCategories();
    else content = renderWorkspace();
  } else if (currentTab === 'tasks') {
    content = renderTasksAnalytics();
  } else if (currentTab === 'deadlines') {
    content = renderDeadlines();
  } else if (currentTab === 'archive') {
    content = renderArchive();
  } else if (currentTab === 'settings') {
    content = renderSettings();
  }

  appContent.innerHTML = content;
  bindContent();
}

/* ---------- Шапка ---------- */
function getHeader() {
  if (view.level === 'splash') return '';

  const titleMap = {
    workspace: 'Моя работа',
    tasks: 'Задачи',
    deadlines: 'Дедлайны',
    archive: 'Архив',
    settings: 'Настройки'
  };

  const showBack = view.level === 'categories';
  const title = view.level === 'categories' ? 'Мои категории' : (titleMap[currentTab] || 'Моя работа');

  return `
    <div class="topbar">
      ${showBack ? '<button class="icon-btn" id="btnBack">←</button>' : ''}
      <div class="topbar-title">${title}</div>
    </div>
  `;
}

function bindHeader() {
  const back = document.getElementById('btnBack');
  if (back) back.onclick = goBack;
}

/* ---------- Привязка обработчиков к контенту ---------- */
function bindContent() {
  // Кнопка добавления категории
  const btnCat = document.getElementById('btnAddCat');
  if (btnCat) btnCat.onclick = (e) => {
    e.stopPropagation();
    const name = prompt('Название категории:');
    if (!name) return;
    state.categories.push({ id: uid(), name, objects: [] });
    saveState();
    render();
  };

  // Тумблер свайпов
  const swipeRow = document.getElementById('swipeRow');
  if (swipeRow) swipeRow.onclick = () => {
    settings.swipeNav = !settings.swipeNav;
    saveSettings();
    render();
  };

  // Плитки рабочего пространства
  document.querySelectorAll('[data-tab]').forEach(el => {
    el.onclick = () => {
      const tab = el.getAttribute('data-tab');
      if (tab === 'categories') {
        view.level = 'categories';
        currentTab = 'workspace';
      } else {
        view.level = 'workspace';
        currentTab = tab;
      }
      render();
    };
  });

  // Сводные карточки
  document.querySelectorAll('[data-summary]').forEach(el => {
    el.onclick = () => {
      const tab = el.getAttribute('data-summary');
      currentTab = tab;
      view.level = 'workspace';
      render();
    };
  });

  // Клики по карточкам категорий (пока только редактирование/удаление)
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
      // Переход внутрь категории — Этап 2 (пока заглушка)
    };
  });
}

/* ---------- Навигация ---------- */
function goBack() {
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
  if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 60) {
    if (dx < 0) switchTab(1);
    else switchTab(-1);
  }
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
