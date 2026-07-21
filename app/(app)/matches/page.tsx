import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";

type MatchRow = {
  candidate_id: string;
  display_name: string;
  score: number;
  shared_course_count: number;
  shared_courses: string[];
  study_time_overlap_count: number;
  learning_style_match: boolean;
};

function matchReasons(match: MatchRow): string[] {
  const reasons: string[] = [];
  if (match.shared_course_count > 0) {
    reasons.push(
      `Shares ${match.shared_course_count} course${match.shared_course_count === 1 ? "" : "s"} with you (${match.shared_courses.join(", ")})`,
    );
  }
  if (match.study_time_overlap_count > 0) {
    reasons.push(
      `${match.study_time_overlap_count} overlapping preferred study time${match.study_time_overlap_count === 1 ? "" : "s"}`,
    );
  }
  if (match.learning_style_match) {
    reasons.push("Same learning style");
  }
  return reasons;
}

export default async function MatchesPage() {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getClaims();
  const userId = userData!.claims.sub as string;

  const { data: matchesRaw } = await supabase.rpc("compute_match_scores", { p_user_id: userId });
  const matches = (matchesRaw ?? []) as MatchRow[];

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Matches</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Students ranked by shared courses, overlapping study times, and learning style.
        </p>
      </div>

      {matches.length === 0 ? (
        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            title="No matches yet"
            description="Add courses and study preferences to your profile to find compatible study partners."
            action={
              <Link href="/profile" className={buttonClasses("primary")}>
                Update your profile
              </Link>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {matches.map((match) => {
            const reasons = matchReasons(match);
            return (
              <Card key={match.candidate_id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-50">{match.display_name}</p>
                  {reasons.length > 0 ? (
                    <ul className="mt-1 flex flex-col gap-0.5 text-sm text-zinc-500 dark:text-zinc-400">
                      {reasons.map((reason) => (
                        <li key={reason}>{reason}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">No overlap yet</p>
                  )}
                </div>
                <Badge variant={match.score >= 50 ? "success" : "neutral"}>{Math.round(match.score)}%</Badge>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
