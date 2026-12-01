import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparisonRatio, motionAllowed } from '../motion-stage.js';

test('clamps the comparison and falls back for non-finite input', () => {
  assert.deepEqual([-1, 0, .33, 1, 2, NaN, Infinity].map(comparisonRatio), [0, 0, .33, 1, 1, .5, .5]);
});

test('does no animation work while paused, reduced, invisible, empty or all still', () => {
  const play = { requested: true, reducedMotion: false, visible: true, activeLayers: 3, comparison: .45 };
  assert.equal(motionAllowed(play), true);
  for (const override of [{ requested: false }, { reducedMotion: true }, { visible: false }, { activeLayers: 0 }, { comparison: 1 }]) {
    assert.equal(motionAllowed({ ...play, ...override }), false);
  }
});
