import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronDown, ChevronRight, History, Plus } from "lucide-react";
import { useState } from "react";
import type { Card } from "../backend";
import { ScheduledBucket, Status } from "../backend";
import { CaptureSheet } from "../components/CaptureSheet";
import { FocusCard } from "../components/FocusCard";
import { FocusSessionModal } from "../components/FocusSessionModal";
import { InterruptedSessionBanner } from "../components/InterruptedSessionBanner";
import { SnoozeModal } from "../components/SnoozeModal";
import { useApp } from "../context/AppContext";
import { getBucketCards, getPendingCards } from "../utils/smartSort";
import { formatDate, toBigInt } from "../utils/timeHelpers";

const BUCKET_META = [
  {
    key: ScheduledBucket.morning,
    label: "Morning",
    icon: "🌅",
    time: "6am – 12pm",
  },
  {
    key: ScheduledBucket.afternoon,
    label: "Afternoon",
    icon: "☀️",
    time: "12pm – 6pm",
  },
  {
    key: ScheduledBucket.evening,
    label: "Evening",
    icon: "🌙",
    time: "6pm – 11pm",
  },
];

interface Props {
  onNavigateHistory: () => void;
}

export function HomeScreen({ onNavigateHistory }: Props) {
  const { cards, updateCard } = useApp();
  const [sessionCard, setSessionCard] = useState<Card | null>(null);
  const [snoozeCard, setSnoozeCard] = useState<Card | null>(null);
  const [captureOpen, setCaptureOpen] = useState(false);
  const [expandedBuckets, setExpandedBuckets] = useState<Set<string>>(
    new Set(),
  );
  const [showLater, setShowLater] = useState(false);

  const pending = getPendingCards(cards);
  const nowCard = pending[0] ?? null;
  const upcoming = pending.slice(1, 100);
  const laterCards = pending.slice(100);

  const markDone = (card: Card) =>
    updateCard({
      ...card,
      status: Status.done,
      lastUpdated: toBigInt(Date.now()),
    });

  const doSnooze = (card: Card, until: number) =>
    updateCard({
      ...card,
      status: Status.snoozed,
      snoozedUntil: toBigInt(until),
      lastUpdated: toBigInt(Date.now()),
    });

  const toggleBucket = (key: string) =>
    setExpandedBuckets((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const assignBucket = (card: Card, bucket: ScheduledBucket) =>
    updateCard({
      ...card,
      scheduledBucket: bucket,
      lastUpdated: toBigInt(Date.now()),
    });

  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg
            width="28"
            height="28"
            viewBox="0 0 96 96"
            fill="none"
            aria-hidden="true"
          >
            <rect
              width="96"
              height="96"
              rx="24"
              fill="oklch(var(--flow-accent) / 0.12)"
            />
            <path
              d="M20 72 L20 28 L48 58 L76 28 L76 72"
              stroke="oklch(var(--flow-accent))"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M16 82 Q28 74 40 82 Q52 90 64 82 Q76 74 80 82"
              stroke="oklch(var(--flow-accent))"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />
          </svg>
          <span className="font-bold text-lg text-foreground">MonoFlow</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            {formatDate(new Date())}
          </span>
          <button
            type="button"
            onClick={onNavigateHistory}
            aria-label="View history"
            className="p-2 rounded-full hover:bg-muted transition-colors"
            data-ocid="home.history.link"
          >
            <History size={18} className="text-muted-foreground" />
          </button>
        </div>
      </header>

      <InterruptedSessionBanner />

      <div className="flex-1 overflow-y-auto pb-32">
        <Tabs defaultValue="stream" className="w-full">
          <TabsList className="w-full rounded-none border-b border-border bg-background px-4 h-10">
            <TabsTrigger
              value="stream"
              className="flex-1"
              data-ocid="home.stream.tab"
            >
              Stream
            </TabsTrigger>
            <TabsTrigger
              value="planner"
              className="flex-1"
              data-ocid="home.planner.tab"
            >
              Planner
            </TabsTrigger>
          </TabsList>

          <TabsContent value="stream" className="mt-0 px-4 pt-4">
            {pending.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-20 text-center"
                data-ocid="stream.empty_state"
              >
                <div className="text-5xl mb-4">🌊</div>
                <h2 className="text-xl font-bold text-foreground mb-2">
                  What’s on your mind right now?
                </h2>
                <p className="text-sm text-muted-foreground mb-6">
                  e.g. ‘Revise physics chapter 3’
                </p>
                <Button
                  className="h-12 px-8 text-base font-semibold"
                  onClick={() => setCaptureOpen(true)}
                  data-ocid="stream.capture.primary_button"
                >
                  + Capture
                </Button>
              </div>
            ) : (
              <>
                {nowCard && (
                  <section aria-label="Now" className="mb-2">
                    <FocusCard
                      card={nowCard}
                      isNow
                      onDone={() => markDone(nowCard)}
                      onSnooze={() => setSnoozeCard(nowCard)}
                      onStartSession={() => setSessionCard(nowCard)}
                    />
                  </section>
                )}
                {upcoming.length > 0 && (
                  <section aria-label="Upcoming cards">
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">
                      Up next
                    </p>
                    <ul className="flex flex-col">
                      {upcoming.map((c, i) => (
                        <FocusCard
                          key={c.id}
                          card={c}
                          index={i}
                          onDone={() => markDone(c)}
                          onSnooze={() => setSnoozeCard(c)}
                          onStartSession={() => setSessionCard(c)}
                        />
                      ))}
                    </ul>
                  </section>
                )}
                {laterCards.length > 0 && (
                  <section className="mt-2">
                    <button
                      type="button"
                      className="flex items-center gap-2 text-sm font-semibold text-muted-foreground py-2"
                      onClick={() => setShowLater(!showLater)}
                      data-ocid="stream.later.toggle"
                    >
                      {showLater ? (
                        <ChevronDown size={16} />
                      ) : (
                        <ChevronRight size={16} />
                      )}
                      {laterCards.length} more cards (low priority)
                    </button>
                    {showLater && (
                      <ul className="flex flex-col">
                        {laterCards.map((c, i) => (
                          <FocusCard
                            key={c.id}
                            card={c}
                            index={upcoming.length + i}
                            onDone={() => markDone(c)}
                            onSnooze={() => setSnoozeCard(c)}
                          />
                        ))}
                      </ul>
                    )}
                  </section>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="planner" className="mt-0 px-4 pt-4">
            <div className="flex flex-col gap-3">
              {BUCKET_META.map((b) => {
                const bucketCards = getBucketCards(cards, b.key);
                const isOpen = expandedBuckets.has(b.key);
                return (
                  <div
                    key={b.key}
                    className="bg-card rounded-xl border border-border overflow-hidden"
                  >
                    <button
                      type="button"
                      className="w-full flex items-center justify-between px-4 py-3"
                      onClick={() => toggleBucket(b.key)}
                      data-ocid={`planner.${b.key}.toggle`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{b.icon}</span>
                        <div className="text-left">
                          <p className="text-sm font-semibold text-foreground">
                            {b.label}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {b.time}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {bucketCards.length > 0 && (
                          <span className="text-xs bg-primary/10 text-primary font-semibold px-2 py-0.5 rounded-full">
                            {bucketCards.length}
                          </span>
                        )}
                        {isOpen ? (
                          <ChevronDown size={16} />
                        ) : (
                          <ChevronRight size={16} />
                        )}
                      </div>
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3">
                        {bucketCards.length === 0 ? (
                          <p className="text-xs text-muted-foreground py-2">
                            No cards assigned
                          </p>
                        ) : (
                          <ul className="flex flex-col gap-2 mb-3">
                            {bucketCards.map((c) => (
                              <li
                                key={c.id}
                                className="flex items-center justify-between gap-2 text-sm"
                              >
                                <span className="truncate text-foreground">
                                  {c.title}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    assignBucket(c, ScheduledBucket.none)
                                  }
                                  className="text-xs text-muted-foreground hover:text-destructive shrink-0"
                                  aria-label="Remove from bucket"
                                >
                                  ×
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <details className="text-xs">
                          <summary
                            className="cursor-pointer text-primary font-semibold py-1"
                            data-ocid={`planner.${b.key}.add_button`}
                          >
                            + Add to {b.label}
                          </summary>
                          <ul className="mt-2 flex flex-col gap-1">
                            {cards
                              .filter(
                                (c) =>
                                  c.scheduledBucket === ScheduledBucket.none &&
                                  c.status !== Status.done,
                              )
                              .map((c) => (
                                <li key={c.id}>
                                  <button
                                    type="button"
                                    onClick={() => assignBucket(c, b.key)}
                                    className="text-left text-xs text-foreground hover:text-primary truncate w-full py-1"
                                  >
                                    {c.title}
                                  </button>
                                </li>
                              ))}
                          </ul>
                        </details>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="bg-card rounded-xl border border-border overflow-hidden">
                <div className="px-4 py-3">
                  <p className="text-sm font-semibold text-muted-foreground mb-2">
                    Unassigned
                  </p>
                  {cards.filter(
                    (c) =>
                      c.scheduledBucket === ScheduledBucket.none &&
                      c.status !== Status.done,
                  ).length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      All cards assigned!
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {cards
                        .filter(
                          (c) =>
                            c.scheduledBucket === ScheduledBucket.none &&
                            c.status !== Status.done,
                        )
                        .slice(0, 5)
                        .map((c) => (
                          <li key={c.id} className="flex items-center gap-2">
                            <span className="flex-1 text-xs text-foreground truncate">
                              {c.title}
                            </span>
                            <div className="flex gap-1">
                              {BUCKET_META.map((b) => (
                                <button
                                  key={b.key}
                                  type="button"
                                  onClick={() => assignBucket(c, b.key)}
                                  className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary"
                                  aria-label={`Assign to ${b.label}`}
                                >
                                  {b.icon}
                                </button>
                              ))}
                            </div>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <button
        type="button"
        onClick={() => setCaptureOpen(true)}
        aria-label="Capture a new card"
        data-ocid="home.capture.open_modal_button"
        className="fixed bottom-20 left-1/2 -translate-x-1/2 z-30 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-150"
      >
        <Plus size={26} />
      </button>

      {sessionCard && (
        <FocusSessionModal
          card={sessionCard}
          onClose={() => setSessionCard(null)}
        />
      )}

      {snoozeCard && (
        <SnoozeModal
          open={!!snoozeCard}
          onClose={() => setSnoozeCard(null)}
          onSnooze={(until) => {
            doSnooze(snoozeCard, until);
            setSnoozeCard(null);
          }}
        />
      )}

      <CaptureSheet open={captureOpen} onClose={() => setCaptureOpen(false)} />
    </div>
  );
}
