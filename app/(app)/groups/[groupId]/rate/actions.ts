"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";

export async function rateGroup(
  groupId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const rating = Number(formData.get("rating"));
  const review = String(formData.get("review") ?? "").trim();

  if (!rating || rating < 1 || rating > 5) {
    return { status: "error", message: "Choose a rating from 1 to 5 stars." };
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) {
    return { status: "error", message: "You must be logged in." };
  }

  const { error } = await supabase
    .from("study_session_ratings")
    .upsert(
      { group_id: groupId, user_id: userData.claims.sub, rating, review },
      { onConflict: "group_id,user_id" },
    );

  if (error) {
    return { status: "error", message: "Couldn't save your rating. Try again." };
  }

  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/groups");
  redirect(`/groups/${groupId}`);
}
