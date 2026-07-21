"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset } from "@/lib/auth/actions";
import { idleState } from "@/lib/action-state";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState(requestPasswordReset, idleState);

  return (
    <div>
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Reset your password</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Enter your email and we&apos;ll send you a link to reset your password.
      </p>

      <form action={formAction} className="mt-6 flex flex-col gap-4" noValidate>
        <Input label="Email" id="email" name="email" type="email" autoComplete="email" required />

        {state.status === "error" && <Alert variant="error">{state.message}</Alert>}
        {state.status === "success" && <Alert variant="success">{state.message}</Alert>}

        <Button type="submit" disabled={pending} className="mt-2 w-full">
          {pending ? "Sending…" : "Send reset link"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/login" className="font-medium text-zinc-900 hover:underline dark:text-zinc-50">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
