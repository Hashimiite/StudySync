"use client";

import { useEffect, useRef, useState } from "react";

// ponytail: fixed curated set, no search/categories/skin-tones. Swap in emoji-mart (or
// similar) if a fuller picker is needed later.
const EMOJIS = [
  "😀", "😂", "😅", "🙂", "😉", "😍", "🤔", "😴",
  "😢", "😭", "😮", "😎", "🥳", "😇", "🤯", "🙌",
  "👍", "👎", "👏", "🙏", "💪", "🤝", "✌️", "👋",
  "❤️", "🔥", "🎉", "✅", "📚", "✏️", "💡", "⏰",
];

type Props = {
  onSelect: (emoji: string) => void;
};

export function EmojiPicker({ onSelect }: Props) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-label="Add emoji"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" d="M9 10h.01M15 10h.01" />
          <path strokeLinecap="round" d="M8.5 14.5a4 4 0 0 0 7 0" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Emoji picker"
          className="absolute bottom-11 left-0 z-10 grid w-56 grid-cols-8 gap-1 rounded-lg border border-zinc-200 bg-white p-2 shadow-lg dark:border-zinc-600 dark:bg-zinc-900"
        >
          {EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              role="menuitem"
              onClick={() => {
                onSelect(emoji);
                setOpen(false);
              }}
              className="flex h-7 w-7 items-center justify-center rounded text-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
