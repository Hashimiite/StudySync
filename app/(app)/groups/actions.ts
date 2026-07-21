"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import { getOrCreateCourseId } from "@/lib/courses";

export async function createGroup(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const name = String(formData.get("name") ?? "").trim();
  const courseCode = String(formData.get("courseCode") ?? "").trim().toUpperCase();
  const courseName = String(formData.get("courseName") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!name) {
    return { status: "error", message: "Enter a group name." };
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) {
    return { status: "error", message: "You must be logged in." };
  }
  const userId = userData.claims.sub as string;

  let courseId: string | null = null;
  if (courseCode) {
    courseId = await getOrCreateCourseId(supabase, courseCode, courseName);
    if (!courseId) {
      return { status: "error", message: "Couldn't save that course. Try again." };
    }
  }

  const { data: group, error } = await supabase
    .from("study_groups")
    .insert({ name, description, course_id: courseId, created_by: userId })
    .select("id")
    .single();

  if (error || !group) {
    return { status: "error", message: "Couldn't create the group. Try again." };
  }

  // Auto-join the creator — the old app never did this, leaving groups with zero members.
  await supabase.from("memberships").insert({ user_id: userId, group_id: group.id });

  revalidatePath("/dashboard");
  redirect(`/groups/${group.id}`);
}

export async function joinGroup(groupId: string): Promise<void> {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) return;

  await supabase.from("memberships").insert({ user_id: userData.claims.sub, group_id: groupId });

  revalidatePath("/groups");
  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}

export async function leaveGroup(groupId: string): Promise<void> {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) return;

  await supabase.from("memberships").delete().eq("group_id", groupId).eq("user_id", userData.claims.sub);

  revalidatePath("/groups");
  revalidatePath(`/groups/${groupId}`);
  revalidatePath("/dashboard");
}
