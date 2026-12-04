import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyVaultDeposit,
  computeFrankiniTheft,
  createHeistState,
  createInitialState,
  decidePostDepositTransition,
  evaluateHeistTap,
  pickNextCinematic,
  pickRouletteNumber,
  VAULT_MAX,
} from './engine';

test('initial state starts at vault 0 and respects autostart flag', () => {
  const titleState = createInitialState(false);
  assert.equal(titleState.phase, 'TITLE');
  assert.equal(titleState.vaultAmount, 0);

  const playState = createInitialState(true);
  assert.equal(playState.phase, 'READY_TO_PULL');
  assert.equal(playState.vaultAmount, 0);
});

test('pickRouletteNumber stays within 1..100 and avoids repeating previous number', () => {
  for (let i = 0; i < 200; i++) {
    const n = pickRouletteNumber(42);
    assert.ok(n >= 1 && n <= 100);
    assert.notEqual(n, 42);
  }
  // Boundary checks with deterministic rng
  assert.equal(pickRouletteNumber(null, () => 0), 1);
  assert.equal(pickRouletteNumber(null, () => 0.9999), 100);
});

test('applyVaultDeposit sums up and caps at 100 with reachedFull flag', () => {
  assert.deepEqual(applyVaultDeposit(0, 35), { nextVault: 35, reachedFull: false });
  assert.deepEqual(applyVaultDeposit(35, 64), { nextVault: 99, reachedFull: false });
  assert.deepEqual(applyVaultDeposit(35, 65), { nextVault: VAULT_MAX, reachedFull: true });
  assert.deepEqual(applyVaultDeposit(80, 50), { nextVault: VAULT_MAX, reachedFull: true });
});

test('decidePostDepositTransition triggers Frankini on 3rd deposit and Cinematic at 100', () => {
  assert.deepEqual(decidePostDepositTransition(25, 1), {
    nextEvent: 'NEXT_PULL',
    nextDepositsCounter: 1,
  });
  assert.deepEqual(decidePostDepositTransition(60, 2), {
    nextEvent: 'NEXT_PULL',
    nextDepositsCounter: 2,
  });
  assert.deepEqual(decidePostDepositTransition(85, 3), {
    nextEvent: 'HEIST',
    nextDepositsCounter: 0,
  });
  // Hitting 100 immediately triggers cinematic
  assert.deepEqual(decidePostDepositTransition(100, 2), {
    nextEvent: 'CINEMATIC',
    nextDepositsCounter: 2,
  });
  // If 3rd deposit hits 100, play cinematic first and set counter to 2 so Frankini comes next deposit
  assert.deepEqual(decidePostDepositTransition(100, 3), {
    nextEvent: 'CINEMATIC',
    nextDepositsCounter: 2,
  });
});

test('computeFrankiniTheft subtracts 10..60 and never goes below 0', () => {
  const minTheft = computeFrankiniTheft(80, () => 0);
  assert.equal(minTheft.stolenAmount, 10);
  assert.equal(minTheft.nextVault, 70);

  const maxTheft = computeFrankiniTheft(80, () => 0.9999);
  assert.equal(maxTheft.stolenAmount, 60);
  assert.equal(maxTheft.nextVault, 20);

  const floorClamp = computeFrankiniTheft(25, () => 0.9999);
  assert.equal(floorClamp.stolenAmount, 60);
  assert.equal(floorClamp.nextVault, 0);
});

test('createHeistState produces 4 distinct numbers 1..100 and a valid target sequence', () => {
  const heist = createHeistState();
  assert.equal(heist.buttonNumbers.length, 4);
  assert.equal(new Set(heist.buttonNumbers).size, 4);
  for (const n of heist.buttonNumbers) {
    assert.ok(n >= 1 && n <= 100);
  }
  assert.deepEqual([...heist.targetSequence].sort((a, b) => a - b), [...heist.buttonNumbers].sort((a, b) => a - b));
});

test('evaluateHeistTap tracks 4 correct taps to zap or fails immediately on wrong tap', () => {
  let heist = createHeistState();
  const [n0, n1, n2, n3] = heist.targetSequence;

  // Wrong tap first
  const failRes = evaluateHeistTap(heist, n1);
  assert.equal(failRes.outcome, 'wrong');
  assert.equal(failRes.nextHeist.frankiniStage, 'walking_steal');

  // Correct sequence of 4
  let r = evaluateHeistTap(heist, n0);
  assert.equal(r.outcome, 'correct_continue');
  heist = r.nextHeist;

  // Duplicate tap on already matched button is ignored
  const dup = evaluateHeistTap(heist, n0);
  assert.equal(dup.outcome, 'ignored');

  r = evaluateHeistTap(heist, n1);
  assert.equal(r.outcome, 'correct_continue');
  heist = r.nextHeist;

  r = evaluateHeistTap(heist, n2);
  assert.equal(r.outcome, 'correct_continue');
  heist = r.nextHeist;

  r = evaluateHeistTap(heist, n3);
  assert.equal(r.outcome, 'correct_complete');
  assert.equal(r.nextHeist.frankiniStage, 'walking_zap');
});

test('pickNextCinematic cycles all 3 without repeating before reset', () => {
  const c1 = pickNextCinematic([]);
  const c2 = pickNextCinematic(c1.nextSeen);
  const c3 = pickNextCinematic(c2.nextSeen);
  assert.equal(new Set([c1.chosen, c2.chosen, c3.chosen]).size, 3);
  const c4 = pickNextCinematic(c3.nextSeen);
  assert.equal(c4.nextSeen.length, 1);
});
