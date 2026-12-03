import type {
  WaterBlock,
  Region,
  SimulationTurnResult,
  SimulationLog,
  DaySimulationResult,
  FitStrategy,
  SimulationOptions,
  DailyConfig,
} from '../types';
import { getStrategyLabel } from '../utils/helpers';

export const DEFAULT_SIM_OPTIONS: SimulationOptions = {
  fitStrategy: 'worst_fit',
  quantum: 0,
  rotateQueue: false,
};

// ============================================================
// BLOCK SELECTION ALGORITHMS (Worst-Fit, First-Fit, Best-Fit)
// Tie-breaker: urutan nama blok A < B < C
// ============================================================
export function selectBlock(
  blocks: WaterBlock[],
  need: number,
  strategy: FitStrategy = 'worst_fit'
): WaterBlock | null {
  const ordered = [...blocks].sort((a, b) => a.name.localeCompare(b.name));
  const eligible = ordered.filter((b) => b.currentStock >= need);
  if (eligible.length === 0) return null;

  if (strategy === 'first_fit') {
    return eligible[0];
  }
  if (strategy === 'best_fit') {
    eligible.sort((a, b) => {
      if (a.currentStock !== b.currentStock) return a.currentStock - b.currentStock;
      return a.name.localeCompare(b.name);
    });
    return eligible[0];
  }
  eligible.sort((a, b) => {
    if (b.currentStock !== a.currentStock) return b.currentStock - a.currentStock;
    return a.name.localeCompare(b.name);
  });
  return eligible[0];
}

export function worstFitSelect(blocks: WaterBlock[], need: number): WaterBlock | null {
  return selectBlock(blocks, need, 'worst_fit');
}

export function firstFitSelect(blocks: WaterBlock[], need: number): WaterBlock | null {
  return selectBlock(blocks, need, 'first_fit');
}

export function bestFitSelect(blocks: WaterBlock[], need: number): WaterBlock | null {
  return selectBlock(blocks, need, 'best_fit');
}

export function getRotatedQueue(regions: Region[], day: number, rotateQueue: boolean): Region[] {
  const sorted = [...regions].sort((a, b) => a.queueOrder - b.queueOrder);
  if (!rotateQueue || sorted.length <= 1) return sorted;
  const shift = (Math.max(1, day) - 1) % sorted.length;
  return [...sorted.slice(shift), ...sorted.slice(0, shift)];
}

// ============================================================
// SUPPLY DISTRIBUTION
// Isi blok A → B → C tanpa melebihi kapasitas maksimum
// ============================================================
export function distributeSupply(
  blocks: WaterBlock[],
  totalSupply: number
): { updatedBlocks: WaterBlock[]; distribution: { blockId: string; amount: number }[] } {
  let remaining = Math.max(0, totalSupply);
  const updatedBlocks = [...blocks]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((b) => ({ ...b }));
  const distribution: { blockId: string; amount: number }[] = [];

  for (const block of updatedBlocks) {
    if (remaining <= 0) break;
    const freeSpace = block.maxCapacity - block.currentStock;
    const fill = Math.min(freeSpace, remaining);
    block.currentStock += fill;
    remaining -= fill;
    distribution.push({ blockId: block.id, amount: fill });
  }

  return { updatedBlocks, distribution };
}

// ============================================================
// ROUND ROBIN + FIT STRATEGY: Simulate One Full Day
// ============================================================
export function simulateDay(
  day: number,
  blocks: WaterBlock[],
  regions: Region[],
  additionalSupply: number,
  dailyNeeds: { regionId: string; need: number }[],
  addLog: (log: Omit<SimulationLog, 'id' | 'timestamp'>) => void,
  options: SimulationOptions = DEFAULT_SIM_OPTIONS
): DaySimulationResult {
  const fitStrategy = options.fitStrategy ?? 'worst_fit';
  const quantum = options.quantum ?? 0;
  const rotateQueue = Boolean(options.rotateQueue);
  const stratLabel = getStrategyLabel(fitStrategy);

  // 1. Add supply
  const { updatedBlocks: blocksAfterSupply, distribution: supplyDistrib } =
    distributeSupply(blocks, additionalSupply);

  if (additionalSupply > 0) {
    addLog({
      day,
      type: 'supply',
      message: `[Hari ${day}] Pasokan tambahan ${fmtL(additionalSupply)} ditambahkan ke blok.`,
    });
    for (const sd of supplyDistrib) {
      if (sd.amount > 0) {
        addLog({
          day,
          type: 'supply',
          blockId: sd.blockId,
          message: `[Pasokan] Blok ${sd.blockId.toUpperCase()}: +${fmtL(sd.amount)}.`,
        });
      }
    }
  }

  const blockStatesAfterSupply = blocksAfterSupply.map((b) => ({ ...b }));

  // 2. Build queue in Round Robin order (with optional daily rotation)
  const sortedByBaseOrder = [...regions].sort((a, b) => a.queueOrder - b.queueOrder);
  const queueRegions = getRotatedQueue(regions, day, rotateQueue);
  const workingBlocks = blocksAfterSupply.map((b) => ({ ...b }));
  const turns: SimulationTurnResult[] = [];

  const needMap = new Map<string, { baseNeed: number; backlogBefore: number; totalNeed: number; remaining: number; distributed: number }>();
  for (const r of sortedByBaseOrder) {
    const needEntry = dailyNeeds.find((d) => d.regionId === r.id);
    const baseNeed = needEntry?.need ?? r.dailyNeed;
    const totalNeed = baseNeed + r.backlog;
    needMap.set(r.id, {
      baseNeed,
      backlogBefore: r.backlog,
      totalNeed,
      remaining: totalNeed,
      distributed: 0,
    });
  }

  const queueNames = queueRegions.map((r) => r.name).join(' → ');
  const qDesc = quantum > 0 ? `quantum ${fmtL(quantum)}` : 'tanpa quantum';
  addLog({
    day,
    type: 'info',
    message: `[Hari ${day}] Antrean Round Robin (${qDesc}, ${stratLabel}${rotateQueue ? ', rotasi aktif' : ''}): ${queueNames}.`,
  });

  if (quantum <= 0) {
    // Base single-pass mode (Model Dasar Paper)
    for (const region of queueRegions) {
      const info = needMap.get(region.id)!;
      const totalNeed = info.totalNeed;

      addLog({
        day,
        type: 'round_robin',
        regionId: region.id,
        message: `[Round Robin] Giliran: ${region.name} | Kebutuhan: ${fmtL(info.baseNeed)} + Tunggakan: ${fmtL(info.backlogBefore)} = Total: ${fmtL(totalNeed)}.`,
      });
      addLog({
        day,
        type: 'worst_fit',
        regionId: region.id,
        message: `[${stratLabel}] Memeriksa blok untuk kebutuhan ${fmtL(totalNeed)}...`,
      });

      const selectedBlock = selectBlock(workingBlocks, totalNeed, fitStrategy);
      if (selectedBlock) {
        const stockBefore = selectedBlock.currentStock;
        selectedBlock.currentStock -= totalNeed;
        info.distributed += totalNeed;
        info.remaining = 0;

        addLog({
          day,
          type: 'worst_fit',
          regionId: region.id,
          blockId: selectedBlock.id,
          message: `[${stratLabel}] ${selectedBlock.name} dipilih (stok: ${fmtL(stockBefore)} ≥ ${fmtL(totalNeed)}).`,
        });
        addLog({
          day,
          type: 'distribusi',
          regionId: region.id,
          blockId: selectedBlock.id,
          message: `[Distribusi] ${fmtL(totalNeed)} berhasil disalurkan ke ${region.name}.`,
        });
        addLog({
          day,
          type: 'pembaruan',
          blockId: selectedBlock.id,
          message: `[Pembaruan] Stok ${selectedBlock.name}: ${fmtL(stockBefore)} → ${fmtL(selectedBlock.currentStock)}.`,
        });

        turns.push({
          round: 1,
          regionId: region.id,
          regionName: region.name,
          need: totalNeed,
          remainingNeedBefore: totalNeed,
          selectedBlock: selectedBlock.id,
          distributed: totalNeed,
          newBacklog: 0,
          blockStockBefore: stockBefore,
          blockStockAfter: selectedBlock.currentStock,
          blockSnapshotAfter: workingBlocks.map((b) => ({ id: b.id, name: b.name, stock: b.currentStock })),
          status: 'berhasil',
        });
      } else {
        addLog({
          day,
          type: 'error',
          regionId: region.id,
          message: `[${stratLabel}] Tidak ada blok dengan stok ≥ ${fmtL(totalNeed)}. Distribusi TIDAK dapat dilakukan.`,
        });
        addLog({
          day,
          type: 'pembaruan',
          regionId: region.id,
          message: `[Tunggakan] ${region.name}: ${fmtL(totalNeed)} dicatat sebagai tunggakan.`,
        });

        turns.push({
          round: 1,
          regionId: region.id,
          regionName: region.name,
          need: totalNeed,
          remainingNeedBefore: totalNeed,
          selectedBlock: null,
          distributed: 0,
          newBacklog: totalNeed,
          blockStockBefore: 0,
          blockStockAfter: 0,
          blockSnapshotAfter: workingBlocks.map((b) => ({ id: b.id, name: b.name, stock: b.currentStock })),
          status: 'tidak_terpenuhi',
          reason: 'Tidak ada satu blok yang mampu memenuhi seluruh kebutuhan.',
        });
      }
    }
  } else {
    // Multi-round quantum mode
    let round = 1;
    const failedSinceLastAlloc = new Set<string>();
    const maxRounds = 200;

    while (round <= maxRounds) {
      const activeRegions = queueRegions.filter((r) => (needMap.get(r.id)?.remaining ?? 0) > 0);
      if (activeRegions.length === 0) break;
      if (activeRegions.every((r) => failedSinceLastAlloc.has(r.id))) break;

      let stopAll = false;
      for (const region of queueRegions) {
        const info = needMap.get(region.id)!;
        if (info.remaining <= 0) continue;
        if (failedSinceLastAlloc.has(region.id)) {
          stopAll = true;
          break;
        }

        const remBefore = info.remaining;
        const portion = Math.min(quantum, remBefore);

        addLog({
          day,
          type: 'round_robin',
          regionId: region.id,
          message: `[Round Robin · Putaran ${round}] ${region.name} | Sisa kebutuhan: ${fmtL(remBefore)} → Jatah giliran: ${fmtL(portion)}.`,
        });

        const selectedBlock = selectBlock(workingBlocks, portion, fitStrategy);
        if (selectedBlock) {
          const stockBefore = selectedBlock.currentStock;
          selectedBlock.currentStock -= portion;
          info.distributed += portion;
          info.remaining -= portion;
          failedSinceLastAlloc.clear();

          addLog({
            day,
            type: 'worst_fit',
            regionId: region.id,
            blockId: selectedBlock.id,
            message: `[${stratLabel}] ${selectedBlock.name} dipilih (stok: ${fmtL(stockBefore)} ≥ ${fmtL(portion)}).`,
          });
          addLog({
            day,
            type: 'distribusi',
            regionId: region.id,
            blockId: selectedBlock.id,
            message: `[Distribusi] ${fmtL(portion)} disalurkan ke ${region.name} (sisa kebutuhan: ${fmtL(info.remaining)}).`,
          });

          turns.push({
            round,
            regionId: region.id,
            regionName: region.name,
            need: portion,
            remainingNeedBefore: remBefore,
            selectedBlock: selectedBlock.id,
            distributed: portion,
            newBacklog: info.remaining,
            blockStockBefore: stockBefore,
            blockStockAfter: selectedBlock.currentStock,
            blockSnapshotAfter: workingBlocks.map((b) => ({ id: b.id, name: b.name, stock: b.currentStock })),
            status: info.remaining === 0 ? 'berhasil' : 'parsial',
          });
        } else {
          failedSinceLastAlloc.add(region.id);
          addLog({
            day,
            type: 'error',
            regionId: region.id,
            message: `[${stratLabel} · Putaran ${round}] Tidak ada blok dengan stok ≥ ${fmtL(portion)} untuk ${region.name}. Sisa ${fmtL(info.remaining)} menjadi tunggakan.`,
          });

          turns.push({
            round,
            regionId: region.id,
            regionName: region.name,
            need: portion,
            remainingNeedBefore: remBefore,
            selectedBlock: null,
            distributed: 0,
            newBacklog: info.remaining,
            blockStockBefore: 0,
            blockStockAfter: 0,
            blockSnapshotAfter: workingBlocks.map((b) => ({ id: b.id, name: b.name, stock: b.currentStock })),
            status: 'tidak_terpenuhi',
            reason: `Tidak ada blok dengan stok ≥ ${fmtL(portion)}.`,
          });

          const stillActive = queueRegions.filter((r) => (needMap.get(r.id)?.remaining ?? 0) > 0);
          if (stillActive.every((r) => failedSinceLastAlloc.has(r.id))) {
            stopAll = true;
            break;
          }
        }
      }

      if (stopAll) break;
      round++;
    }
  }

  // 3. Compute summary per region
  const regionResults = sortedByBaseOrder.map((region) => {
    const info = needMap.get(region.id)!;
    const status: 'berhasil' | 'parsial' | 'tidak_terpenuhi' =
      info.remaining === 0
        ? 'berhasil'
        : info.distributed > 0
          ? 'parsial'
          : 'tidak_terpenuhi';
    return {
      regionId: region.id,
      regionName: region.name,
      needBase: info.baseNeed,
      backlogBefore: info.backlogBefore,
      totalNeed: info.totalNeed,
      distributed: info.distributed,
      backlogAfter: info.remaining,
      status,
    };
  });

  const totalNeed = regionResults.reduce((s, r) => s + r.totalNeed, 0);
  const totalDistributed = regionResults.reduce((s, r) => s + r.distributed, 0);
  const totalBacklog = regionResults.reduce((s, r) => s + r.backlogAfter, 0);

  addLog({
    day,
    type: 'info',
    message: `[Ringkasan Hari ${day}] Total kebutuhan: ${fmtL(totalNeed)} | Tersalurkan: ${fmtL(totalDistributed)} | Tunggakan: ${fmtL(totalBacklog)}.`,
  });

  return {
    day,
    date: new Date().toISOString(),
    options: { fitStrategy, quantum, rotateQueue },
    queueOrderIds: queueRegions.map((r) => r.id),
    totalNeed,
    totalDistributed,
    totalBacklog,
    blockStates: workingBlocks,
    blockStatesAfterSupply,
    turns,
    additionalSupply,
    supplyDistribution: supplyDistrib,
    regionResults,
  };
}

// ============================================================
// MULTI-STRATEGY BENCHMARK HELPER (Tabel 11)
// ============================================================
export interface StrategyBenchmarkRow {
  schemeKey: string;
  schemeLabel: string;
  strategy: FitStrategy;
  strategyLabel: string;
  options: SimulationOptions;
  day1Distributed: number;
  day2Distributed: number;
  totalDistributed: number;
  finalBacklog: number;
  finalBacklogDetail: string;
  day1RemainingStock: number;
  day1RemainingDetail: string;
  day2RemainingStock: number;
  day2RemainingDetail: string;
  starvedTwoDays: string[];
}

export function compareAllStrategies(
  initialBlocks: WaterBlock[],
  initialRegions: Region[],
  dailyConfigs: DailyConfig[],
  defaultDailySupply = 5000
): StrategyBenchmarkRow[] {
  const schemes: { key: string; label: string; quantum: number; rotateQueue: boolean }[] = [
    { key: 'base', label: 'Model Dasar (Tanpa Quantum)', quantum: 0, rotateQueue: false },
    { key: 'q2000', label: 'Quantum 2.000 L', quantum: 2000, rotateQueue: false },
    { key: 'q2000_rot', label: 'Quantum 2.000 L + Rotasi', quantum: 2000, rotateQueue: true },
  ];
  const strategies: FitStrategy[] = ['worst_fit', 'first_fit', 'best_fit'];
  const noop = () => {};
  const rows: StrategyBenchmarkRow[] = [];

  const fmtStockDetail = (bs: WaterBlock[]) => {
    const total = bs.reduce((s, b) => s + b.currentStock, 0);
    if (total === 0) return '0 L';
    const parts = bs
      .filter((b) => b.currentStock > 0)
      .map((b) => `${b.name.replace('Blok ', '')}: ${b.currentStock.toLocaleString('id-ID')}`);
    return `${total.toLocaleString('id-ID')} L (${parts.join(', ')})`;
  };

  for (const sc of schemes) {
    for (const strat of strategies) {
      let curBlocks = initialBlocks.map((b) => ({ ...b }));
      let curRegions = initialRegions.map((r) => ({ ...r, backlog: 0 }));
      const opts: SimulationOptions = { fitStrategy: strat, quantum: sc.quantum, rotateQueue: sc.rotateQueue };
      const dayResults: DaySimulationResult[] = [];

      for (const day of [1, 2]) {
        const cfg = dailyConfigs.find((c) => c.day === day) ?? {
          day,
          additionalSupply: day === 1 ? 0 : defaultDailySupply,
          regionNeeds: curRegions.map((r) => ({ regionId: r.id, need: r.dailyNeed })),
        };
        const res = simulateDay(day, curBlocks, curRegions, cfg.additionalSupply, cfg.regionNeeds, noop, opts);
        dayResults.push(res);
        curBlocks = res.blockStates.map((b) => ({ ...b }));
        curRegions = curRegions.map((r) => {
          const rr = res.regionResults.find((x) => x.regionId === r.id);
          return rr ? { ...r, backlog: rr.backlogAfter } : r;
        });
      }

      const [d1, d2] = dayResults;
      const backlogParts = d2.regionResults
        .filter((r) => r.backlogAfter > 0)
        .map((r) => `${r.regionName}: ${r.backlogAfter.toLocaleString('id-ID')}`);
      const starved = initialRegions
        .filter((r) => {
          const r1 = d1.regionResults.find((x) => x.regionId === r.id);
          const r2 = d2.regionResults.find((x) => x.regionId === r.id);
          return (r1?.distributed ?? 0) === 0 && (r2?.distributed ?? 0) === 0;
        })
        .map((r) => r.name);

      rows.push({
        schemeKey: sc.key,
        schemeLabel: sc.label,
        strategy: strat,
        strategyLabel: getStrategyLabel(strat),
        options: opts,
        day1Distributed: d1.totalDistributed,
        day2Distributed: d2.totalDistributed,
        totalDistributed: d1.totalDistributed + d2.totalDistributed,
        finalBacklog: d2.totalBacklog,
        finalBacklogDetail: backlogParts.length > 0 ? backlogParts.join(', ') : 'Tidak ada',
        day1RemainingStock: d1.blockStates.reduce((s, b) => s + b.currentStock, 0),
        day1RemainingDetail: fmtStockDetail(d1.blockStates),
        day2RemainingStock: d2.blockStates.reduce((s, b) => s + b.currentStock, 0),
        day2RemainingDetail: fmtStockDetail(d2.blockStates),
        starvedTwoDays: starved,
      });
    }
  }

  return rows;
}

function fmtL(n: number): string {
  return n.toLocaleString('id-ID') + ' liter';
}
