import { Button } from "@/components/ui/button";
import { useState } from "react";

interface Props {
  onDone: () => void;
  onAlmost: () => void;
  onReestimate: (newMinutes: number) => void;
  onSnooze: () => void;
}

export function ReflectionOverlay({
  onDone,
  onAlmost,
  onReestimate,
  onSnooze,
}: Props) {
  const [showSub, setShowSub] = useState(false);
  const [newMin, setNewMin] = useState("30");

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-sky-900/95 backdrop-blur-sm px-6">
      <h2 className="text-2xl font-bold text-white mb-2">Did you finish?</h2>
      <p className="text-sky-200 text-sm mb-8">Be honest with yourself 😊</p>
      <div className="flex flex-col gap-3 w-full max-w-xs">
        <Button
          className="h-12 bg-[oklch(0.72_0.18_145)] hover:bg-[oklch(0.66_0.18_145)] text-white font-semibold text-base"
          onClick={onDone}
          data-ocid="reflection.done_button"
        >
          Yes, I’m done! 🎉
        </Button>
        <Button
          variant="outline"
          className="h-12 border-white/30 text-white bg-white/10 hover:bg-white/20 font-semibold"
          onClick={onAlmost}
          data-ocid="reflection.almost_button"
        >
          Almost – keep going
        </Button>
        <Button
          variant="outline"
          className="h-12 border-white/30 text-white bg-white/10 hover:bg-white/20 font-semibold"
          onClick={() => setShowSub(!showSub)}
          data-ocid="reflection.no_button"
        >
          No – need more time
        </Button>
        {showSub && (
          <div className="bg-white/10 rounded-xl p-4 flex flex-col gap-3">
            <Button
              variant="ghost"
              className="h-10 text-white hover:bg-white/20"
              onClick={onSnooze}
              data-ocid="reflection.snooze_button"
            >
              ⏰ Snooze it
            </Button>
            <div className="flex gap-2 items-center">
              <input
                type="number"
                value={newMin}
                min="1"
                max="480"
                onChange={(e) => setNewMin(e.target.value)}
                className="flex-1 rounded-lg bg-white/20 text-white px-3 py-2 text-sm border border-white/30 focus:outline-none"
                aria-label="New estimate in minutes"
                data-ocid="reflection.input"
              />
              <span className="text-white text-sm">min</span>
              <Button
                className="h-9 px-3 bg-white/20 hover:bg-white/30 text-white text-sm"
                onClick={() => onReestimate(Number(newMin))}
                data-ocid="reflection.save_button"
              >
                Re-estimate
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
