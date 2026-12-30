import { Notification } from 'electron';
import updater from 'electron-updater';
import type { textsIn } from './texts.ts';

const SIX_HOURS = 6 * 60 * 60 * 1000;

/** Downloaded in silence and installed when the window closes, never in the middle of a show. */
export function keepUpdated(texts: ReturnType<typeof textsIn>): void {
  const { autoUpdater } = updater;
  autoUpdater.logger = null;
  autoUpdater.on('update-downloaded', () => new Notification({ title: texts.updated, body: texts.updatedDetail, silent: true }).show());
  // Without internet, the next look finds it.
  autoUpdater.on('error', () => undefined);
  const look = () => void autoUpdater.checkForUpdates().catch(() => null);
  look();
  setInterval(look, SIX_HOURS);
}
