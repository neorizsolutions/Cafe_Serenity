import assert from 'node:assert/strict';
import test from 'node:test';
import { BREAKFAST_IDS, CAFE_ITEMS, CHAAYA, matchesDish } from './items.ts';

function names(query) {
  return [...CAFE_ITEMS, CHAAYA].filter(item => matchesDish(item, query)).map(item => item.name);
}

test('both biriyani spellings and Malayalam find all eight dishes', () => {
  const biriyanis = names('biriyani');
  assert.equal(biriyanis.length, 8);
  assert.deepEqual(names(' BiRyAnI '), biriyanis);
  assert.deepEqual(names('ബിരിയാണി'), biriyanis);
  assert.deepEqual(names('ബിര്യാണി'), biriyanis);
  assert.deepEqual(names('മലബാർ ബിരിയാനി'), ['Malabar Biriyani']);
  assert.deepEqual(names('Malabar Biryani'), ['Malabar Biriyani']);
});

test('chaaya is a single enquiry, independent of the priced food list', () => {
  for (const term of ['tea', 'chaya', 'chaaya', 'chai', 'ചായ']) {
    assert.deepEqual(names(term), ['Chaaya']);
  }
  assert.equal('price' in CHAAYA, false);
  assert.equal(CAFE_ITEMS.length, 23);
});

test('breakfast and snacks are searchable in both languages', () => {
  assert.deepEqual(BREAKFAST_IDS.map(id => CAFE_ITEMS.find(item => item.id === id)?.price), [12, 12]);
  for (const term of ['idly', 'ഇഡലി']) assert.deepEqual(names(term), ['Idli']);
  for (const term of ['medu vada', 'uzhunnu-vada', 'ഉഴുന്നുവട']) assert.deepEqual(names(term), ['Vada']);
  assert.deepEqual(names('പഴം പൊരി'), ['Pazham Pori']);
  assert.deepEqual(names('no such dish'), []);
  assert.deepEqual(names('---'), []);
  assert.equal(names('  ').length, 24);
});
