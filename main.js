const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Get the notes file path
function getNotesPath() {
  return path.join(app.getPath('userData'), 'notes.json');
}

// Handle save all notes
ipcMain.handle('save-notes', async (event, notes) => {
  const notesPath = getNotesPath();
  try {
    fs.writeFileSync(notesPath, JSON.stringify(notes, null, 2), 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle load all notes
ipcMain.handle('load-notes', async () => {
  const notesPath = getNotesPath();
  try {
    if (fs.existsSync(notesPath)) {
      const content = fs.readFileSync(notesPath, 'utf-8');
      const notes = JSON.parse(content);
      return { success: true, notes };
    }
    // Return default notes if file doesn't exist
    return { 
      success: true, 
      notes: [
        { id: 1, title: 'Work', content: '', lastModified: new Date().toISOString() },
        { id: 2, title: 'Personal', content: '', lastModified: new Date().toISOString() },
        { id: 3, title: 'Shopping List', content: '', lastModified: new Date().toISOString() }
      ]
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle save theme preference
ipcMain.handle('save-theme', async (event, theme) => {
  const themePath = path.join(app.getPath('userData'), 'theme.json');
  try {
    fs.writeFileSync(themePath, JSON.stringify({ theme }), 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle load theme preference
ipcMain.handle('load-theme', async () => {
  const themePath = path.join(app.getPath('userData'), 'theme.json');
  try {
    if (fs.existsSync(themePath)) {
      const content = fs.readFileSync(themePath, 'utf-8');
      const { theme } = JSON.parse(content);
      return { success: true, theme };
    }
    return { success: true, theme: 'light' };
  } catch (error) {
    return { success: false, error: error.message };
  }
});