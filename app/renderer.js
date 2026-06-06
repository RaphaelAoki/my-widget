let isDragging = false;
let dragStart = { x: 0, y: 0 };

// ── Carregar tarefas ao iniciar ──
window.addEventListener('DOMContentLoaded', async () => {
  const tasks = await window.api.getTasks();
  renderTasks(tasks);
  setupDrag();

  document.getElementById('btn-run-prompt').addEventListener('click', submitPrompt);
  document.getElementById('prompt-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitPrompt();
    if (e.key === 'Escape') closeResult();
  });
});

function renderTasks(tasks) {
  const list = document.getElementById('task-list');

  if (!tasks || tasks.length === 0) {
    list.innerHTML = `
      <div id="empty-state">
        <p>Nenhuma tarefa encontrada.<br>Edite o arquivo tasks.json<br>para adicionar botões.</p>
      </div>`;
    return;
  }

  list.innerHTML = '';

  tasks.forEach((task, index) => {
    const btn = document.createElement('button');
    btn.className = 'task-btn';
    btn.dataset.index = index;
    btn.innerHTML = `
      <span class="task-icon">${task.icon || '▶'}</span>
      <div class="task-info">
        <div class="task-label">${task.label}</div>
        <div class="task-script">${task.script}</div>
      </div>
      <span class="task-arrow">›</span>
    `;
    btn.addEventListener('click', () => runTask(task, btn));
    list.appendChild(btn);
  });
}

let _pendingTask = null;
let _pendingBtn  = null;

function runTask(task, btn) {
  if (task.prompt) {
    showPrompt(task, btn);
  } else {
    executeTask(task, btn, []);
  }
}

function showPrompt(task, btn) {
  _pendingTask = task;
  _pendingBtn  = btn;

  document.getElementById('result-label').textContent = task.label;
  document.getElementById('prompt-label').textContent = task.prompt;

  const input = document.getElementById('prompt-input');
  input.value = '';

  document.getElementById('result-prompt').classList.remove('hidden');
  document.getElementById('result-content').classList.add('hidden');
  document.getElementById('result-panel').classList.remove('hidden');

  setTimeout(() => input.focus(), 50);
}

function submitPrompt() {
  if (!_pendingTask) return;
  const value = document.getElementById('prompt-input').value.trim();

  document.getElementById('result-prompt').classList.add('hidden');
  document.getElementById('result-content').classList.remove('hidden');

  executeTask(_pendingTask, _pendingBtn, value ? [value] : []);
  _pendingTask = null;
  _pendingBtn  = null;
}

function executeTask(task, btn, args) {
  if (btn) {
    const arrow = btn.querySelector('.task-arrow');
    if (arrow) arrow.outerHTML = '<div class="spinner"></div>';
    btn.classList.add('running');
  }

  setStatus('executando...', 'active');

  const panel = document.getElementById('result-panel');
  const content = document.getElementById('result-content');
  document.getElementById('result-label').textContent = task.label;
  content.textContent = '';
  content.className = 'success';
  panel.classList.remove('hidden');

  window.api.offScriptEvents();

  window.api.onScriptLine((line) => {
    content.textContent += line;
    content.scrollTop = content.scrollHeight;
  });

  window.api.onScriptDone((result) => {
    window.api.offScriptEvents();

    if (btn) {
      btn.classList.remove('running');
      const spinner = btn.querySelector('.spinner');
      if (spinner) spinner.outerHTML = '<span class="task-arrow">›</span>';
    }

    if (!result.success) {
      content.textContent = result.error || '✗ Sem saída';
      content.className = 'error';
      setStatus('erro', 'error');
    } else {
      if (!content.textContent.trim()) content.textContent = '✓ Executado com sucesso';
      setStatus('concluído', 'done');
    }

    setTimeout(() => setStatus('pronto', ''), 3000);
  });

  window.api.runScript(task.script, args);
}

function copyResult() {
  const content = document.getElementById('result-content');
  const text = content.textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('btn-copy');
    btn.textContent = '✓';
    btn.style.color = 'var(--accent)';
    setTimeout(() => {
      btn.textContent = '⎘';
      btn.style.color = '';
    }, 1500);
  }).catch(() => {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand('copy');
    document.body.removeChild(el);
    const btn = document.getElementById('btn-copy');
    btn.textContent = '✓';
    setTimeout(() => { btn.textContent = '⎘'; }, 1500);
  });
}

function closeResult() {
  document.getElementById('result-panel').classList.add('hidden');
  document.getElementById('result-prompt').classList.add('hidden');
  document.getElementById('result-content').classList.remove('hidden');
  _pendingTask = null;
  _pendingBtn  = null;
}

function setStatus(text, state) {
  const dot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  dot.className = state ? `active ${state === 'done' ? 'done' : state === 'error' ? 'error' : ''}` : '';
  if (state === 'done') dot.className = 'done';
  if (state === 'error') dot.className = 'error';
  statusText.textContent = text;
}

// ── Arrastar janela pelo header ──
function setupDrag() {
  const header = document.getElementById('header');
  let lastX, lastY;

  header.addEventListener('mousedown', (e) => {
    isDragging = true;
    lastX = e.screenX;
    lastY = e.screenY;
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const dx = e.screenX - lastX;
    const dy = e.screenY - lastY;
    lastX = e.screenX;
    lastY = e.screenY;
    window.api.moveWindow({ mouseX: dx, mouseY: dy });
  });

  document.addEventListener('mouseup', () => { isDragging = false; });
}
