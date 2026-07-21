import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { buttonClasses, Button } from "@/components/ui/Button";
import { RatingSummary } from "@/components/ratings/RatingSummary";
import { joinGroup } from "./actions";

type GroupRow = {
  id: string;
  name: string;
  description: string;
  courses: { code: string; name: string } | null;
};

type MemberCountRow = {
  group_id: string;
  member_count: number;
};

type AverageRatingRow = {
  group_id: string;
  average_rating: number | null;
  rating_count: number;
};

type Props = {
  searchParams: Promise<{ q?: string; hideJoined?: string }>;
};

export default async function GroupsPage({ searchParams }: Props) {
  const { q, hideJoined } = await searchParams;
  const hideJoinedGroups = hideJoined === "1";

  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  const userId = userData!.claims.sub as string;

  let query = supabase
    .from("study_groups")
    .select("id, name, description, courses(code, name)")
    .order("created_at", { ascending: false });

  if (q) {
    // Matches on group name or the linked course's code/name.
    query = query.or(`name.ilike.%${q}%,courses.code.ilike.%${q}%,courses.name.ilike.%${q}%`);
  }

  const [{ data: groupsRaw }, { data: myMemberships }, { data: memberCountsRaw }, { data: ratingsRaw }] =
    await Promise.all([
      query.returns<GroupRow[]>(),
      supabase.from("memberships").select("group_id").eq("user_id", userId),
      supabase.rpc("group_member_counts"),
      supabase.rpc("group_average_ratings"),
    ]);

  const memberCounts = (memberCountsRaw ?? []) as MemberCountRow[];
  const ratings = (ratingsRaw ?? []) as AverageRatingRow[];
  const myGroupIds = new Set((myMemberships ?? []).map((m) => m.group_id as string));
  const memberCountByGroup = new Map(memberCounts.map((row) => [row.group_id, row.member_count]));
  const ratingByGroup = new Map(ratings.map((row) => [row.group_id, row]));

  const groups = hideJoinedGroups ? (groupsRaw ?? []).filter((g) => !myGroupIds.has(g.id)) : groupsRaw ?? [];

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Groups</h1>
        <Link href="/groups/new" className={buttonClasses("primary")}>
          Create group
        </Link>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-4">
        <div className="max-w-sm flex-1">
          <Input
            label="Search by name or course"
            id="q"
            name="q"
            type="search"
            defaultValue={q ?? ""}
            placeholder="e.g. Calculus or MATH201"
          />
        </div>
        <label className="flex items-center gap-2 pb-2 text-sm text-zinc-600 dark:text-zinc-400">
          <input
            type="checkbox"
            name="hideJoined"
            value="1"
            defaultChecked={hideJoinedGroups}
            className="h-4 w-4 rounded border-zinc-300 text-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-zinc-600"
          />
          Only groups I haven&apos;t joined
        </label>
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {groups.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            title={q ? `No groups match "${q}"` : "No groups yet"}
            description={
              q
                ? "Try a different search."
                : hideJoinedGroups
                  ? "You've joined every group so far."
                  : "Be the first to create a study group."
            }
            action={
              !q && (
                <Link href="/groups/new" className={buttonClasses("primary")}>
                  Create a group
                </Link>
              )
            }
          />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {groups.map((group) => {
            const isMember = myGroupIds.has(group.id);
            const memberCount = memberCountByGroup.get(group.id) ?? 0;
            const rating = ratingByGroup.get(group.id);

            return (
              <Card key={group.id} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/groups/${group.id}`} className="font-medium text-zinc-900 hover:underline dark:text-zinc-50">
                      {group.name}
                    </Link>
                    {group.courses && <Badge variant="brand">{group.courses.code}</Badge>}
                  </div>
                  {group.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">{group.description}</p>
                  )}
                  <div className="mt-2 flex items-center gap-2">
                    <p className="text-xs text-zinc-400 dark:text-zinc-500">
                      {memberCount} {memberCount === 1 ? "member" : "members"}
                    </p>
                    <span className="text-zinc-300 dark:text-zinc-600">&middot;</span>
                    <RatingSummary average={rating?.average_rating ?? null} count={rating?.rating_count ?? 0} />
                  </div>
                </div>

                <div className="mt-4">
                  {isMember ? (
                    <Link href={`/groups/${group.id}`} className={buttonClasses("secondary", "w-full")}>
                      View
                    </Link>
                  ) : (
                    <form action={joinGroup.bind(null, group.id)}>
                      <Button type="submit" className="w-full">
                        Join
                      </Button>
                    </form>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
