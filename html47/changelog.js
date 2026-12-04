const sampleReleases = [
  {
    "id": "release-2026-12-03",
    "date": "2026-12-03",
    "version": "2026.12.3",
    "highlights": [
      "新增响应式联系我们页面。",
      "提交表单时自动定位第一个有误的字段。"
    ],
    "changes": [
      {
        "type": "added",
        "title": "联系我们页面模板",
        "description": "桌面端并排展示联系信息与表单，手机端按阅读顺序切换为单列。电话与邮箱都可以直接点击。"
      },
      {
        "type": "improved",
        "title": "表单输入与验证提示",
        "description": "输入框采用细下划线样式。必填项、邮箱格式及同意勾选的错误提示显示在对应字段下方，修正后自动消失。"
      }
    ]
  },
  {
    "id": "release-2026-12-02-1",
    "date": "2026-12-02",
    "version": "2026.12.2-1",
    "highlights": [
      "修复移动端菜单关闭时的焦点跳转问题。"
    ],
    "changes": [
      {
        "type": "fixed",
        "title": "菜单关闭后恢复焦点",
        "description": "按 Esc 关闭菜单后，焦点回到导航按钮，键盘用户可以继续访问页面内容。"
      }
    ]
  },
  {
    "id": "release-2026-12-02",
    "date": "2026-12-02",
    "version": "2026.12.2",
    "highlights": [
      "桌面端和移动端菜单共用一份导航结构。"
    ],
    "changes": [
      {
        "type": "added",
        "title": "页头折叠式菜单",
        "description": "手机端菜单在页头下方展开，二级菜单可以在当前位置展开和收起。"
      },
      {
        "type": "improved",
        "title": "长菜单标题换行",
        "description": "窄屏下较长的菜单名称会自然换行，减少横向溢出。"
      }
    ]
  },
  {
    "id": "release-2026-11-30",
    "date": "2026-11-30",
    "version": "2026.11.30",
    "highlights": [
      "内容展示组件支持通过缩略图切换。"
    ],
    "changes": [
      {
        "type": "added",
        "title": "图文联动展示",
        "description": "选择缩略图时，主图与对应的介绍文字同步更新，适合展示工程案例或产品卖点。"
      }
    ]
  }
];

const storageKey = 'release-changelog-crud:v1';
const changeLabels = { added: '新增', improved: '优化', fixed: '修复' };

const list = document.querySelector('#release-list');
const notice = document.querySelector('#storage-notice');
const status = document.querySelector('#page-status');
const addButton = document.querySelector('#add-release');
const editor = document.querySelector('#release-editor');
const editorTitle = document.querySelector('#editor-title');
const form = document.querySelector('#release-form');
const changeFields = document.querySelector('#change-fields');
const formError = document.querySelector('#form-error');

let storageAvailable = true;
let editingId = null;
let releases = loadReleases();

function loadReleases() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === null) return sampleReleases;
    const entries = JSON.parse(saved);
    if (!Array.isArray(entries)) throw new TypeError('Invalid changelog data');
    return entries;
  } catch {
    storageAvailable = false;
    notice.hidden = false;
    notice.textContent = '当前无法读取浏览器存储，本次修改仅保留在此页面。';
    return sampleReleases;
  }
}

function storeReleases(next) {
  if (storageAvailable) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      return false;
    }
  }
  releases = next;
  renderReleases();
  return true;
}

function cloneTemplate(name) {
  return document.getElementById(name).content.firstElementChild.cloneNode(true);
}

function renderRelease(release) {
  const article = cloneTemplate('release-template');
  const heading = article.querySelector('h2');
  article.id = release.id;
  heading.id = release.id + '-title';
  heading.textContent = release.version;
  article.setAttribute('aria-labelledby', heading.id);

  for (const button of article.querySelectorAll('[data-action]')) {
    button.setAttribute('aria-label', button.textContent + ' ' + release.version);
  }

  const highlights = article.querySelector('.highlights');
  highlights.hidden = release.highlights.length === 0;
  const highlightsList = highlights.querySelector('ol');
  for (const line of release.highlights) {
    const item = document.createElement('li');
    item.textContent = line;
    highlightsList.append(item);
  }

  const changes = article.querySelector('.changes');
  for (const change of release.changes) {
    const item = cloneTemplate('change-template');
    const label = item.querySelector('.change-type');
    label.dataset.type = change.type;
    label.textContent = changeLabels[change.type];
    item.querySelector('h3').textContent = change.title;
    item.querySelector('p').textContent = change.description;
    changes.append(item);
  }

  return article;
}

function renderReleases() {
  list.replaceChildren();

  if (releases.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = '暂无更新记录。点击「新增版本」添加第一条。';
    list.append(empty);
    return;
  }

  const group = groupByDate(releases);
  const fragment = document.createDocumentFragment();

  for (const date of [...group.keys()].sort().reverse()) {
    const section = cloneTemplate('day-template');
    const badge = section.querySelector('time');
    badge.id = 'day-' + date;
    badge.dateTime = date;
    badge.textContent = date;
    section.setAttribute('aria-labelledby', badge.id);
    section.querySelector('.release-versions').append(...group.get(date).map(renderRelease));
    fragment.append(section);
  }
  list.append(fragment);
}

function groupByDate(items) {
  const groups = new Map();
  for (const item of items) {
    if (!groups.has(item.date)) groups.set(item.date, []);
    groups.get(item.date).push(item);
  }
  return groups;
}

function localDate() {
  const date = new Date();
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function updateRemoveButtons() {
  const singleChange = changeFields.children.length === 1;
  for (const button of changeFields.querySelectorAll('.remove-change')) {
    button.disabled = singleChange;
  }
}

function appendChange(change = { type: 'added', title: '', description: '' }) {
  const row = cloneTemplate('change-field-template');
  row.querySelector('[name="type"]').value = change.type;
  row.querySelector('[name="title"]').value = change.title;
  row.querySelector('[name="description"]').value = change.description;
  changeFields.append(row);
  updateRemoveButtons();
  return row;
}

function openEditor(release) {
  editingId = release?.id ?? null;
  editorTitle.textContent = release ? '编辑版本' : '新增版本';
  form.elements.date.value = release?.date ?? localDate();
  form.elements.version.value = release?.version ?? '';
  form.elements.highlights.value = release?.highlights.join('\n') ?? '';
  formError.textContent = '';
  changeFields.replaceChildren();

  if (release) {
    release.changes.forEach(appendChange);
  } else {
    appendChange();
  }
  editor.showModal();
}

addButton.addEventListener('click', () => openEditor());
document.querySelector('#close-editor').addEventListener('click', () => editor.close());
document.querySelector('#cancel-editor').addEventListener('click', () => editor.close());

document.querySelector('#add-change').addEventListener('click', () => {
  appendChange().querySelector('[name="title"]').focus();
});

changeFields.addEventListener('click', (event) => {
  const button = event.target.closest('.remove-change');
  if (!button || changeFields.children.length < 2) return;
  const row = button.closest('.change-field');
  const nearby = row.nextElementSibling ?? row.previousElementSibling;
  row.remove();
  updateRemoveButtons();
  nearby.querySelector('[name="title"]').focus();
});

form.addEventListener('input', () => { formError.textContent = ''; });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const date = form.elements.date.value;
  const version = form.elements.version.value.trim();

  if (!version) {
    formError.textContent = '请输入版本号。';
    form.elements.version.focus();
    return;
  }
  if (releases.some((entry) => entry.id !== editingId && entry.date === date && entry.version === version)) {
    formError.textContent = '这一天已有相同版本号，请更换版本号或编辑已有版本。';
    form.elements.version.focus();
    return;
  }

  const changes = [];
  for (const row of changeFields.children) {
    const title = row.querySelector('[name="title"]');
    const description = row.querySelector('[name="description"]');
    if (!title.value.trim() || !description.value.trim()) {
      formError.textContent = '请填写每条变更的标题与说明。';
      (!title.value.trim() ? title : description).focus();
      return;
    }
    changes.push({
      type: row.querySelector('[name="type"]').value,
      title: title.value.trim(),
      description: description.value.trim(),
    });
  }

  const entry = {
    id: editingId ?? 'release-' + crypto.getRandomValues(new Uint32Array(4)).join('-'),
    date,
    version,
    highlights: form.elements.highlights.value.split('\n').map((line) => line.trim()).filter(Boolean),
    changes,
  };
  const next = editingId
    ? releases.map((release) => release.id === editingId ? entry : release)
    : [entry, ...releases];
  if (!storeReleases(next)) {
    formError.textContent = '无法保存到浏览器存储，本次修改未写入。';
    return;
  }
  editor.close();
  status.textContent = (editingId ? '已更新 ' : '已新增 ') + version + '。';
  document.getElementById(entry.id).querySelector('[data-action="edit"]').focus();
});

list.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const article = button.closest('.release');
  const release = releases.find((entry) => entry.id === article.id);
  if (button.dataset.action === 'edit') {
    openEditor(release);
    return;
  }
  if (!window.confirm('确定删除 ' + release.version + ' 的更新记录？')) return;

  const next = releases.filter((entry) => entry.id !== release.id);
  if (!storeReleases(next)) {
    status.textContent = '无法保存到浏览器存储，记录未删除。';
    return;
  }
  status.textContent = '已删除 ' + release.version + '。';
  addButton.focus();
});

renderReleases();
