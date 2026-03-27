import type React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Card, Session, UserPreferences } from "../backend";
import {
  CompletionStatus,
  Priority,
  ScheduledBucket,
  Status,
  Tag,
} from "../backend";
import { useActor } from "../hooks/useActor";
import { fromBigInt, toBigInt } from "../utils/timeHelpers";

// ─── localStorage keys ─────────────────────────────────────────────────────
const LS_CARDS = "monoflow_cards";
const LS_SESSIONS = "monoflow_sessions";
const LS_PREFS = "monoflow_prefs";
export const LS_ACTIVE_SESSION = "monoflow_active_session";

// ─── Helpers ────────────────────────────────────────────────────────────────
function loadLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveLS(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Serialize bigint fields to numbers for localStorage
type CardLS = Omit<
  Card,
  | "order"
  | "createdAt"
  | "lastUpdated"
  | "dueDate"
  | "snoozedUntil"
  | "estimateMinutes"
> & {
  order: number;
  createdAt: number;
  lastUpdated: number;
  dueDate?: number;
  snoozedUntil?: number;
  estimateMinutes: number;
};

type SessionLS = Omit<Session, "startedAt" | "endedAt" | "durationMinutes"> & {
  startedAt: number;
  endedAt?: number;
  durationMinutes: number;
};

function cardToLS(c: Card): CardLS {
  return {
    ...c,
    order: fromBigInt(c.order),
    createdAt: fromBigInt(c.createdAt),
    lastUpdated: fromBigInt(c.lastUpdated),
    dueDate: c.dueDate !== undefined ? fromBigInt(c.dueDate) : undefined,
    snoozedUntil:
      c.snoozedUntil !== undefined ? fromBigInt(c.snoozedUntil) : undefined,
    estimateMinutes: fromBigInt(c.estimateMinutes),
  };
}

function cardFromLS(c: CardLS): Card {
  return {
    ...c,
    order: toBigInt(c.order),
    createdAt: toBigInt(c.createdAt),
    lastUpdated: toBigInt(c.lastUpdated),
    dueDate: c.dueDate !== undefined ? toBigInt(c.dueDate) : undefined,
    snoozedUntil:
      c.snoozedUntil !== undefined ? toBigInt(c.snoozedUntil) : undefined,
    estimateMinutes: toBigInt(c.estimateMinutes),
  };
}

function sessionToLS(s: Session): SessionLS {
  return {
    ...s,
    startedAt: fromBigInt(s.startedAt),
    endedAt: s.endedAt !== undefined ? fromBigInt(s.endedAt) : undefined,
    durationMinutes: fromBigInt(s.durationMinutes),
  };
}

function sessionFromLS(s: SessionLS): Session {
  return {
    ...s,
    startedAt: toBigInt(s.startedAt),
    endedAt: s.endedAt !== undefined ? toBigInt(s.endedAt) : undefined,
    durationMinutes: toBigInt(s.durationMinutes),
  };
}

// ─── Sample data ────────────────────────────────────────────────────────────
const SAMPLE_CARDS: Card[] = [
  {
    id: "sample-1",
    title: "Revise physics chapter 3 – waves and oscillations",
    description: "Focus on standing waves and resonance sections.",
    tag: Tag.study,
    priority: Priority.high,
    status: Status.pending,
    order: toBigInt(1),
    estimateMinutes: toBigInt(45),
    createdAt: toBigInt(Date.now() - 3600000),
    lastUpdated: toBigInt(Date.now() - 3600000),
    scheduledBucket: ScheduledBucket.morning,
  },
  {
    id: "sample-2",
    title: "Send updated proposal to the Meridian client",
    description: "Include revised budget and Q2 timeline.",
    tag: Tag.work,
    priority: Priority.high,
    status: Status.pending,
    order: toBigInt(2),
    estimateMinutes: toBigInt(30),
    createdAt: toBigInt(Date.now() - 7200000),
    lastUpdated: toBigInt(Date.now() - 7200000),
    scheduledBucket: ScheduledBucket.afternoon,
  },
  {
    id: "sample-3",
    title: "Pick up groceries – milk, eggs, sourdough",
    tag: Tag.errand,
    priority: Priority.medium,
    status: Status.pending,
    order: toBigInt(3),
    estimateMinutes: toBigInt(15),
    createdAt: toBigInt(Date.now() - 1800000),
    lastUpdated: toBigInt(Date.now() - 1800000),
    scheduledBucket: ScheduledBucket.evening,
  },
  {
    id: "sample-4",
    title: "Brainstorm product landing page redesign ideas",
    description:
      "Explore bold hero section concepts and minimal navigation patterns.",
    tag: Tag.idea,
    priority: Priority.medium,
    status: Status.pending,
    order: toBigInt(4),
    estimateMinutes: toBigInt(25),
    createdAt: toBigInt(Date.now() - 900000),
    lastUpdated: toBigInt(Date.now() - 900000),
    scheduledBucket: ScheduledBucket.none,
  },
  {
    id: "sample-5",
    title: "Call dentist to schedule annual check-up",
    tag: Tag.personal,
    priority: Priority.low,
    status: Status.pending,
    order: toBigInt(5),
    estimateMinutes: toBigInt(5),
    createdAt: toBigInt(Date.now() - 600000),
    lastUpdated: toBigInt(Date.now() - 600000),
    scheduledBucket: ScheduledBucket.none,
  },
];

const DEFAULT_PREFS: UserPreferences = {
  theme: "system",
  sessionRemindersEnabled: false,
  onboardingCompleted: false,
  aiFeaturesEnabled: true,
  dailyNudgeTime: "09:00",
};

// ─── Toast ──────────────────────────────────────────────────────────────────
export interface ToastMessage {
  id: string;
  message: string;
  type: "success" | "error" | "info";
}

// ─── Context type ───────────────────────────────────────────────────────────
interface AppContextValue {
  cards: Card[];
  sessions: Session[];
  prefs: UserPreferences;
  isLoading: boolean;
  toasts: ToastMessage[];
  createCard: (card: Card) => void;
  updateCard: (card: Card) => void;
  deleteCard: (id: string) => void;
  addSession: (session: Session) => void;
  updatePreferences: (prefs: UserPreferences) => void;
  deleteAllData: () => Promise<void>;
  showToast: (message: string, type?: ToastMessage["type"]) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { actor } = useActor();
  const [cards, setCards] = useState<Card[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFS);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const syncedRef = useRef(false);

  // ── showToast ──
  const showToast = useCallback(
    (message: string, type: ToastMessage["type"] = "info") => {
      const id = crypto.randomUUID();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(
        () => setToasts((prev) => prev.filter((t) => t.id !== id)),
        3000,
      );
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Apply theme ──
  useEffect(() => {
    const theme = prefs.theme;
    const html = document.documentElement;
    if (theme === "dark") {
      html.dataset.theme = "dark";
    } else if (theme === "light") {
      html.dataset.theme = "light";
    } else {
      // system
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      html.dataset.theme = prefersDark ? "dark" : "light";
    }
  }, [prefs.theme]);

  // ── Load from localStorage on mount ──
  useEffect(() => {
    const lsCards = loadLS<CardLS[]>(LS_CARDS, []);
    const lsSessions = loadLS<SessionLS[]>(LS_SESSIONS, []);
    const lsPrefs = loadLS<UserPreferences>(LS_PREFS, DEFAULT_PREFS);

    const loadedCards =
      lsCards.length > 0 ? lsCards.map(cardFromLS) : SAMPLE_CARDS;

    if (lsCards.length === 0) {
      saveLS(LS_CARDS, SAMPLE_CARDS.map(cardToLS));
    }

    setCards(loadedCards);
    setSessions(lsSessions.map(sessionFromLS));
    setPrefs(lsPrefs);
    setIsLoading(false);
  }, []);

  // ── Sync with canister once actor is ready ──
  useEffect(() => {
    if (!actor || syncedRef.current) return;
    syncedRef.current = true;

    async function syncFromCanister() {
      if (!actor) return;
      try {
        const [remoteCards, remoteSessions, remotePrefs] = await Promise.all([
          actor.getCards(),
          actor.getSessions(),
          actor.getPreferences(),
        ]);

        // Merge cards: canister wins if lastUpdated is higher
        setCards((prev) => {
          const merged = new Map<string, Card>();
          for (const c of prev) merged.set(c.id, c);
          for (const c of remoteCards) {
            const local = merged.get(c.id);
            if (!local || c.lastUpdated > local.lastUpdated) {
              merged.set(c.id, c);
            }
          }
          const result = Array.from(merged.values());
          saveLS(LS_CARDS, result.map(cardToLS));
          return result;
        });

        setSessions((prev) => {
          const merged = new Map<string, Session>();
          for (const s of prev) merged.set(s.id, s);
          for (const s of remoteSessions) merged.set(s.id, s);
          const result = Array.from(merged.values());
          saveLS(LS_SESSIONS, result.map(sessionToLS));
          return result;
        });

        if (remotePrefs) {
          setPrefs(remotePrefs);
          saveLS(LS_PREFS, remotePrefs);
        }
      } catch {
        // Silently use local data
      }
    }

    syncFromCanister();
  }, [actor]);

  // ── CRUD operations ──
  const createCard = useCallback(
    (card: Card) => {
      setCards((prev) => {
        const next = [card, ...prev];
        saveLS(LS_CARDS, next.map(cardToLS));
        return next;
      });
      if (actor) {
        actor
          .createCard(card)
          .catch(() =>
            showToast("Saved locally, will sync when reconnected", "error"),
          );
      }
    },
    [actor, showToast],
  );

  const updateCard = useCallback(
    (card: Card) => {
      setCards((prev) => {
        const next = prev.map((c) => (c.id === card.id ? card : c));
        saveLS(LS_CARDS, next.map(cardToLS));
        return next;
      });
      if (actor) {
        actor
          .updateCard(card)
          .catch(() =>
            showToast("Saved locally, will sync when reconnected", "error"),
          );
      }
    },
    [actor, showToast],
  );

  const deleteCard = useCallback(
    (id: string) => {
      setCards((prev) => {
        const next = prev.filter((c) => c.id !== id);
        saveLS(LS_CARDS, next.map(cardToLS));
        return next;
      });
      if (actor) {
        actor.deleteCard(id).catch(() => {});
      }
    },
    [actor],
  );

  const addSession = useCallback(
    (session: Session) => {
      setSessions((prev) => {
        const next = [...prev, session];
        saveLS(LS_SESSIONS, next.map(sessionToLS));
        return next;
      });
      if (actor) {
        actor
          .addSession(session)
          .catch(() =>
            showToast(
              "Session saved locally, will sync when reconnected",
              "error",
            ),
          );
      }
    },
    [actor, showToast],
  );

  const updatePreferences = useCallback(
    (newPrefs: UserPreferences) => {
      setPrefs(newPrefs);
      saveLS(LS_PREFS, newPrefs);
      if (actor) {
        actor.updatePreferences(newPrefs).catch(() => {});
      }
    },
    [actor],
  );

  const deleteAllData = useCallback(async () => {
    setCards([]);
    setSessions([]);
    setPrefs(DEFAULT_PREFS);
    localStorage.removeItem(LS_CARDS);
    localStorage.removeItem(LS_SESSIONS);
    localStorage.removeItem(LS_PREFS);
    localStorage.removeItem(LS_ACTIVE_SESSION);
    if (actor) {
      await actor.deleteAllData().catch(() => {});
    }
  }, [actor]);

  return (
    <AppContext.Provider
      value={{
        cards,
        sessions,
        prefs,
        isLoading,
        toasts,
        createCard,
        updateCard,
        deleteCard,
        addSession,
        updatePreferences,
        deleteAllData,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
