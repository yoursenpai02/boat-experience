import test from 'node:test';
import assert from 'node:assert/strict';
import { BOAT_CATALOG, SOUND_PROFILES } from '../data/catalog.ts';
import {
  addItemToBag,
  calculateAcousticMetrics,
  calculateBagTotals,
  computeWaveAmplitude,
  deserializeBag,
  filterProductsByCategory,
  formatINR,
  recommendProducts,
  removeBagItem,
  serializeBag,
  updateBagQuantity,
} from './audioLogic.ts';

test('formatINR formats Indian currency grouping cleanly', () => {
  assert.equal(formatINR(1299), '₹1,299');
  assert.equal(formatINR(2499), '₹2,499');
  assert.equal(formatINR(125000), '₹1,25,000');
  assert.equal(formatINR(0), '₹0');
});

test('Unified catalog separates Rockerz 550 and Rockerz 551ANC accurately', () => {
  const ids = new Set(BOAT_CATALOG.map((p) => p.id));
  assert.equal(ids.size, BOAT_CATALOG.length);
  const r550 = BOAT_CATALOG.find((p) => p.id === 'rockerz-550')!;
  const r551 = BOAT_CATALOG.find((p) => p.id === 'rockerz-551anc')!;
  assert.ok(r550.specs.some((s) => s.value.includes('50mm')));
  assert.ok(r551.specs.some((s) => s.value.includes('35dB')));
});

test('filterProductsByCategory returns expected subsets', () => {
  assert.equal(filterProductsByCategory(BOAT_CATALOG, 'All').length, BOAT_CATALOG.length);
  const airdopes = filterProductsByCategory(BOAT_CATALOG, 'Airdopes');
  assert.ok(airdopes.length >= 3);
  assert.ok(airdopes.every((p) => p.category === 'Airdopes'));

  const wearables = filterProductsByCategory(BOAT_CATALOG, 'Smart Wearables');
  assert.ok(wearables.length >= 2);
  assert.ok(wearables.every((p) => p.category === 'Smart Wearables'));
});

test('recommendProducts ranks Gaming under ₹1,500 accurately', () => {
  const recs = recommendProducts(BOAT_CATALOG, 'Gaming', 'under-1500');
  assert.equal(recs.length, 3);
  assert.ok(recs[0].product.id === 'airdopes-311-pro' || recs[0].product.id === 'airdopes-141');
  assert.equal(recs[0].exactBudgetMatch, true);
});

test('recommendProducts honors optional category filter with fallback', () => {
  const speakerRecs = recommendProducts(BOAT_CATALOG, 'Music', 'above-2500', 'Stone Speakers');
  assert.ok(speakerRecs.length >= 2);
  assert.equal(speakerRecs[0].product.id, 'stone-1200');
  assert.ok(speakerRecs.every((r) => r.product.category === 'Stone Speakers'));
});

test('recommendProducts ranks Travel in ₹1,500–₹2,500 accurately', () => {
  const recs = recommendProducts(BOAT_CATALOG, 'Travel', '1500-2500');
  assert.equal(recs.length, 3);
  assert.ok(
    recs[0].product.id === 'nirvana-ion-anc' || recs[0].product.id === 'rockerz-551anc'
  );
  assert.equal(recs[0].exactBudgetMatch, true);
});

test('Sound Lab EQ metrics and waveform math respond to slider gains', () => {
  const bassProfile = SOUND_PROFILES.find((p) => p.id === 'BASS')!;
  const metrics = calculateAcousticMetrics(bassProfile.eqGains);
  assert.equal(metrics.peakBandIndex, 0);
  assert.ok(metrics.bassWeight > 70);

  const flatAmp = Math.abs(computeWaveAmplitude(0.5, 1.2, [-12, -12, -12, -12, -12]));
  const boostedAmp = Math.abs(computeWaveAmplitude(0.5, 1.2, [12, 12, 12, 12, 12]));
  assert.ok(boostedAmp > flatAmp);
  assert.equal(computeWaveAmplitude(0, 1.2, bassProfile.eqGains), 0);
  assert.equal(computeWaveAmplitude(1, 1.2, bassProfile.eqGains), 0);
});

test('Shopping bag state transitions, totals, and localStorage round-trip', () => {
  let bag = addItemToBag([], 'rockerz-551anc', 'Stellar Black', '#141416');
  bag = addItemToBag(bag, 'rockerz-551anc', 'Stellar Black', '#141416');
  bag = addItemToBag(bag, 'airdopes-141', 'Bold Black', '#111113');

  assert.equal(bag.length, 2);
  assert.equal(bag[0].quantity, 2);

  const totals = calculateBagTotals(bag, BOAT_CATALOG);
  assert.equal(totals.totalItems, 3);
  assert.equal(totals.subtotalINR, 2499 * 2 + 999);
  assert.ok(totals.savingsINR > 0);

  bag = updateBagQuantity(bag, 'airdopes-141', 'Bold Black', -1);
  assert.equal(bag.length, 1);

  const serialized = serializeBag(bag);
  const validIds = new Set(BOAT_CATALOG.map((p) => p.id));
  const restored = deserializeBag(serialized, validIds);
  assert.deepEqual(restored, bag);

  const afterRemove = removeBagItem(restored, 'rockerz-551anc', 'Stellar Black');
  assert.equal(afterRemove.length, 0);
  assert.deepEqual(deserializeBag('not-valid-json', validIds), []);
});
