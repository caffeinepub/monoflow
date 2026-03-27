import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";
import { todayAt, tomorrowAt } from "../utils/timeHelpers";

interface Props {
  open: boolean;
  onClose: () => void;
  onSnooze: (until: number) => void;
}

export function SnoozeModal({ open, onClose, onSnooze }: Props) {
  const [customTime, setCustomTime] = useState("");
  const [showPicker, setShowPicker] = useState(false);

  const handle = (until: number) => {
    onSnooze(until);
    onClose();
  };
  const handleCustom = () => {
    if (customTime) handle(new Date(customTime).getTime());
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xs" data-ocid="snooze.dialog">
        <DialogHeader>
          <DialogTitle>Snooze this card</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 pt-2">
          <Button
            variant="outline"
            className="h-12 justify-start text-left"
            onClick={() => handle(todayAt(20))}
            data-ocid="snooze.later_today.button"
          >
            <span className="text-lg mr-2">🌙</span> Later today (8 PM)
          </Button>
          <Button
            variant="outline"
            className="h-12 justify-start"
            onClick={() => handle(tomorrowAt(9))}
            data-ocid="snooze.tomorrow.button"
          >
            <span className="text-lg mr-2">☀️</span> Tomorrow morning (9 AM)
          </Button>
          <Button
            variant="outline"
            className="h-12 justify-start"
            onClick={() => setShowPicker(!showPicker)}
            data-ocid="snooze.pick_time.button"
          >
            <span className="text-lg mr-2">🗓️</span> Pick a time
          </Button>
          {showPicker && (
            <div className="flex flex-col gap-2">
              <input
                type="datetime-local"
                value={customTime}
                onChange={(e) => setCustomTime(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                data-ocid="snooze.input"
              />
              <Button
                className="h-10"
                onClick={handleCustom}
                disabled={!customTime}
                data-ocid="snooze.confirm_button"
              >
                Confirm
              </Button>
            </div>
          )}
          <Button
            variant="ghost"
            className="h-10 text-muted-foreground"
            onClick={onClose}
            data-ocid="snooze.cancel_button"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
