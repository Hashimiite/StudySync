"use client";

import { useActionState } from "react";
import { rateGroup } from "./actions";
import { idleState } from "@/lib/action-state";
import { StarRating } from "@/components/ratings/StarRating";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";

type Props = {
  groupId: string;
  existingRating: number;
  existingReview: string;
};

export function RateForm({ groupId, existingRating, existingReview }: Props) {
  const boundRateGroup = rateGroup.bind(null, groupId);
  const [state, formAction, pending] = useActionState(boundRateGroup, idleState);

  return (
    <Card>
      <form action={formAction} className="flex flex-col gap-4" noValidate>
        <StarRating name="rating" defaultValue={existingRating} />

        <Textarea
          label="Review (optional)"
          id="review"
          name="review"
          rows={4}
          defaultValue={existingReview}
          placeholder="How were the study sessions with this group?"
        />

        {state.status === "error" && <Alert variant="error">{state.message}</Alert>}

        <Button type="submit" disabled={pending} className="self-start">
          {pending ? "Saving…" : existingRating ? "Update rating" : "Submit rating"}
        </Button>
      </form>
    </Card>
  );
}
