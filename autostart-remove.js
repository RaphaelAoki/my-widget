const { execSync } = require('child_process');

const appName = 'ClaudeWidget';
const regCommand = `reg delete "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" /v "${appName}" /f`;

try {
  execSync(regCommand);
  console.log(`✓ Autostart removido: ${appName}`);
} catch (e) {
  console.log('Entrada não encontrada ou já removida.');
}
