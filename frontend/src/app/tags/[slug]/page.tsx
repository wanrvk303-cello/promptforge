"use client";

import { useState, useEffect, use } from "react";
import { Header } from "@/components/layout/Header";
import { PostList } from "@/components/posts/PostList";
import insforge from "@/lib/insforge";
import type { Post, User, Tag } from "@/types";

export default function TagDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [tag, setTag] = useState<Tag | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [authors, setAuthors] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [slug]);

  async function fetchData() {
    try {
      const { data: tagData } = await insforge.database
        .from("tags")
        .select("*")
        .eq("name", slug)
        .single();

      if (tagData) {
        setTag(tagData);

        const { data: postTags } = await insforge.database
          .from("post_tags")
          .select("post_id")
          .eq("tag_id", tagData.id);

        if (postTags && postTags.length > 0) {
          const postIds = postTags.map((pt) => pt.post_id);

          const { data: postsData } = await insforge.database
            .from("posts")
            .select("*")
            .in("id", postIds)
            .eq("status", "published")
            .order("created_at", { ascending: false });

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
        }
      }
    } catch (err) {
      console.error("Failed to fetch tag:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div>
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 bg-dark-surface-2 rounded" />
          <div className="h-4 w-1/2 bg-dark-surface-2 rounded" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 bg-dark-surface-2 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!tag) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-dark-text mb-2">Tag not found</h2>
        <p className="text-dark-text-secondary">This tag doesn&apos;t exist.</p>
      </div>
    );
  }

  return (
    <div>
      <Header title={tag.name} />

      {tag.description && (
        <p className="text-dark-text-secondary mb-6">{tag.description}</p>
      )}

      <div className="mb-6 text-sm text-dark-text-muted">
        {tag.post_count} {tag.post_count === 1 ? "post" : "posts"} tagged with <span className="text-accent font-medium">{tag.name}</span>
      </div>

      <PostList posts={posts} authors={authors} loading={loading} />
    </div>
  );
}