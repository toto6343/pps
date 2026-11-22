const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

function create() {
  Menu.setApplicationMenu(null);
  const w = new BrowserWindow({
    width: 1100, height: 800, title: '조달 놀이터',
    icon: path.join(__dirname, 'build/icon.ico'),
    webPreferences: { autoplayPolicy: 'no-user-gesture-required' }
  });
  w.loadFile('index.html');
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());