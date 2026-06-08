"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils";
import insforge from "@/lib/insforge";
import type { Post, User } from "@/types";

export default function AdminPage() {
  const router = useRouter();
  const [posts, setPosts] = useState<Post[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "reported" | "recent">("recent");
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    checkAuth();
    fetchPosts();
  }, [filter]);

  async function checkAuth() {
    const { data: { user } } = await insforge.auth.getCurrentUser();
    if (!user) {
      router.push("/login?callbackUrl=/admin");
      return;
    }

    const { data: profile } = await insforge
      .database.from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profile) {
      setCurrentUser(profile);
    }
  }

  async function fetchPosts() {
    setLoading(true);
    try {
      let query = insforge
        .database.from("posts")
        .select("*");

      if (filter === "recent") {
        query = query.order("created_at", { ascending: false }).limit(20);
      } else if (filter === "reported") {
        query = query.eq("status", "removed").order("updated_at", { ascending: false });
      }

      const { data: postsData } = await query;

      if (postsData) {
        setPosts(postsData);

        const authorIds = [...new Set(postsData.map((p) => p.author_id))];
        if (authorIds.length > 0) {
          const { data: authorsData } = await insforge
            .database.from("profiles")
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
      console.error("Failed to fetch posts:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleRemovePost(postId: string) {
    if (!confirm("Are you sure you want to remove this post?")) return;

    try {
      await insforge
        .database.from("posts")
        .update({ status: "removed" })
        .eq("id", postId);

      fetchPosts();
    } catch (err) {
      console.error("Failed to remove post:", err);
    }
  }

  async function handleRestorePost(postId: string) {
    try {
      await insforge
        .database.from("posts")
        .update({ status: "published" })
        .eq("id", postId);

      fetchPosts();
    } catch (err) {
      console.error("Failed to restore post:", err);
    }
  }

  const statusColors = {
    published: "success",
    draft: "default",
    archived: "info",
    removed: "danger",
  } as const;

  return (
    <div>
      <Header title="Admin Moderation" />

      <div className="flex gap-4 mb-6">
        {(["all", "recent", "reported"] as const).map((option) => (
          <button
            key={option}
            onClick={() => setFilter(option)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              filter === option
                ? "bg-accent/10 text-accent"
                : "text-dark-text-muted hover:text-dark-text hover:bg-dark-surface-2"
            }`}
          >
            {option.charAt(0).toUpperCase() + option.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse h-24 bg-dark-surface-2 rounded-xl" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-dark-text-secondary">No posts to moderate</p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => {
            const author = authors[post.author_id];
            return (
              <Card key={post.id}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-dark-text truncate">
                        {post.title}
                      </h3>
                      <Badge variant={statusColors[post.status]}>
                        {post.status}
                      </Badge>
                      <Badge variant="default">
                        {post.content_type}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-dark-text-muted">
                      <div className="flex items-center gap-1.5">
                        <Avatar src={author?.avatar_url} fallback={author?.username || "?"} size="sm" />
                        <span>{author?.username || "Unknown"}</span>
                      </div>
                      <span>{post.upvotes - post.downvotes} votes</span>
                      <span>{post.answer_count} answers</span>
                      <span>{post.view_count} views</span>
                      <span>{formatRelativeTime(post.created_at)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => router.push(`/questions/${post.id}`)}
                    >
                      View
                    </Button>
                    {post.status === "removed" ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleRestorePost(post.id)}
                      >
                        Restore
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleRemovePost(post.id)}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
