import { app, BrowserWindow, ipcMain } from 'electron'
import path from 'node:path'
import fs from 'node:fs'

// These will be set after app is ready
let DIST: string;
let VITE_PUBLIC: string;

let win: BrowserWindow | null

const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']

// Log function to help debugging in prod
function log(msg: string) {
    try {
        const logPath = path.join(app.getPath('userData'), 'server-debug.log');
        fs.appendFileSync(logPath, `[${new Date().toISOString()}] ${msg}\n`);
    } catch (e) {
        console.log(msg); // Fallback to console in case app is not ready
    }
}

function createWindow() {
    win = new BrowserWindow({
        width: 1400,
        height: 900,
        icon: path.join(VITE_PUBLIC, 'icon.png'),
        frame: false, // Custom frame
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            nodeIntegration: false,
            contextIsolation: true,
        },
    })

    win.webContents.on('did-finish-load', () => {
        win?.webContents.send('main-process-message', (new Date).toLocaleString())
    })

    if (VITE_DEV_SERVER_URL) {
        win.loadURL(VITE_DEV_SERVER_URL)
    } else {
        win.loadFile(path.join(DIST, 'index.html'))
    }
}

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit()
        win = null
    }
})

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow()
    }
})

app.whenReady().then(() => {
    // Set paths now that app is ready
    DIST = path.join(__dirname, '../dist');
    VITE_PUBLIC = app.isPackaged ? DIST : path.join(__dirname, '../public');

    // Start Backend Server (In-Process)
    try {
        let serverPath;
        if (app.isPackaged) {
            // Prod: in extraResources/dist-server/server.js
            serverPath = path.join(process.resourcesPath, 'dist-server', 'server.js');
        } else {
            // Dev: ../dist-server/server.js
            serverPath = path.join(__dirname, '../dist-server/server.js');
        }

        log(`Attempting to require server from: ${serverPath}`);

        if (fs.existsSync(serverPath)) {
            process.env.PORT = '5000';
            const server = require(serverPath);
            log(`Server module loaded. Keys: ${Object.keys(server).join(', ')}`);

            if (server && typeof server.startServer === 'function') {
                server.startServer();
                log('Server started via startServer() method.');
            } else if (server && typeof server.run === 'function') {
                server.run();
                log('Server started via run() method.');
            } else {
                log('ERROR: No startServer or run function found. Available exports: ' + JSON.stringify(Object.keys(server)));
            }
        } else {
            log('ERROR: Server file not found at path: ' + serverPath);
        }

    } catch (e: any) {
        log(`ERROR: Failed to start server: ${e.message}\nStack: ${e.stack}`);
        console.error("Failed to start server:", e);
    }

    // Register IPC handlers ONCE before creating the window
    ipcMain.on('window-minimize', () => win?.minimize());
    ipcMain.on('window-maximize', () => {
        if (win?.isMaximized()) {
            win.unmaximize();
        } else {
            win?.maximize();
        }
    });
    ipcMain.on('window-close', () => win?.close());

    createWindow();
})
