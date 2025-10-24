export interface Booking {
  id: string;
  roomId: string;
  title: string;
  start: string; // ISO datetime
  end: string;   // ISO datetime (exclusive)
  priority: number; // higher number = more important
}

export interface ConflictInfo {
  existingId: string;
  overlapStart: string;
  overlapEnd: string;
}

export interface BookingDecision {
  conflicts: ConflictInfo[];
  accepted: Booking[];
}

/**
 * Decide how to place a candidate booking into a room with existing bookings.
 * - Consider only bookings for the same roomId.
 * - Intervals are half-open: [start, end)
 * - Overlap rule:
 *   - If candidate priority > existing priority: candidate can "carve out" time where it overlaps.
 *   - If equal or lower: the candidate is NOT allowed in that overlapping portion.
 * - The result must be deterministic and contain NO overlapping segments in `accepted`.
 */
export function evaluateBooking(existing: Booking[], candidate: Booking): BookingDecision {
  const sameRoom = existing.filter(e => e.roomId === candidate.roomId);

  const conflicts: ConflictInfo[] = [];
  const blocking: { start: number; end: number }[] = [];

  const candidateStart = new Date(candidate.start).getTime();
  const candidateEnd = new Date(candidate.end).getTime();

  for (const e of sameRoom) {
    const start = new Date(e.start).getTime();
    const end = new Date(e.end).getTime();

    if (candidateStart < end && candidateEnd > start) {
      const overlapStart = Math.max(candidateStart, start);
      const overlapEnd = Math.min(candidateEnd, end);
      conflicts.push({
        existingId: e.id,
        overlapStart: new Date(overlapStart).toISOString(),
        overlapEnd: new Date(overlapEnd).toISOString()
      });

      if (e.priority >= candidate.priority) {
        blocking.push({ start: overlapStart, end: overlapEnd });
      }
    }
  }

  blocking.sort((a, b) => a.start - b.start);

  const mergedBlocks: { start: number; end: number }[] = [];
  for (const b of blocking) {
    const last = mergedBlocks[mergedBlocks.length - 1];
    if (!last || b.start > last.end) mergedBlocks.push({ ...b });
    else last.end = Math.max(last.end, b.end);
  }

  const accepted: Booking[] = [];
  let cursor = candidateStart;

  for (const block of mergedBlocks) {
    if (cursor < block.start) {
      accepted.push({
        ...candidate,
        id: `${candidate.id}::part-${accepted.length + 1}`,
        start: new Date(cursor).toISOString(),
        end: new Date(block.start).toISOString()
      });
    }
    cursor = Math.max(cursor, block.end);
  }

  if (cursor < candidateEnd) {
    accepted.push({
      ...candidate,
      id: `${candidate.id}::part-${accepted.length + 1}`,
      start: new Date(cursor).toISOString(),
      end: new Date(candidateEnd).toISOString()
    });
  }

  return { conflicts, accepted };
}
