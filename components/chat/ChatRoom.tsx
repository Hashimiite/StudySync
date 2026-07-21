"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { sendMessage } from "@/app/(app)/groups/[groupId]/chat/actions";
import { idleState } from "@/lib/action-state";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { EmojiPicker } from "@/components/chat/EmojiPicker";

export type FeedItem =
  | { kind: "message"; id: string; user_id: string; content: string; created_at: string }
  | {
      kind: "file";
      id: string;
      user_id: string;
      file_name: string;
      storage_path: string;
      created_at: string;
      url: string | null;
    };

type Props = {
  groupId: string;
  currentUserId: string;
  initialItems: FeedItem[];
  memberNames: Record<string, string>;
};

export function ChatRoom({ groupId, currentUserId, initialItems, memberNames }: Props) {
  const [items, setItems] = useState<FeedItem[]>(initialItems);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");

  const boundSendMessage = sendMessage.bind(null, groupId);
  const [state, formAction, pending] = useActionState(boundSendMessage, idleState);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;
    let channel: RealtimeChannel | undefined;

    // The browser client hydrates its session from cookies asynchronously. Subscribing before
    // that finishes authenticates the websocket as anonymous, so RLS (is_group_member(), which
    // needs auth.uid()) silently drops every event — messages only ever showed up on a manual
    // refresh (which goes through the server client, whose session is available immediately).
    // Explicitly waiting for the session and setting realtime auth before subscribing fixes it.
    async function connect() {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        supabase.realtime.setAuth(session.access_token);
      }
      if (!isMounted) return;

      channel = supabase
        .channel(`group-feed:${groupId}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "messages", filter: `group_id=eq.${groupId}` },
          (payload) => {
            const row = payload.new as { id: string; user_id: string; content: string; created_at: string };
            setItems((prev) =>
              prev.some((item) => item.kind === "message" && item.id === row.id)
                ? prev
                : [...prev, { kind: "message", ...row }],
            );
          },
        )
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "shared_files", filter: `group_id=eq.${groupId}` },
          async (payload) => {
            const row = payload.new as {
              id: string;
              user_id: string;
              file_name: string;
              storage_path: string;
              created_at: string;
            };
            const { data: signed } = await supabase.storage
              .from("shared-files")
              .createSignedUrl(row.storage_path, 60 * 60);

            setItems((prev) =>
              prev.some((item) => item.kind === "file" && item.id === row.id)
                ? prev
                : [...prev, { kind: "file", ...row, url: signed?.signedUrl ?? null }],
            );
          },
        )
        .subscribe();
    }

    connect();

    // Keep the realtime connection authorized across token refreshes during long sessions.
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) supabase.realtime.setAuth(session.access_token);
    });

    return () => {
      isMounted = false;
      authListener.subscription.unsubscribe();
      if (channel) supabase.removeChannel(channel);
    };
  }, [groupId]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [items]);

  function insertEmoji(emoji: string) {
    const input = messageInputRef.current;
    const start = input?.selectionStart ?? messageText.length;
    const end = input?.selectionEnd ?? messageText.length;
    const next = messageText.slice(0, start) + emoji + messageText.slice(end);
    setMessageText(next);

    requestAnimationFrame(() => {
      input?.focus();
      const cursor = start + emoji.length;
      input?.setSelectionRange(cursor, cursor);
    });
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);

    const supabase = createClient();
    const storagePath = `${groupId}/${crypto.randomUUID()}-${file.name}`;

    const { error: uploadErr } = await supabase.storage.from("shared-files").upload(storagePath, file);
    if (uploadErr) {
      setUploadError("Couldn't upload that file. Try again.");
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const { error: insertErr } = await supabase
      .from("shared_files")
      .insert({ group_id: groupId, user_id: currentUserId, storage_path: storagePath, file_name: file.name });

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";

    if (insertErr) {
      setUploadError("File uploaded, but couldn't share it in chat. Try again.");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-[28rem] flex-col gap-3 overflow-y-auto rounded-lg border border-zinc-200 p-4 dark:border-zinc-600">
        {items.length === 0 ? (
          <p className="m-auto text-sm text-zinc-500 dark:text-zinc-400">No messages yet. Say hello.</p>
        ) : (
          items.map((item) => {
            const isOwn = item.user_id === currentUserId;
            return (
              <div key={`${item.kind}-${item.id}`} className={`flex flex-col ${isOwn ? "items-end" : "items-start"}`}>
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  {memberNames[item.user_id] ?? "Unknown"} ·{" "}
                  {new Date(item.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                </span>
                {item.kind === "message" ? (
                  <p
                    className={`mt-1 max-w-xs rounded-lg px-3 py-2 text-sm sm:max-w-md ${
                      isOwn ? "bg-brand-600 text-white" : "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-50"
                    }`}
                  >
                    {item.content}
                  </p>
                ) : (
                  <a
                    href={item.url ?? undefined}
                    className={`mt-1 flex max-w-xs items-center gap-2 rounded-lg px-3 py-2 text-sm sm:max-w-md ${
                      isOwn
                        ? "bg-brand-600 text-white hover:bg-brand-700"
                        : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
                    } ${item.url ? "" : "pointer-events-none opacity-70"}`}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4 shrink-0" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0-4-4m4 4 4-4M4 19h16" />
                    </svg>
                    <span className="truncate">{item.file_name}</span>
                  </a>
                )}
              </div>
            );
          })
        )}
        <div ref={listEndRef} />
      </div>

      {state.status === "error" && <Alert variant="error">{state.message}</Alert>}
      {uploadError && <Alert variant="error">{uploadError}</Alert>}

      <form
        action={formAction}
        onSubmit={() => setMessageText("")}
        className="flex items-center gap-2"
        noValidate
      >
        <label
          htmlFor="chat-file-input"
          aria-label="Share a file"
          className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
        >
          {uploading ? (
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-brand-600 dark:border-zinc-600"
            />
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M18.5 9.5 11 17a3.5 3.5 0 0 1-5-5l7.5-7.5a2.5 2.5 0 0 1 3.54 3.54L9.5 15.5a1 1 0 0 1-1.42-1.42l6.5-6.5"
              />
            </svg>
          )}
        </label>
        <input
          ref={fileInputRef}
          id="chat-file-input"
          type="file"
          onChange={handleFileChange}
          disabled={uploading}
          className="sr-only"
        />

        <EmojiPicker onSelect={insertEmoji} />

        <label htmlFor="content" className="sr-only">
          Message
        </label>
        <input
          ref={messageInputRef}
          id="content"
          name="content"
          type="text"
          required
          value={messageText}
          onChange={(event) => setMessageText(event.target.value)}
          placeholder="Write a message…"
          autoComplete="off"
          className="flex-1 rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-50"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send"}
        </Button>
      </form>
    </div>
  );
}
