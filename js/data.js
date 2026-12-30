/* ================= ХРАНИЛИЩЕ ДАННЫХ + FIREBASE ================= */
/* Версия sw.js: my-work-v22 */

const STORAGE_KEY = 'my_work_app_v1';
const FIREBASE_PATH = 'my_work_data';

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
  } catch (e) {
    console.warn('Ошибка загрузки данных:', e);
  }
  return seedData();
}

let state = loadState();
let settings = loadSettings();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('Ошибка сохранения локально:', e);
  }
  syncToFirebase();
}

/* ---------- Настройки ---------- */
const SETTINGS_KEY = 'my_work_settings_v1';

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return {
    swipeNav: true,
    theme: 'dark',
    accent: '#7c5cff'
  };
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {}
}

/* ---------- Хелперы ---------- */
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

/* ---------- Firebase синхронизация ---------- */
let firebaseReady = false;
let pendingSync = false;

function syncToFirebase() {
  if (!window.firebaseDB) {
    pendingSync = true;
    return;
  }
  const { ref, set, db } = window.firebaseDB;
  try {
    set(ref(db, FIREBASE_PATH), state);
  } catch (e) {
    console.warn('Ошибка синхронизации:', e);
  }
}

function initFirebaseSync() {
  if (!window.firebaseDB) return;
  firebaseReady = true;
  const { ref, get, onValue, db } = window.firebaseDB;

  const dataRef = ref(db, FIREBASE_PATH);

  // Подтягиваем данные из Firebase при старте
  get(dataRef).then(snapshot => {
    const remote = snapshot.val();
    if (remote && remote.categories) {
      state = remote;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
      render();
    } else {
      // В базе пусто — отправляем локальные данные
      syncToFirebase();
    }
  }).catch(err => console.warn('Ошибка чтения Firebase:', err));

  // Слушаем изменения в реальном времени
  onValue(dataRef, snapshot => {
    const remote = snapshot.val();
    if (remote && remote.categories) {
      state = remote;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (e) {}
      render();
    }
  });

  if (pendingSync) {
    pendingSync = false;
    syncToFirebase();
  }
}

window.addEventListener('firebase-ready', () => {
  initFirebaseSync();
});

// Если интернет появился — отправим накопленное
window.addEventListener('online', () => {
  if (firebaseReady) syncToFirebase();
});
