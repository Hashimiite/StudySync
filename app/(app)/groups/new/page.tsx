"use client";

import { useActionState } from "react";
import { createGroup } from "../actions";
import { idleState } from "@/lib/action-state";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";

export default function NewGroupPage() {
  const [state, formAction, pending] = useActionState(createGroup, idleState);

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Create a study group</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        You&apos;ll be automatically added as the first member.
      </p>

      <Card className="mt-6">
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          <Input label="Group name" id="name" name="name" type="text" required placeholder="e.g. Calc II Study Group" />

          <div className="flex gap-3">
            <div className="flex-1">
              <Input label="Course code (optional)" id="courseCode" name="courseCode" type="text" placeholder="e.g. MATH201" />
            </div>
            <div className="flex-1">
              <Input label="Course name (optional)" id="courseName" name="courseName" type="text" placeholder="e.g. Calculus II" />
            </div>
          </div>

          <Textarea
            label="Description (optional)"
            id="description"
            name="description"
            rows={3}
            placeholder="What will this group focus on?"
          />

          {state.status === "error" && <Alert variant="error">{state.message}</Alert>}

          <Button type="submit" disabled={pending} className="self-start">
            {pending ? "Creating…" : "Create group"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
