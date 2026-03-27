import { useEffect, useState } from "react";
import { CompletionStatus } from "../backend";
import { useApp } from "../context/AppContext";
import { LS_ACTIVE_SESSION } from "../context/AppContext";
import { toBigInt } from "../utils/timeHelpers";

interface ActiveSession {
  cardId: string;
  startTime: number;
  duration: number;
}

export function InterruptedSessionBanner() {
  const { addSession, showToast } = useApp();
  const [banner, setBanner] = useState<ActiveSession | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_ACTIVE_SESSION);
      if (raw) setBanner(JSON.parse(raw) as ActiveSession);
    } catch {
      /**/
    }
  }, []);

  if (!banner) return null;

  const dismiss = (status: "done" | "almost" | "abandoned") => {
    const elapsed = Math.round((Date.now() - banner.startTime) / 60000);
    addSession({
      id: crypto.randomUUID(),
      cardId: banner.cardId,
      startedAt: toBigInt(banner.startTime),
      endedAt: toBigInt(Date.now()),
      durationMinutes: toBigInt(Math.max(elapsed, 1)),
      completionStatus:
        status === "done"
          ? CompletionStatus.done
          : status === "almost"
            ? CompletionStatus.almost
            : CompletionStatus.abandoned,
    });
    localStorage.removeItem(LS_ACTIVE_SESSION);
    setBanner(null);
    showToast("Session recorded", "success");
  };

  const chipClass = (i: number) =>
    i === 0
      ? "bg-[oklch(0.72_0.18_145_/_0.15)] border-[oklch(0.72_0.18_145_/_0.4)] text-[oklch(0.45_0.18_145)]"
      : i === 1
        ? "bg-[oklch(0.72_0.2_50_/_0.15)] border-[oklch(0.72_0.2_50_/_0.4)] text-[oklch(0.50_0.2_50)]"
        : "bg-muted border-border text-muted-foreground";

  return (
    <div
      className="sticky top-0 z-30 bg-[oklch(0.72_0.2_50_/_0.12)] border-b border-[oklch(0.72_0.2_50_/_0.3)] px-4 py-3"
      data-ocid="interrupted_session.panel"
      role="alert"
    >
      <p className="text-sm font-semibold text-foreground mb-2">
        ⚡ Session interrupted. What happened?
      </p>
      <div className="flex gap-2 flex-wrap">
        {(["done", "almost", "abandoned"] as const).map((status, i) => (
          <button
            key={status}
            type="button"
            onClick={() => dismiss(status)}
            data-ocid={`interrupted_session.${status}.button`}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${chipClass(i)}`}
          >
            {status === "done"
              ? "Finished ✅"
              : status === "almost"
                ? "Got distracted"
                : "Ran out of time"}
          </button>
        ))}
      </div>
    </div>
  );
}
