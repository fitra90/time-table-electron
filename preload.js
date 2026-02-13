const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
    saveTasks: (tasks) => ipcRenderer.invoke('save-tasks', tasks),
    getTasks: () => ipcRenderer.invoke('get-tasks'),
    onTimeUpdate: (callback) => ipcRenderer.on('time-update', callback),
    onTaskChange: (callback) => ipcRenderer.on('task-change', callback),
    onPlayAlarm: (callback) => ipcRenderer.on('play-alarm', callback)
})
