const { app, BrowserWindow } = require('electron');
const { spawn } = require('child_process');
const path = require('path');

let serverProcess = null;
let mainWindow = null;

function startServer() {
  // Spawns 'node server.js' from the application directory
  serverProcess = spawn('node', [path.join(__dirname, 'server.js')], {
    stdio: 'inherit',
    env: process.env
  });

  serverProcess.on('error', (err) => {
    console.error('Failed to start Node background server:', err);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'MobiArmour SOC',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Load the running server dashboard
  mainWindow.loadURL('http://localhost:3000');

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.on('ready', () => {
  startServer();
  // Wait 1.5 seconds for the Node server to successfully boot up before opening the window
  setTimeout(createWindow, 1500);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('quit', () => {
  if (serverProcess) {
    console.log('Shutting down background security server...');
    serverProcess.kill();
  }
});
