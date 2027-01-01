import { STORAGE_KEYS, readStored, writeStored, type StorageLike } from './storage';

export const LIBRARY_LIMIT = 200;

function readList(key: string, storage?: StorageLike | null): string[] {
  const raw = readStored(key, storage);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of parsed) {
      if (typeof item !== 'string' || !item || seen.has(item)) continue;
      seen.add(item);
      out.push(item);
    }
    return out.slice(0, LIBRARY_LIMIT);
  } catch {
    return [];
  }
}

function writeList(key: string, ids: string[], storage?: StorageLike | null): void {
  writeStored(key, JSON.stringify(ids.slice(0, LIBRARY_LIMIT)), storage);
}

export function readFavorites(storage?: StorageLike | null): string[] {
  return readList(STORAGE_KEYS.favorites, storage);
}

export function writeFavorites(ids: string[], storage?: StorageLike | null): void {
  writeList(STORAGE_KEYS.favorites, ids, storage);
}

export function toggleFavorite(id: string, storage?: StorageLike | null): string[] {
  const current = readFavorites(storage);
  const next = current.includes(id)
    ? current.filter((item) => item !== id)
    : [id, ...current].slice(0, LIBRARY_LIMIT);
  writeFavorites(next, storage);
  return next;
}

export function clearFavorites(storage?: StorageLike | null): void {
  writeFavorites([], storage);
}

export function readRecent(storage?: StorageLike | null): string[] {
  return readList(STORAGE_KEYS.recent, storage);
}

export function recordRecent(id: string, storage?: StorageLike | null): string[] {
  const next = [id, ...readRecent(storage).filter((item) => item !== id)].slice(0, LIBRARY_LIMIT);
  writeList(STORAGE_KEYS.recent, next, storage);
  return next;
}

export function clearRecent(storage?: StorageLike | null): void {
  writeList(STORAGE_KEYS.recent, [], storage);
}
