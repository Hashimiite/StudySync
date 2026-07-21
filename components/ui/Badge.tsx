import { type ReactNode } from "react";

type Variant = "brand" | "neutral" | "success";

const styles: Record<Variant, string> = {
  brand: "bg-brand-100 text-brand-800 dark:bg-brand-900 dark:text-brand-200",
  neutral: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  success: "bg-success-bg text-success",
};

type Props = {
  variant?: Variant;
  children: ReactNode;
};

export function Badge({ variant = "neutral", children }: Props) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  );
}
