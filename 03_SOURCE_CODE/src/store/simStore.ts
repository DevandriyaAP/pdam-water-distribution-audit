import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  WaterBlock,
  Region,
  SimulationLog,
  DaySimulationResult,
  AppSettings,
  DailyConfig,
} from '../types';
import { simulateDay } from '../algorithms/simulation';

// ============================================================
// DEFAULT DATA (dari paper)
// ============================================================
export const DEFAULT_BLOCKS: WaterBlock[] = [
  { id: 'a', name: 'Blok A', maxCapacity: 3000, currentStock: 2000 },
  { id: 'b', name: 'Blok B', maxCapacity: 4000, currentStock: 4000 },
  { id: 'c', name: 'Blok C', maxCapacity: 6000, currentStock: 6000 },
];

export const DEFAULT_REGIONS: Region[] = [
  { id: 'w1', name: 'Wilayah 1', queueOrder: 1, dailyNeed: 1000, arrivalTime: '07:00', backlog: 0 },
  { id: 'w2', name: 'Wilayah 2', queueOrder: 2, dailyNeed: 5000, arrivalTime: '07:05', backlog: 0 },
  { id: 'w3', name: 'Wilayah 3', queueOrder: 3, dailyNeed: 4000, arrivalTime: '07:10', backlog: 0 },
  { id: 'w4', name: 'Wilayah 4', queueOrder: 4, dailyNeed: 3000, arrivalTime: '07:15', backlog: 0 },
];

export const DEFAULT_DAILY_CONFIGS: DailyConfig[] = [
  {
    day: 1,
    additionalSupply: 0,
    regionNeeds: [
      { regionId: 'w1', need: 1000 },
      { regionId: 'w2', need: 5000 },
      { regionId: 'w3', need: 4000 },
      { regionId: 'w4', need: 3000 },
    ],
  },
  {
    day: 2,
    additionalSupply: 5000,
    regionNeeds: [
      { regionId: 'w1', need: 1000 },
      { regionId: 'w2', need: 2000 },
      { regionId: 'w3', need: 2000 },
      { regionId: 'w4', need: 1000 },
    ],
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  animationSpeed: 800,
  defaultDailySupply: 5000,
  maxDays: 7,
  fitStrategy: 'worst_fit',
  quantum: 0,
  rotateQueue: false,
};

// ============================================================
// STORE
// ============================================================
interface SimStore {
  // Data
  blocks: WaterBlock[];
  regions: Region[];
  logs: SimulationLog[];
  history: DaySimulationResult[];
  dailyConfigs: DailyConfig[];
  settings: AppSettings;

  // Simulation state
  currentDay: number;
  isRunning: boolean;
  isPaused: boolean;
  currentDayResult: DaySimulationResult | null;

  // UI
  activeMenu: string;

  // Actions – blocks
  setBlocks: (blocks: WaterBlock[]) => void;
  updateBlock: (id: string, data: Partial<WaterBlock>) => void;

  // Actions – regions
  setRegions: (regions: Region[]) => void;
  addRegion: (region: Region) => void;
  updateRegion: (id: string, data: Partial<Region>) => void;
  deleteRegion: (id: string) => void;

  // Actions – daily configs
  setDailyConfig: (config: DailyConfig) => void;
  getDailyConfig: (day: number) => DailyConfig;

  // Actions – simulation
  startSimulation: () => void;
  runNextDay: () => void;
  runToEnd: () => void;
  resetSimulation: () => void;
  resetToDefaults: () => void;
  applyPreset: (preset: 'paper_base' | 'paper_revised') => void;

  // Actions – history
  deleteHistory: (day: number) => void;
  clearHistory: () => void;

  // Actions – settings
  updateSettings: (s: Partial<AppSettings>) => void;

  // Actions – UI
  setActiveMenu: (menu: string) => void;

  // Actions – logs
  clearLogs: () => void;
}

let logCounter = 0;
function makeLog(log: Omit<SimulationLog, 'id' | 'timestamp'>): SimulationLog {
  return { ...log, id: `log-${++logCounter}-${Date.now()}`, timestamp: Date.now() };
}

export const useSimStore = create<SimStore>()(
  persist(
    (set, get) => ({
      blocks: DEFAULT_BLOCKS.map((b) => ({ ...b })),
      regions: DEFAULT_REGIONS.map((r) => ({ ...r })),
      logs: [],
      history: [],
      dailyConfigs: DEFAULT_DAILY_CONFIGS.map((c) => ({ ...c })),
      settings: { ...DEFAULT_SETTINGS },
      currentDay: 1,
      isRunning: false,
      isPaused: false,
      currentDayResult: null,
      activeMenu: 'dashboard',

      // ---- blocks ----
      setBlocks: (blocks) => set({ blocks }),
      updateBlock: (id, data) =>
        set((s) => ({
          blocks: s.blocks.map((b) => (b.id === id ? { ...b, ...data } : b)),
        })),

      // ---- regions ----
      setRegions: (regions) => set({ regions }),
      addRegion: (region) =>
        set((s) => ({ regions: [...s.regions, region] })),
      updateRegion: (id, data) =>
        set((s) => ({
          regions: s.regions.map((r) => (r.id === id ? { ...r, ...data } : r)),
        })),
      deleteRegion: (id) =>
        set((s) => ({ regions: s.regions.filter((r) => r.id !== id) })),

      // ---- daily configs ----
      setDailyConfig: (config) =>
        set((s) => {
          const existing = s.dailyConfigs.findIndex((c) => c.day === config.day);
          if (existing >= 0) {
            const updated = [...s.dailyConfigs];
            updated[existing] = config;
            return { dailyConfigs: updated };
          }
          return { dailyConfigs: [...s.dailyConfigs, config] };
        }),
      getDailyConfig: (day) => {
        const s = get();
        const found = s.dailyConfigs.find((c) => c.day === day);
        if (found) return found;
        // Default: use each region's dailyNeed with no supply
        return {
          day,
          additionalSupply: s.settings.defaultDailySupply,
          regionNeeds: s.regions.map((r) => ({ regionId: r.id, need: r.dailyNeed })),
        };
      },

      // ---- simulation ----
      startSimulation: () => {
        const s = get();
        if (s.isRunning) return;
        set({ isRunning: true, isPaused: false });
        get().runNextDay();
      },

      runNextDay: () => {
        const s = get();
        const day = s.currentDay;
        const config = s.getDailyConfig(day);
        const collectedLogs: SimulationLog[] = [];

        const addLog = (log: Omit<SimulationLog, 'id' | 'timestamp'>) => {
          collectedLogs.push(makeLog(log));
        };

        const result = simulateDay(
          day,
          s.blocks,
          s.regions,
          config.additionalSupply,
          config.regionNeeds,
          addLog,
          {
            fitStrategy: s.settings.fitStrategy ?? 'worst_fit',
            quantum: s.settings.quantum ?? 0,
            rotateQueue: Boolean(s.settings.rotateQueue),
          }
        );

        // Update regions with new backlog
        const updatedRegions = s.regions.map((r) => {
          const rr = result.regionResults.find((x) => x.regionId === r.id);
          return rr ? { ...r, backlog: rr.backlogAfter } : r;
        });

        set((prev) => ({
          blocks: result.blockStates,
          regions: updatedRegions,
          logs: [...prev.logs, ...collectedLogs],
          history: [
            ...prev.history.filter((h) => h.day !== day),
            result,
          ],
          currentDayResult: result,
          currentDay: day + 1,
        }));
      },

      runToEnd: () => {
        const s = get();
        set({ isRunning: true, isPaused: false });
        const maxDays = s.settings.maxDays;
        let current = s.currentDay;
        while (current <= maxDays) {
          get().runNextDay();
          current++;
        }
        set({ isRunning: false });
      },

      resetSimulation: () => {
        set((prev) => ({
          blocks: DEFAULT_BLOCKS.map((b) => ({ ...b })),
          regions: prev.regions.map((r) => ({ ...r, backlog: 0 })),
          logs: [],
          history: [],
          currentDay: 1,
          isRunning: false,
          isPaused: false,
          currentDayResult: null,
        }));
      },

      resetToDefaults: () => {
        set({
          blocks: DEFAULT_BLOCKS.map((b) => ({ ...b })),
          regions: DEFAULT_REGIONS.map((r) => ({ ...r })),
          dailyConfigs: DEFAULT_DAILY_CONFIGS.map((c) => ({ ...c })),
          settings: { ...DEFAULT_SETTINGS },
          logs: [],
          history: [],
          currentDay: 1,
          isRunning: false,
          isPaused: false,
          currentDayResult: null,
        });
      },

      applyPreset: (preset) => {
        set((prev) => ({
          blocks: DEFAULT_BLOCKS.map((b) => ({ ...b })),
          regions: DEFAULT_REGIONS.map((r) => ({ ...r })),
          dailyConfigs: DEFAULT_DAILY_CONFIGS.map((c) => ({ ...c })),
          settings: {
            ...prev.settings,
            fitStrategy: 'worst_fit',
            quantum: preset === 'paper_revised' ? 2000 : 0,
            rotateQueue: preset === 'paper_revised',
          },
          logs: [],
          history: [],
          currentDay: 1,
          isRunning: false,
          isPaused: false,
          currentDayResult: null,
        }));
      },

      // ---- history ----
      deleteHistory: (day) =>
        set((s) => ({ history: s.history.filter((h) => h.day !== day) })),
      clearHistory: () => set({ history: [] }),

      // ---- settings ----
      updateSettings: (s) =>
        set((prev) => ({ settings: { ...prev.settings, ...s } })),

      // ---- UI ----
      setActiveMenu: (menu) => set({ activeMenu: menu }),

      // ---- logs ----
      clearLogs: () => set({ logs: [] }),
    }),
    {
      name: 'pdam-sim-storage',
      merge: (persistedState, currentState) => {
        const p = (persistedState as Partial<SimStore>) ?? {};
        return {
          ...currentState,
          ...p,
          settings: {
            ...DEFAULT_SETTINGS,
            ...(p.settings ?? {}),
          },
        };
      },
      partialize: (s) => ({
        blocks: s.blocks,
        regions: s.regions,
        history: s.history,
        dailyConfigs: s.dailyConfigs,
        settings: s.settings,
        currentDay: s.currentDay,
        logs: s.logs,
      }),
    }
  )
);
