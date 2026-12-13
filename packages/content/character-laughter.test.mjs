import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { glob } from 'node:fs/promises';

test('cada ficha de personaje define una risa propia', async () => {
  const files = await Array.fromAsync(glob('metadata/finalizador/personajes/*/ficha.json'));
  const profiles = await Promise.all(files.map(async file => {
    const character = JSON.parse(await readFile(file, 'utf8'));
    assert.ok(character.laughter, file + ' debe definir su risa');
    return [file, character.laughter];
  }));
  const signatures = profiles.map(([, laugh]) => [laugh.start ?? '', laugh.repeat, laugh.defaultRepeats].join('|'));
  assert.equal(new Set(signatures).size, signatures.length, 'Las risas deben distinguir a cada personaje');
});
