"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface VoteButtonProps {
  upvotes: number;
  downvotes: number;
  userVote?: -1 | 0 | 1;
  onVote?: (value: -1 | 0 | 1) => void;
}

export function VoteButton({
  upvotes,
  downvotes,
  userVote = 0,
  onVote,
}: VoteButtonProps) {
  const score = upvotes - downvotes;

  return (
    <div className="flex flex-col items-center gap-1">
      <button
        onClick={() => onVote?.(userVote === 1 ? 0 : 1)}
        className={cn(
          "w-8 h-8 flex items-center justify-center rounded-lg transition-colors",
          "hover:bg-dark-surface-2",
          userVote === 1 ? "text-accent" : "text-dark-text-muted"
        )}
        aria-label="Upvote"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
        </svg>
      </button>

      <span
        className={cn(
          "text-sm font-semibold tabular-nums",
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
          "w-8 h-8 flex items-center justify-center rounded-lg transition-colors",
          "hover:bg-dark-surface-2",
          userVote === -1 ? "text-danger" : "text-dark-text-muted"
        )}
        aria-label="Downvote"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
    </div>
  );
}
