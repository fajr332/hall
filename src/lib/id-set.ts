import { useCallback, useMemo, useSyncExternalStore } from "react";

function parse(raw: string): number[] {
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((item): item is number => typeof item === "number")
      : [];
  } catch {
    return [];
  }
}

/** مجموعة أرقام تُحفظ في متصفح الزائر، مع بديل بالذاكرة لو التخزين ممنوع. */
export function createIdSet(key: string) {
  const listeners = new Set<() => void>();
  let memory = "[]";

  function getSnapshot() {
    try {
      return localStorage.getItem(key) ?? "[]";
    } catch {
      return memory;
    }
  }

  function getServerSnapshot() {
    return "[]";
  }

  function subscribe(callback: () => void) {
    listeners.add(callback);
    const onStorage = (event: StorageEvent) => {
      if (event.key === key || event.key === null) callback();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(callback);
      window.removeEventListener("storage", onStorage);
    };
  }

  function write(ids: number[]) {
    const value = JSON.stringify(ids);
    memory = value;
    try {
      localStorage.setItem(key, value);
    } catch {
      // المتصفح يمنع التخزين: نكتفي بالذاكرة
    }
    listeners.forEach((listener) => listener());
  }

  return function useIdSet() {
    const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const ids = useMemo(() => parse(raw), [raw]);

    const add = useCallback((id: number) => {
      const current = parse(getSnapshot());
      if (!current.includes(id)) write([...current, id]);
    }, []);

    const remove = useCallback((id: number) => {
      const current = parse(getSnapshot());
      if (current.includes(id)) write(current.filter((item) => item !== id));
    }, []);

    const toggle = useCallback((id: number) => {
      const current = parse(getSnapshot());
      write(
        current.includes(id)
          ? current.filter((item) => item !== id)
          : [...current, id],
      );
    }, []);

    return { ids, add, remove, toggle };
  };
}