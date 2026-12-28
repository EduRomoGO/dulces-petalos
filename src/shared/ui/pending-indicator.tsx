type PendingIndicatorProps = { isPending: boolean; className: string };

/**
 * Covers an icon while its action is in progress. It waits 150 ms, so a fast
 * action does not flash.
 */
export function PendingIndicator({
  isPending,
  className,
}: PendingIndicatorProps) {
  return (
    <span
      aria-hidden="true"
      className={`absolute flex items-center justify-center bg-neutral-100 transition-opacity motion-reduce:duration-0 ${isPending ? "delay-150" : "opacity-0"} ${className}`}
    >
      <span
        className={`size-5 rounded-full border-2 border-accent-600 border-t-transparent ${isPending ? "motion-safe:animate-spin" : ""}`}
      />
    </span>
  );
}
