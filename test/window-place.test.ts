import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { keepPlace, reachable, readPlace } from '../src/window-place.ts';

const area = { x: 10, y: 20, width: 1200, height: 800 };
const screen = { x: 0, y: 0, width: 1920, height: 1040 };

test('the window comes back where it was', () => {
  const file = join(mkdtempSync(join(tmpdir(), 'bandapronta-')), 'window.json');
  assert.deepEqual(readPlace(file), { maximized: false });
  keepPlace(file, { area, maximized: true });
  assert.deepEqual(readPlace(file), { area, maximized: true });
  writeFileSync(file, '{"area":{"x":1},"maximized":false}');
  assert.deepEqual(readPlace(file), { maximized: false });
});

test('a window on a screen that is gone is not used', () => {
  assert.ok(reachable(area, [screen]));
  assert.ok(!reachable({ ...area, x: 2500 }, [screen]));
  assert.ok(reachable({ ...area, x: 2500 }, [screen, { ...screen, x: 1920 }]));
  assert.ok(!reachable({ ...area, y: -300 }, [screen]));
});
