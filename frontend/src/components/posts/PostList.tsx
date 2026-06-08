"use client";

import { PostCard } from "./PostCard";
import { PostCardSkeleton } from "@/components/ui/Skeleton";
import type { Post, User } from "@/types";

interface PostListProps {
  posts: Post[];
  authors?: Record<string, User>;
  loading?: boolean;
  onVote?: (postId: string, value: -1 | 0 | 1) => void;
  userVotes?: Record<string, -1 | 0 | 1>;
}

export function PostList({ posts, authors = {}, loading, onVote, userVotes = {} }: PostListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-surface-2 flex items-center justify-center">
          <svg className="w-8 h-8 text-dark-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-dark-text mb-1">No posts yet</h3>
        <p className="text-dark-text-secondary">Be the first to share a question or discussion!</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          author={authors[post.author_id]}
          onVote={onVote}
          userVote={userVotes[post.id]}
        />
      ))}
    </div>
  );
}
