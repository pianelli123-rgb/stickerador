const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ocr', png => ipcRenderer.invoke('ocr', png));
