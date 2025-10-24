import { evaluateBooking, Booking } from "../src/evaluateBooking";


describe('evaluateBooking', () => {
  const baseBooking = (id: string, start: string, end: string, priority: number): Booking => ({
    id,
    roomId: 'r1',
    title: `Booking ${id}`,
    start,
    end,
    priority,
  });

  test('No overlap: whole candidate accepted', () => {
    const existing: Booking[] = [
      baseBooking('a', '2025-10-23T09:00:00Z', '2025-10-23T10:00:00Z', 1)
    ];
    const candidate = baseBooking('b', '2025-10-23T10:00:00Z', '2025-10-23T11:00:00Z', 2);
    const result = evaluateBooking(existing, candidate);
    expect(result.conflicts).toEqual([]);
    expect(result.accepted.length).toBe(1);
  });

  test('Edge adjacency: candidate ends exactly when existing starts', () => {
    const existing: Booking[] = [
      baseBooking('a', '2025-10-23T10:00:00Z', '2025-10-23T11:00:00Z', 1)
    ];
    const candidate = baseBooking('b', '2025-10-23T09:00:00Z', '2025-10-23T10:00:00Z', 2);
    const result = evaluateBooking(existing, candidate);
    expect(result.conflicts).toEqual([]);
    expect(result.accepted.length).toBe(1);
  });

  test('Partial overlap: candidate lower priority -> overlapping portion rejected', () => {
    const existing: Booking[] = [
      baseBooking('a', '2025-10-23T09:30:00Z', '2025-10-23T10:30:00Z', 5)
    ];
    const candidate = baseBooking('b', '2025-10-23T09:00:00Z', '2025-10-23T11:00:00Z', 3);
    const result = evaluateBooking(existing, candidate);
    expect(result.conflicts.length).toBe(1);
    expect(result.accepted.length).toBe(2);
  });

  test('Partial overlap: candidate higher priority -> carve out and accept overlap', () => {
    const existing: Booking[] = [
      baseBooking('a', '2025-10-23T09:30:00Z', '2025-10-23T10:30:00Z', 3)
    ];
    const candidate = baseBooking('b', '2025-10-23T09:00:00Z', '2025-10-23T11:00:00Z', 5);
    const result = evaluateBooking(existing, candidate);
    expect(result.conflicts.length).toBe(1);
    expect(result.accepted.length).toBe(1);
  });

  test('Full overlap: candidate fully rejected when existing >= priority', () => {
    const existing: Booking[] = [
      baseBooking('a', '2025-10-23T09:00:00Z', '2025-10-23T11:00:00Z', 5)
    ];
    const candidate = baseBooking('b', '2025-10-23T09:30:00Z', '2025-10-23T10:30:00Z', 4);
    const result = evaluateBooking(existing, candidate);
    expect(result.conflicts.length).toBe(1);
    expect(result.accepted.length).toBe(0);
  });

  test('Two overlaps: mix of blocking and non-blocking', () => {
    const existing: Booking[] = [
      baseBooking('a', '2025-10-23T09:00:00Z', '2025-10-23T09:30:00Z', 2),
      baseBooking('b', '2025-10-23T10:00:00Z', '2025-10-23T10:30:00Z', 6)
    ];
    const candidate = baseBooking('c', '2025-10-23T08:30:00Z', '2025-10-23T11:00:00Z', 5);
    const result = evaluateBooking(existing, candidate);
    expect(result.conflicts.length).toBe(2);
    expect(result.accepted.length).toBe(2);
  });
});
