"use strict";
const electron = require("electron");
const path = require("node:path");
const fs = require("node:fs");
let DIST;
let VITE_PUBLIC;
let win;
const VITE_DEV_SERVER_URL = process.env["VITE_DEV_SERVER_URL"];
function log(msg) {
  try {
    const logPath = path.join(electron.app.getPath("userData"), "server-debug.log");
    fs.appendFileSync(logPath, `[${(/* @__PURE__ */ new Date()).toISOString()}] ${msg}
`);
  } catch (e) {
    console.log(msg);
  }
}
function createWindow() {
  win = new electron.BrowserWindow({
    width: 1400,
    height: 900,
    icon: path.join(VITE_PUBLIC, "icon.png"),
    frame: false,
    // Custom frame
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  win.webContents.on("did-finish-load", () => {
    win == null ? void 0 : win.webContents.send("main-process-message", (/* @__PURE__ */ new Date()).toLocaleString());
  });
  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL);
  } else {
    win.loadFile(path.join(DIST, "index.html"));
  }
}
electron.app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    electron.app.quit();
    win = null;
  }
});
electron.app.on("activate", () => {
  if (electron.BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
electron.app.whenReady().then(() => {
  DIST = path.join(__dirname, "../dist");
  VITE_PUBLIC = electron.app.isPackaged ? DIST : path.join(__dirname, "../public");
  try {
    let serverPath;
    if (electron.app.isPackaged) {
      serverPath = path.join(process.resourcesPath, "dist-server", "server.js");
    } else {
      serverPath = path.join(__dirname, "../dist-server/server.js");
    }
    log(`Attempting to require server from: ${serverPath}`);
    if (fs.existsSync(serverPath)) {
      process.env.PORT = "5000";
      const server = require(serverPath);
      log(`Server module loaded. Keys: ${Object.keys(server).join(", ")}`);
      if (server && typeof server.startServer === "function") {
        server.startServer();
        log("Server started via startServer() method.");
      } else if (server && typeof server.run === "function") {
        server.run();
        log("Server started via run() method.");
      } else {
        log("ERROR: No startServer or run function found. Available exports: " + JSON.stringify(Object.keys(server)));
      }
    } else {
      log("ERROR: Server file not found at path: " + serverPath);
    }
  } catch (e) {
    log(`ERROR: Failed to start server: ${e.message}
Stack: ${e.stack}`);
    console.error("Failed to start server:", e);
  }
  electron.ipcMain.on("window-minimize", () => win == null ? void 0 : win.minimize());
  electron.ipcMain.on("window-maximize", () => {
    if (win == null ? void 0 : win.isMaximized()) {
      win.unmaximize();
    } else {
      win == null ? void 0 : win.maximize();
    }
  });
  electron.ipcMain.on("window-close", () => win == null ? void 0 : win.close());
  createWindow();
});
