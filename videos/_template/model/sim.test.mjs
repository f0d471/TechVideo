import test from 'node:test';
import assert from 'node:assert/strict';
import {initialState} from './sim.ts';

test('初始对象状态自检', () => {
  const s = initialState();
  assert.equal(s.step, 0);
  assert.equal(s.stages.length, 3);
  assert.equal(s.busWriteEnable, true);
});
