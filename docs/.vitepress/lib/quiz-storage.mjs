// A failed write leaves the caller's in-memory progress available for export.
// Refuse to overwrite a different tab's newer record with this tab's stale state.
export function persistProgress(storage, key, progress, previousRaw) {
  const raw = JSON.stringify(progress)
  if (storage.getItem(key) !== previousRaw) {
    const error = new Error('Saved progress changed in another tab. Export this visit before reloading to load the other tab’s progress.')
    error.code = 'QUIZ_STORAGE_CONFLICT'
    throw error
  }
  storage.setItem(key, raw)
  return raw
}
