/* ================= ЛОГИКА ПРИЛОЖЕНИЯ ================= */

let view = { level: 'splash', categoryId: null, objectId: null };
let currentTab = 'workspace'; // workspace | tasks | deadlines | archive | settings
const tabsOrder = ['workspace', 'tasks', 'deadlines', 'archive', 'settings'];

const appContent = document.getElementById('app-content');
const appHeader = document.getElementById('app-header');

/* ---------- Роутер ---------- */
function render() {
  const header = getHeader();
  appHeader.innerHTML = header;
  bindHeader();

  let content = '';
  if (view.level === 'splash') content = renderSplash();
  else if (currentTab === 'workspace') {
    if (view.level === 'categories') content = renderCategories();
    else content = renderWorkspace();
  }
  else if (currentTab === 'tasks') content = renderTasksAnalytics();
  else if (currentTab === 'deadlines') content = renderDeadlines();
  else if (currentTab === 'archive') content = renderArchive();
  else if (currentTab === 'settings') content = renderSettings();

  appContent.innerHTML = content;
  bindContent();
}

function getHeader() {
  if (view.level === 'splash') return '';
  const titleMap = {
    workspace: 'Моя работа',
    tasks: 'Задачи',
    deadlines: 'Дедлайны',
    archive: 'Архив',
    settings: 'Настройки'
  };
  return `
    <div class="topbar">
      ${view.level !== 'workspace' ? '<button class="icon-btn" id="btnBack">←</button>' : ''}
      <div class="topbar-title">${titleMap[currentTab] || 'Моя работа'}</div>
    </div>
  `;
}

function bindHeader() {
  const back = document.getElementById('btnBack');
  if (back) back.onclick = goBack;
}

function bindContent() {
  // Кнопка добавления категории (заглушка)
  const btnCat = document.getElementById('btnAddCat');
  if (btnCat) btnCat.onclick = () => {
    const name = prompt('Название категории:');
    if (!name) return;
    state.categories.push({ id: uid(), name, objects: [] });
    saveState();
    render();
  };

  // Тумблер свайпов в настройках
  const swipeRow = document.getElementById('swipeRow');
  if (swipeRow) swipeRow.onclick = () => {
    settings.swipeNav = !settings.swipeNav;
    saveSettings();
    render();
  };

  // Клики по карточкам категорий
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
      // пока просто ничего не делаем при обычном клике (можно добавить переход внутрь)
    };
  });
}

/* ---------- Навигация ---------- */
function goBack() {
  if (view.level === 'categories') {
    view.level = 'workspace';
  } else if (view.level !== 'workspace') {
    view.level = 'workspace';
  }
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
    if (dx < 0) switchTab(1);  // свайп влево — следующая зона
    else switchTab(-1);        // свайп вправо — предыдущая
  }
}, { passive: true });

/* ---------- Старт ---------- */
function init() {
  // Применяем тему/акцент из настроек
  document.body.classList.toggle('light', settings.theme === 'light');
  document.documentElement.style.setProperty('--accent', settings.accent);

  // Splash на 1.5 секунды, потом рабочее пространство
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



