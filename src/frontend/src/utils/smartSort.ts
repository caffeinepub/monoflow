import type { Card } from "../backend";
import { Priority, type ScheduledBucket, Status } from "../backend";

const PRIORITY_WEIGHT: Record<string, number> = {
  [Priority.high]: 3,
  [Priority.medium]: 2,
  [Priority.low]: 1,
};

export function sortCards(cards: Card[]): Card[] {
  return [...cards].sort((a, b) => {
    const pa = PRIORITY_WEIGHT[a.priority] ?? 2;
    const pb = PRIORITY_WEIGHT[b.priority] ?? 2;
    if (pa !== pb) return pb - pa;
    return Number(a.order) - Number(b.order);
  });
}

export function getPendingCards(cards: Card[]): Card[] {
  const now = Date.now();
  return sortCards(
    cards.filter((c) => {
      if (c.status === Status.done) return false;
      if (c.status === Status.snoozed) {
        if (c.snoozedUntil && Number(c.snoozedUntil) > now) return false;
        return true; // snooze expired
      }
      return true;
    }),
  );
}

export function getBucketCards(cards: Card[], bucket: ScheduledBucket): Card[] {
  return cards.filter(
    (c) => c.scheduledBucket === bucket && c.status !== Status.done,
  );
}
