const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  runScript: (scriptPath, args) => ipcRenderer.send('run-script', { scriptPath, args: args || [] }),
  onScriptLine: (cb) => ipcRenderer.on('script-line', (_, line) => cb(line)),
  onScriptDone: (cb) => ipcRenderer.on('script-done', (_, result) => cb(result)),
  offScriptEvents: () => {
    ipcRenderer.removeAllListeners('script-line');
    ipcRenderer.removeAllListeners('script-done');
  },
  getTasks: () => ipcRenderer.invoke('get-tasks'),
  closeApp: () => ipcRenderer.send('close-app'),
  minimizeApp: () => ipcRenderer.send('minimize-app'),
  moveWindow: (delta) => ipcRenderer.send('move-window', delta)
});
