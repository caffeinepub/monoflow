import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronRight, Zap } from "lucide-react";
import { useState } from "react";
import { CompletionStatus, Status } from "../backend";
import { useApp } from "../context/AppContext";
import { calcStreak, focusInsight } from "../utils/streakCalc";
import { formatDateGroup, formatTime, isToday } from "../utils/timeHelpers";

const TAG_CLASSES: Record<string, string> = {
  study: "tag-study",
  work: "tag-work",
  personal: "tag-personal",
  errand: "tag-errand",
  idea: "tag-idea",
};
const TAG_LABELS: Record<string, string> = {
  study: "Study",
  work: "Work",
  personal: "Personal",
  errand: "Errand",
  idea: "Idea",
};

interface Props {
  onNavigateHome: () => void;
}

export function HistoryScreen({ onNavigateHome }: Props) {
  const { cards, sessions } = useApp();
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    new Set(["Today"]),
  );
  const [loadedDays, setLoadedDays] = useState(30);

  const doneCards = cards.filter((c) => c.status === Status.done);
  const todayDone = doneCards.filter((c) => isToday(Number(c.lastUpdated)));
  const todaySessions = sessions.filter((s) => isToday(Number(s.startedAt)));
  const todayMinutes = todaySessions.reduce(
    (acc, s) => acc + Number(s.durationMinutes),
    0,
  );
  const streak = calcStreak(sessions);
  const insight = focusInsight(sessions);

  const doneSessions = sessions.filter(
    (s) => s.completionStatus === CompletionStatus.done,
  );

  const grouped = new Map<string, typeof doneSessions>();
  for (const s of doneSessions) {
    const label = formatDateGroup(new Date(Number(s.startedAt)));
    if (!grouped.has(label)) grouped.set(label, []);
    grouped.get(label)!.push(s);
  }

  const groups = Array.from(grouped.entries())
    .sort((a, b) => {
      const aTs = a[1][0] ? Number(a[1][0].startedAt) : 0;
      const bTs = b[1][0] ? Number(b[1][0].startedAt) : 0;
      return bTs - aTs;
    })
    .slice(0, loadedDays);

  const toggleGroup = (label: string) =>
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });

  const getCardForSession = (cardId: string) =>
    cards.find((c) => c.id === cardId);

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur border-b border-border px-4 py-3">
        <h1 className="text-lg font-bold text-foreground">History</h1>
      </header>

      <div className="flex-1 overflow-y-auto pb-28 px-4 pt-4">
        <div
          className="grid grid-cols-3 gap-3 mb-4"
          data-ocid="history.section"
        >
          <div className="bg-card rounded-xl p-3 text-center shadow-card">
            <p className="text-2xl font-bold text-foreground">
              {todayDone.length}
            </p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              done today
            </p>
          </div>
          <div className="bg-card rounded-xl p-3 text-center shadow-card">
            <p className="text-2xl font-bold text-foreground">{todayMinutes}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              min focused
            </p>
          </div>
          <div className="bg-card rounded-xl p-3 text-center shadow-card">
            <p className="text-2xl font-bold text-foreground">{streak}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              day streak
            </p>
          </div>
        </div>

        {insight && (
          <div className="bg-primary/10 rounded-xl px-4 py-3 mb-4 flex items-center gap-3">
            <Zap size={18} className="text-primary shrink-0" />
            <p className="text-sm font-medium text-foreground">{insight}</p>
          </div>
        )}

        {doneSessions.length === 0 && (
          <div
            className="flex flex-col items-center justify-center py-20 text-center"
            data-ocid="history.empty_state"
          >
            <div className="text-4xl mb-4">✨</div>
            <p className="text-base font-semibold text-foreground mb-2">
              Your first win is one card away.
            </p>
            <Button
              variant="outline"
              onClick={onNavigateHome}
              data-ocid="history.go_home.button"
            >
              Go to Stream
            </Button>
          </div>
        )}

        {groups.map(([label, groupSessions]) => (
          <div key={label} className="mb-3">
            <button
              type="button"
              className="flex items-center gap-2 w-full text-left py-2"
              onClick={() => toggleGroup(label)}
              data-ocid="history.group.toggle"
            >
              {expandedGroups.has(label) ? (
                <ChevronDown size={15} />
              ) : (
                <ChevronRight size={15} />
              )}
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {label}
              </span>
              <span className="text-xs text-muted-foreground ml-auto">
                {groupSessions.length} sessions
              </span>
            </button>

            {expandedGroups.has(label) && (
              <ul className="flex flex-col gap-2">
                {groupSessions.map((s, i) => {
                  const card = getCardForSession(s.cardId);
                  return (
                    <li
                      key={s.id}
                      data-ocid={`history.item.${i + 1}`}
                      className="bg-card rounded-xl px-4 py-3 shadow-card flex items-center gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">
                          {card?.title ?? "Unknown card"}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {card && (
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${TAG_CLASSES[card.tag] ?? ""}`}
                            >
                              {TAG_LABELS[card.tag] ?? card.tag}
                            </span>
                          )}
                          <span className="text-[11px] text-muted-foreground">
                            {Number(s.durationMinutes)}m
                          </span>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatTime(new Date(Number(s.startedAt)))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ))}

        {groups.length >= loadedDays && (
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={() => setLoadedDays((d) => d + 30)}
            data-ocid="history.load_more.button"
          >
            Load earlier
          </Button>
        )}
      </div>
    </div>
  );
}
