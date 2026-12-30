import { readFileSync, writeFileSync } from 'node:fs';

export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WindowPlace {
  area?: Area;
  maximized: boolean;
}

const LEAST = { width: 380, height: 560 };
/** Enough of the title bar to hold and drag. */
const HOLD = 120;

export function readPlace(file: string): WindowPlace {
  try {
    const { area, maximized } = JSON.parse(readFileSync(file, 'utf8')) as WindowPlace;
    const whole = area && [area.x, area.y, area.width, area.height].every(Number.isFinite) && area.width >= LEAST.width && area.height >= LEAST.height;
    return { ...(whole && { area }), maximized: !!maximized };
  } catch {
    return { maximized: false };
  }
}

export function keepPlace(file: string, place: WindowPlace): void {
  try {
    writeFileSync(file, JSON.stringify(place));
  } catch {
    // The window opens in the usual place next time.
  }
}

/** A window kept on a screen that was unplugged would open where nobody sees it. */
export function reachable(area: Area, screens: readonly Area[]): boolean {
  return screens.some((screen) => Math.min(area.x + area.width, screen.x + screen.width) - Math.max(area.x, screen.x) >= HOLD && area.y >= screen.y && area.y < screen.y + screen.height - HOLD);
}
