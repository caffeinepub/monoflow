import type { Session } from "../backend";
import { CompletionStatus } from "../backend";
import { startOfDay } from "./timeHelpers";

export function calcStreak(sessions: Session[]): number {
  const doneSessions = sessions.filter(
    (s) => s.completionStatus === CompletionStatus.done,
  );
  if (doneSessions.length === 0) return 0;

  // Get unique days with at least one done session
  const daySet = new Set<string>();
  for (const s of doneSessions) {
    const d = startOfDay(new Date(Number(s.startedAt)));
    daySet.add(d.toISOString());
  }

  const days = Array.from(daySet)
    .map((d) => new Date(d))
    .sort((a, b) => b.getTime() - a.getTime());

  let streak = 0;
  const today = startOfDay(new Date());

  for (let i = 0; i < days.length; i++) {
    const expected = new Date(today.getTime() - i * 86400000);
    if (days[i].getTime() === expected.getTime()) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function focusInsight(sessions: Session[]): string | null {
  const done = sessions.filter(
    (s) => s.completionStatus === CompletionStatus.done,
  );
  if (done.length < 5) return null;

  const buckets = { morning: 0, afternoon: 0, evening: 0 };
  for (const s of done) {
    const h = new Date(Number(s.startedAt)).getHours();
    if (h >= 6 && h < 12) buckets.morning++;
    else if (h >= 12 && h < 18) buckets.afternoon++;
    else buckets.evening++;
  }

  const best = Object.entries(buckets).sort((a, b) => b[1] - a[1])[0][0];
  const emoji: Record<string, string> = {
    morning: "🌅",
    afternoon: "☀️",
    evening: "🌙",
  };
  return `You focus best in the ${best} ${emoji[best]}`;
}
