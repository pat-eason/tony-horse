// The little the game may ask of the computer: full screen, and the way out.
const { contextBridge, ipcRenderer } = require('electron'); let on = false; ipcRenderer.on('full', (_, v) => { on = v; }); ipcRenderer.invoke('isFull').then((v) => { on = v; });
contextBridge.exposeInMainWorld('desktop', { quit: () => ipcRenderer.send('quit'), full: () => ipcRenderer.send('full'), isFull: () => on });
