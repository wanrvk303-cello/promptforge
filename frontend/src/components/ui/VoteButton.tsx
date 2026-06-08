"use client";

import { cn } from "@/lib/utils";

interface VoteButtonProps {
  upvotes: number;
  downvotes: number;
  userVote?: -1 | 0 | 1;
  onVote?: (value: -1 | 0 | 1) => void;
  size?: "sm" | "md";
}

export function VoteButton({
  upvotes,
  downvotes,
  userVote = 0,
  onVote,
  size = "md",
}: VoteButtonProps) {
  const score = upvotes - downvotes;
  const isSmall = size === "sm";

  return (
    <div className="flex flex-col items-center gap-0.5">
      <button
        onClick={() => onVote?.(userVote === 1 ? 0 : 1)}
        className={cn(
          "flex items-center justify-center rounded-lg transition-colors",
          isSmall ? "w-6 h-6" : "w-8 h-8",
          "hover:bg-dark-surface-2",
          userVote === 1 ? "text-accent" : "text-dark-text-muted hover:text-dark-text"
        )}
        aria-label="Upvote"
      >
        <svg
          className={isSmall ? "w-4 h-4" : "w-5 h-5"}
          fill={userVote === 1 ? "currentColor" : "none"}
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        </svg>
      </button>

      <span
        className={cn(
          "font-semibold tabular-nums",
          isSmall ? "text-xs" : "text-sm",
          score > 0 && "text-accent",
          score < 0 && "text-danger",
          score === 0 && "text-dark-text-muted"
        )}
      >
        {score}
      </span>

      <button
        onClick={() => onVote?.(userVote === -1 ? 0 : -1)}
        className={cn(
          "flex items-center justify-center rounded-lg transition-colors",
          isSmall ? "w-6 h-6" : "w-8 h-8",
          "hover:bg-dark-surface-2",
          userVote === -1 ? "text-danger" : "text-dark-text-muted hover:text-dark-text"
        )}
        aria-label="Downvote"
      >
        <svg
          className={isSmall ? "w-4 h-4" : "w-5 h-5"}
          fill={userVote === -1 ? "currentColor" : "none"}
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    </div>
  );
}
