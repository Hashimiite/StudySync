import type { SupabaseClient } from "@supabase/supabase-js";

// Shared by profile course management and group creation, both of which need to
// resolve a course by code or create it if it doesn't exist yet (mirrors the old
// Django app's get-or-create-on-group-creation behavior, now reused in both places).
export async function getOrCreateCourseId(
  supabase: SupabaseClient,
  code: string,
  name: string,
): Promise<string | null> {
  const { data: existing } = await supabase.from("courses").select("id").eq("code", code).maybeSingle();

  if (existing) {
    return existing.id as string;
  }

  const { data: created, error } = await supabase
    .from("courses")
    .insert({ code, name: name || code })
    .select("id")
    .single();

  if (error || !created) {
    return null;
  }

  return created.id as string;
}
