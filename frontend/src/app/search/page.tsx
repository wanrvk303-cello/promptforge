"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { PostList } from "@/components/posts/PostList";
import insforge from "@/lib/insforge";
import type { Post, User, ContentType } from "@/types";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";

  const [query, setQuery] = useState(initialQuery);
  const [posts, setPosts] = useState<Post[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(false);
  const [contentType, setContentType] = useState<ContentType | "">("");
  const [sortBy, setSortBy] = useState<"relevance" | "newest" | "votes">("relevance");

  useEffect(() => {
    if (initialQuery) {
      searchPosts(initialQuery);
    }
  }, [initialQuery]);

  async function searchPosts(searchQuery: string) {
    if (!searchQuery.trim()) {
      setPosts([]);
      return;
    }

    setLoading(true);

    try {
      let dbQuery = insforge.database
        .from("posts")
        .select("*")
        .eq("status", "published")
        .or(`title.ilike.%${searchQuery}%,body.ilike.%${searchQuery}%`);

      if (contentType) {
        dbQuery = dbQuery.eq("content_type", contentType);
      }

      if (sortBy === "newest") {
        dbQuery = dbQuery.order("created_at", { ascending: false });
      } else if (sortBy === "votes") {
        dbQuery = dbQuery.order("upvotes", { ascending: false });
      }

      const { data: postsData } = await dbQuery.limit(30);

      if (postsData) {
        setPosts(postsData);

        const authorIds = [...new Set(postsData.map((p) => p.author_id))];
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
      console.error("Search failed:", err);
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      searchPosts(query.trim());
    }
  }

  return (
    <div>
      <Header title="Search" />

      <form onSubmit={handleSearch} className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts by title or content..."
            className="flex-1 bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
          />
          <button
            type="submit"
            className="px-4 py-2.5 bg-accent text-white rounded-lg font-medium hover:bg-accent-hover transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      <div className="flex flex-wrap gap-4 mb-6">
        <div>
          <label className="block text-xs font-medium text-dark-text-muted mb-1">
            Content Type
          </label>
          <select
            value={contentType}
            onChange={(e) => {
              setContentType(e.target.value as ContentType | "");
              if (query.trim()) searchPosts(query.trim());
            }}
            className="bg-dark-surface-2 border border-dark-border rounded-lg px-3 py-1.5 text-sm text-dark-text focus:outline-none focus:border-accent"
          >
            <option value="">All Types</option>
            <option value="question">Questions</option>
            <option value="discussion">Discussions</option>
            <option value="tutorial">Tutorials</option>
            <option value="showcase">Showcases</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-dark-text-muted mb-1">
            Sort By
          </label>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as "relevance" | "newest" | "votes");
              if (query.trim()) searchPosts(query.trim());
            }}
            className="bg-dark-surface-2 border border-dark-border rounded-lg px-3 py-1.5 text-sm text-dark-text focus:outline-none focus:border-accent"
          >
            <option value="relevance">Relevance</option>
            <option value="newest">Newest</option>
            <option value="votes">Most Votes</option>
          </select>
        </div>
      </div>

      {initialQuery && (
        <p className="text-sm text-dark-text-secondary mb-4">
          {loading ? "Searching..." : `${posts.length} results for "${initialQuery}"`}
        </p>
      )}

      <PostList posts={posts} authors={authors} loading={loading} />
    </div>
  );
}
