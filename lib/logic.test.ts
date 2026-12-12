import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRoomVisuals,
  isRoomVisible,
  mixHex,
  ROOMS,
  smoothstep,
} from './rooms';
import {
  INITIAL_CIPHER_HEX,
  recoverXorKeyFromPrefix,
  W1SEGUY_CHALLENGE,
  xorDecryptHex,
  xorEncryptHex,
} from './xor';
import { executeTerminalCommand } from '../components/scene/terminal/commands';
import { generateMonogramTargets } from '../components/scene/stones/brilliant';

test('rooms smoothstep and neighbor culling work across all 8 rooms', () => {
  assert.equal(ROOMS.length, 8);
  assert.equal(smoothstep(0, 0.15, 0), 0);
  assert.equal(smoothstep(0, 0.15, 0.15), 1);
  assert.equal(isRoomVisible('hero', 'about'), true);
  assert.equal(isRoomVisible('hero', 'work'), false);
  assert.equal(isRoomVisible('certificates', 'writing'), true);
  assert.equal(isRoomVisible('certificates', 'hero'), false);
});

test('computeRoomVisuals blends first 15% from previous room and tints work room', () => {
  const startOfAbout = computeRoomVisuals('about', 0, 0);
  const heroEnd = ROOMS[0].camEnd;
  assert.deepEqual(startOfAbout.camera, heroEnd);

  const midAbout = computeRoomVisuals('about', 0.5, 0);
  assert.ok(midAbout.camera[0] > 4);
  assert.equal(midAbout.fov, 32);

  const workAster = computeRoomVisuals('work', 0.5, 0);
  const workBus = computeRoomVisuals('work', 0.5, 5);
  assert.notEqual(workAster.bgOuter, workBus.bgOuter);
  assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
});

test('XOR encryption, decryption and W1seGuy known-plaintext key recovery succeed', () => {
  const cipher = xorEncryptHex('HELLO WORLD', 'KEY');
  const { plaintext } = xorDecryptHex(cipher, 'KEY');
  assert.equal(plaintext, 'HELLO WORLD');

  const recovered = recoverXorKeyFromPrefix(
    INITIAL_CIPHER_HEX,
    W1SEGUY_CHALLENGE.knownPrefix,
    W1SEGUY_CHALLENGE.knownSuffix,
    W1SEGUY_CHALLENGE.key.length,
  );
  assert.equal(recovered.recoveredKey, W1SEGUY_CHALLENGE.key);
  assert.equal(recovered.plaintext, W1SEGUY_CHALLENGE.plaintext);
});

test('terminal commands return verified content and navigation intents', () => {
  const who = executeTerminalCommand('whoami');
  assert.ok(who.lines.some((l) => l.text.includes('Md. Emrul Hossain')));

  const proj = executeTerminalCommand('projects');
  assert.ok(proj.lines.some((l) => l.text.includes('PyVector')));
  assert.ok(proj.lines.some((l) => l.text.includes('Aster')));

  const certs = executeTerminalCommand('certs');
  assert.ok(certs.lines[0].text.includes('11'));

  const xorRes = executeTerminalCommand('xor');
  assert.ok(xorRes.lines.some((l) => l.text.includes(W1SEGUY_CHALLENGE.key)));

  const nav = executeTerminalCommand('goto lab');
  assert.equal(nav.navigateRoom, 'lab');

  const clr = executeTerminalCommand('clear');
  assert.equal(clr.clear, true);
});

test('monogram stone layout generates exact count of finite coordinates', () => {
  const stones = generateMonogramTargets(168);
  assert.equal(stones.length, 168);
  for (const s of stones) {
    assert.ok(Number.isFinite(s.target[0]) && Number.isFinite(s.target[1]) && Number.isFinite(s.target[2]));
    assert.ok(Number.isFinite(s.scatter[0]) && Number.isFinite(s.scatter[1]) && Number.isFinite(s.scatter[2]));
    assert.ok(s.scale > 0);
  }
});
