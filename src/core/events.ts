export type AppEventMap = {
  reconciled: { at: number; today: string };
};

type AnyListener = (payload: unknown) => void;
const listeners = new Map<keyof AppEventMap, Set<AnyListener>>();

export const appEvents = {
  on<K extends keyof AppEventMap>(
    name: K,
    fn: (payload: AppEventMap[K]) => void,
  ): () => void {
    const set = listeners.get(name) ?? new Set<AnyListener>();
    const wrapped: AnyListener = payload => fn(payload as AppEventMap[K]);
    set.add(wrapped);
    listeners.set(name, set);
    return () => {
      set.delete(wrapped);
      if (set.size === 0) {
        listeners.delete(name);
      }
    };
  },

  emit<K extends keyof AppEventMap>(name: K, payload: AppEventMap[K]): void {
    listeners.get(name)?.forEach(listener => listener(payload));
  },
};
