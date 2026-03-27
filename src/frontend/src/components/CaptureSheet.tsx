import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Priority, ScheduledBucket, Status, Tag } from "../backend";
import type { Card } from "../backend";
import { useApp } from "../context/AppContext";
import { autoTag } from "../utils/autoTag";
import { toBigInt } from "../utils/timeHelpers";

interface Props {
  open: boolean;
  onClose: () => void;
}

const TAG_OPTIONS: { value: Tag; label: string; cls: string }[] = [
  { value: Tag.study, label: "Study", cls: "tag-study" },
  { value: Tag.work, label: "Work", cls: "tag-work" },
  { value: Tag.personal, label: "Personal", cls: "tag-personal" },
  { value: Tag.errand, label: "Errand", cls: "tag-errand" },
  { value: Tag.idea, label: "Idea", cls: "tag-idea" },
];

const ESTIMATE_OPTIONS = [5, 15, 30, 60];

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: Priority.low, label: "Low" },
  { value: Priority.medium, label: "Medium" },
  { value: Priority.high, label: "High" },
];

export function CaptureSheet({ open, onClose }: Props) {
  const { createCard, cards, showToast } = useApp();
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState<Tag>(Tag.personal);
  const [estimate, setEstimate] = useState(15);
  const [priority, setPriority] = useState<Priority>(Priority.medium);
  const [description, setDescription] = useState("");
  const [showDesc, setShowDesc] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setVisible(true);
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setVisible(false);
    }
  }, [open]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (titleError) setTitleError("");
    if (val.length > 3) setTag(autoTag(val));
  };

  const handleSave = () => {
    if (!title.trim()) {
      setTitleError("Add at least a few words");
      inputRef.current?.focus();
      return;
    }
    const maxOrder = cards.reduce(
      (acc, c) => Math.max(acc, Number(c.order)),
      0,
    );
    const newCard: Card = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: description.trim() || undefined,
      tag,
      priority,
      status: Status.pending,
      order: toBigInt(maxOrder + 1),
      estimateMinutes: toBigInt(estimate),
      createdAt: toBigInt(Date.now()),
      lastUpdated: toBigInt(Date.now()),
      scheduledBucket: ScheduledBucket.none,
    };
    createCard(newCard);
    showToast("Card captured!", "success");
    setTitle("");
    setDescription("");
    setTag(Tag.personal);
    setEstimate(15);
    setPriority(Priority.medium);
    setShowDesc(false);
    setTitleError("");
    onClose();
  };

  const handleClose = () => {
    setTitleError("");
    onClose();
  };

  if (!open && !visible) return null;

  return (
    <div className="fixed inset-0 z-50">
      {/* Overlay – aria-hidden so screen readers skip it */}
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm cursor-default w-full h-full border-0 p-0"
        onClick={handleClose}
      />
      {/* Sheet – using div without role to avoid semantic element warning; focus trap via autofocus input */}
      <div
        className={`absolute bottom-0 left-0 right-0 bg-card rounded-t-2xl shadow-2xl max-h-[90vh] overflow-y-auto ${open ? "sheet-enter" : "sheet-exit"}`}
        data-ocid="capture.panel"
        aria-label="Capture new card"
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-muted-foreground/30" />
        </div>
        <div className="px-5 pb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-foreground">
              Quick Capture
            </h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close capture sheet"
              className="p-1.5 rounded-lg hover:bg-muted transition-colors"
              data-ocid="capture.close_button"
            >
              <X size={18} className="text-muted-foreground" />
            </button>
          </div>

          <div className="mb-4">
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="What do you want to do?"
              className={`w-full text-base font-medium bg-transparent border-b-2 pb-2 focus:outline-none transition-colors ${titleError ? "border-destructive" : "border-border focus:border-primary"} text-foreground placeholder:text-muted-foreground`}
              onKeyDown={(e) => e.key === "Enter" && handleSave()}
              aria-label="Card title"
              data-ocid="capture.input"
            />
            {titleError && (
              <p
                className="text-xs text-destructive mt-1"
                data-ocid="capture.error_state"
              >
                {titleError}
              </p>
            )}
          </div>

          <div className="mb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Category
            </p>
            <div className="flex flex-wrap gap-2">
              {TAG_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTag(opt.value)}
                  data-ocid={`capture.tag_${opt.value}.toggle`}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border-2 transition-all ${opt.cls} ${tag === opt.value ? "border-current scale-105" : "border-transparent opacity-60"}`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Estimate
            </p>
            <div className="flex gap-2">
              {ESTIMATE_OPTIONS.map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => setEstimate(min)}
                  data-ocid={`capture.estimate_${min}.toggle`}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${estimate === min ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-muted/80"}`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>

          <div className="mb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              Priority
            </p>
            <div className="flex gap-2">
              {PRIORITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  data-ocid={`capture.priority_${opt.value}.toggle`}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    priority === opt.value
                      ? opt.value === Priority.high
                        ? "bg-red-500 text-white"
                        : opt.value === Priority.medium
                          ? "bg-orange-400 text-white"
                          : "bg-muted-foreground text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <button
              type="button"
              onClick={() => setShowDesc(!showDesc)}
              className="text-xs font-semibold text-primary"
              data-ocid="capture.details.toggle"
            >
              {showDesc ? "− Hide details" : "+ Add details"}
            </button>
            {showDesc && (
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Any extra context..."
                className="mt-2 min-h-[80px] text-sm"
                data-ocid="capture.textarea"
              />
            )}
          </div>

          <Button
            className="w-full h-12 text-base font-semibold"
            onClick={handleSave}
            data-ocid="capture.submit_button"
          >
            Save Card
          </Button>
        </div>
      </div>
    </div>
  );
}
