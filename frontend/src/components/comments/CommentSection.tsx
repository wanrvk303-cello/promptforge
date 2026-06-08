"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";
import insforge from "@/lib/insforge";
import type { Comment, User } from "@/types";

interface CommentSectionProps {
  postId: string;
}

export function CommentSection({ postId }: CommentSectionProps) {
  const router = useRouter();
  const [comments, setComments] = useState<Comment[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchComments();
  }, [postId]);

  async function fetchComments() {
    try {
      const { data: commentsData } = await insforge.database
        .from("comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });

      if (commentsData) {
        setComments(commentsData);

        const authorIds = [...new Set(commentsData.map((c) => c.author_id))];
        if (authorIds.length > 0) {
          const { data: authorsData } = await insforge.database
            .from("profiles")
            .select("*")
            .in("id", authorIds);

          if (authorsData) {
            const authorsMap = authorsData.reduce((acc, author) => {
              acc[author.id] = author;
              return acc;
            }, {} as Record<string, User>);
            setAuthors(authorsMap);
          }
        }
      }
    } catch (err) {
      console.error("Failed to fetch comments:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (newComment.length < 1) {
      setError("Comment cannot be empty");
      return;
    }

    setSubmitting(true);

    try {
      const { data: { user } } = await insforge.auth.getCurrentUser();
      if (!user) {
        router.push(`/login?callbackUrl=/questions/${postId}`);
        return;
      }

      const { error: insertError } = await insforge.database
        .from("comments")
        .insert({
          post_id: postId,
          author_id: user.id,
          body: newComment,
        });

      if (insertError) throw insertError;

      setNewComment("");
      fetchComments();
    } catch (err) {
      setError("Failed to post comment");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2].map((i) => (
          <div key={i} className="animate-pulse flex gap-3">
            <div className="w-6 h-6 rounded-full bg-dark-surface-2" />
            <div className="flex-1 space-y-1">
              <div className="h-3 w-20 bg-dark-surface-2 rounded" />
              <div className="h-3 w-full bg-dark-surface-2 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="border-t border-dark-border pt-4">
      <h3 className="text-sm font-medium text-dark-text mb-3">
        {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
      </h3>

      <div className="space-y-3 mb-4">
        {comments.map((comment) => {
          const author = authors[comment.author_id];
          return (
            <div key={comment.id} className="flex gap-3 text-sm">
              <Avatar
                src={author?.avatar_url}
                fallback={author?.display_name || author?.username || "?"}
                size="sm"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-medium text-dark-text text-xs">
                    {author?.display_name || author?.username || "Unknown"}
                  </span>
                  <span className="text-xs text-dark-text-muted">
                    {formatRelativeTime(comment.created_at)}
                  </span>
                </div>
                <p className="text-dark-text-secondary text-xs">
                  {comment.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {error && (
        <div className="mb-3 p-2 rounded bg-danger/10 text-danger text-xs">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 bg-dark-surface-2 border border-dark-border rounded-lg px-3 py-2 text-xs text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
        />
        <Button type="submit" size="sm" disabled={submitting || newComment.length < 1}>
          {submitting ? "..." : "Comment"}
        </Button>
      </form>
    </div>
  );
}
