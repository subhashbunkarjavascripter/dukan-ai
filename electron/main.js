const { app, BrowserWindow } = require("electron");
const path = require("path");
const isDev = require("electron-is-dev");

try {
  require("../backend/ipcHandlers");
} catch (err) {
  console.error("Backend IPC Handlers load nahi ho paye:", err);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Hyntex Easy Bill",
    // Icon path setup
    icon: path.join(__dirname, "..", "assets", "icon.ico"),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.setMenu(null);

  if (isDev) {
    // Development Mode
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools();
  } else {
    const indexPath = path.join(__dirname, "..", "frontend", "dist", "index.html");
    
    win.loadFile(indexPath).catch((err) => {
      console.error("File load karne mein error:", err);
    });

    win.webContents.on('devtools-opened', () => {
      win.webContents.closeDevTools();
    });
  }
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
