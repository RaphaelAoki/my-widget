/**
 * autostart.js
 * Execute com: node autostart.js
 * Adiciona o widget ao autostart do Windows Registry
 */

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const appName = 'ClaudeWidget';
// electron.exe é um executável GUI — não abre janela CMD, ao contrário de electron.cmd
const electronPath = path.join(__dirname, 'node_modules', 'electron', 'dist', 'electron.exe');
const mainPath = path.join(__dirname, '.');

if (process.platform !== 'win32') {
  console.log('Este script é apenas para Windows.');
  console.log('Para macOS: adicione o app em Preferências > Itens de Login');
  process.exit(0);
}

if (!fs.existsSync(electronPath)) {
  console.error('Electron não encontrado. Rode "npm install" primeiro.');
  process.exit(1);
}

const command = `"${electronPath}" "${mainPath}"`;
const regCommand = `reg add "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "${appName}" /t REG_SZ /d "${command}" /f`;

try {
  execSync(regCommand);
  console.log(`✓ Widget configurado para iniciar com o Windows.`);
  console.log(`  Entrada: ${appName}`);
  console.log(`  Comando: ${command}`);
  console.log('');
  console.log('Para remover o autostart, execute: node autostart-remove.js');
} catch (e) {
  console.error('Erro ao configurar autostart:', e.message);
}
