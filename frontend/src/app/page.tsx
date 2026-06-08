"use client";

import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { PostList } from "@/components/posts/PostList";
import insforge from "@/lib/insforge";
import type { Post, User } from "@/types";

type SortOption = "newest" | "votes" | "unanswered" | "active";

export default function HomePage() {
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [posts, setPosts] = useState<Post[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, [sortBy]);

  async function fetchPosts() {
    setLoading(true);
    try {
      let query = insforge
        .database.from("posts")
        .select("*")
        .eq("status", "published");

      if (sortBy === "newest") {
        query = query.order("created_at", { ascending: false });
      } else if (sortBy === "votes") {
        query = query.order("upvotes", { ascending: false });
      } else if (sortBy === "active") {
        query = query.order("updated_at", { ascending: false });
      } else if (sortBy === "unanswered") {
        query = query.eq("answer_count", 0).order("created_at", { ascending: false });
      }

      const { data: postsData } = await query.limit(20);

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
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Header title="Questions" action={{ label: "Ask Question", href: "/questions/ask" }} />

      <div className="flex items-center gap-4 mb-6">
        {(["newest", "votes", "unanswered", "active"] as const).map((option) => (
          <button
            key={option}
            onClick={() => setSortBy(option)}
            className={`text-sm font-medium capitalize transition-colors ${
              sortBy === option
                ? "text-accent"
                : "text-dark-text-muted hover:text-dark-text"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <PostList posts={posts} authors={authors} loading={loading} />
    </div>
  );
}
