import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';

const source = await readFile(new URL('../src/js/layout.js', import.meta.url), 'utf8');
const window = {};
vm.runInContext(source, vm.createContext({ window }));
const layout = window.GroepenkaartLayout;
const plain = (value) => JSON.parse(JSON.stringify(value));
const box = { rails: 2, railWidth: 6 };
const item = (id, rail, slot, width = 1) => ({ id, rail, slot, width });

test('rows lists modules and free slots in reading order', () => {
   const items = [item('a', 1, 1), item('b', 1, 4, 2), item('c', 2, 2)];
   assert.deepEqual(plain(layout.rows(box, items)), [
      'a', null, null, 'b', null,
      null, 'c', null, null, null, null
   ]);
   assert.deepEqual(plain(layout.rows({ rails: 1, railWidth: 3 }, [])), [null, null, null]);
});

test('compactRows hides free slots at the edges and between modules on request', () => {
   const rows = [null, 'a', null, null, 'b', null];
   assert.deepEqual(plain(layout.compactRows(rows, false, false)), rows);
   assert.deepEqual(plain(layout.compactRows(rows, true, false)), ['a', null, null, 'b']);
   assert.deepEqual(plain(layout.compactRows(rows, false, true)), [null, 'a', 'b', null]);
   assert.deepEqual(plain(layout.compactRows(rows, true, true)), ['a', 'b']);
   assert.deepEqual(rows, [null, 'a', null, null, 'b', null], 'the input is not changed');
   assert.deepEqual(plain(layout.compactRows([null, null], true, false)), [], 'a box without modules can lose all rows');
   assert.deepEqual(plain(layout.compactRows([null, null], false, true)), [null, null], 'without modules there are no slots in between');
   assert.deepEqual(plain(layout.compactRows([], true, true)), []);
});

test('fits and freeRun respect the rail bounds and other modules', () => {
   const items = [item('a', 1, 1), item('b', 1, 4, 2)];
   assert.equal(layout.fits(box, items, 1, 2, 2), true);
   assert.equal(layout.fits(box, items, 1, 2, 3), false, 'overlaps b');
   assert.equal(layout.fits(box, items, 1, 6, 1), true);
   assert.equal(layout.fits(box, items, 1, 6, 2), false, 'past the end of the rail');
   assert.equal(layout.fits(box, items, 3, 1, 1), false, 'no third rail');
   assert.equal(layout.fits(box, items, 1, 1, 1, 'a'), true, 'a module does not block itself');
   assert.equal(layout.freeRun(box, items, 1, 2), 2);
   assert.equal(layout.freeRun(box, items, 1, 4), 0);
   assert.equal(layout.freeRun(box, items, 1, 1, 'a'), 3);
   assert.equal(layout.freeRun(box, items, 2, 1), 6);
   assert.equal(layout.itemAt(items, 1, 5).id, 'b');
});

test('nextFree finds the next free place after the item, wrapping to the start when needed', () => {
   const items = [item('a', 1, 1), item('b', 1, 2, 2), item('c', 1, 6)];
   assert.deepEqual(plain(layout.nextFree(box, items, 'a', 1)), { rail: 1, slot: 4 });
   assert.deepEqual(plain(layout.nextFree(box, items, 'b', 3)), { rail: 2, slot: 1 }, 'the free slots on rail 1 are too narrow');
   assert.deepEqual(plain(layout.nextFree(box, items, 'c', 1)), { rail: 2, slot: 1 });
   const full = [item('a', 1, 1, 6), item('b', 2, 1, 5)];
   assert.deepEqual(plain(layout.nextFree(box, full, 'b', 1)), { rail: 2, slot: 6 });
   assert.deepEqual(plain(layout.nextFree(box, full, 'a', 1)), { rail: 2, slot: 6 });
   assert.equal(layout.nextFree(box, full, 'b', 2), null);
   const before = [item('a', 1, 1), item('b', 1, 3, 4), item('c', 2, 1, 6)];
   assert.deepEqual(plain(layout.nextFree(box, before, 'c', 1)), { rail: 1, slot: 2 }, 'wraps to the start when nothing follows');
});

test('moving steps into a free slot or swaps with the neighbour on the same rail', () => {
   const items = [item('a', 1, 1), item('b', 1, 2, 2), item('c', 1, 5)];
   assert.deepEqual(plain(layout.move(box, items, 'a', 1)), { b: { rail: 1, slot: 1 }, a: { rail: 1, slot: 3 } });
   assert.deepEqual(plain(layout.move(box, items, 'b', 1)), { b: { rail: 1, slot: 3 } });
   assert.deepEqual(plain(layout.move(box, items, 'b', -1)), { b: { rail: 1, slot: 1 }, a: { rail: 1, slot: 3 } });
   assert.deepEqual(plain(layout.move(box, items, 'c', -1)), { c: { rail: 1, slot: 4 } });
   assert.equal(layout.move(box, items, 'a', -1), null, 'the first slot of the first rail cannot move left');
   assert.equal(layout.move(box, items, 'missing', 1), null);
});

test('moving past the end of a rail wraps to the next rail and back', () => {
   const items = [item('a', 1, 6), item('b', 2, 1, 2)];
   assert.deepEqual(plain(layout.move(box, items, 'a', 1)), { a: { rail: 2, slot: 1 }, b: { rail: 1, slot: 5 } },
      'swaps with the first module of the next rail');
   const free = [item('a', 1, 5, 2)];
   assert.deepEqual(plain(layout.move(box, free, 'a', 1)), { a: { rail: 2, slot: 1 } });
   assert.deepEqual(plain(layout.move(box, [item('a', 2, 1, 2)], 'a', -1)), { a: { rail: 1, slot: 5 } });
   assert.deepEqual(plain(layout.move(box, [item('a', 2, 1), item('b', 1, 5, 2)], 'a', -1)),
      { a: { rail: 1, slot: 6 }, b: { rail: 2, slot: 1 } }, 'swaps with the last module of the previous rail');
   assert.equal(layout.move(box, [item('a', 2, 6)], 'a', 1), null, 'the end of the last rail cannot move right');
});

test('moves that would make modules overlap are refused', () => {
   // b is wider than the room a leaves at the end of rail 1.
   assert.equal(layout.move(box, [item('x', 1, 1, 4), item('a', 1, 6), item('b', 2, 1, 3)], 'a', 1), null);
   // a fits at the start of rail 2 only if b moves, but b does not fit at the end of rail 1.
   assert.equal(layout.move(box, [item('x', 1, 1, 4), item('a', 1, 5, 2), item('b', 2, 1, 3)], 'a', 1), null);
});

test('outside lists the modules that no longer fit a smaller box, and sortByPosition orders rail by rail', () => {
   const items = [item('a', 2, 1), item('b', 1, 5, 2), item('c', 1, 1)];
   assert.deepEqual(layout.outside(items, 2, 6), []);
   assert.deepEqual(layout.outside(items, 1, 6).map((entry) => entry.id), ['a']);
   assert.deepEqual(layout.outside(items, 2, 5).map((entry) => entry.id), ['b']);
   assert.deepEqual(layout.sortByPosition(items).map((entry) => entry.id), ['c', 'b', 'a']);
   assert.deepEqual(items.map((entry) => entry.id), ['a', 'b', 'c'], 'the input is not changed');
});

test('drop clamps the slot onto the rail and reports whether the place is free', () => {
   const items = [item('a', 1, 1), item('b', 1, 4, 2)];
   assert.deepEqual(plain(layout.drop(box, items, 1, 2, 2)), { rail: 1, slot: 2, fits: true });
   assert.deepEqual(plain(layout.drop(box, items, 1, 3, 2)), { rail: 1, slot: 3, fits: false }, 'overlaps b');
   assert.deepEqual(plain(layout.drop(box, items, 2, 6, 3)), { rail: 2, slot: 4, fits: true }, 'pulled back onto the rail');
   assert.deepEqual(plain(layout.drop(box, items, 2, 0, 1)), { rail: 2, slot: 1, fits: true });
   assert.equal(layout.drop(box, items, 1, 1, 1, 'a').fits, true, 'a module does not block itself');
   assert.equal(layout.drop({ rails: 1, railWidth: 2 }, [], 1, 1, 3).fits, false, 'wider than the rail');
});
