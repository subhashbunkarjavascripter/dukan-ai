const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

// Backend connect karne ke liye
// try {
//   require("../backend/ipcHandlers");
// } catch (err) {
//   console.error("Backend load error:", err);
// }

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Hyntex Easy Bill",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js")
    }
  });

  // Menu bar ko hide karein
  win.setMenu(null);

  // Check karein ki app build ho chuki hai ya development mein hai
  const isPackaged = app.isPackaged;
  
  // File ka path hamesha same rahega electron-builder ke structure ke hisab se
  const indexPath = path.join(__dirname, "..", "frontend", "dist", "index.html");

  if (isPackaged) {
    // Build Mode: File load karein aur console ko sakhti se band rakhein
    win.loadFile(indexPath).catch(err => {
      console.error("Path error:", err);
    });

    win.webContents.on('devtools-opened', () => {
      win.webContents.closeDevTools();
    });
  } else {
    // Development Mode
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  // ✅ Handlers ko yahan require karna sabse safe hai
  const handlerPath = path.join(__dirname, "..", "backend", "ipcHandlers.js");

  if (fs.existsSync(handlerPath)) {
    try {
      require(handlerPath);
      console.log("✅ IPC Handlers Loaded from:", handlerPath);
    } catch (err) {
      console.error("Error loading ipcHandlers file:", err);
    }
  } else {
    console.error("Critical Error: ipcHandlers.js NOT found at", handlerPath);
  }
  createWindow();
});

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
