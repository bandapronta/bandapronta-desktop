import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HOME, RETRY, allows, destinationOf } from '../src/address.ts';

test('the system stays in the window and the rest goes to the browser', () => {
  assert.equal(destinationOf('https://app.bandapronta.com.br/musicas', HOME), 'here');
  assert.equal(destinationOf('https://wa.me/5500000000000', HOME), 'browser');
  assert.equal(destinationOf('https://app.bandapronta.com.br.example.test/', HOME), 'browser');
  assert.equal(destinationOf('mailto:contato@example.test', HOME), 'browser');
});

test('nothing opens a file or a program of the computer', () => {
  for (const url of ['file:///C:/Windows/system32/calc.exe', 'ms-settings:', 'javascript:alert(1)', 'http://example.test/', RETRY, 'not an address']) {
    assert.equal(destinationOf(url, HOME), 'nowhere', url);
  }
});

test('only the system uses the microphone and the keyboard on the cable', () => {
  assert.ok(allows('media', HOME, HOME));
  assert.ok(allows('midi', 'https://app.bandapronta.com.br', HOME));
  assert.ok(!allows('media', 'https://example.test/', HOME));
  assert.ok(!allows('geolocation', HOME, HOME));
  assert.ok(!allows('openExternal', HOME, HOME));
});
