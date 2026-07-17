import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStore, createPersistedStore } from '../src/common/controllers/store.factory';

interface CounterState {
  count: number;
  increment(): void;
  reset(): void;
}

const initializer = (set: (fn: (s: CounterState) => Partial<CounterState>) => void) => ({
  count: 0,
  increment: () => set((s: CounterState) => ({ count: s.count + 1 })),
  reset: () => set(() => ({ count: 0 }))
});

describe('createStore', () => {
  it('exposes initial state', () => {
    const useStore = createStore<CounterState>(initializer as never);
    expect(useStore.getState().count).toBe(0);
  });

  it('updates state through actions', () => {
    const useStore = createStore<CounterState>(initializer as never);
    useStore.getState().increment();
    useStore.getState().increment();
    expect(useStore.getState().count).toBe(2);
    useStore.getState().reset();
    expect(useStore.getState().count).toBe(0);
  });
});

describe('createPersistedStore', () => {
  beforeEach(() => (AsyncStorage.setItem as jest.Mock).mockClear?.());

  it('starts from the initializer state', () => {
    const useStore = createPersistedStore<CounterState>(initializer as never, { name: 'counter' });
    expect(useStore.getState().count).toBe(0);
  });

  it('writes to AsyncStorage under the configured name when state changes', async () => {
    const useStore = createPersistedStore<CounterState>(initializer as never, { name: 'counter', version: 2 });
    useStore.getState().increment();
    await Promise.resolve();
    expect(AsyncStorage.setItem).toHaveBeenCalled();
    const [key, value] = (AsyncStorage.setItem as jest.Mock).mock.calls.at(-1) as [string, string];
    expect(key).toBe('counter');
    expect(JSON.parse(value)).toMatchObject({ version: 2, state: { count: 1 } });
  });
});
