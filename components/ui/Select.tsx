import { type SelectHTMLAttributes, useId } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  ref?: React.Ref<HTMLSelectElement>;
};

export function Select({ label, error, id, className = "", ref, children, ...props }: Props) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const errorId = error ? `${selectId}-error` : undefined;

  return (
    <div>
      <label htmlFor={selectId} className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {label}
      </label>
      <select
        id={selectId}
        ref={ref}
        aria-describedby={errorId}
        aria-invalid={error ? true : undefined}
        className={`mt-1 w-full rounded-md border px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 dark:bg-zinc-900 dark:text-zinc-50 ${
          error
            ? "border-error focus-visible:ring-error"
            : "border-zinc-300 focus-visible:ring-brand-600 dark:border-zinc-600"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={errorId} className="mt-1 text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
}
