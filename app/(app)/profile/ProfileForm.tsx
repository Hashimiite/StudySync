"use client";

import { useActionState } from "react";
import { updateProfile } from "./actions";
import { idleState } from "@/lib/action-state";
import { STUDY_TIME_OPTIONS, LEARNING_STYLE_OPTIONS } from "@/lib/constants/profile";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import type { Profile } from "./page";

type Props = {
  profile: Profile;
};

export function ProfileForm({ profile }: Props) {
  const [state, formAction, pending] = useActionState(updateProfile, idleState);

  return (
    <Card>
      <form action={formAction} className="flex flex-col gap-5" noValidate>
        <Input
          label="Name"
          id="displayName"
          name="displayName"
          type="text"
          required
          defaultValue={profile.display_name}
        />

        <fieldset>
          <legend className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            When do you like to study?
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {STUDY_TIME_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 has-checked:border-brand-600 has-checked:bg-brand-50 has-checked:text-brand-700 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-600 has-[:focus-visible]:ring-offset-2 dark:border-zinc-600 dark:text-zinc-300 dark:has-checked:bg-brand-900 dark:has-checked:text-brand-200 dark:has-[:focus-visible]:ring-offset-zinc-950"
              >
                <input
                  type="checkbox"
                  name="preferredStudyTimes"
                  value={option.value}
                  defaultChecked={profile.preferred_study_times.includes(option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>

        <Select label="Learning style" id="learningStyle" name="learningStyle" defaultValue={profile.learning_style ?? ""}>
          <option value="">Not specified</option>
          {LEARNING_STYLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>

        <Textarea
          label="Strengths"
          id="strengths"
          name="strengths"
          rows={3}
          hint="Subjects or skills you can help others with."
          defaultValue={profile.strengths}
        />

        <Input label="Location" id="location" name="location" type="text" defaultValue={profile.location} />

        {state.status === "error" && <Alert variant="error">{state.message}</Alert>}
        {state.status === "success" && <Alert variant="success">{state.message}</Alert>}

        <Button type="submit" disabled={pending} className="self-start">
          {pending ? "Saving…" : "Save changes"}
        </Button>
      </form>
    </Card>
  );
}
