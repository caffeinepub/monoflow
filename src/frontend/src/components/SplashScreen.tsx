import { useEffect } from "react";

interface Props {
  onDone: () => void;
}

export function SplashScreen({ onDone }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, 1500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background">
      <div className="mb-6">
        <svg
          width="96"
          height="96"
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
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M16 80 Q28 72 40 80 Q52 88 64 80 Q76 72 80 80"
            stroke="oklch(var(--flow-accent))"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
            opacity="0.7"
          />
        </svg>
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
        MonoFlow
      </h1>
      <p className="text-muted-foreground text-base text-center px-8">
        One stream, one focus, zero overload.
      </p>
      <div className="mt-12 flex gap-1.5">
        {["a", "b", "c"].map((k, i) => (
          <div
            key={k}
            className="w-2 h-2 rounded-full bg-primary/40 animate-pulse"
            style={{ animationDelay: `${i * 200}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
