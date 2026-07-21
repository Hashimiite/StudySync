import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
import { NotificationList, type Notification } from "@/components/dashboard/NotificationList";

type MembershipGroup = {
  id: string;
  joined_at: string;
  study_groups: { id: string; name: string; description: string } | null;
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  const userId = userData!.claims.sub as string;

  const [{ data: memberships }, { data: notifications }] = await Promise.all([
    supabase
      .from("memberships")
      .select("id, joined_at, study_groups(id, name, description)")
      .eq("user_id", userId)
      .order("joined_at", { ascending: false })
      .returns<MembershipGroup[]>(),
    supabase
      .from("notifications")
      .select("id, message, link_path, created_at")
      .eq("user_id", userId)
      .eq("read", false)
      .order("created_at", { ascending: false })
      .returns<Notification[]>(),
  ]);

  const groups = memberships ?? [];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Dashboard</h1>
        <Link href="/groups/new" className={buttonClasses("primary")}>
          Create group
        </Link>
      </div>

      <section>
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Your groups</h2>
          {groups.length > 0 && <Badge variant="neutral">{groups.length}</Badge>}
        </div>

        {groups.length === 0 ? (
          <EmptyState
            title="You haven't joined any groups yet"
            description="Browse groups to find one that matches your courses and schedule."
            action={
              <Link href="/groups" className={buttonClasses("secondary")}>
                Browse groups
              </Link>
            }
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {groups.map((membership) =>
              membership.study_groups ? (
                <Link key={membership.id} href={`/groups/${membership.study_groups.id}`}>
                  <Card className="h-full transition-colors hover:border-brand-300 dark:hover:border-brand-700">
                    <p className="font-medium text-zinc-900 dark:text-zinc-50">{membership.study_groups.name}</p>
                    {membership.study_groups.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
                        {membership.study_groups.description}
                      </p>
                    )}
                    <p className="mt-2 text-xs text-zinc-400 dark:text-zinc-500">
                      Joined {new Date(membership.joined_at).toLocaleDateString()}
                    </p>
                  </Card>
                </Link>
              ) : null,
            )}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">Notifications</h2>
        <Card>
          <NotificationList notifications={notifications ?? []} />
        </Card>
      </section>
    </div>
  );
}
