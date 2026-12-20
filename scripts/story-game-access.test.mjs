import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasCompletedStory } from '../apps/web/src/lib/story-game-access.ts';

test('terminar el cuento desbloquea el juego sin guardarlo como favorito', () => {
  assert.equal(hasCompletedStory({ finished: true, readThrough: true, saved: false }), true);
  assert.equal(hasCompletedStory({ finished: true }), true);
});

test('guardar un cuento sin terminarlo no desbloquea el juego', () => {
  assert.equal(hasCompletedStory({ saved: true, finished: false }), false);
  assert.equal(hasCompletedStory({ saved: true }), false);
  for (const invalid of [null, undefined, true, 'true', { finished: 'true' }]) {
    assert.equal(hasCompletedStory(invalid), false);
  }
});
