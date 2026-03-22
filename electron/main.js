const { app, BrowserWindow } = require("electron");
const path = require("path");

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

  win.setMenu(null);

  // ✅ Is logic se path kabhi galat nahi hoga
  const isPackaged = app.isPackaged;
  
  // Build mode mein path 'app.asar' ke hisab se hota hai
  const indexPath = isPackaged
    ? path.join(__dirname, "..", "frontend", "dist", "index.html")
    : path.join(__dirname, "..", "frontend", "dist", "index.html");

  // Forcefully console band karein agar build hai to
  if (isPackaged) {
    win.loadFile(indexPath).catch(err => console.error(err));
    win.webContents.on('devtools-opened', () => {
      win.webContents.closeDevTools();
    });
  } else {
    win.loadURL("http://localhost:5173");
    win.webContents.openDevTools();
  }
}

app.whenReady().then(createWindow);
