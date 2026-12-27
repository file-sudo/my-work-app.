/* ================= ХРАНИЛИЩЕ ДАННЫХ ================= */
const STORAGE_KEY = 'my_work_app_v1';

/* Утилита: уникальный ID */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/* Утилита: экранирование HTML */
function esc(s) {
  return String(s || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[m]));
}

/* Начальные демо-данные */
function seedData() {
  const mkTask = (title, date, desc) => ({ id: uid(), title, date, desc, done: false });
  const mkObj = (name) => ({ id: uid(), name, tasks: [] });
  const mkCat = (name) => ({ id: uid(), name, objects: [] });

  const cats = [mkCat('МТК'), mkCat('Мастерская'), mkCat('Сараи')];

  cats[0].objects = [mkObj('Сарай №1'), mkObj('Сарай №2'), mkObj('Сарай №3')];
  cats[0].objects[0].tasks = [
    mkTask('Освещение', '2026-12-30', 'Замена устаревших ламп на новые светильники'),
    mkTask('Ворота', '2026-11-15', 'Смазка петель и проверка замка'),
    mkTask('Пол', '2026-10-01', 'Заделать трещины в бетоне')
  ];
  cats[0].objects[1].tasks = [
    mkTask('Крыша', '2026-09-20', 'Осмотр кровли после дождей'),
    mkTask('Стены', '2026-08-10', 'Покраска фасада'),
    mkTask('Инструмент', '2026-07-05', 'Разложить по стеллажам')
  ];
  cats[0].objects[2].tasks = [
    mkTask('Электрика', '2026-06-12', 'Заменить автомат'),
    mkTask('Окна', '2026-05-18', 'Помыть и утеплить'),
    mkTask('Двери', '2026-04-22', 'Отрегулировать доводчик')
  ];

  cats[1].objects = [mkObj('Верстак №1'), mkObj('Верстак №2'), mkObj('Шкаф с инструментом')];
  cats[1].objects.forEach((o, i) => {
    o.tasks = [
      mkTask('Уборка', '2026-12-0' + (i + 1), 'Убрать рабочее место'),
      mkTask('Смазка', '2026-11-1' + (i + 1), 'Смазать механизмы'),
      mkTask('Проверка', '2026-10-1' + (i + 1), 'Проверить исправность')
    ];
  });

  cats[2].objects = [mkObj('Сарай А'), mkObj('Сарай Б'), mkObj('Сарай В')];
  cats[2].objects.forEach((o, i) => {
    o.tasks = [
      mkTask('Кровля', '2026-12-2' + (i + 1), 'Проверить протечки'),
      mkTask('Стены', '2026-11-2' + (i + 1), 'Осмотреть трещины'),
      mkTask('Ворота', '2026-10-2' + (i + 1), 'Проверить петли')
    ];
  });

  return { categories: cats };
}

/* Загрузка состояния */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.categories) return d;
    }
  } catch (e) {
    console.warn('Ошибка загрузки данных:', e);
  }
  return seedData();
}

/* Глобальное состояние */
let state = loadState();

/* Сохранение */
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Ошибка сохранения:', e);
  }
}

/* ---- Хелперы ---- */
function getCategory(id) {
  return state.categories.find(c => c.id === id);
}

function getObject(catId, objId) {
  const c = getCategory(catId);
  return c ? c.objects.find(o => o.id === objId) : null;
}

function countTasks(cat) {
  return cat.objects.reduce((sum, o) => sum + o.tasks.length, 0);
}

function countActiveTasks(cat) {
  return cat.objects.reduce(
    (sum, o) => sum + o.tasks.filter(t => !t.done).length, 0
  );
}

/* ---- Настройки приложения (свайпы, темы и т.п.) ---- */
const SETTINGS_KEY = 'my_work_settings_v1';

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    swipeNav: true,      // навигация свайпом
    theme: 'dark',       // 'dark' | 'light'
    accent: '#7c5cff'    // цвет акцента
  };
}

let settings = loadSettings();

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {}
}
