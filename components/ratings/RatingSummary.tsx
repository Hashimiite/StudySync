type Props = {
  average: number | null;
  count: number;
};

export function RatingSummary({ average, count }: Props) {
  if (!average || count === 0) {
    return <span className="text-xs text-zinc-400 dark:text-zinc-500">No ratings yet</span>;
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-amber-400 stroke-amber-400" strokeWidth={1.5} aria-hidden="true">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.6l-5.9 3 1.3-6.6-4.9-4.6 6.6-.8L12 2.5z"
        />
      </svg>
      {average.toFixed(1)} ({count})
    </span>
  );
}
