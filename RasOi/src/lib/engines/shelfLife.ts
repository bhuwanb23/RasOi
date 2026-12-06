/**
 * PHASE C — NOT IMPLEMENTED YET.
 * Design (06 Dec 2026): useBy = added_at + shelf_life_days(item, storage).
 * No invented seasonal multipliers. Storage-class flat table only; optional
 * user-controlled "monsoon? subtract a few days" toggle planned, never a hidden coefficient.
 */
export function computeUseByEstimate(_foodItemId: string, _storage: string, _addedAt: string): string | null {
  throw new Error('Phase C: shelf-life engine not implemented yet');
}
