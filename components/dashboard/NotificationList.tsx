"use client";

import Link from "next/link";
import { markNotificationRead } from "@/app/(app)/dashboard/actions";
import { EmptyState } from "@/components/ui/EmptyState";

export type Notification = {
  id: string;
  message: string;
  link_path: string | null;
  created_at: string;
};

type Props = {
  notifications: Notification[];
};

export function NotificationList({ notifications }: Props) {
  if (notifications.length === 0) {
    return <EmptyState title="No new notifications" description="You'll see activity from your groups here." />;
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-700">
      {notifications.map((notification) => (
        <li key={notification.id} className="flex items-center justify-between gap-3 py-3">
          <div>
            {notification.link_path ? (
              <Link
                href={notification.link_path}
                onClick={() => markNotificationRead(notification.id)}
                className="text-sm text-zinc-900 hover:underline dark:text-zinc-50"
              >
                {notification.message}
              </Link>
            ) : (
              <p className="text-sm text-zinc-900 dark:text-zinc-50">{notification.message}</p>
            )}
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {new Date(notification.created_at).toLocaleString()}
            </p>
          </div>
          <form action={markNotificationRead.bind(null, notification.id)}>
            <button
              type="submit"
              className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              Mark read
            </button>
          </form>
        </li>
      ))}
    </ul>
  );
}
