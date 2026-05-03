import { app, BrowserWindow, ipcMain, dialog, shell, Menu } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow;

const isDev = process.env.NODE_ENV !== 'production';

// Remove default menu
Menu.setApplicationMenu(null);

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 700,
    minHeight: 600,
    icon: path.join(__dirname, 'public/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    title: 'Uruguay PC Cleaner & Organizer',
    backgroundColor: '#f5f5f5',
    autoHideMenuBar: true
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC Handlers for system operations

ipcMain.handle('get-system-info', async () => {
  return {
    platform: os.platform(),
    arch: os.arch(),
    hostname: os.hostname(),
    homedir: os.homedir(),
    tmpdir: os.tmpdir(),
    totalmem: Math.round(os.totalmem() / (1024 * 1024 * 1024)),
    freemem: Math.round(os.freemem() / (1024 * 1024 * 1024))
  };
});

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });
  return result.filePaths[0];
});

ipcMain.handle('get-temp-files', async () => {
  const tempDir = os.tmpdir();
  const files = [];

  try {
    const entries = fs.readdirSync(tempDir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile()) {
        const filePath = path.join(tempDir, entry.name);
        const stats = fs.statSync(filePath);
        files.push({
          name: entry.name,
          path: filePath,
          size: stats.size,
          modified: stats.mtime
        });
      }
    }
  } catch (error) {
    console.error('Error reading temp directory:', error);
  }

  return files;
});

ipcMain.handle('delete-files', async (event, filePaths) => {
  let deleted = 0;
  let errors = 0;

  for (const filePath of filePaths) {
    try {
      fs.unlinkSync(filePath);
      deleted++;
    } catch (error) {
      console.error(`Error deleting ${filePath}:`, error);
      errors++;
    }
  }

  return { deleted, errors };
});

ipcMain.handle('get-downloads-folder', async () => {
  return path.join(os.homedir(), 'Downloads');
});

ipcMain.handle('get-files-in-folder', async (event, folderPath) => {
  const files = [];

  try {
    const entries = fs.readdirSync(folderPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile()) {
        const filePath = path.join(folderPath, entry.name);
        const stats = fs.statSync(filePath);
        files.push({
          name: entry.name,
          path: filePath,
          size: stats.size,
          modified: stats.mtime,
          extension: path.extname(entry.name).toLowerCase()
        });
      }
    }
  } catch (error) {
    console.error('Error reading folder:', error);
  }

  return files;
});

ipcMain.handle('organize-file', async (event, sourcePath, targetFolder) => {
  try {
    const fileName = path.basename(sourcePath);
    const targetPath = path.join(targetFolder, fileName);

    // Create target folder if it doesn't exist
    if (!fs.existsSync(targetFolder)) {
      fs.mkdirSync(targetFolder, { recursive: true });
    }

    // Move file
    fs.renameSync(sourcePath, targetPath);
    return { success: true, path: targetPath };
  } catch (error) {
    console.error('Error organizing file:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('open-folder', async (event, folderPath) => {
  shell.openPath(folderPath);
});
