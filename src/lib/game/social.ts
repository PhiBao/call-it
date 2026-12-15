const KEY = "callit:social:v1";

type Guard = { tallied: string[]; scored: string[] };

function read(storage?: Storage): Guard {
  const store = storage ?? (typeof window === "undefined" ? null : window.localStorage);
  if (!store) return { tallied: [], scored: [] };
  try {
    const raw = store.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Guard) : null;
    if (!parsed || !Array.isArray(parsed.tallied) || !Array.isArray(parsed.scored)) {
      return { tallied: [], scored: [] };
    }
    return parsed;
  } catch {
    return { tallied: [], scored: [] };
  }
}

function write(guard: Guard, storage?: Storage): void {
  const store = storage ?? (typeof window === "undefined" ? null : window.localStorage);
  try {
    store?.setItem(KEY, JSON.stringify(guard));
  } catch {
    // private mode: no guard, the server aggregates are still harmless
  }
}

export function hasTallied(cardId: string, storage?: Storage): boolean {
  return read(storage).tallied.includes(cardId);
}

export function markTallied(cardId: string, storage?: Storage): void {
  const guard = read(storage);
  if (!guard.tallied.includes(cardId)) write({ ...guard, tallied: [...guard.tallied, cardId] }, storage);
}

export function hasScored(date: string, storage?: Storage): boolean {
  return read(storage).scored.includes(date);
}

export function markScored(date: string, storage?: Storage): void {
  const guard = read(storage);
  if (!guard.scored.includes(date)) write({ ...guard, scored: [...guard.scored, date] }, storage);
}
