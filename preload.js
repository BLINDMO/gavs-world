const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('minimize-window'),
  maximize: () => ipcRenderer.send('maximize-window'),
  close: () => ipcRenderer.send('close-window'),
  saveGame: (data) => ipcRenderer.invoke('save-game', data),
  loadGame: () => ipcRenderer.invoke('load-game'),
  resetUserData: () => ipcRenderer.invoke('reset-user-data'),
  youtubeSearch: (query) => ipcRenderer.invoke('youtube-search', query),
  musicSearch: (query) => ipcRenderer.invoke('music-search', query),
  getAudioStream: (videoId) => ipcRenderer.invoke('get-audio-stream', videoId)
});
