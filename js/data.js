/* ================= ХРАНИЛИЩЕ ДАННЫХ ================= */
const STORAGE_KEY = 'my_work_app_v1';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  }[m]));
}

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

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if (d && d.categories) return d;
    }
  } catch (e) { console.warn('Ошибка загрузки данных:', e); }
  return seedData();
}

let state = loadState();

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (e) { console.warn('Ошибка сохранения:', e); }
}

function getCategory(id) { return state.categories.find(c => c.id === id); }
function getObject(catId, objId) {
  const c = getCategory(catId);
  return c ? c.objects.find(o => o.id === objId) : null;
}
function countTasks(cat) { return cat.objects.reduce((sum, o) => sum + o.tasks.length, 0); }
function countActiveTasks(cat) {
  return cat.objects.reduce((sum, o) => sum + o.tasks.filter(t => !t.done).length, 0);
}

const SETTINGS_KEY = 'my_work_settings_v1';

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    swipeNav: true,
    theme: 'dark',
    accent: '#7c5cff',
    iconColor: '#b31b2b',
    blockColor: '#4b3a9e'
  };
}

let settings = loadSettings();

function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); }
  catch (e) {}
}

const ACCENT_COLORS = [
  { name: 'Фиолетовый', value: '#7c5cff' },
  { name: 'Красный', value: '#e05a6a' },
  { name: 'Синий', value: '#4a7dff' },
  { name: 'Жёлто-зелёный', value: '#9bc53d' },
  { name: 'Оранжевый', value: '#ff8a3d' },
  { name: 'Бирюзовый', value: '#2ec4b6' },
  { name: 'Розовый', value: '#e86bb0' }
];

const BLOCK_COLORS = [
  { name: 'Фиолетовый', value: '#4b3a9e' },
  { name: 'Тёмно-синий', value: '#2f3e8f' },
  { name: 'Бордовый', value: '#7a1f3d' },
  { name: 'Изумрудный', value: '#1f6b4f' },
  { name: 'Графитовый', value: '#3a3d4a' },
  { name: 'Терракотовый', value: '#8a4b2a' },
  { name: 'Бирюзовый', value: '#1f6f7a' }
];

const ICON_COLORS = [
  { name: 'Бордовый', value: '#b31b2b' },
  { name: 'Фиолетовый', value: '#7c5cff' },
  { name: 'Синий', value: '#4a7dff' },
  { name: 'Бирюзовый', value: '#2ec4b6' },
  { name: 'Оранжевый', value: '#ff8a3d' },
  { name: 'Зелёный', value: '#4caf7a' },
  { name: 'Розовый', value: '#e86bb0' }
];

function buildCatSvg(color) {
  const c = color || settings.iconColor || '#b31b2b';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <rect width="120" height="120" rx="26" fill="#111217"/>
    <circle cx="60" cy="60" r="42" fill="${c}"/>
    <circle cx="60" cy="60" r="26" fill="#111217"/>
    <path d="M45 58 L52 48 L60 56 L68 48 L75 58 L75 70 Q60 84 45 70 Z" fill="${c}"/>
    <circle cx="52" cy="62" r="2.6" fill="#111217"/>
    <circle cx="68" cy="62" r="2.6" fill="#111217"/>
    <path d="M57 69 Q60 72 63 69" stroke="#111217" stroke-width="2" fill="none" stroke-linecap="round"/>
  </svg>`;
}

function getCatIcon(color) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(buildCatSvg(color));
}

function getIconDataUrl(color) { return getCatIcon(color); }

function updateFavicon() {
  let link = document.querySelector('link[rel="icon"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = getCatIcon();
}
