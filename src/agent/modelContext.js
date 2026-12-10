// Decision C2: document.modelContext is current; navigator.modelContext was
// deprecated in Chrome 150 and removed in Chrome 152. Kept only as a fallback.
export function getModelContext() {
  if (typeof document !== 'undefined' && document.modelContext) return document.modelContext
  if (typeof navigator !== 'undefined' && navigator.modelContext) return navigator.modelContext
  return null
}
