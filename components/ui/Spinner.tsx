type Props = {
  label?: string;
};

export function Spinner({ label = "Loading" }: Props) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
      <span
        aria-hidden="true"
        className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-brand-600 dark:border-zinc-600"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
