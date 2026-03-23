const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

// Check karein ki app build ho chuki hai ya development mein hai
const isPackaged = app.isPackaged;

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Hyntex Easy Bill",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      // Preload hamesha main.js ke bagal mein hota hai
      preload: path.join(__dirname, "preload.js") 
    }
  });

  // Menu bar ko hide karein
  win.setMenu(null);

  /**
   * 🛠️ PATH LOGIC FIX:
   * Production (Packaged) mein 'electron', 'backend' aur 'frontend' folders 
   * resources/app.asar ke andar ek hi level par hote hain.
   */
  const indexPath = isPackaged 
    ? path.join(__dirname, "..", "frontend", "dist", "index.html") 
    : path.join(__dirname, "..", "frontend", "dist", "index.html");

  // Agar packaged mode mein upar wala path fail ho, toh fallback logic:
  const finalIndexPath = fs.existsSync(indexPath) 
    ? indexPath 
    : path.join(process.resourcesPath, "app", "frontend", "dist", "index.html");

  if (isPackaged) {
    // Build Mode: File load karein
    win.loadFile(finalIndexPath).catch(err => {
      console.error("Path error index.html:", err);
    });

    // Production mein DevTools ko auto-close rakhein
    win.webContents.on('devtools-opened', () => {
      win.webContents.closeDevTools();
    });
  } else {
    // Development Mode: Vite server se connect karein
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools();
  }
}

app.whenReady().then(() => {
  /**
   * 🛠️ IPC HANDLERS PATH FIX:
   * Production mein 'backend' folder electron folder ke bahar (same level) hota hai.
   */
  const handlerPath = path.join(__dirname, "..", "backend", "ipcHandlers.js");

  if (fs.existsSync(handlerPath)) {
    try {
      require(handlerPath);
      console.log("✅ IPC Handlers Loaded Successfully");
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
