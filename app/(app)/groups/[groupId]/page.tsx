import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { RatingSummary } from "@/components/ratings/RatingSummary";
import { joinGroup, leaveGroup } from "../actions";

type Group = {
  id: string;
  name: string;
  description: string;
  created_by: string;
  courses: { code: string; name: string } | null;
};

type Member = {
  user_id: string;
  joined_at: string;
  profiles: { display_name: string } | null;
};

type Props = {
  params: Promise<{ groupId: string }>;
};

export default async function GroupDetailPage({ params }: Props) {
  const { groupId } = await params;

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  const userId = userData!.claims.sub as string;

  const { data: group } = await supabase
    .from("study_groups")
    .select("id, name, description, created_by, courses(code, name)")
    .eq("id", groupId)
    .single<Group>();

  if (!group) {
    notFound();
  }

  const { data: myMembership } = await supabase
    .from("memberships")
    .select("id")
    .eq("group_id", groupId)
    .eq("user_id", userId)
    .maybeSingle();

  const isMember = Boolean(myMembership);
  const isCreator = group.created_by === userId;

  const [{ data: members }, { data: ratingsRaw }] = await Promise.all([
    isMember
      ? supabase
          .from("memberships")
          .select("user_id, joined_at, profiles(display_name)")
          .eq("group_id", groupId)
          .order("joined_at")
          .returns<Member[]>()
      : Promise.resolve({ data: null }),
    supabase.rpc("group_average_ratings"),
  ]);

  const rating = ((ratingsRaw ?? []) as { group_id: string; average_rating: number | null; rating_count: number }[]).find(
    (row) => row.group_id === groupId,
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{group.name}</h1>
          {group.courses && <Badge variant="brand">{group.courses.code}</Badge>}
          <RatingSummary average={rating?.average_rating ?? null} count={rating?.rating_count ?? 0} />
        </div>
        {group.description && (
          <p className="mt-2 max-w-2xl text-zinc-600 dark:text-zinc-400">{group.description}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {isMember ? (
          <>
            <Link href={`/groups/${groupId}/chat`} className={buttonClasses("primary")}>
              Open chat
            </Link>
            <Link href={`/groups/${groupId}/rate`} className={buttonClasses("secondary")}>
              Rate this group
            </Link>
            {!isCreator && (
              <form action={leaveGroup.bind(null, groupId)}>
                <Button type="submit" variant="ghost">
                  Leave group
                </Button>
              </form>
            )}
          </>
        ) : (
          <form action={joinGroup.bind(null, groupId)}>
            <Button type="submit">Join group</Button>
          </form>
        )}
      </div>

      {isMember && (
        <Card>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Members {members ? `(${members.length})` : ""}
          </h2>
          <ul className="mt-3 flex flex-col divide-y divide-zinc-200 dark:divide-zinc-700">
            {(members ?? []).map((member) => (
              <li key={member.user_id} className="flex items-center justify-between py-2 text-sm">
                <span className="text-zinc-900 dark:text-zinc-50">
                  {member.profiles?.display_name ?? "Unknown"}
                  {member.user_id === group.created_by && (
                    <span className="ml-2 text-xs text-zinc-400">(creator)</span>
                  )}
                </span>
                <span className="text-zinc-400 dark:text-zinc-500">
                  Joined {new Date(member.joined_at).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
