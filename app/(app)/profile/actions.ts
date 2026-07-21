"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ActionState } from "@/lib/action-state";
import { STUDY_TIME_OPTIONS, LEARNING_STYLE_OPTIONS } from "@/lib/constants/profile";
import { getOrCreateCourseId } from "@/lib/courses";

const VALID_STUDY_TIMES = new Set<string>(STUDY_TIME_OPTIONS.map((o) => o.value));
const VALID_LEARNING_STYLES = new Set<string>(LEARNING_STYLE_OPTIONS.map((o) => o.value));

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const displayName = String(formData.get("displayName") ?? "").trim();
  const learningStyleRaw = String(formData.get("learningStyle") ?? "");
  const strengths = String(formData.get("strengths") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const preferredStudyTimes = formData
    .getAll("preferredStudyTimes")
    .map(String)
    .filter((value) => VALID_STUDY_TIMES.has(value));

  if (!displayName) {
    return { status: "error", message: "Enter your name." };
  }

  const learningStyle = VALID_LEARNING_STYLES.has(learningStyleRaw) ? learningStyleRaw : null;

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) {
    return { status: "error", message: "You must be logged in." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: displayName,
      preferred_study_times: preferredStudyTimes,
      learning_style: learningStyle,
      strengths,
      location,
    })
    .eq("id", userData.claims.sub);

  if (error) {
    return { status: "error", message: "Couldn't save your profile. Try again." };
  }

  revalidatePath("/profile");
  return { status: "success", message: "Profile updated." };
}

export async function addCourse(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const code = String(formData.get("courseCode") ?? "").trim().toUpperCase();
  const name = String(formData.get("courseName") ?? "").trim();

  if (!code) {
    return { status: "error", message: "Enter a course code." };
  }

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  if (!userData?.claims) {
    return { status: "error", message: "You must be logged in." };
  }

  const courseId = await getOrCreateCourseId(supabase, code, name);
  if (!courseId) {
    return { status: "error", message: "Couldn't add that course. Try again." };
  }

  const { error: linkError } = await supabase
    .from("user_courses")
    .insert({ user_id: userData.claims.sub, course_id: courseId });

  if (linkError) {
    if (linkError.code === "23505") {
      return { status: "error", message: "You've already added that course." };
    }
    return { status: "error", message: "Couldn't add that course. Try again." };
  }

  revalidatePath("/profile");
  return { status: "success", message: `Added ${code}.` };
}

export async function removeCourse(userCourseId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from("user_courses").delete().eq("id", userCourseId);
  revalidatePath("/profile");
}
