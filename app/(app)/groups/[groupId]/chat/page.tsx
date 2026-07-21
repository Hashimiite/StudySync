import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ChatRoom, type FeedItem } from "@/components/chat/ChatRoom";

type Member = {
  user_id: string;
  profiles: { display_name: string } | null;
};

type MessageRow = {
  id: string;
  user_id: string;
  content: string;
  created_at: string;
};

type SharedFileRow = {
  id: string;
  user_id: string;
  file_name: string;
  storage_path: string;
  created_at: string;
};

type Props = {
  params: Promise<{ groupId: string }>;
};

export default async function GroupChatPage({ params }: Props) {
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

  const [{ data: group }, { data: messages }, { data: members }, { data: files }] = await Promise.all([
    supabase.from("study_groups").select("id, name").eq("id", groupId).single(),
    supabase
      .from("messages")
      .select("id, user_id, content, created_at")
      .eq("group_id", groupId)
      .order("created_at")
      .limit(50)
      .returns<MessageRow[]>(),
    supabase.from("memberships").select("user_id, profiles(display_name)").eq("group_id", groupId).returns<Member[]>(),
    supabase
      .from("shared_files")
      .select("id, user_id, file_name, storage_path, created_at")
      .eq("group_id", groupId)
      .order("created_at")
      .returns<SharedFileRow[]>(),
  ]);

  const memberNames = Object.fromEntries(
    (members ?? []).map((m) => [m.user_id, m.profiles?.display_name ?? "Unknown"]),
  );

  const fileItems: FeedItem[] = await Promise.all(
    (files ?? []).map(async (file) => {
      const { data: signed } = await supabase.storage
        .from("shared-files")
        .createSignedUrl(file.storage_path, 60 * 60);
      return { kind: "file" as const, ...file, url: signed?.signedUrl ?? null };
    }),
  );

  const messageItems: FeedItem[] = (messages ?? []).map((message) => ({ kind: "message" as const, ...message }));

  const feed = [...messageItems, ...fileItems].sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href={`/groups/${groupId}`} className="text-sm text-zinc-500 hover:underline dark:text-zinc-400">
          &larr; {group?.name}
        </Link>
        <h1 className="mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Chat</h1>
      </div>

      <ChatRoom groupId={groupId} currentUserId={userId} initialItems={feed} memberNames={memberNames} />
    </div>
  );
}
