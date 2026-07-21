import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./ProfileForm";
import { CoursesManager } from "./CoursesManager";

export type Profile = {
  id: string;
  display_name: string;
  preferred_study_times: string[];
  learning_style: string | null;
  strengths: string;
  location: string;
};

export type UserCourse = {
  id: string;
  courses: { id: string; code: string; name: string } | null;
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  const userId = userData!.claims.sub as string;

  const [{ data: profile }, { data: userCourses }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single<Profile>(),
    supabase
      .from("user_courses")
      .select("id, courses(id, code, name)")
      .eq("user_id", userId)
      .order("id")
      .returns<UserCourse[]>(),
  ]);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Your profile</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          This is what other students see when you match or join a group.
        </p>
      </div>

      {/* Keyed on the data itself: forces the (uncontrolled) form to remount and re-initialize
          its fields from the fresh server data after a save, instead of silently keeping
          whatever was in the DOM from before the save. */}
      {profile && <ProfileForm key={JSON.stringify(profile)} profile={profile} />}
      <CoursesManager courses={userCourses ?? []} />
    </div>
  );
}
