import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Card } from "../backend";
import { CompletionStatus, Status } from "../backend";
import { useApp } from "../context/AppContext";
import { LS_ACTIVE_SESSION } from "../context/AppContext";
import { formatMMSS, toBigInt } from "../utils/timeHelpers";
import { ReflectionOverlay } from "./ReflectionOverlay";
import { SnoozeModal } from "./SnoozeModal";

interface Props {
  card: Card;
  onClose: () => void;
}

type TimerState = "idle" | "running" | "paused" | "done";

export function FocusSessionModal({ card, onClose }: Props) {
  const { updateCard, addSession, showToast } = useApp();
  const [durationMin, setDurationMin] = useState(25);
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [remaining, setRemaining] = useState(25 * 60);
  const [showReflection, setShowReflection] = useState(false);
  const [showSnooze, setShowSnooze] = useState(false);
  const [showGiveUp, setShowGiveUp] = useState(false);
  const startTimeRef = useRef<number | null>(null);
  const pausedAtRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTick = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_ACTIVE_SESSION);
      if (raw) {
        const data = JSON.parse(raw) as {
          cardId: string;
          startTime: number;
          duration: number;
        };
        if (data.cardId === card.id) {
          const dMin = Math.round(data.duration / 60);
          setDurationMin(dMin);
          const rem = Math.max(
            0,
            Math.round(
              (data.startTime + data.duration * 1000 - Date.now()) / 1000,
            ),
          );
          setRemaining(rem);
          startTimeRef.current = data.startTime;
          if (rem > 0) setTimerState("running");
          else setTimerState("done");
        }
      }
    } catch {
      /**/
    }
  }, [card.id]);

  useEffect(() => {
    if (timerState !== "running") {
      clearTick();
      return;
    }
    intervalRef.current = setInterval(() => {
      if (!startTimeRef.current) return;
      const dur = durationMin * 60;
      const rem = Math.max(
        0,
        Math.round((startTimeRef.current + dur * 1000 - Date.now()) / 1000),
      );
      setRemaining(rem);
      if (rem === 0) {
        clearTick();
        setTimerState("done");
        setShowReflection(true);
      }
    }, 500);
    return clearTick;
  }, [timerState, durationMin, clearTick]);

  useEffect(() => {
    const handler = () => {
      if (document.hidden || timerState !== "running" || !startTimeRef.current)
        return;
      const dur = durationMin * 60;
      const rem = Math.max(
        0,
        Math.round((startTimeRef.current + dur * 1000 - Date.now()) / 1000),
      );
      setRemaining(rem);
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [timerState, durationMin]);

  useEffect(() => () => clearTick(), [clearTick]);

  const startTimer = () => {
    const now = Date.now();
    startTimeRef.current = now;
    setRemaining(durationMin * 60);
    setTimerState("running");
    localStorage.setItem(
      LS_ACTIVE_SESSION,
      JSON.stringify({
        cardId: card.id,
        startTime: now,
        duration: durationMin * 60,
      }),
    );
    updateCard({
      ...card,
      status: Status.inProgress,
      lastUpdated: toBigInt(Date.now()),
    });
  };

  const pauseTimer = () => {
    clearTick();
    pausedAtRef.current = remaining;
    setTimerState("paused");
  };

  const resumeTimer = () => {
    if (pausedAtRef.current !== null) {
      const newStart =
        Date.now() - (durationMin * 60 - pausedAtRef.current) * 1000;
      startTimeRef.current = newStart;
      localStorage.setItem(
        LS_ACTIVE_SESSION,
        JSON.stringify({
          cardId: card.id,
          startTime: newStart,
          duration: durationMin * 60,
        }),
      );
    }
    setTimerState("running");
  };

  const saveSession = useCallback(
    (status: CompletionStatus, elapsedSec: number) => {
      addSession({
        id: crypto.randomUUID(),
        cardId: card.id,
        startedAt: toBigInt(startTimeRef.current ?? Date.now()),
        endedAt: toBigInt(Date.now()),
        durationMinutes: toBigInt(Math.max(1, Math.round(elapsedSec / 60))),
        completionStatus: status,
      });
      localStorage.removeItem(LS_ACTIVE_SESSION);
    },
    [addSession, card.id],
  );

  const getElapsed = () =>
    startTimeRef.current
      ? Math.round((Date.now() - startTimeRef.current) / 1000)
      : 0;

  const handleDone = () => {
    saveSession(CompletionStatus.done, getElapsed());
    updateCard({
      ...card,
      status: Status.done,
      lastUpdated: toBigInt(Date.now()),
    });
    showToast("Card marked done! 🎉", "success");
    onClose();
  };

  const handleAlmost = () => {
    saveSession(CompletionStatus.almost, getElapsed());
    updateCard({
      ...card,
      status: Status.pending,
      estimateMinutes: toBigInt(
        Math.max(5, Math.round(Number(card.estimateMinutes) / 2)),
      ),
      lastUpdated: toBigInt(Date.now()),
    });
    showToast("Kept in stream with updated estimate", "info");
    onClose();
  };

  const handleReestimate = (newMinutes: number) => {
    saveSession(CompletionStatus.abandoned, getElapsed());
    updateCard({
      ...card,
      status: Status.pending,
      estimateMinutes: toBigInt(newMinutes),
      lastUpdated: toBigInt(Date.now()),
    });
    onClose();
  };

  const handleSnooze = (until: number) => {
    saveSession(CompletionStatus.abandoned, getElapsed());
    updateCard({
      ...card,
      status: Status.snoozed,
      snoozedUntil: toBigInt(until),
      lastUpdated: toBigInt(Date.now()),
    });
    setShowSnooze(false);
    onClose();
  };

  const handleGiveUp = () => {
    saveSession(CompletionStatus.abandoned, getElapsed());
    updateCard({
      ...card,
      status: Status.pending,
      lastUpdated: toBigInt(Date.now()),
    });
    showToast("Session ended. Card stays in stream.", "info");
    onClose();
  };

  const progress =
    timerState === "idle" ? 0 : 1 - remaining / (durationMin * 60);
  const circumference = 2 * Math.PI * 54;

  return (
    <div
      className="fixed inset-0 z-50 bg-gradient-to-b from-sky-600 to-sky-800 flex flex-col session-enter"
      data-ocid="session.modal"
    >
      <div className="flex items-center justify-between p-4">
        <div />
        {!showGiveUp && (
          <button
            type="button"
            onClick={() => setShowGiveUp(true)}
            aria-label="Give up this session"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            data-ocid="session.giveup.open_modal_button"
          >
            <X size={20} className="text-white" />
          </button>
        )}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <p className="text-sky-200 text-xs font-bold uppercase tracking-widest mb-3">
          Focusing on
        </p>
        <h1 className="text-3xl font-bold text-white mb-3 leading-snug">
          {card.title}
        </h1>
        {card.description && (
          <p className="text-sky-200 text-sm mb-6">{card.description}</p>
        )}

        {timerState === "idle" && (
          <div className="flex gap-3 mb-8">
            {[10, 25, 45].map((min) => (
              <button
                key={min}
                type="button"
                onClick={() => {
                  setDurationMin(min);
                  setRemaining(min * 60);
                }}
                data-ocid={`session.duration_${min}.toggle`}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${durationMin === min ? "bg-white text-sky-700" : "bg-white/20 text-white hover:bg-white/30"}`}
              >
                {min}m
              </button>
            ))}
          </div>
        )}

        <div className="relative mb-8">
          <svg
            width="128"
            height="128"
            viewBox="0 0 128 128"
            className="-rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="64"
              cy="64"
              r="54"
              fill="none"
              stroke="rgba(255,255,255,0.15)"
              strokeWidth="8"
            />
            <circle
              cx="64"
              cy="64"
              r="54"
              fill="none"
              stroke="white"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${circumference}`}
              strokeDashoffset={`${circumference * (1 - progress)}`}
              style={{ transition: "stroke-dashoffset 0.5s linear" }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span
              className="font-mono-timer text-4xl font-bold text-white tabular-nums"
              aria-live="polite"
              aria-label={`Time remaining: ${formatMMSS(remaining)}`}
            >
              {formatMMSS(remaining)}
            </span>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap justify-center">
          {timerState === "idle" && (
            <Button
              className="h-12 px-8 bg-white text-sky-700 hover:bg-sky-50 font-bold text-base"
              onClick={startTimer}
              data-ocid="session.start.button"
            >
              ▶ Start
            </Button>
          )}
          {(timerState === "running" || timerState === "paused") && (
            <>
              <Button
                variant="outline"
                className="h-12 px-6 border-white/40 text-white bg-white/10 hover:bg-white/20"
                onClick={timerState === "running" ? pauseTimer : resumeTimer}
                data-ocid="session.pause_resume.button"
              >
                {timerState === "running" ? "⏸ Pause" : "▶ Resume"}
              </Button>
              <Button
                className="h-12 px-6 bg-[oklch(0.72_0.18_145)] hover:bg-[oklch(0.66_0.18_145)] text-white font-semibold"
                onClick={() => {
                  clearTick();
                  setShowReflection(true);
                }}
                data-ocid="session.done.button"
              >
                Done
              </Button>
            </>
          )}
        </div>
      </div>

      {showReflection && (
        <ReflectionOverlay
          onDone={handleDone}
          onAlmost={handleAlmost}
          onReestimate={handleReestimate}
          onSnooze={() => {
            setShowReflection(false);
            setShowSnooze(true);
          }}
        />
      )}

      {showGiveUp && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60 px-8">
          <div
            className="bg-card rounded-2xl p-6 max-w-xs w-full"
            data-ocid="session.giveup.dialog"
          >
            <h3 className="text-base font-bold text-foreground mb-2">
              Give up this session?
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              The card will stay in your stream.
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                className="flex-1 h-10"
                onClick={() => setShowGiveUp(false)}
                data-ocid="session.giveup.cancel_button"
              >
                Keep going
              </Button>
              <Button
                className="flex-1 h-10 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleGiveUp}
                data-ocid="session.giveup.confirm_button"
              >
                Give up
              </Button>
            </div>
          </div>
        </div>
      )}

      <SnoozeModal
        open={showSnooze}
        onClose={() => setShowSnooze(false)}
        onSnooze={handleSnooze}
      />
    </div>
  );
}
