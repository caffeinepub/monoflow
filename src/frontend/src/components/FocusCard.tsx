import { AlarmClock, Check } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { Card } from "../backend";
import { Priority, Tag } from "../backend";

const TAG_CLASSES: Record<string, string> = {
  [Tag.study]: "tag-study",
  [Tag.work]: "tag-work",
  [Tag.personal]: "tag-personal",
  [Tag.errand]: "tag-errand",
  [Tag.idea]: "tag-idea",
};

const TAG_LABELS: Record<string, string> = {
  [Tag.study]: "Study",
  [Tag.work]: "Work",
  [Tag.personal]: "Personal",
  [Tag.errand]: "Errand",
  [Tag.idea]: "Idea",
};

interface Props {
  card: Card;
  isNow?: boolean;
  index?: number;
  onDone?: () => void;
  onSnooze?: () => void;
  onStartSession?: () => void;
}

export function FocusCard({
  card,
  isNow,
  index,
  onDone,
  onSnooze,
  onStartSession,
}: Props) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exiting, setExiting] = useState(false);
  const startXRef = useRef(0);
  const THRESHOLD = 80;

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    startXRef.current = e.clientX;
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging) return;
      setDragX(e.clientX - startXRef.current);
    },
    [isDragging],
  );

  const handlePointerUp = useCallback(() => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragX > THRESHOLD) {
      setExiting(true);
      setTimeout(() => onDone?.(), 150);
    } else if (dragX < -THRESHOLD) {
      setDragX(0);
      onSnooze?.();
    } else {
      setDragX(0);
    }
  }, [isDragging, dragX, onDone, onSnooze]);

  const priorityDot = (
    <span
      className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${
        card.priority === Priority.high
          ? "dot-high"
          : card.priority === Priority.medium
            ? "dot-medium"
            : "dot-low"
      }`}
      aria-label={`Priority: ${card.priority}`}
    />
  );

  const tagChip = (
    <span
      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${TAG_CLASSES[card.tag] ?? ""}`}
    >
      {TAG_LABELS[card.tag] ?? card.tag}
    </span>
  );

  const estimateBadge = (
    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
      {Number(card.estimateMinutes)}m
    </span>
  );

  if (exiting)
    return <li className="animate-fade-slide-down" aria-hidden="true" />;

  const doneOpacity = dragX > 0 ? Math.min(dragX / THRESHOLD, 1) : 0;
  const snoozeOpacity = dragX < 0 ? Math.min(-dragX / THRESHOLD, 1) : 0;

  const dragProps = {
    style: {
      transform: `translateX(${dragX}px)`,
      transition: isDragging ? "none" : "transform 200ms ease",
    },
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerUp,
    onPointerCancel: handlePointerUp,
  };

  if (isNow) {
    return (
      <div
        data-ocid="card.now.card"
        className="relative now-card bg-card rounded-xl shadow-card-now p-5 mb-4 no-select"
        {...dragProps}
      >
        {dragX > 10 && (
          <div
            className="absolute inset-0 rounded-xl flex items-center pl-4 swipe-hint-done pointer-events-none"
            style={{ opacity: doneOpacity }}
          >
            <Check size={20} className="text-[oklch(0.72_0.18_145)]" />
            <span className="ml-1 text-sm font-semibold text-[oklch(0.72_0.18_145)]">
              Done
            </span>
          </div>
        )}
        {dragX < -10 && (
          <div
            className="absolute inset-0 rounded-xl flex items-center justify-end pr-4 swipe-hint-snooze pointer-events-none"
            style={{ opacity: snoozeOpacity }}
          >
            <AlarmClock size={18} className="text-[oklch(0.72_0.2_50)]" />
            <span className="ml-1 text-sm font-semibold text-[oklch(0.72_0.2_50)]">
              Snooze
            </span>
          </div>
        )}
        <div className="flex items-start gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-primary uppercase tracking-widest mb-1">
              Now
            </p>
            <h2 className="text-lg font-bold text-foreground leading-snug">
              {card.title}
            </h2>
            {card.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {card.description}
              </p>
            )}
          </div>
          {priorityDot}
        </div>
        <div className="flex items-center gap-2 mb-4">
          {tagChip}
          {estimateBadge}
        </div>
        {onStartSession && (
          <button
            type="button"
            onClick={onStartSession}
            data-ocid="card.start_session.button"
            className="w-full h-11 rounded-lg bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 active:scale-95 transition-all duration-150"
            aria-label="Start focus session for this card"
          >
            <span>▶</span> Start Focus Session
          </button>
        )}
      </div>
    );
  }

  const ocid = index !== undefined ? `card.item.${index + 1}` : "card.item.1";

  return (
    <li
      data-ocid={ocid}
      className="relative bg-card rounded-xl shadow-card p-4 mb-2.5 no-select list-none"
      {...dragProps}
    >
      {dragX > 10 && (
        <div
          className="absolute inset-0 rounded-xl flex items-center pl-4 swipe-hint-done pointer-events-none"
          style={{ opacity: doneOpacity }}
        >
          <Check size={18} className="text-[oklch(0.72_0.18_145)]" />
          <span className="ml-1 text-sm font-semibold text-[oklch(0.72_0.18_145)]">
            Done
          </span>
        </div>
      )}
      {dragX < -10 && (
        <div
          className="absolute inset-0 rounded-xl flex items-center justify-end pr-4 swipe-hint-snooze pointer-events-none"
          style={{ opacity: snoozeOpacity }}
        >
          <AlarmClock size={16} className="text-[oklch(0.72_0.2_50)]" />
          <span className="ml-1 text-sm font-semibold text-[oklch(0.72_0.2_50)]">
            Snooze
          </span>
        </div>
      )}
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {card.title}
          </p>
          {card.description && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {card.description}
            </p>
          )}
        </div>
        {priorityDot}
      </div>
      <div className="flex items-center gap-2 mt-2">
        {tagChip}
        {estimateBadge}
      </div>
    </li>
  );
}
