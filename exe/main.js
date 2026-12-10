const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');
const { fileURLToPath } = require('url');

function isAppDocument(url, entryPath) {
  try {
    return path.resolve(fileURLToPath(url)) === path.resolve(entryPath);
  } catch {
    return false;
  }
}

function openExternal(url) {
  let destination;
  try {
    destination = new URL(url);
  } catch (error) {
    console.error('Blocked an invalid navigation URL.', error);
    return;
  }
  if (!['http:', 'https:'].includes(destination.protocol)) return;
  shell.openExternal(destination.href).catch((error) => {
    console.error('Could not open the external link.', error);
  });
}

function create() {
  Menu.setApplicationMenu(null);
  const entryPath = path.join(__dirname, 'index.html');
  const w = new BrowserWindow({
    width: 1100, height: 800, title: '조달 놀이터',
    icon: path.join(__dirname, 'build/icon.ico'),
    webPreferences: {
      autoplayPolicy: 'no-user-gesture-required',
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true
    }
  });
  w.webContents.session.setPermissionRequestHandler((_contents, _permission, callback) => {
    callback(false);
  });
  w.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: 'deny' };
  });
  w.webContents.on('will-frame-navigate', (event, details) => {
    if (isAppDocument(details.url, entryPath)) return;
    if (!details.isMainFrame && details.url.startsWith('blob:')) return;
    event.preventDefault();
    openExternal(details.url);
  });
  w.loadFile(entryPath).catch((error) => {
    console.error('Could not load the application page.', error);
  });
}
app.whenReady().then(create).catch((error) => {
  console.error('Could not initialize the application.', error);
});
app.on('window-all-closed', () => app.quit());