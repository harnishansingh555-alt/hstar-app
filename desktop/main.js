const { app, BrowserWindow, shell, session, Menu } = require("electron");
const path = require("path");

const SITE = "https://hstar.chat/";
// Google sign-in refuses browsers that say "Electron", so the app introduces itself as plain Chrome.
const UA = app.userAgentFallback.replace(/\s*Electron\/\S+/i, "").replace(/\s*hstar-desktop\/\S+/i, "");

if (!app.requestSingleInstanceLock()) app.quit();

let win;
function createWindow() {
  win = new BrowserWindow({
    width: 1200, height: 800, minWidth: 420, minHeight: 600,
    backgroundColor: "#FFFFFF",
    icon: path.join(__dirname, "build", "icon.png"),
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, sandbox: true }
  });
  win.webContents.setUserAgent(UA);
  win.loadURL(SITE);

  // Offline page when the site cannot be reached.
  win.webContents.on("did-fail-load", (_e, code, _d, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, "offline.html"));
  });

  // Google sign-in popups stay inside the app; every other outside link opens in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    const u = new URL(url);
    if (u.hostname.endsWith("google.com") || u.hostname.endsWith("gstatic.com")) {
      return { action: "allow", overrideBrowserWindowOptions: { width: 500, height: 650, autoHideMenuBar: true } };
    }
    if (u.hostname === "hstar.chat") return { action: "allow" };
    shell.openExternal(url);
    return { action: "deny" };
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // Microphone (live voice) and clipboard are allowed for hstar.chat only.
  session.defaultSession.setPermissionRequestHandler((wc, permission, cb) => {
    const ok = new URL(wc.getURL()).hostname === "hstar.chat" && ["media", "clipboard-read", "clipboard-sanitized-write", "notifications"].includes(permission);
    cb(ok);
  });
  createWindow();
  app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
});
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
