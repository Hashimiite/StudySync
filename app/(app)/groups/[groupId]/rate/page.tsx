import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RateForm } from "./RateForm";

type Props = {
  params: Promise<{ groupId: string }>;
};

export default async function RateGroupPage({ params }: Props) {
  const { groupId } = await params;

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  const userId = userData!.claims.sub as string;

  const { data: membership } = await supabase
    .from("memberships")
    .select("id")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!membership) {
    redirect(`/groups/${groupId}`);
  }

  const [{ data: group }, { data: existing }] = await Promise.all([
    supabase.from("study_groups").select("name").eq("id", groupId).single(),
    supabase
      .from("study_session_ratings")
      .select("rating, review")
      .eq("group_id", groupId)
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  return (
    <div className="mx-auto max-w-lg">
      <Link href={`/groups/${groupId}`} className="text-sm text-zinc-500 hover:underline dark:text-zinc-400">
        &larr; {group?.name}
      </Link>
      <h1 className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Rate this group</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Help other students know what to expect from study sessions here.
      </p>

      <div className="mt-6">
        <RateForm groupId={groupId} existingRating={existing?.rating ?? 0} existingReview={existing?.review ?? ""} />
      </div>
    </div>
  );
}
