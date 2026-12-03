import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// Polyfill minimal localStorage & window.localStorage so Zustand persist loads cleanly under Node
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  };
}
if (typeof globalThis.window === 'undefined') {
  globalThis.window = { localStorage: globalThis.localStorage };
}

const server = await createServer({
  root: rootDir,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const sim = await server.ssrLoadModule('/src/algorithms/simulation.ts');
  const storeMod = await server.ssrLoadModule('/src/store/simStore.ts');

  const cloneBlocks = () => storeMod.DEFAULT_BLOCKS.map((b) => ({ ...b }));
  const cloneRegions = () => storeMod.DEFAULT_REGIONS.map((r) => ({ ...r, backlog: 0 }));
  const cfg = storeMod.DEFAULT_DAILY_CONFIGS;

  const logsCollected = [];
  const collectLog = (l) => logsCollected.push(l);

  // 1. Model Dasar (Tabel 3-6): Worst-Fit, quantum=0, rotateQueue=false
  const d1Base = sim.simulateDay(1, cloneBlocks(), cloneRegions(), cfg[0].additionalSupply, cfg[0].regionNeeds, collectLog, {
    fitStrategy: 'worst_fit',
    quantum: 0,
    rotateQueue: false,
  });
  assert.equal(d1Base.totalDistributed, 10000);
  assert.equal(d1Base.totalBacklog, 3000);
  assert.deepEqual(
    d1Base.blockStates.map((b) => b.currentStock),
    [2000, 0, 0]
  );

  const rAfterD1Base = cloneRegions().map((r) => {
    const rr = d1Base.regionResults.find((x) => x.regionId === r.id);
    return rr ? { ...r, backlog: rr.backlogAfter } : r;
  });
  const d2Base = sim.simulateDay(2, d1Base.blockStates, rAfterD1Base, cfg[1].additionalSupply, cfg[1].regionNeeds, collectLog, {
    fitStrategy: 'worst_fit',
    quantum: 0,
    rotateQueue: false,
  });
  assert.equal(d2Base.totalDistributed, 5000);
  assert.equal(d2Base.totalBacklog, 4000);
  assert.deepEqual(
    d2Base.blockStates.map((b) => b.currentStock),
    [1000, 1000, 0]
  );
  assert.equal(12000 + 5000 - (d1Base.totalDistributed + d2Base.totalDistributed), 2000);

  // 2. Model Revisi (Tabel 7-10): Worst-Fit, quantum=2000, rotateQueue=true
  const d1Q = sim.simulateDay(1, cloneBlocks(), cloneRegions(), cfg[0].additionalSupply, cfg[0].regionNeeds, collectLog, {
    fitStrategy: 'worst_fit',
    quantum: 2000,
    rotateQueue: true,
  });
  assert.equal(d1Q.totalDistributed, 12000);
  assert.equal(d1Q.totalBacklog, 1000);
  assert.deepEqual(
    d1Q.blockStates.map((b) => b.currentStock),
    [0, 0, 0]
  );

  const rAfterD1Q = cloneRegions().map((r) => {
    const rr = d1Q.regionResults.find((x) => x.regionId === r.id);
    return rr ? { ...r, backlog: rr.backlogAfter } : r;
  });
  const d2Q = sim.simulateDay(2, d1Q.blockStates, rAfterD1Q, cfg[1].additionalSupply, cfg[1].regionNeeds, collectLog, {
    fitStrategy: 'worst_fit',
    quantum: 2000,
    rotateQueue: true,
  });
  assert.equal(d2Q.totalDistributed, 5000);
  assert.equal(d2Q.totalBacklog, 2000);
  const w1D2Q = d2Q.regionResults.find((x) => x.regionId === 'w1');
  const w2D2Q = d2Q.regionResults.find((x) => x.regionId === 'w2');
  assert.equal(w1D2Q.distributed, 0);
  assert.equal(w1D2Q.backlogAfter, 1000);
  assert.equal(w2D2Q.backlogAfter, 1000);

  // 3. Komparasi 9 Skenario (Tabel 11)
  const bench = sim.compareAllStrategies(cloneBlocks(), cloneRegions(), cfg);
  assert.equal(bench.length, 9);
  const byKey = (k, s) => bench.find((r) => r.schemeKey === k && r.strategy === s);
  assert.equal(byKey('base', 'worst_fit').totalDistributed, 15000);
  assert.equal(byKey('base', 'worst_fit').day1RemainingDetail, '2.000 L (A: 2.000)');
  assert.equal(byKey('base', 'first_fit').day1RemainingDetail, '2.000 L (A: 1.000, C: 1.000)');
  assert.equal(byKey('q2000', 'best_fit').finalBacklogDetail, 'Wilayah 3: 2.000');
  assert.equal(byKey('q2000_rot', 'worst_fit').finalBacklogDetail, 'Wilayah 1: 1.000, Wilayah 2: 1.000');

  // 4. Verifikasi unit string log (bebas 'liter liter')
  for (const log of logsCollected) {
    assert.ok(!log.message.toLowerCase().includes('liter liter'), `Double unit found: ${log.message}`);
  }

  // 5. Verifikasi progres currentDay store setelah Hari 1 dan Hari 2
  const st = storeMod.useSimStore.getState();
  st.resetToDefaults();
  assert.equal(storeMod.useSimStore.getState().currentDay, 1);
  st.runNextDay();
  assert.equal(storeMod.useSimStore.getState().currentDay, 2);
  st.runNextDay();
  const after2 = storeMod.useSimStore.getState();
  assert.equal(after2.history.length, 2);
  assert.equal(after2.currentDay, 3);

  console.log('AUDIT PASS: Tabel 3-11 match, conservation valid, 0 log unit duplicates, currentDay advances to 3 after Day 2.');
} finally {
  await server.close();
}
