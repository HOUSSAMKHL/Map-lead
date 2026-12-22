/**
 * @fileOverview Utility to track and persist exported lead placeIds to prevent duplicate exports.
 * Stores data in localStorage for cross-session deduplication with zero network latency.
 */

const STORAGE_KEY = 'maplead_exported_place_ids';
const META_KEY = 'maplead_exported_leads_meta';

export interface ExportedLeadMeta {
  placeId: string;
  name: string;
  exportedAt: string;
}

/**
 * Retrieves the set of all previously exported placeIds.
 */
export function getExportedPlaceIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (error) {
    console.warn('Failed to parse exported place IDs:', error);
    return new Set();
  }
}

/**
 * Returns total count of unique exported leads.
 */
export function getExportedLeadsCount(): number {
  return getExportedPlaceIds().size;
}

/**
 * Records an array of leads as exported.
 */
export function recordExportedLeads(leads: { placeId: string; name?: string }[]): number {
  if (typeof window === 'undefined' || !leads.length) return 0;
  try {
    const existingSet = getExportedPlaceIds();
    const newItems: ExportedLeadMeta[] = [];
    const now = new Date().toISOString();

    for (const lead of leads) {
      if (lead.placeId) {
        existingSet.add(lead.placeId);
        newItems.push({
          placeId: lead.placeId,
          name: lead.name || 'Unknown Business',
          exportedAt: now
        });
      }
    }

    // Save set array
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(existingSet)));

    // Save detailed metadata (capped to last 5000 items to avoid storage overflow)
    try {
      const rawMeta = localStorage.getItem(META_KEY);
      const existingMeta: ExportedLeadMeta[] = rawMeta ? JSON.parse(rawMeta) : [];
      const updatedMeta = [...newItems, ...existingMeta].slice(0, 5000);
      localStorage.setItem(META_KEY, JSON.stringify(updatedMeta));
    } catch {
      // ignore metadata storage error if quota reached
    }

    return existingSet.size;
  } catch (error) {
    console.error('Failed to save exported lead IDs:', error);
    return 0;
  }
}

/**
 * Checks if a specific placeId has already been exported.
 */
export function isLeadExported(placeId: string): boolean {
  if (!placeId) return false;
  return getExportedPlaceIds().has(placeId);
}

/**
 * Clears the export history completely.
 */
export function clearExportedHistory(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(META_KEY);
  } catch (error) {
    console.error('Failed to clear exported history:', error);
  }
}
