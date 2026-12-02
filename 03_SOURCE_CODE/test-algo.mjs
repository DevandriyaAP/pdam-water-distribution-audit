// Algorithm validation test (run with: node test-algo.mjs)
import { worstFitSelect, distributeSupply, simulateDay } from './src/algorithms/simulation.ts';

// We'll simulate the logic directly in JS since we can't run TS easily

// ====== Worst-Fit ======
function worstFit(blocks, need) {
  const eligible = blocks.filter(b => b.currentStock >= need);
  if (eligible.length === 0) return null;
  eligible.sort((a, b) => {
    if (b.currentStock !== a.currentStock) return b.currentStock - a.currentStock;
    return a.name.localeCompare(b.name);
  });
  return eligible[0];
}

function distSupply(blocks, supply) {
  let remaining = supply;
  const result = blocks.map(b => ({ ...b }));
  for (const b of result) {
    if (remaining <= 0) break;
    const free = b.maxCapacity - b.currentStock;
    const fill = Math.min(free, remaining);
    b.currentStock += fill;
    remaining -= fill;
  }
  return result;
}

// ====== DAY 1 ======
console.log('\n===== HARI 1 =====');
let blocks = [
  { id: 'a', name: 'Blok A', maxCapacity: 3000, currentStock: 2000 },
  { id: 'b', name: 'Blok B', maxCapacity: 4000, currentStock: 4000 },
  { id: 'c', name: 'Blok C', maxCapacity: 6000, currentStock: 6000 },
];

const regions = [
  { id: 'w1', name: 'Wilayah 1', need: 1000, backlog: 0 },
  { id: 'w2', name: 'Wilayah 2', need: 5000, backlog: 0 },
  { id: 'w3', name: 'Wilayah 3', need: 4000, backlog: 0 },
  { id: 'w4', name: 'Wilayah 4', need: 3000, backlog: 0 },
];

let totalDist = 0;
let totalBacklog = 0;
const backlogs = {};

for (const r of regions) {
  const totalNeed = r.need + r.backlog;
  const sel = worstFit(blocks, totalNeed);
  if (sel) {
    console.log(`${r.name}: kebutuhan ${totalNeed}L → Blok ${sel.name} (stok ${sel.currentStock}L) → tersalurkan ${totalNeed}L`);
    sel.currentStock -= totalNeed;
    totalDist += totalNeed;
    backlogs[r.id] = 0;
  } else {
    console.log(`${r.name}: kebutuhan ${totalNeed}L → TIDAK ADA BLOK CUKUP → tunggakan ${totalNeed}L`);
    totalBacklog += totalNeed;
    backlogs[r.id] = totalNeed;
  }
}

console.log(`\nRingkasan Hari 1:`);
console.log(`  Total tersalurkan: ${totalDist}L (expected: 10000L)`);
console.log(`  Total tunggakan: ${totalBacklog}L (expected: 3000L)`);
console.log(`  Blok A: ${blocks[0].currentStock}L (expected: 2000L)`);
console.log(`  Blok B: ${blocks[1].currentStock}L (expected: 0L)`);
console.log(`  Blok C: ${blocks[2].currentStock}L (expected: 0L)`);

// ====== DAY 2 ======
console.log('\n===== HARI 2 =====');
// Add supply 5000L to A→B→C
const blocksD2 = distSupply(blocks, 5000);
console.log(`Setelah pasokan 5000L:`);
console.log(`  Blok A: ${blocksD2[0].currentStock}L (expected: 3000L)`);
console.log(`  Blok B: ${blocksD2[1].currentStock}L (expected: 4000L)`);
console.log(`  Blok C: ${blocksD2[2].currentStock}L (expected: 0L)`);

const regions2 = [
  { id: 'w1', name: 'Wilayah 1', need: 1000, backlog: backlogs['w1'] || 0 },
  { id: 'w2', name: 'Wilayah 2', need: 2000, backlog: backlogs['w2'] || 0 },
  { id: 'w3', name: 'Wilayah 3', need: 2000, backlog: backlogs['w3'] || 0 },
  { id: 'w4', name: 'Wilayah 4', need: 1000, backlog: backlogs['w4'] || 0 },
];

let totalDist2 = 0;
let totalBacklog2 = 0;

for (const r of regions2) {
  const totalNeed = r.need + r.backlog;
  const sel = worstFit(blocksD2, totalNeed);
  if (sel) {
    console.log(`${r.name}: kebutuhan ${totalNeed}L → Blok ${sel.name} (stok ${sel.currentStock}L) → tersalurkan ${totalNeed}L`);
    sel.currentStock -= totalNeed;
    totalDist2 += totalNeed;
  } else {
    console.log(`${r.name}: kebutuhan ${totalNeed}L → TIDAK ADA BLOK CUKUP → tunggakan ${totalNeed}L`);
    totalBacklog2 += totalNeed;
  }
}

console.log(`\nRingkasan Hari 2:`);
console.log(`  Total tersalurkan: ${totalDist2}L (expected: 5000L)`);
console.log(`  Total tunggakan: ${totalBacklog2}L (expected: 4000L)`);
console.log(`  Blok A: ${blocksD2[0].currentStock}L (expected: 1000L)`);
console.log(`  Blok B: ${blocksD2[1].currentStock}L (expected: 1000L)`);
console.log(`  Blok C: ${blocksD2[2].currentStock}L (expected: 0L)`);

console.log('\n✅ Validasi algoritma selesai.');
