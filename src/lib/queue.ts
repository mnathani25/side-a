import { type Listener, type QueueItem, type Track, otherListener } from '../data/tracks';

/**
 * Inserts a newly chosen track into the upcoming queue so that the queue
 * immediately places the picker's track right at the front of their turn
 * while strictly maintaining alternating Ada / Jo order across upcoming picks.
 */
export function insertAlternatingPick(
  queue: QueueItem[],
  currentIndex: number,
  track: Track,
  pickedBy: Listener,
  uid: string,
): { nextQueue: QueueItem[]; insertedIndex: number } {
  const newItem: QueueItem = { uid, track, pickedBy };
  const played = queue.slice(0, currentIndex + 1);
  const upcoming = queue.slice(currentIndex + 1);

  // Separate existing upcoming tracks by owner, preserving their relative order.
  const sameOwner = upcoming.filter((item) => item.pickedBy === pickedBy);
  const otherOwner = upcoming.filter((item) => item.pickedBy !== pickedBy);

  // Put the newly picked track first in the picker's stack so the user
  // immediately sees their choice in the upcoming alternating sequence.
  const queues: Record<Listener, QueueItem[]> = {
    [pickedBy]: [newItem, ...sameOwner],
    [otherListener(pickedBy)]: [...otherOwner],
  } as Record<Listener, QueueItem[]>;

  const rewoven: QueueItem[] = [];
  let expected: Listener = pickedBy;
  const total = upcoming.length + 1;

  for (let i = 0; i < total; i++) {
    const primary = queues[expected];
    const fallback = queues[otherListener(expected)];
    if (primary.length > 0) {
      rewoven.push(primary.shift()!);
      expected = otherListener(expected);
    } else if (fallback.length > 0) {
      rewoven.push(fallback.shift()!);
      expected = otherListener(rewoven[rewoven.length - 1].pickedBy);
    }
  }

  return {
    nextQueue: [...played, ...rewoven],
    insertedIndex: currentIndex + 1,
  };
}

/**
 * Re-normalizes upcoming items after a removal so they continue alternating
 * smoothly relative to the currently playing track.
 */
export function removeUpcomingItem(
  queue: QueueItem[],
  currentIndex: number,
  uidToRemove: string,
): QueueItem[] {
  const played = queue.slice(0, currentIndex + 1);
  const remaining = queue.slice(currentIndex + 1).filter((item) => item.uid !== uidToRemove);

  if (remaining.length <= 1) return [...played, ...remaining];

  const byAda = remaining.filter((i) => i.pickedBy === 'Ada');
  const byJo = remaining.filter((i) => i.pickedBy === 'Jo');
  const pools: Record<Listener, QueueItem[]> = { Ada: byAda, Jo: byJo };

  let expected: Listener = otherListener(played[played.length - 1]?.pickedBy ?? 'Jo');
  const rewoven: QueueItem[] = [];

  for (let i = 0; i < remaining.length; i++) {
    if (pools[expected].length > 0) {
      rewoven.push(pools[expected].shift()!);
      expected = otherListener(expected);
    } else {
      const other = otherListener(expected);
      rewoven.push(pools[other].shift()!);
      expected = otherListener(rewoven[rewoven.length - 1].pickedBy);
    }
  }

  return [...played, ...rewoven];
}
