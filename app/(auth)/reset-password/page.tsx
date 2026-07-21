"use client";

import { useActionState } from "react";
import { updatePassword } from "@/lib/auth/actions";
import { idleState } from "@/lib/action-state";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function ResetPasswordPage() {
  const [state, formAction, pending] = useActionState(updatePassword, idleState);

  return (
    <div>
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Set a new password</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Choose a new password for your account.
      </p>

      <form action={formAction} className="mt-6 flex flex-col gap-4" noValidate>
        <Input
          label="New password"
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />
        <Input
          label="Confirm new password"
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />

        {state.status === "error" && <Alert variant="error">{state.message}</Alert>}

        <Button type="submit" disabled={pending} className="mt-2 w-full">
          {pending ? "Updating…" : "Update password"}
        </Button>
      </form>
    </div>
  );
}
