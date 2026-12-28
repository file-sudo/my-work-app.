/* ================= ЛОГИКА ПРИЛОЖЕНИЯ ================= */
/* Версия sw.js: my-work-v23 */

let view = { level: 'splash', categoryId: null, objectId: null, placeholderTitle: '' };
let currentTab = 'workspace';

const appContent = document.getElementById('app-content');
const appHeader = document.getElementById('app-header');
const modalRoot = document.getElementById('modal-root');
const toastRoot = document.getElementById('toast-root');

let toastTimer = null;
function showToast(message) {
  if (!toastRoot) return;
  toastRoot.innerHTML = `<div class="toast">${esc(message)}</div>`;
  const el = toastRoot.querySelector('.toast');
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => { if (toastRoot.contains(el)) toastRoot.innerHTML = ''; }, 260);
  }, 1800);
}

let activeModalResolver = null;
function closeModal() {
  if (modalRoot) modalRoot.innerHTML = '';
  activeModalResolver = null;
}

function openModal({ title, fields = [], confirmText = 'Сохранить', cancelText = 'Отмена', danger = false }) {
  return new Promise((resolve) => {
    activeModalResolver = resolve;
    const fieldsHtml = fields.map((f, i) => {
      if (f.type === 'textarea') {
        return `<textarea data-field="${i}" placeholder="${esc(f.placeholder || '')}">${esc(f.value || '')}</textarea>`;
      }
      return `<input data-field="${i}" type="text" placeholder="${esc(f.placeholder || '')}" value="${esc(f.value || '')}">`;
    }).join('');

    modalRoot.innerHTML = `
      <div class="modal-bg open">
        <div class="modal">
          <h3>${esc(title)}</h3>
          ${fieldsHtml}
          <div class="modal-row">
            <button class="btn ghost" data-modal-cancel>${esc(cancelText)}</button>
            <button class="btn ${danger ? 'danger' : 'primary'}" data-modal-confirm>${esc(confirmText)}</button>
          </div>
        </div>
      </div>
    `;

    const bg = modalRoot.querySelector('.modal-bg');
    const cancelBtn = modalRoot.querySelector('[data-modal-cancel]');
    const confirmBtn = modalRoot.querySelector('[data-modal-confirm]');
    const inputs = Array.from(modalRoot.querySelectorAll('[data-field]'));

    const finish = (result) => {
      const r = activeModalResolver;
      closeModal();
      if (r) r(result);
    };

    cancelBtn.onclick = () => finish(null);
    confirmBtn.onclick = () => finish(fields.map((f, i) => inputs[i].value.trim()));
    bg.onclick = (e) => { if (e.target === bg) finish(null); };
    inputs[0]?.focus();
  });
}

function confirmModal(message, danger = true) {
  return new Promise((resolve) => {
    activeModalResolver = resolve;
    modalRoot.innerHTML = `
      <div class="modal-bg open">
        <div class="modal">
          <h3>${esc(message)}</h3>
          <div class="modal-row">
            <button class="btn ghost" data-modal-cancel>Отмена</button>
            <button class="btn ${danger ? 'danger' : 'primary'}" data-modal-confirm>Удалить</button>
          </div>
        </div>
      </div>
    `;
    const bg = modalRoot.querySelector('.modal-bg');
    const cancelBtn = modalRoot.querySelector('[data-modal-cancel]');
    const confirmBtn = modalRoot.querySelector('[data-modal-confirm]');

    const finish = (result) => {
      const r = activeModalResolver;
      closeModal();
      if (r) r(result);
    };

    cancelBtn.onclick = () => finish(false);
    confirmBtn.onclick = () => finish(true);
    bg.onclick = (e) => { if (e.target === bg) finish(false); };
  });
}

function render() {
  appHeader.innerHTML = getHeader();
  let content = '';
  if (view.level === 'splash') content = renderSplash();
  else content = renderCrumbs() + getContent();
  appContent.innerHTML = content;
  bindHeader();
  bindContent();
}

function getContent() {
  if (view.level === 'categories') return renderCategories();
  if (view.level === 'objects') return renderObjects();
  if (view.level === 'allObjects') return renderAllObjects();
  if (view.level === 'tasks') return renderTasksList();
  if (view.level === 'placeholder') return renderPlaceholder();

  if (currentTab === 'workspace') return renderWorkspace();
  if (currentTab === 'activeTasks') return renderActiveTasks();
  if (currentTab === 'analytics') return renderTasksAnalytics();
  if (currentTab === 'deadlines') return renderDeadlines();
  if (currentTab === 'archive') return renderArchive();
  if (currentTab === 'settings') {
    if (view.level === 'theme') return renderThemeSettings();
    return renderSettings();
  }
  return '';
}

function getHeader() {
  if (view.level === 'splash') return '';

  const titleMap = {
    workspace: 'Моя работа', activeTasks: 'Задачи', analytics: 'Аналитика',
    deadlines: 'Дедлайны', archive: 'Архив', settings: 'Настройки'
  };

  let title = titleMap[currentTab] || 'Моя работа';
  if (view.level === 'categories') title = 'Категории';
  else if (view.level === 'objects') title = getCategory(view.categoryId)?.name || '';
  else if (view.level === 'allObjects') title = 'Объекты';
  else if (view.level === 'tasks') title = getObject(view.categoryId, view.objectId)?.name || '';
  else if (view.level === 'theme') title = 'Тема и цвета';
  else if (view.level === 'placeholder') title = view.placeholderTitle || 'Скоро';

  if (currentTab === 'workspace' && view.level === 'workspace') {
    return `
      <div class="topbar">
        <div class="topbar-brand">
          <img src="${getCatIcon()}" alt="">
          <span>R</span>
        </div>
      </div>
    `;
  }

  return `<div class="topbar"><div class="topbar-title">${esc(title)}</div></div>`;
}

function bindHeader() {}

function bindContent() {
  document.querySelectorAll('[data-crumb]').forEach(el => {
    el.onclick = () => {
      const action = el.getAttribute('data-crumb');
      if (action === 'home') {
        view = { level: 'workspace', categoryId: null, objectId: null, placeholderTitle: '' };
        currentTab = 'workspace';
      } else if (action === 'categories') {
        view = { level: 'categories', categoryId: null, objectId: null, placeholderTitle: '' };
        currentTab = 'workspace';
      } else if (action === 'objects') {
        view = { level: 'objects', categoryId: view.categoryId, objectId: null, placeholderTitle: '' };
        currentTab = 'workspace';
      } else if (action === 'allObjects') {
        view = { level: 'allObjects', categoryId: null, objectId: null, placeholderTitle: '' };
        currentTab = 'workspace';
      } else if (action === 'tasks') {
        view = { level: 'tasks', categoryId: view.categoryId, objectId: view.objectId, placeholderTitle: '' };
        currentTab = 'workspace';
      } else if (action === 'settings') {
        view = { level: 'workspace', categoryId: null, objectId: null, placeholderTitle: '' };
        currentTab = 'settings';
      } else if (action === 'theme') {
        view = { level: 'theme', categoryId: null, objectId: null, placeholderTitle: '' };
        currentTab = 'settings';
      } else if (action === 'placeholder') {
      } else {
        view = { level: 'workspace', categoryId: null, objectId: null, placeholderTitle: '' };
        currentTab = action;
      }
      render();
    };
  });

  const btnCat = document.getElementById('btnAddCat');
  if (btnCat) btnCat.onclick = async (e) => {
    e.stopPropagation();
    const res = await openModal({
      title: 'Новая категория',
      fields: [{ placeholder: 'Название категории' }],
      confirmText: 'Добавить'
    });
    if (!res || !res[0]) return;
    state.categories.push({ id: uid(), name: res[0], objects: [] });
    saveState(); render(); showToast('Категория добавлена');
  };

  const btnObj = document.getElementById('btnAddObj');
  if (btnObj) btnObj.onclick = async (e) => {
    e.stopPropagation();
    const res = await openModal({
      title: 'Новый объект',
      fields: [{ placeholder: 'Название объекта' }],
      confirmText: 'Добавить'
    });
    if (!res || !res[0]) return;
    const cat = getCategory(view.categoryId);
    if (cat) {
      cat.objects.push({ id: uid(), name: res[0], tasks: [] });
      saveState(); render(); showToast('Объект добавлен');
    }
  };

  const btnTask = document.getElementById('btnAddTask');
  if (btnTask) btnTask.onclick = async (e) => {
    e.stopPropagation();
    const res = await openModal({
      title: 'Новая задача',
      fields: [
        { placeholder: 'Название задачи' },
        { placeholder: 'Дата (ГГГГ-ММ-ДД)' },
        { type: 'textarea', placeholder: 'Описание' }
      ],
      confirmText: 'Добавить'
    });
    if (!res || !res[0]) return;
    const obj = getObject(view.categoryId, view.objectId);
    if (obj) {
      obj.tasks.push({ id: uid(), title: res[0], date: res[1] || '', desc: res[2] || '', done: false });
      saveState(); render(); showToast('Задача добавлена');
    }
  };

  document.querySelectorAll('[data-settings-tab]').forEach(el => {
    el.onclick = () => {
      if (el.getAttribute('data-settings-tab') === 'theme') {
        view.level = 'theme'; currentTab = 'settings'; render();
      }
    };
  });

  document.querySelectorAll('[data-placeholder]').forEach(el => {
    el.onclick = () => {
      const map = { updates: 'Обновления', bug: 'Сообщение о баге', feedback: 'Отзыв' };
      const key = el.getAttribute('data-placeholder');
      view.level = 'placeholder';
      view.placeholderTitle = map[key] || 'Скоро';
      currentTab = 'settings';
      render();
    };
  });

  const themeRow = document.getElementById('themeRow');
  if (themeRow) themeRow.onclick = () => {
    settings.theme = settings.theme === 'light' ? 'dark' : 'light';
    saveSettings();
    document.body.classList.toggle('light', settings.theme === 'light');
    render();
  };

  document.querySelectorAll('[data-accent]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      settings.accent = btn.getAttribute('data-accent');
      saveSettings();
      document.documentElement.style.setProperty('--accent', settings.accent);
      render();
    };
  });

  document.querySelectorAll('[data-block-color]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      settings.blockColor = btn.getAttribute('data-block-color');
      saveSettings();
      document.documentElement.style.setProperty('--block', settings.blockColor);
      render();
    };
  });

  document.querySelectorAll('[data-icon-color]').forEach(btn => {
    btn.onclick = (e) => {
      e.stopPropagation();
      settings.iconColor = btn.getAttribute('data-icon-color');
      saveSettings();
      updateFavicon();
      const preview = document.getElementById('iconPreview');
      if (preview) preview.src = getCatIcon();
      showToast('Цвет иконки обновлён');
      render();
    };
  });

  const exportRow = document.getElementById('exportRow');
  if (exportRow) exportRow.onclick = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'my-work-backup.json'; a.click();
    URL.revokeObjectURL(url);
    showToast('Экспорт готов');
  };

  const importRow = document.getElementById('importRow');
  if (importRow) importRow.onclick = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = 'application/json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data && data.categories) {
            state = data; saveState(); render(); showToast('Данные импортированы');
          } else showToast('Некорректный файл');
        } catch (err) { showToast('Ошибка чтения файла'); }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  document.querySelectorAll('[data-tab]').forEach(el => {
    el.onclick = () => {
      const tab = el.getAttribute('data-tab');
      if (tab === 'categories') {
        view.level = 'categories'; view.categoryId = null; view.objectId = null; currentTab = 'workspace';
      } else if (tab === 'objects') {
        view.level = 'allObjects'; view.categoryId = null; view.objectId = null; currentTab = 'workspace';
      } else if (tab === 'settings') {
        view.level = 'workspace'; currentTab = 'settings';
      } else {
        view.level = 'workspace'; currentTab = tab;
      }
      render();
    };
  });

  document.querySelectorAll('[data-all-obj]').forEach(card => {
    card.onclick = () => {
      const val = card.getAttribute('data-all-obj');
      const [catId, objId] = val.split(':');
      view.level = 'tasks'; view.categoryId = catId; view.objectId = objId;
      currentTab = 'workspace';
      render();
    };
  });

  document.querySelectorAll('[data-cat]').forEach(card => {
    card.onclick = async (e) => {
      const id = card.getAttribute('data-cat');
      if (e.target.closest('[data-edit]')) {
        const cat = getCategory(id);
        const res = await openModal({
          title: 'Редактировать категорию',
          fields: [{ placeholder: 'Название', value: cat.name }],
          confirmText: 'Сохранить'
        });
        if (res && res[0]) { cat.name = res[0]; saveState(); render(); }
        return;
      }
      if (e.target.closest('[data-del]')) {
        const ok = await confirmModal('Удалить категорию?');
        if (ok) {
          state.categories = state.categories.filter(c => c.id !== id);
          saveState(); render(); showToast('Категория удалена');
        }
        return;
      }
      view.level = 'objects'; view.categoryId = id; view.objectId = null; render();
    };
  });

  document.querySelectorAll('[data-obj]').forEach(card => {
    card.onclick = async (e) => {
      const id = card.getAttribute('data-obj');
      const cat = getCategory(view.categoryId);
      if (!cat) return;

      if (e.target.closest('[data-edit]')) {
        const obj = cat.objects.find(o => o.id === id);
        const res = await openModal({
          title: 'Редактировать объект',
          fields: [{ placeholder: 'Название', value: obj.name }],
          confirmText: 'Сохранить'
        });
        if (res && res[0]) { obj.name = res[0]; saveState(); render(); }
        return;
      }
      if (e.target.closest('[data-del]')) {
        const ok = await confirmModal('Удалить объект?');
        if (ok) {
          cat.objects = cat.objects.filter(o => o.id !== id);
          saveState(); render(); showToast('Объект удалён');
        }
        return;
      }
      view.level = 'tasks'; view.objectId = id; render();
    };
  });

  document.querySelectorAll('[data-task]').forEach(card => {
    card.onclick = async (e) => {
      const id = card.getAttribute('data-task');
      const obj = getObject(view.categoryId, view.objectId);
      if (!obj) return;
      const task = obj.tasks.find(t => t.id === id);
      if (!task) return;

      if (e.target.closest('[data-toggle]')) {
        task.done = !task.done; saveState(); render(); return;
      }
      if (e.target.closest('[data-edit]')) {
        const res = await openModal({
          title: 'Редактировать задачу',
          fields: [
            { placeholder: 'Название', value: task.title },
            { placeholder: 'Дата (ГГГГ-ММ-ДД)', value: task.date || '' },
            { type: 'textarea', placeholder: 'Описание', value: task.desc || '' }
          ],
          confirmText: 'Сохранить'
        });
        if (res && res[0]) {
          task.title = res[0]; task.date = res[1] || ''; task.desc = res[2] || '';
          saveState(); render();
        }
        return;
      }
      if (e.target.closest('[data-del]')) {
        const ok = await confirmModal('Удалить задачу?');
        if (ok) {
          obj.tasks = obj.tasks.filter(t => t.id !== id);
          saveState(); render(); showToast('Задача удалена');
        }
        return;
      }
    };
  });
}

function goBack() {
  if (view.level === 'theme' || view.level === 'placeholder') {
    view.level = 'workspace'; currentTab = 'settings'; render(); return;
  }
  if (view.level === 'tasks') { view.level = 'allObjects'; view.objectId = null; render(); return; }
  if (view.level === 'allObjects') { view.level = 'workspace'; render(); return; }
  if (view.level === 'objects') { view.level = 'categories'; view.categoryId = null; render(); return; }
  if (view.level === 'categories') { view.level = 'workspace'; render(); return; }
  currentTab = 'workspace'; view.level = 'workspace'; render();
}

let touchStartX = 0, touchStartY = 0, touchActive = false;

window.addEventListener('touchstart', (e) => {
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
  if (dx < 0 && view.level !== 'splash') goBack();
}, { passive: true });

function init() {
  document.body.classList.toggle('light', settings.theme === 'light');
  document.documentElement.style.setProperty('--accent', settings.accent);
  document.documentElement.style.setProperty('--block', settings.blockColor || '#4b3a9e');
  document.documentElement.style.setProperty('--icon-color', settings.iconColor || '#b31b2b');

  updateFavicon();

  view = { level: 'splash', categoryId: null, objectId: null, placeholderTitle: '' };
  render();

  setTimeout(() => {
    view.level = 'workspace';
    currentTab = 'workspace';
    render();
  }, 2000);
}

init();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(console.warn);
  });
}
