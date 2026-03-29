require('dotenv').config();
const { app, BrowserWindow } = require("electron");
const path = require("path");
const fs = require("fs");

const isPackaged = app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200, height: 800,
    title: "Hyntex Easy Bill",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.setMenu(null);

  // Path resolver for HTML
  const indexPath = isPackaged 
    ? path.join(__dirname, "..", "frontend", "dist", "index.html")
    : path.join(__dirname, "..", "frontend", "dist", "index.html");

  if (isPackaged) {
    win.loadFile(indexPath).catch(err => console.error("Index load fail:", err));
  } else {
    win.loadURL("http://localhost:5173");
  }
}

app.whenReady().then(() => {
  // ✅ IPC Handlers Path
  const handlerPath = path.join(__dirname, "..", "backend", "ipcHandlers.js");

  if (fs.existsSync(handlerPath)) {
    try {
      require(handlerPath);
    } catch (err) {
      console.error("IPC load error:", err);
    }
  }
  createWindow();
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });