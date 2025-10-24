# 🏢 Meeting Room Conflict Resolver

### Assignment 2 – Pure TypeScript Utility + Tests

A pure TypeScript utility that determines how to handle new room bookings when some existing ones may overlap — just like a simplified version of Google Calendar's conflict resolution.

---

## 🎯 Purpose

This project simulates the **core logic of a meeting room scheduler**.  
When someone tries to book a room, the system checks:

1. Does it overlap with existing bookings in the same room?
2. If yes, can it “carve out” time (higher priority) or is it blocked (lower priority)?
3. What are the final accepted segments and conflicts?

No UI, database, or API is involved — it’s all pure logic and testing.

---

## 🧩 Core Logic Overview

## Data Models
export interface Booking {
  id: string;
  roomId: string;
  title: string;
  start: string; // ISO datetime
  end: string;   // ISO datetime (exclusive)
  priority: number; // higher = more important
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

## Tests
✅ No overlap (fully accepted)
✅ Edge adjacency
✅ Partial overlap (lower priority)
✅ Partial overlap (higher priority)
✅ Full overlap (blocked)
✅ Two overlaps (mixed case)

## Expected Output
PASS  tests/evaluateBooking.test.ts
  evaluateBooking
    ✓ No overlap: whole candidate accepted
    ✓ Edge adjacency: candidate ends exactly when existing starts
    ✓ Partial overlap: candidate lower priority -> overlapping portion rejected
    ✓ Partial overlap: candidate higher priority -> carve out and accept overlap
    ✓ Full overlap: candidate fully rejected when existing >= priority
    ✓ Two overlaps: mix of blocking and non-blocking

## Install dependencies
npm install

## Run tests
npm test

## folder structure
meeting-room/
│
├── src/
│   └── evaluateBooking.ts              # Main TypeScript function
│
├── tests/
│   └── evaluateBooking.test.ts         # Jest test suite
│
├── package.json                        # Project metadata + test script
├── tsconfig.json                       # TypeScript configuration
├── jest.config.js                      # Jest setup for TypeScript
└── README.md                           # Project documentation (you’re here)


### Function Signature
```ts
export function evaluateBooking(existing: Booking[], candidate: Booking): BookingDecision;
