const assert = require('assert');
const C = require('../src/core.js');
(async () => {
  let pass = 0; const t = (name, fn) => { fn(); pass++; console.log('ok -', name); };

  t('parseCSV valid + errors', () => {
    const { txs, errors } = C.parseCSV(
      'from,to,amount,timestamp,label\n' +
      'alice,bob,100,2027-01-01T09:00:00Z,salary\n' +
      'alice,carol,-5,2027-01-02T09:00:00Z,\n' +
      'alice,carol,50,not-a-date,\n');
    assert.strictEqual(txs.length, 1);
    assert.strictEqual(errors.length, 2);
  });
  t('parseCSV bad header', () => {
    assert.strictEqual(C.parseCSV('a,b,c\n1,2,3').txs.length, 0);
  });

  const exposedCSV = ['from,to,amount,timestamp,label'];
  for (let i = 0; i < 6; i++)
    exposedCSV.push(`employer,alice,3000,2026-0${i + 1}-01T09:00:00Z,salary`);
  const exposed = C.analyze(C.parseCSV(exposedCSV.join('\n')).txs);
  t('payroll pattern scores highly exposed', () => {
    assert.ok(exposed.overall >= 70, 'overall=' + exposed.overall);
    assert.strictEqual(exposed.factors.find(f => f.id === 'reuse').score, 100);
    assert.strictEqual(exposed.factors.find(f => f.id === 'labels').score, 100);
  });

  const shieldedCSV = ['from,to,amount,timestamp,label',
    'a1,b1,100,2026-01-03T14:22:00Z,', 'a2,b2,50,2026-01-07T03:11:00Z,',
    'a3,b3,100,2026-01-19T22:47:00Z,', 'a4,b4,50,2026-02-02T08:05:00Z,',
    'a5,b5,100,2026-02-21T19:31:00Z,', 'a6,b6,50,2026-03-09T11:58:00Z,'];
  const shielded = C.analyze(C.parseCSV(shieldedCSV.join('\n')).txs);
  t('shielded pattern scores far lower', () => {
    assert.ok(shielded.overall < exposed.overall - 40,
      `shielded=${shielded.overall} exposed=${exposed.overall}`);
  });

  t('denomination split sums exactly', () => {
    for (const amt of [3000, 1234.5, 99.9, 0.3, 10000]) {
      const legs = C.splitDenominations(amt);
      assert.ok(Math.abs(legs.reduce((a, b) => a + b, 0) - amt) < 1e-9, amt);
    }
    assert.deepStrictEqual(C.splitDenominations(0), []);
    assert.deepStrictEqual(C.splitDenominations(-5), []);
  });

  t('plan is deterministic per seed and jittered', () => {
    const p1 = C.planPayment(3000, { seed: 7 });
    const p2 = C.planPayment(3000, { seed: 7 });
    assert.deepStrictEqual(p1, p2);
    assert.ok(p1.legs.every(l => l.delayMinutes >= 0 && l.delayMinutes <= 360));
    assert.strictEqual(p1.residual, 0);
  });
  t('residual flagged', () => {
    assert.ok(C.planPayment(100.05, { seed: 1 }).residual > 0);
  });

  const receipt = await C.makeReceipt(
    { salt: 's3cret', from: 'alice', to: 'bob', amount: 250, ts: '2027-01-10T10:00:00Z' });
  t('receipt commitment is sha256 hex', () => assert.match(receipt.commitment, /^[0-9a-f]{64}$/));
  assert.strictEqual(await C.verifyReceipt(receipt.commitment, receipt.reveal), true);
  pass++; console.log('ok - receipt verifies with true reveal');
  assert.strictEqual(await C.verifyReceipt(receipt.commitment,
    { ...receipt.reveal, amount: 251 }), false);
  pass++; console.log('ok - receipt rejects tampered amount');

  console.log(`\n${pass} tests passed`);
})().catch(e => { console.error(e); process.exit(1); });
