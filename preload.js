import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getSystemInfo: () => ipcRenderer.invoke('get-system-info'),
  selectFolder: () => ipcRenderer.invoke('select-folder'),
  getTempFiles: () => ipcRenderer.invoke('get-temp-files'),
  deleteFiles: (filePaths) => ipcRenderer.invoke('delete-files', filePaths),
  getDownloadsFolder: () => ipcRenderer.invoke('get-downloads-folder'),
  getFilesInFolder: (folderPath) => ipcRenderer.invoke('get-files-in-folder', folderPath),
  organizeFile: (sourcePath, targetFolder) => ipcRenderer.invoke('organize-file', sourcePath, targetFolder),
  openFolder: (folderPath) => ipcRenderer.invoke('open-folder', folderPath)
});
