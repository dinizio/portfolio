import { cn } from "@/lib/utils";

interface SpinnerProps {
  className?: string;
  label?: string;
}

export function Spinner({
  className,
  label = "Loading page content",
}: SpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("flex items-center justify-center", className)}
    >
      <div className="size-10 rounded-full border-2 border-foreground/20 border-t-foreground/80 animate-spin [animation-duration:800ms]" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
