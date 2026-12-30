export const HOME = 'https://app.bandapronta.com.br/';
/** The link of the page that is shown without internet. */
export const RETRY = 'bandapronta:retry';

/** What a musician needs from the computer. Anything else is refused. */
const ALLOWED = new Set(['media', 'midi', 'midiSysex', 'fullscreen', 'screen-wake-lock', 'speaker-selection', 'clipboard-sanitized-write', 'persistent-storage']);

export type Destination = 'here' | 'browser' | 'nowhere';

/** The system stays in this window; payments, messages and the site open in the browser, where the person is already signed in. */
export function destinationOf(url: string, home: string): Destination {
  const address = URL.parse(url);
  if (address?.origin === new URL(home).origin) {
    return 'here';
  }

  return address && ['https:', 'mailto:'].includes(address.protocol) ? 'browser' : 'nowhere';
}

export function allows(permission: string, origin: string, home: string): boolean {
  return ALLOWED.has(permission) && URL.parse(origin)?.origin === new URL(home).origin;
}
