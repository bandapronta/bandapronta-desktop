import { join } from 'node:path';
import { BrowserWindow, Menu, app, dialog, net, screen, session, shell } from 'electron';
import { HOME, RETRY, allows, destinationOf } from './address.ts';
import { textsIn } from './texts.ts';
import { keepUpdated } from './updates.ts';
import { keepPlace, reachable, readPlace } from './window-place.ts';

const home = app.isPackaged ? HOME : (process.env['BANDAPRONTA_ADDRESS'] ?? HOME);
const OFFLINE = join(import.meta.dirname, '../assets/offline.html');
const BACKGROUND = '#080a10';
const LOOK_AGAIN = 4000;
const ABORTED = -3;

let window: BrowserWindow | null = null;

function open(): void {
  const texts = textsIn(app.getLocale());
  const file = join(app.getPath('userData'), 'window.json');
  const { area, maximized } = readPlace(file);
  const seen = area && reachable(area, screen.getAllDisplays().map(({ workArea }) => workArea));
  const created = new BrowserWindow({
    ...(seen ? area : { width: 1360, height: 860 }),
    minWidth: 380,
    minHeight: 560,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: BACKGROUND,
    // A song goes on playing at the right time with the window minimized.
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false },
  });
  window = created;
  if (maximized) {
    created.maximize();
  }

  const { webContents } = created;
  let waiting: NodeJS.Timeout | undefined;
  const enter = () => {
    clearInterval(waiting);
    void created.loadURL(home).catch(() => undefined);
  };
  webContents.setWindowOpenHandler(({ url }) => {
    if (destinationOf(url, home) !== 'nowhere') {
      void shell.openExternal(url);
    }

    return { action: 'deny' };
  });
  webContents.on('will-navigate', (event) => {
    const destination = destinationOf(event.url, home);
    if (destination !== 'here') {
      event.preventDefault();
    }

    if (event.url === RETRY) {
      enter();
    } else if (destination === 'browser') {
      void shell.openExternal(event.url);
    }
  });
  webContents.on('did-fail-load', (_event, code, _description, _url, mainFrame) => {
    if (mainFrame && code !== ABORTED) {
      clearInterval(waiting);
      void created.loadFile(OFFLINE);
      waiting = setInterval(() => net.isOnline() && enter(), LOOK_AGAIN);
    }
  });
  webContents.on('will-prevent-unload', (event) => {
    const leaves = dialog.showMessageBoxSync(created, { type: 'question', message: texts.notSaved, detail: texts.notSavedDetail, buttons: [texts.wait, texts.leave], defaultId: 0, cancelId: 0, noLink: true });
    if (leaves) {
      event.preventDefault();
    }
  });
  created.once('ready-to-show', () => created.show());
  created.on('close', () => keepPlace(file, { area: created.getNormalBounds(), maximized: created.isMaximized() }));
  created.on('closed', () => {
    clearInterval(waiting);
    window = null;
  });
  enter();
}

function menu(): Menu {
  const texts = textsIn(app.getLocale());
  return Menu.buildFromTemplate([
    { label: texts.file, submenu: [{ role: 'quit', label: texts.quit }] },
    { role: 'editMenu', label: texts.edit },
    { label: texts.view, submenu: [{ role: 'reload', label: texts.reload }, { type: 'separator' }, { role: 'resetZoom', label: texts.usualSize }, { role: 'zoomIn', label: texts.larger }, { role: 'zoomOut', label: texts.smaller }, { type: 'separator' }, { role: 'togglefullscreen', label: texts.fullScreen }] },
  ]);
}

if (app.requestSingleInstanceLock()) {
  app.setAppUserModelId('br.com.bandapronta.desktop');
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
  app.on('second-instance', () => {
    if (window?.isMinimized()) {
      window.restore();
    }

    window?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  void app.whenReady().then(() => {
    session.defaultSession.setPermissionRequestHandler((_contents, permission, answer, { requestingUrl }) => answer(allows(permission, requestingUrl, home)));
    session.defaultSession.setPermissionCheckHandler((_contents, permission, origin) => allows(permission, origin, home));
    Menu.setApplicationMenu(menu());
    open();
    if (app.isPackaged) {
      keepUpdated(textsIn(app.getLocale()));
    }
  });
} else {
  app.quit();
}
