"use client";

import { Card } from "@/components/ui/Card";
import { VoteButton } from "@/components/ui/VoteButton";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";
import type { Answer, User } from "@/types";

interface AnswerListProps {
  answers: Answer[];
  authors?: Record<string, User>;
  onVote?: (answerId: string, value: -1 | 0 | 1) => void;
  userVotes?: Record<string, -1 | 0 | 1>;
  acceptedAnswerId?: string | null;
  onAccept?: (answerId: string) => void;
  currentUserId?: string;
  postAuthorId?: string;
}

export function AnswerList({
  answers,
  authors = {},
  onVote,
  userVotes = {},
  acceptedAnswerId,
  onAccept,
  currentUserId,
  postAuthorId,
}: AnswerListProps) {
  if (answers.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-dark-text-secondary">No answers yet. Be the first to help!</p>
      </div>
    );
  }

  const sortedAnswers = [...answers].sort((a, b) => {
    if (a.id === acceptedAnswerId) return -1;
    if (b.id === acceptedAnswerId) return 1;
    return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes);
  });

  return (
    <div className="space-y-4">
      {sortedAnswers.map((answer) => {
        const author = authors[answer.author_id];
        const isAccepted = answer.id === acceptedAnswerId;
        const isAuthor = currentUserId === answer.author_id;
        const isPostAuthor = currentUserId === postAuthorId;

        return (
          <Card
            key={answer.id}
            className={isAccepted ? "border-success/30 bg-success/5" : ""}
          >
            <div className="flex gap-4">
              <div className="flex flex-col items-center gap-1">
                <VoteButton
                  upvotes={answer.upvotes}
                  downvotes={answer.downvotes}
                  userVote={userVotes[answer.id]}
                  onVote={(value) => onVote?.(answer.id, value)}
                />
                {isAccepted && (
                  <div className="w-8 h-8 flex items-center justify-center text-success">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                )}
                {!isAccepted && isPostAuthor && !acceptedAnswerId && (
                  <button
                    onClick={() => onAccept?.(answer.id)}
                    className="w-8 h-8 flex items-center justify-center text-dark-text-muted hover:text-success transition-colors"
                    title="Accept this answer"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="flex-1">
                {isAccepted && (
                  <div className="flex items-center gap-2 mb-3 text-success text-sm font-medium">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Accepted Answer
                  </div>
                )}

                <div className="text-dark-text-secondary whitespace-pre-wrap mb-4">
                  {answer.body}
                </div>

                <div className="flex items-center gap-3 text-xs text-dark-text-muted">
                  <div className="flex items-center gap-1.5">
                    <Avatar src={author?.avatar_url} fallback={author?.display_name || author?.username || "?"} size="sm" />
                    <span>{author?.display_name || author?.username || "Unknown"}</span>
                    {author?.reputation && author.reputation > 0 && (
                      <span className="text-accent">({author.reputation} rep)</span>
                    )}
                  </div>
                  <span>{formatRelativeTime(answer.created_at)}</span>
                  {isAuthor && (
                    <span className="text-dark-text-muted italic">Your answer</span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
