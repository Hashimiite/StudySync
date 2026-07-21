"use client";

import { useActionState, useEffect, useRef } from "react";
import { addCourse, removeCourse } from "./actions";
import { idleState } from "@/lib/action-state";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import type { UserCourse } from "./page";

type Props = {
  courses: UserCourse[];
};

export function CoursesManager({ courses }: Props) {
  const [state, formAction, pending] = useActionState(addCourse, idleState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <Card>
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Your courses</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Used to find study partners and groups in the same classes.
      </p>

      {courses.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No courses added yet" description="Add a course below to get matched with classmates." />
        </div>
      ) : (
        <ul className="mt-4 flex flex-wrap gap-2">
          {courses.map((userCourse) => (
            <li key={userCourse.id}>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 py-0.5 pl-3 pr-1.5 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                <Badge variant="brand">{userCourse.courses?.code}</Badge>
                {userCourse.courses?.name}
                <form action={removeCourse.bind(null, userCourse.id)}>
                  <button
                    type="submit"
                    aria-label={`Remove ${userCourse.courses?.code}`}
                    className="ml-1 rounded-full p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                    </svg>
                  </button>
                </form>
              </span>
            </li>
          ))}
        </ul>
      )}

      <form ref={formRef} action={formAction} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" noValidate>
        <div className="flex-1">
          <Input label="Course code" id="courseCode" name="courseCode" type="text" placeholder="e.g. MATH201" required />
        </div>
        <div className="flex-1">
          <Input label="Course name (optional)" id="courseName" name="courseName" type="text" placeholder="e.g. Calculus II" />
        </div>
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Adding…" : "Add course"}
        </Button>
      </form>

      {state.status === "error" && (
        <div className="mt-3">
          <Alert variant="error">{state.message}</Alert>
        </div>
      )}
      {state.status === "success" && (
        <div className="mt-3">
          <Alert variant="success">{state.message}</Alert>
        </div>
      )}
    </Card>
  );
}
