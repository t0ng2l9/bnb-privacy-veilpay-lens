// VeilPay Lens core — pure, dependency-free privacy analysis + payment planning.
// Works in browser (window.VeilCore) and Node (module.exports) for tests.
(function (global) {
  'use strict';

  // ---------- CSV parsing ----------
  // Expected columns (header row, case-insensitive): from,to,amount,timestamp[,label]
  function parseCSV(text) {
    const lines = String(text || '').trim().split(/\r?\n/).filter(l => l.trim());
    if (!lines.length) return { txs: [], errors: ['empty input'] };
    const head = lines[0].split(',').map(s => s.trim().toLowerCase());
    const idx = n => head.indexOf(n);
    const [iF, iT, iA, iTs, iL] = [idx('from'), idx('to'), idx('amount'), idx('timestamp'), idx('label')];
    if ([iF, iT, iA, iTs].some(i => i < 0))
      return { txs: [], errors: ['header must contain from,to,amount,timestamp'] };
    const txs = [], errors = [];
    for (let r = 1; r < lines.length; r++) {
      const c = lines[r].split(',').map(s => s.trim());
      const amount = Number(c[iA]);
      const ts = Date.parse(c[iTs]);
      if (!c[iF] || !c[iT]) { errors.push(`row ${r + 1}: missing address`); continue; }
      if (!isFinite(amount) || amount <= 0) { errors.push(`row ${r + 1}: bad amount`); continue; }
      if (!isFinite(ts)) { errors.push(`row ${r + 1}: bad timestamp`); continue; }
      txs.push({ from: c[iF], to: c[iT], amount, ts, label: iL >= 0 ? (c[iL] || '') : '' });
    }
    return { txs, errors };
  }

  // ---------- Privacy exposure analysis ----------
  // Each factor scored 0..100 (100 = fully exposed). Weighted overall.
  function analyze(txs) {
    if (!txs.length) return null;
    const n = txs.length;
    const senders = new Map(), receivers = new Map(), amounts = new Map();
    for (const t of txs) {
      senders.set(t.from, (senders.get(t.from) || 0) + 1);
      receivers.set(t.to, (receivers.get(t.to) || 0) + 1);
      const key = t.amount.toFixed(2);
      amounts.set(key, (amounts.get(key) || 0) + 1);
    }
    // 1. Address reuse: share of txs whose sender appears more than once
    const reused = txs.filter(t => senders.get(t.from) > 1).length;
    const reuse = Math.round(100 * reused / n);
    // 2. Amount uniqueness (k-anonymity): unique amounts are fingerprints
    const uniqueAmt = txs.filter(t => amounts.get(t.amount.toFixed(2)) === 1).length;
    const amountUniq = Math.round(100 * uniqueAmt / n);
    // 3. Round-number fingerprint: amounts that are exact multiples of 50/100 look like salaries/rent
    const round = txs.filter(t => Number.isInteger(t.amount) && t.amount % 50 === 0).length;
    const roundness = Math.round(100 * round / n);
    // 4. Timing regularity: coefficient of variation of inter-arrival gaps per sender.
    //    Very regular gaps (low CV) => predictable schedule => exposed.
    const bySender = new Map();
    for (const t of txs) { if (!bySender.has(t.from)) bySender.set(t.from, []); bySender.get(t.from).push(t.ts); }
    let regSum = 0, regCount = 0;
    for (const times of bySender.values()) {
      if (times.length < 3) continue;
      times.sort((a, b) => a - b);
      const gaps = [];
      for (let i = 1; i < times.length; i++) gaps.push(times[i] - times[i - 1]);
      const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
      if (!mean) continue;
      const sd = Math.sqrt(gaps.reduce((a, g) => a + (g - mean) ** 2, 0) / gaps.length);
      const cv = sd / mean;
      regSum += Math.max(0, Math.min(100, 100 * (1 - cv))); // cv=0 ->100 exposed, cv>=1 ->0
      regCount++;
    }
    const timing = regCount ? Math.round(regSum / regCount) : 0;
    // 5. Counterparty concentration: top receiver share (one hub = easy profiling)
    const topReceiver = Math.max(...receivers.values());
    const concentration = Math.round(100 * topReceiver / n);
    // 6. Label leakage: free-text labels visible on-chain / in memos
    const labelled = txs.filter(t => t.label).length;
    const labels = Math.round(100 * labelled / n);

    const factors = [
      { id: 'reuse', name: 'Address reuse', score: reuse, weight: 0.25,
        hint: 'Reuse links every payment to one identity. Use a fresh shielded address per payment.' },
      { id: 'amount', name: 'Unique amounts (low k-anonymity)', score: amountUniq, weight: 0.20,
        hint: 'A one-of-a-kind amount is a fingerprint. Split into common denominations.' },
      { id: 'timing', name: 'Predictable timing', score: timing, weight: 0.15,
        hint: 'Regular intervals reveal payroll/rent schedules. Add random delay jitter.' },
      { id: 'concentration', name: 'Counterparty concentration', score: concentration, weight: 0.15,
        hint: 'One hub address receiving most funds is trivial to profile.' },
      { id: 'round', name: 'Round-number amounts', score: roundness, weight: 0.10,
        hint: 'Exact multiples of 50/100 look like salary or rent to any observer.' },
      { id: 'labels', name: 'Memo / label leakage', score: labels, weight: 0.15,
        hint: 'Plain-text labels (“salary”, “rent”) are readable by everyone, forever.' },
    ];
    const overall = Math.round(factors.reduce((a, f) => a + f.score * f.weight, 0));
    const grade = overall >= 70 ? 'Highly exposed' : overall >= 45 ? 'Exposed'
      : overall >= 25 ? 'Partially shielded' : 'Well shielded';
    return { n, uniqueSenders: senders.size, uniqueReceivers: receivers.size,
             total: Math.round(txs.reduce((a, t) => a + t.amount, 0) * 100) / 100,
             factors, overall, grade };
  }

  // ---------- Shielded payment planner ----------
  // Split a payment into common denominations (greedy, like cash bills) so each
  // leg blends into the crowd, then assign randomized schedule jitter.
  const DENOMS = [1000, 500, 200, 100, 50, 20, 10, 5, 1, 0.5, 0.1];
  function splitDenominations(amount) {
    if (!isFinite(amount) || amount <= 0) return [];
    let rest = Math.round(amount * 100) / 100;
    const legs = [];
    for (const d of DENOMS) {
      while (rest >= d - 1e-9) { legs.push(d); rest = Math.round((rest - d) * 100) / 100; }
    }
    if (rest > 0) legs.push(rest); // residual < 0.1 kept explicit, flagged by caller
    return legs;
  }
  // Deterministic seeded RNG (mulberry32) so plans are reproducible/auditable.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function planPayment(amount, opts = {}) {
    const legs = splitDenominations(amount);
    const rand = rng(opts.seed == null ? 42 : opts.seed);
    const windowMin = opts.windowMinutes == null ? 360 : opts.windowMinutes;
    const plan = legs.map((leg, i) => ({
      leg: i + 1, amount: leg,
      delayMinutes: Math.round(rand() * windowMin),
      denomination: DENOMS.includes(leg),
    })).sort((a, b) => a.delayMinutes - b.delayMinutes)
      .map((p, i) => ({ ...p, leg: i + 1 }));
    const residual = plan.filter(p => !p.denomination).reduce((a, p) => a + p.amount, 0);
    return { total: amount, legs: plan, legCount: plan.length,
             residual: Math.round(residual * 100) / 100,
             note: residual > 0
               ? 'Residual below 0.10 cannot use a common denomination — round the payment or accept a unique leg.'
               : 'Every leg uses a common denomination.' };
  }

  // ---------- Selective-disclosure receipt ----------
  // Commitment = SHA-256(salt | from | to | amount | ts). The payer can later
  // reveal the preimage to an auditor without exposing other payments.
  function canonical(r) {
    return [r.salt, r.from, r.to, Number(r.amount).toFixed(2), r.ts].join('|');
  }
  async function sha256Hex(text) {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    // Node fallback
    return require('crypto').createHash('sha256').update(text).digest('hex');
  }
  async function makeReceipt(r) {
    return { commitment: await sha256Hex(canonical(r)), reveal: { ...r } };
  }
  async function verifyReceipt(commitment, reveal) {
    return (await sha256Hex(canonical(reveal))) === commitment;
  }

  const api = { parseCSV, analyze, splitDenominations, planPayment, makeReceipt, verifyReceipt, DENOMS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.VeilCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
