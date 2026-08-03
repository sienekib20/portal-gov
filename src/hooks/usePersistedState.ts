"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CHANNEL = "portal-persisted-state";

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function usePersistedState<T>(key: string, initial: T) {
  const [state, setState] = useState<T>(initial);
  const [hydrated, setHydrated] = useState(false);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    setState(readStorage(key, initial));
    setHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    const onCustom = (event: Event) => {
      const detail = (event as CustomEvent<{ key: string; value: T }>).detail;
      if (detail?.key !== key) return;
      stateRef.current = detail.value;
      setState(detail.value);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key || event.newValue == null) return;
      try {
        const next = JSON.parse(event.newValue) as T;
        stateRef.current = next;
        setState(next);
      } catch {
        // ignore
      }
    };

    window.addEventListener(CHANNEL, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CHANNEL, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, [key]);

  const setPersisted = useCallback(
    (value: T | ((prev: T) => T)) => {
      const prev = stateRef.current;
      const next =
        typeof value === "function" ? (value as (p: T) => T)(prev) : value;

      stateRef.current = next;
      setState(next);

      // Persistir e notificar outros componentes só depois do commit
      queueMicrotask(() => {
        try {
          localStorage.setItem(key, JSON.stringify(next));
          window.dispatchEvent(
            new CustomEvent(CHANNEL, { detail: { key, value: next } }),
          );
        } catch {
          // ignore
        }
      });
    },
    [key],
  );

  return [state, setPersisted, hydrated] as const;
}
