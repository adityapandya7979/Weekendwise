const KEY = "weekendwise_saved_ids";

export function getSavedIds(): string[] {
  if (typeof window === "undefined") return [];

  const raw = localStorage.getItem(KEY);
  if (!raw) return [];

  try {
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export function setSavedIds(ids: string[]) {
  localStorage.setItem(KEY, JSON.stringify(ids));
}

export function isSaved(id: string): boolean {
  return getSavedIds().includes(id);
}

export function toggleSaved(id: string): boolean {
  const current = getSavedIds();

  if (current.includes(id)) {
    const next = current.filter((x) => x !== id);
    setSavedIds(next);
    return false;
  } else {
    const next = [...current, id];
    setSavedIds(next);
    return true;
  }
}