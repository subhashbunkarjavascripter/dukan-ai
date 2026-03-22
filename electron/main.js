const { app, BrowserWindow } = require("electron");
const path = require("path");
const isDev = require("electron-is-dev");

require("../backend/ipcHandlers");

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Hyntex Easy Bill",
    icon: path.join(__dirname, "../assets/icon.ico"),

    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  // ✅ DEV MODE
  if (isDev) {
    win.loadURL("http://localhost:5173");
  } 
  // ✅ BUILD MODE
  else {
    win.loadFile(path.join(__dirname, "../frontend/dist/index.html"));
  }

  // ✅ DEBUG (important)
  win.webContents.openDevTools();
}

app.whenReady().then(createWindow);
