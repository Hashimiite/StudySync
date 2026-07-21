"use client";

import { useId, useState } from "react";

type Props = {
  name: string;
  defaultValue?: number;
};

const STARS = [1, 2, 3, 4, 5];

export function StarRating({ name, defaultValue = 0 }: Props) {
  const [selected, setSelected] = useState(defaultValue);
  const [hovered, setHovered] = useState<number | null>(null);
  const groupId = useId();
  const displayValue = hovered ?? selected;

  return (
    <fieldset onMouseLeave={() => setHovered(null)}>
      <legend className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Rating</legend>
      <div className="mt-1 flex gap-1">
        {STARS.map((star) => {
          const inputId = `${groupId}-star-${star}`;
          const filled = star <= displayValue;
          return (
            <label key={star} htmlFor={inputId} onMouseEnter={() => setHovered(star)} className="cursor-pointer">
              <input
                id={inputId}
                type="radio"
                name={name}
                value={star}
                checked={selected === star}
                onChange={() => setSelected(star)}
                className="sr-only"
              />
              <svg
                viewBox="0 0 24 24"
                className={`h-8 w-8 ${filled ? "fill-amber-400 stroke-amber-400" : "fill-none stroke-zinc-300 dark:stroke-zinc-600"}`}
                strokeWidth={1.5}
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.6l-5.9 3 1.3-6.6-4.9-4.6 6.6-.8L12 2.5z"
                />
              </svg>
              <span className="sr-only">{star} star{star === 1 ? "" : "s"}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
