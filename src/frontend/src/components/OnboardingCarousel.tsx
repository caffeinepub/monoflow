import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { useState } from "react";

interface Props {
  onComplete: () => void;
}

const SLIDE_TEXTS = [
  "Capture anything on your mind instantly",
  "Focus on one card at a time",
  "Finish one thing. Then the next.",
];

const SlideIllustration0 = () => (
  <svg
    width="180"
    height="140"
    viewBox="0 0 180 140"
    fill="none"
    aria-hidden="true"
  >
    <ellipse
      cx="90"
      cy="70"
      rx="70"
      ry="55"
      fill="oklch(var(--flow-accent) / 0.1)"
    />
    <path
      d="M60 85 Q45 75 48 58 Q50 42 65 40 Q72 38 78 44 Q82 36 92 36 Q104 36 108 48 Q118 46 122 58 Q128 72 116 82 Q110 88 100 88 L80 88 Q68 90 60 85Z"
      stroke="oklch(var(--flow-accent))"
      strokeWidth="3"
      fill="oklch(var(--flow-accent) / 0.08)"
      strokeLinejoin="round"
    />
    <line
      x1="70"
      y1="62"
      x2="85"
      y2="62"
      stroke="oklch(var(--flow-accent))"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="70"
      x2="100"
      y2="70"
      stroke="oklch(var(--flow-accent))"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.6"
    />
    <line
      x1="70"
      y1="78"
      x2="90"
      y2="78"
      stroke="oklch(var(--flow-accent))"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.6"
    />
    <text
      x="120"
      y="50"
      fontSize="18"
      fill="oklch(var(--flow-accent))"
      opacity="0.7"
    >
      +
    </text>
    <text
      x="42"
      y="48"
      fontSize="14"
      fill="oklch(var(--flow-accent))"
      opacity="0.5"
    >
      +
    </text>
  </svg>
);

const SlideIllustration1 = () => (
  <svg
    width="180"
    height="140"
    viewBox="0 0 180 140"
    fill="none"
    aria-hidden="true"
  >
    <rect
      x="40"
      y="30"
      width="100"
      height="70"
      rx="14"
      fill="oklch(var(--card))"
      stroke="oklch(var(--flow-accent))"
      strokeWidth="3"
    />
    <rect
      x="40"
      y="30"
      width="5"
      height="70"
      rx="3"
      fill="oklch(var(--flow-accent))"
    />
    <rect
      x="56"
      y="50"
      width="65"
      height="8"
      rx="4"
      fill="oklch(var(--foreground) / 0.7)"
    />
    <rect
      x="56"
      y="64"
      width="50"
      height="6"
      rx="3"
      fill="oklch(var(--muted-foreground) / 0.5)"
    />
    <rect
      x="56"
      y="78"
      width="32"
      height="12"
      rx="6"
      fill="oklch(var(--flow-accent) / 0.15)"
    />
    <ellipse
      cx="90"
      cy="65"
      rx="55"
      ry="45"
      fill="oklch(var(--flow-accent) / 0.06)"
    />
  </svg>
);

const SlideIllustration2 = () => (
  <svg
    width="180"
    height="140"
    viewBox="0 0 180 140"
    fill="none"
    aria-hidden="true"
  >
    <circle
      cx="90"
      cy="60"
      r="36"
      fill="oklch(var(--flow-done) / 0.15)"
      stroke="oklch(var(--flow-done))"
      strokeWidth="3"
    />
    <path
      d="M72 60 L84 72 L108 48"
      stroke="oklch(var(--flow-done))"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M90 96 Q90 106 80 114 Q90 110 100 114"
      stroke="oklch(var(--flow-accent))"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
      opacity="0.6"
    />
    <rect
      x="55"
      y="115"
      width="70"
      height="18"
      rx="8"
      fill="oklch(var(--flow-accent) / 0.12)"
      stroke="oklch(var(--flow-accent) / 0.3)"
      strokeWidth="1.5"
    />
    <rect
      x="63"
      y="121"
      width="40"
      height="6"
      rx="3"
      fill="oklch(var(--foreground) / 0.5)"
    />
  </svg>
);

const ILLUSTRATIONS = [
  <SlideIllustration0 key="s0" />,
  <SlideIllustration1 key="s1" />,
  <SlideIllustration2 key="s2" />,
];

export function OnboardingCarousel({ onComplete }: Props) {
  const [idx, setIdx] = useState(0);
  const isLast = idx === SLIDE_TEXTS.length - 1;

  const advance = () => {
    if (isLast) onComplete();
    else setIdx((i) => i + 1);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <div className="flex justify-end p-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={onComplete}
          data-ocid="onboarding.cancel_button"
          className="text-muted-foreground"
        >
          Skip
        </Button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-8 gap-8">
        <div className="flex items-center justify-center">
          {ILLUSTRATIONS[idx]}
        </div>
        <p className="text-center text-xl font-semibold text-foreground max-w-xs leading-snug">
          {SLIDE_TEXTS[idx]}
        </p>
      </div>

      <div className="flex justify-center gap-2 pb-4">
        {SLIDE_TEXTS.map((_, i) => (
          <button
            key={SLIDE_TEXTS[i]}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-200 ${i === idx ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30"}`}
          />
        ))}
      </div>

      <div className="px-6 pb-10">
        <Button
          className="w-full h-12 text-base font-semibold"
          onClick={advance}
          data-ocid={
            isLast ? "onboarding.submit_button" : "onboarding.primary_button"
          }
        >
          {isLast ? "Start MonoFlow" : "Next"}
          {!isLast && <ChevronRight size={18} className="ml-1" />}
        </Button>
      </div>
    </div>
  );
}
