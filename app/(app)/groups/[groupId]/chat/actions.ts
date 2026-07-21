"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";

export async function sendMessage(
  groupId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const content = String(formData.get("content") ?? "").trim();

  if (!content) {
    return { status: "error", message: "Write a message before sending." };
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) {
    return { status: "error", message: "You must be logged in." };
  }

  const { error } = await supabase
    .from("messages")
    .insert({ group_id: groupId, user_id: userData.claims.sub, content });

  if (error) {
    return { status: "error", message: "Couldn't send your message. Try again." };
  }

  // No revalidatePath here: the sender receives their own message back via the Realtime
  // subscription (components/chat/ChatRoom.tsx), same as every other member.
  return { status: "idle" };
}
