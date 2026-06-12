/* ============================================================
   Notebook App — app.js
   ============================================================ */

/* ---------- State ---------- */
const STORAGE_KEY = 'notebook_notes';

let notes = loadNotes();
let activeId = notes.length ? notes[0].id : null;
let nextId = notes.length ? Math.max(...notes.map(n => n.id)) + 1 : 1;

/* ---------- Persistence ---------- */
function loadNotes() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.map(n => ({ ...n, updatedAt: new Date(n.updatedAt) }));
    }
  } catch (e) { /* ignore */ }
  return defaultNotes();
}

function saveNotes() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (e) { /* ignore */ }
}

function defaultNotes() {
  return [
    {
      id: 1,
      title: 'Welcome to Notebook',
      body: 'Start writing your thoughts here.\n\nThis app supports:\n- Multiple notes\n- Tags (type a tag below the title and press Enter)\n- Full-text search\n- Formatting toolbar\n- Auto-save to localStorage\n\nTry creating a new note with the button on the left.',
      tags: ['welcome'],
      updatedAt: new Date(Date.now() - 86400000 * 2)
    },
    {
      id: 2,
      title: 'Shopping list',
      body: '- Milk\n- Eggs\n- Bread\n- Coffee\n- Fresh vegetables',
      tags: ['personal', 'list'],
      updatedAt: new Date(Date.now() - 3600000)
    },
    {
      id: 3,
      title: 'Project ideas',
      body: '1. Build a habit tracker\n2. Design a portfolio website\n3. Learn a new programming language\n4. Start a blog',
      tags: ['work', 'ideas'],
      updatedAt: new Date(Date.now() - 7200000)
    }
  ];
}

/* ---------- Helpers ---------- */
function fmtDate(d) {
  const diff = (Date.now() - d) / 1000;
  if (diff < 60)    return 'Just now';
  if (diff < 3600)  return Math.round(diff / 60) + 'm ago';
  if (diff < 86400) return Math.round(diff / 3600) + 'h ago';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

function wordCount(text) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function totalWords() {
  return notes.reduce((s, n) => s + wordCount(n.body), 0);
}

function getNote(id) {
  return notes.find(n => n.id === id) || null;
}

function touch(note) {
  note.updatedAt = new Date();
  saveNotes();
}

/* ---------- Toast ---------- */
let toastTimer;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ---------- Render: sidebar list ---------- */
function renderList() {
  const q = (document.getElementById('search-input')?.value || '').toLowerCase();
  const list = document.getElementById('notes-list');
  if (!list) return;

  let filtered = notes.filter(n =>
    !q ||
    n.title.toLowerCase().includes(q) ||
    n.body.toLowerCase().includes(q) ||
    n.tags.some(t => t.includes(q))
  );
  filtered.sort((a, b) => b.updatedAt - a.updatedAt);

  if (filtered.length === 0) {
    list.innerHTML = `<p style="padding:16px 12px;font-size:12px;color:var(--text-tertiary);text-align:center;">No notes found</p>`;
  } else {
    list.innerHTML = filtered.map(n => `
      <div class="note-item ${n.id === activeId ? 'active' : ''}"
           onclick="selectNote(${n.id})"
           role="button"
           tabindex="0"
           aria-label="Open note: ${escHtml(n.title || 'Untitled')}"
           onkeydown="if(event.key==='Enter')selectNote(${n.id})">
        <div class="note-item-title">${escHtml(n.title) || '<em style="opacity:.5">Untitled</em>'}</div>
        <div class="note-item-preview">${escHtml(n.body.replace(/\n/g, ' ').slice(0, 70)) || 'No content'}</div>
        <div class="note-item-meta">
          <span>${fmtDate(n.updatedAt)}</span>
          ${n.tags.map(t => `<span class="tag-pill">${escHtml(t)}</span>`).join('')}
        </div>
      </div>
    `).join('');
  }

  document.getElementById('stat-count').textContent = notes.length;
  document.getElementById('stat-words').textContent = totalWords();
}

/* ---------- Render: editor ---------- */
function renderEditor() {
  const area = document.getElementById('editor-area');
  const note = getNote(activeId);

  if (!note) {
    area.innerHTML = `
      <div class="empty-state" id="empty-state">
        <i class="ti ti-notebook" aria-hidden="true"></i>
        <p>Select a note or create a new one</p>
        <button class="btn-empty-new" onclick="newNote()">
          <i class="ti ti-plus" aria-hidden="true"></i> Create your first note
        </button>
      </div>`;
    return;
  }

  area.innerHTML = `
    <div class="editor-toolbar" role="toolbar" aria-label="Formatting toolbar">
      <button class="tool-btn" onclick="fmtWrap('**','**')" title="Bold" aria-label="Bold">
        <i class="ti ti-bold" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtWrap('*','*')" title="Italic" aria-label="Italic">
        <i class="ti ti-italic" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtWrap('~~','~~')" title="Strikethrough" aria-label="Strikethrough">
        <i class="ti ti-strikethrough" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtWrap('\`','\`')" title="Code" aria-label="Inline code">
        <i class="ti ti-code" aria-hidden="true"></i>
      </button>
      <div class="tool-sep" role="separator"></div>
      <button class="tool-btn" onclick="fmtLine('# ')" title="Heading 1" aria-label="Heading">
        <i class="ti ti-heading" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtLine('- ')" title="Bullet list" aria-label="Bullet list">
        <i class="ti ti-list" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtLine('1. ')" title="Numbered list" aria-label="Numbered list">
        <i class="ti ti-list-numbers" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtLine('> ')" title="Quote" aria-label="Blockquote">
        <i class="ti ti-quote" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="fmtLine('- [ ] ')" title="Checklist" aria-label="Checklist">
        <i class="ti ti-checkbox" aria-hidden="true"></i>
      </button>
      <div class="tool-sep" role="separator"></div>
      <button class="tool-btn" onclick="copyNote()" title="Copy note" aria-label="Copy note to clipboard">
        <i class="ti ti-copy" aria-hidden="true"></i>
      </button>
      <button class="tool-btn" onclick="downloadNote()" title="Download as .txt" aria-label="Download note as text file">
        <i class="ti ti-download" aria-hidden="true"></i>
      </button>
    </div>

    <input
      class="editor-title"
      id="note-title"
      type="text"
      value="${escAttr(note.title)}"
      placeholder="Note title…"
      aria-label="Note title"
      oninput="updateTitle(this.value)"
    />

    <div class="editor-tags" id="tags-row" aria-label="Tags">
      ${note.tags.map(t => `
        <button class="active-tag" onclick="removeTag('${escAttr(t)}')" title="Remove tag" aria-label="Remove tag ${escAttr(t)}">
          ${escHtml(t)} ×
        </button>`).join('')}
      <input
        class="tag-input-field"
        id="tag-input"
        type="text"
        placeholder="+ add tag"
        aria-label="Add tag"
        onkeydown="handleTagKey(event)"
      />
    </div>

    <div class="editor-body">
      <textarea
        id="note-body"
        placeholder="Start writing…"
        aria-label="Note content"
        spellcheck="true"
      >${escHtml(note.body)}</textarea>
    </div>

    <div class="editor-footer">
      <span class="footer-meta" id="footer-meta">
        ${wordCount(note.body)} words &middot; updated ${fmtDate(note.updatedAt)}
      </span>
      <button class="btn-delete" onclick="deleteNote(${note.id})" aria-label="Delete note">
        <i class="ti ti-trash" aria-hidden="true"></i> Delete
      </button>
    </div>
  `;

  document.getElementById('note-body').addEventListener('input', function () {
    updateBody(this.value);
  });
}

/* ---------- Actions ---------- */
function newNote() {
  const n = { id: nextId++, title: '', body: '', tags: [], updatedAt: new Date() };
  notes.unshift(n);
  activeId = n.id;
  saveNotes();
  renderList();
  renderEditor();
  setTimeout(() => document.getElementById('note-title')?.focus(), 50);
}

function selectNote(id) {
  activeId = id;
  renderList();
  renderEditor();
}

function updateTitle(val) {
  const n = getNote(activeId);
  if (!n) return;
  n.title = val;
  touch(n);
  renderList();
}

function updateBody(val) {
  const n = getNote(activeId);
  if (!n) return;
  n.body = val;
  touch(n);
  const fm = document.getElementById('footer-meta');
  if (fm) fm.textContent = `${wordCount(val)} words · just now`;
  document.getElementById('stat-words').textContent = totalWords();
}

function deleteNote(id) {
  if (!confirm('Delete this note? This cannot be undone.')) return;
  notes = notes.filter(n => n.id !== id);
  activeId = notes.length ? notes[0].id : null;
  saveNotes();
  renderList();
  renderEditor();
  showToast('Note deleted');
}

function handleTagKey(e) {
  if ((e.key === 'Enter' || e.key === ',') && e.target.value.trim()) {
    e.preventDefault();
    const tag = e.target.value.trim().replace(/,/g, '').toLowerCase().slice(0, 24);
    const n = getNote(activeId);
    if (n && tag && !n.tags.includes(tag)) {
      n.tags.push(tag);
      touch(n);
      renderList();
    }
    renderEditor();
    setTimeout(() => document.getElementById('tag-input')?.focus(), 30);
  }
  if (e.key === 'Escape') e.target.blur();
}

function removeTag(tag) {
  const n = getNote(activeId);
  if (!n) return;
  n.tags = n.tags.filter(t => t !== tag);
  touch(n);
  renderList();
  renderEditor();
}

/* ---------- Formatting helpers ---------- */
function fmtWrap(before, after) {
  const ta = document.getElementById('note-body');
  if (!ta) return;
  const s = ta.selectionStart, e = ta.selectionEnd;
  const sel = ta.value.slice(s, e);
  ta.value = ta.value.slice(0, s) + before + sel + after + ta.value.slice(e);
  ta.selectionStart = s + before.length;
  ta.selectionEnd = e + before.length;
  ta.focus();
  updateBody(ta.value);
}

function fmtLine(prefix) {
  const ta = document.getElementById('note-body');
  if (!ta) return;
  const s = ta.selectionStart;
  const lineStart = ta.value.lastIndexOf('\n', s - 1) + 1;
  ta.value = ta.value.slice(0, lineStart) + prefix + ta.value.slice(lineStart);
  ta.selectionStart = ta.selectionEnd = s + prefix.length;
  ta.focus();
  updateBody(ta.value);
}

/* ---------- Export helpers ---------- */
function copyNote() {
  const n = getNote(activeId);
  if (!n) return;
  navigator.clipboard.writeText(`${n.title}\n\n${n.body}`)
    .then(() => showToast('Copied to clipboard'))
    .catch(() => showToast('Copy failed'));
}

function downloadNote() {
  const n = getNote(activeId);
  if (!n) return;
  const blob = new Blob([`${n.title}\n\n${n.body}`], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = (n.title || 'note').replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.txt';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Downloaded');
}

/* ---------- Escape helpers ---------- */
function escHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escAttr(s) {
  return String(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ---------- Keyboard shortcuts ---------- */
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
    e.preventDefault();
    newNote();
  }
});

/* ---------- Init ---------- */
document.getElementById('btn-new').addEventListener('click', newNote);
document.getElementById('search-input').addEventListener('input', renderList);

renderList();
renderEditor();
