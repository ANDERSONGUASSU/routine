import { create } from 'zustand';
import type { DataLayer } from '../../../data/data-layer';

export type BootStatus = 'booting' | 'ready' | 'error';

export interface DashboardState {
  status: BootStatus;
  layer: DataLayer | null;
  error: string | null;
  revision: number;
  setReady(layer: DataLayer): void;
  setError(message: string): void;
  bump(): void;
}

export const useDashboardStore = create<DashboardState>(set => ({
  status: 'booting',
  layer: null,
  error: null,
  revision: 0,
  setReady: layer => set({ status: 'ready', layer, error: null }),
  setError: error => set({ status: 'error', error }),
  bump: () => set(state => ({ revision: state.revision + 1 })),
}));
