import { type Dispatch, type RefObject, type SetStateAction, useCallback, useRef, useState } from 'react';

export function useStateRef<T>(
  initialValue: T | (() => T)
): [Dispatch<SetStateAction<T>>, T, RefObject<T>] {
  const [state, setReactState] = useState<T>(initialValue);
  const ref = useRef<T>(state);

  const set = useCallback<Dispatch<SetStateAction<T>>>((value) => {
    const next = value instanceof Function ? value(ref.current) : value;
    ref.current = next;
    setReactState(next);
  }, []);

  return [set, state, ref];
}
