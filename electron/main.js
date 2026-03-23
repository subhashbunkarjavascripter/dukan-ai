const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const isPackaged = app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Hyntex Easy Bill",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      // Preload path fix
      preload: path.join(__dirname, "preload.js")
    }
  });

  win.setMenu(null);

  /**
   * 🛠️ PRODUCTION PATH LOGIC
   * Packaged app mein structure resources/app.asar/ hota hai
   */
  let indexPath;
  if (isPackaged) {
    // ASAR ke andar ka rasta
    indexPath = path.join(__dirname, "..", "frontend", "dist", "index.html");
  } else {
    // Dev mode rasta
    indexPath = path.join(__dirname, "..", "frontend", "dist", "index.html");
  }

  if (isPackaged) {
    // Check if path exists, else use absolute resources path
    if (!fs.existsSync(indexPath)) {
      indexPath = path.join(process.resourcesPath, "app.asar", "frontend", "dist", "index.html");
    }

    win.loadFile(indexPath).catch(err => {
      console.error("Index Load Error:", err);
    });

    win.webContents.on('devtools-opened', () => {
      win.webContents.closeDevTools();
    });
  } else {
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  /**
   * 🛠️ IPC HANDLERS PATH LOGIC
   */
  let handlerPath = path.join(__dirname, "..", "backend", "ipcHandlers.js");
  
  if (isPackaged && !fs.existsSync(handlerPath)) {
    handlerPath = path.join(process.resourcesPath, "app.asar", "backend", "ipcHandlers.js");
  }

  if (fs.existsSync(handlerPath)) {
    try {
      require(handlerPath);
      console.log("✅ IPC Handlers Loaded");
    } catch (err) {
      console.error("IPC Load Error:", err);
    }
  } else {
    console.error("Critical: ipcHandlers.js not found at", handlerPath);
  }
  
  createWindow();
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
