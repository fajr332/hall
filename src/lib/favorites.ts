import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "hall:favorites";
const listeners = new Set<() => void>();
let memory = "[]";

function getSnapshot() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return memory;
  }
}

function getServerSnapshot() {
  return "[]";
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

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

function write(ids: number[]) {
  const value = JSON.stringify(ids);
  memory = value;
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // المتصفح يمنع التخزين: نكتفي بالذاكرة حتى يتحدث الصفحة
  }
  listeners.forEach((listener) => listener());
}

export function useFavorites() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ids = useMemo(() => parse(raw), [raw]);

  const toggle = useCallback((id: number) => {
    const current = parse(getSnapshot());
    write(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }, []);

  return { ids, toggle };
}