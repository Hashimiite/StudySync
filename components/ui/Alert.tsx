import { type ReactNode } from "react";

type Variant = "success" | "error" | "warning" | "info";

const styles: Record<Variant, string> = {
  success: "border-success-border bg-success-bg text-success",
  error: "border-error-border bg-error-bg text-error",
  warning: "border-warning-border bg-warning-bg text-warning",
  info: "border-zinc-200 bg-zinc-50 text-zinc-700 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
};

type Props = {
  variant: Variant;
  children: ReactNode;
};

// Replaces the old app's plain, unstyled <ul> flash-message list (and its swallowed chat-form
// validation errors) with a consistently styled, screen-reader-announced banner.
export function Alert({ variant, children }: Props) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`rounded-md border px-3 py-2 text-sm ${styles[variant]}`}
    >
      {children}
    </div>
  );
}
