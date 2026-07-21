"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "@/lib/auth/actions";
import { idleState } from "@/lib/action-state";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(register, idleState);

  return (
    <div>
      <h1 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Create your account</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Join StudySync to find study partners and groups.
      </p>

      <form action={formAction} className="mt-6 flex flex-col gap-4" noValidate>
        <Input label="Name" id="displayName" name="displayName" type="text" autoComplete="name" required />
        <Input label="Email" id="email" name="email" type="email" autoComplete="email" required />
        <Input
          label="Password"
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          hint="At least 8 characters."
        />
        <Input
          label="Confirm password"
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
        />

        {state.status === "error" && <Alert variant="error">{state.message}</Alert>}
        {state.status === "success" && <Alert variant="success">{state.message}</Alert>}

        <Button type="submit" disabled={pending} className="mt-2 w-full">
          {pending ? "Creating account…" : "Sign up"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-zinc-900 hover:underline dark:text-zinc-50">
          Log in
        </Link>
      </p>
    </div>
  );
}
