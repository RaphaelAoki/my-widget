const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

let win;
let tray;

function createTray() {
  const iconPath = path.join(__dirname, 'tray-icon.png');
  const icon = nativeImage.createFromPath(iconPath);
  tray = new Tray(icon);
  tray.setToolTip('Claude Widget');

  const menu = Menu.buildFromTemplate([
    {
      label: 'Mostrar Widget',
      click: () => {
        win.show();
        win.setAlwaysOnTop(true);
      }
    },
    {
      label: 'Ocultar Widget',
      click: () => win.hide()
    },
    { type: 'separator' },
    {
      label: 'Fechar',
      click: () => app.quit()
    }
  ]);

  tray.setContextMenu(menu);

  // Clique simples: mostra/oculta
  tray.on('click', () => {
    if (win.isVisible()) {
      win.hide();
    } else {
      win.show();
      win.setAlwaysOnTop(true);
    }
  });
}

function createWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;

  win = new BrowserWindow({
    width: 280,
    height: 480,
    x: width - 300,
    y: height - 520,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
  win.setVisibleOnAllWorkspaces(true);
}

app.whenReady().then(() => {
  createWindow();
  createTray();
});

// Impede o app de fechar ao minimizar — só fecha via tray
app.on('window-all-closed', (e) => {
  // não faz nada — app continua no tray
});

function appendHistory(scriptPath, success, output) {
  const logsDir = path.join(__dirname, '..', 'logs');
  if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir);

  const now = new Date();
  const ts = now.toLocaleString('pt-BR', { hour12: false }).replace(',', '');
  const status = success ? '✓' : '✗';
  const scriptName = path.basename(scriptPath);
  const preview = output.trim().split('\n')[0].slice(0, 120);
  const line = `[${ts}] ${status} ${scriptName}${preview ? ' — ' + preview : ''}\n`;

  fs.appendFileSync(path.join(logsDir, 'historico.txt'), line, 'utf-8');
}

// Executar script Python com streaming de stdout linha a linha
ipcMain.on('run-script', (event, { scriptPath, args = [] }) => {
  const fullPath = path.join(__dirname, '..', scriptPath);

  if (!fs.existsSync(fullPath)) {
    event.sender.send('script-done', { success: false, error: `Script não encontrado: ${scriptPath}` });
    appendHistory(scriptPath, false, `Script não encontrado: ${scriptPath}`);
    return;
  }

  const python = process.platform === 'win32' ? 'python' : 'python3';
  const proc = spawn(python, [fullPath, ...args]);

  let output = '';
  let error = '';

  proc.stdout.on('data', (data) => {
    const chunk = data.toString('utf-8');
    output += chunk;
    event.sender.send('script-line', chunk);
  });

  proc.stderr.on('data', (data) => { error += data.toString('utf-8'); });

  proc.on('close', (code) => {
    const success = code === 0;
    const errMsg = error.trim() || (code !== 0 ? `Erro ao executar script (código ${code})` : '');
    event.sender.send('script-done', { success, error: errMsg });
    appendHistory(scriptPath, success, success ? output : errMsg);
  });

  proc.on('error', () => {
    const errMsg = 'Python não encontrado. Instale em python.org';
    event.sender.send('script-done', { success: false, error: errMsg });
    appendHistory(scriptPath, false, errMsg);
  });
});

// Carregar tasks.json
ipcMain.handle('get-tasks', () => {
  const tasksPath = path.join(__dirname, '..', 'tasks.json');
  try {
    const raw = fs.readFileSync(tasksPath, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
});

// Fechar widget
ipcMain.on('close-app', () => app.quit());

// Minimizar widget (oculta — fica acessível pelo tray)
ipcMain.on('minimize-app', () => win.hide());

// Mover janela (drag)
ipcMain.on('move-window', (event, { mouseX, mouseY }) => {
  const [winX, winY] = win.getPosition();
  win.setPosition(winX + mouseX, winY + mouseY);
});
