"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { VoteButton } from "@/components/ui/VoteButton";
import { Tag } from "@/components/ui/Tag";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";
import type { Post, User } from "@/types";

interface PostCardProps {
  post: Post;
  author?: User;
  onVote?: (postId: string, value: -1 | 0 | 1) => void;
  userVote?: -1 | 0 | 1;
}

const contentTypeLabels = {
  question: "Question",
  discussion: "Discussion",
  tutorial: "Tutorial",
  showcase: "Showcase",
};

const contentTypeColors = {
  question: "accent",
  discussion: "info",
  tutorial: "success",
  showcase: "default",
} as const;

export function PostCard({ post, author, onVote, userVote }: PostCardProps) {
  const score = post.upvotes - post.downvotes;
  const hasAcceptedAnswer = post.accepted_answer_id !== null;

  return (
    <div className="surface rounded-xl border border-dark-border p-4 transition-colors duration-150 hover:border-dark-border-hover">
      <div className="flex gap-4">
        <VoteButton
          upvotes={post.upvotes}
          downvotes={post.downvotes}
          userVote={userVote}
          onVote={(value) => onVote?.(post.id, value)}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2 mb-1">
            <Link
              href={`/questions/${post.id}`}
              className="text-base font-semibold text-dark-text hover:text-accent transition-colors line-clamp-2"
            >
              {post.title}
            </Link>
            {hasAcceptedAnswer && (
              <Badge variant="success" className="shrink-0">
                Answered
              </Badge>
            )}
            <Badge variant={contentTypeColors[post.content_type]} className="shrink-0">
              {contentTypeLabels[post.content_type]}
            </Badge>
          </div>

          <p className="text-sm text-dark-text-secondary line-clamp-2 mb-3">
            {post.body.replace(/[#*`]/g, "").slice(0, 150)}
          </p>

          <div className="flex items-center gap-2 flex-wrap">
            {post.tags?.map((tag) => (
              <Tag key={tag.id}>{tag.name}</Tag>
            ))}
            {post.model_tags?.slice(0, 2).map((model) => (
              <Badge key={model.id} variant="info" className="text-[10px]">
                {model.name}
              </Badge>
            ))}
          </div>

          <div className="flex items-center gap-4 mt-3 text-xs text-dark-text-muted">
            <div className="flex items-center gap-1.5">
              <Avatar src={author?.avatar_url} fallback={author?.display_name || author?.username || "?"} size="sm" />
              <span>{author?.display_name || author?.username || "Unknown"}</span>
            </div>
            <span>{post.answer_count} {post.answer_count === 1 ? "answer" : "answers"}</span>
            <span>{post.view_count} views</span>
            <span>{formatRelativeTime(post.created_at)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
