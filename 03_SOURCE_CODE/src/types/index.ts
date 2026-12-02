// ============================================================
// TYPES & INTERFACES
// ============================================================

export type FitStrategy = 'worst_fit' | 'first_fit' | 'best_fit';

export interface SimulationOptions {
  fitStrategy: FitStrategy;
  quantum: number;       // 0 = tanpa batas kuota (model dasar), > 0 = kuota liter per giliran
  rotateQueue: boolean;  // true = geser titik awal antrean tiap hari
}

export interface WaterBlock {
  id: string;
  name: string;
  maxCapacity: number;
  currentStock: number;
}

export interface Region {
  id: string;
  name: string;
  queueOrder: number;
  dailyNeed: number;
  arrivalTime: string; // HH:MM
  backlog: number;     // tunggakan
}

export interface SimulationTurnResult {
  round?: number;
  regionId: string;
  regionName: string;
  need: number;          // jatah giliran (atau total kebutuhan pada model dasar)
  remainingNeedBefore?: number;
  selectedBlock: string | null;
  distributed: number;
  newBacklog: number;    // sisa kebutuhan setelah giliran ini
  blockStockBefore: number;
  blockStockAfter: number;
  blockSnapshotAfter?: { id: string; name: string; stock: number }[];
  status: 'berhasil' | 'parsial' | 'tidak_terpenuhi';
  reason?: string;
}

export interface DaySimulationResult {
  day: number;
  date?: string;
  options?: SimulationOptions;
  queueOrderIds?: string[];
  totalNeed: number;
  totalDistributed: number;
  totalBacklog: number;
  blockStates: WaterBlock[];           // state AKHIR setelah distribusi
  blockStatesAfterSupply: WaterBlock[]; // state SETELAH pasokan, SEBELUM distribusi
  turns: SimulationTurnResult[];
  additionalSupply: number;
  supplyDistribution: { blockId: string; amount: number }[];
  regionResults: RegionDayResult[];
}

export interface RegionDayResult {
  regionId: string;
  regionName: string;
  needBase: number;
  backlogBefore: number;
  totalNeed: number;
  distributed: number;
  backlogAfter: number;
  status: 'berhasil' | 'parsial' | 'tidak_terpenuhi';
}

export interface SimulationLog {
  id: string;
  timestamp: number;
  day: number;
  type: 'info' | 'round_robin' | 'worst_fit' | 'distribusi' | 'pembaruan' | 'error' | 'supply';
  message: string;
  regionId?: string;
  blockId?: string;
}

export interface SimulationState {
  isRunning: boolean;
  isPaused: boolean;
  currentDay: number;
  currentTurnIndex: number;
  blocks: WaterBlock[];
  regions: Region[];
  logs: SimulationLog[];
  history: DaySimulationResult[];
  pendingTurns: SimulationTurnResult[];
  dayResults: DaySimulationResult | null;
}

export interface DailyConfig {
  day: number;
  additionalSupply: number;
  regionNeeds: { regionId: string; need: number }[];
}

export type SimulationStep =
  | 'idle'
  | 'supply_added'
  | 'queue_ready'
  | 'turn_start'
  | 'worst_fit_checking'
  | 'worst_fit_selected'
  | 'distributing'
  | 'turn_done'
  | 'day_done';

export interface AppSettings {
  animationSpeed: number; // ms per step
  defaultDailySupply: number;
  maxDays: number;
  fitStrategy: FitStrategy;
  quantum: number;
  rotateQueue: boolean;
}
