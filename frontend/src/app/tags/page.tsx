"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { TagCardSkeleton } from "@/components/ui/Skeleton";
import insforge from "@/lib/insforge";
import type { Tag } from "@/types";

const tagColors = [
  "#10b981", "#8b5cf6", "#06b6d4", "#ef4444", "#ec4899",
  "#3b82f6", "#14b8a6", "#a855f7", "#f97316", "#84cc16",
  "#0ea5e9", "#d946ef", "#64748b", "#22c55e", "#f59e0b",
];

export default function TagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchTags();
  }, []);

  async function fetchTags() {
    try {
      const { data } = await insforge.database
        .from("tags")
        .select("*")
        .order("post_count", { ascending: false });

      if (data) setTags(data);
    } catch (err) {
      console.error("Failed to fetch tags:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredTags = tags.filter((tag) =>
    tag.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Header title="Tags" />

      <p className="text-dark-text-secondary mb-6">
        Browse posts by topic. Tags help categorize content and make it discoverable.
      </p>

      <div className="mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tags..."
          className="w-full max-w-md bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
        />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <TagCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredTags.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-surface-2 flex items-center justify-center">
            <svg className="w-8 h-8 text-dark-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-dark-text mb-1">No tags found</h3>
          <p className="text-dark-text-secondary">
            {search ? "Try a different search term" : "No tags have been created yet"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTags.map((tag, index) => (
            <Link key={tag.id} href={`/tags/${tag.name}`}>
              <Card hover className="flex items-center gap-4 h-full">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ backgroundColor: tagColors[index % tagColors.length] }}
                >
                  {tag.name.charAt(0).toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-dark-text">{tag.name}</span>
                    <span className="text-xs text-dark-text-muted">
                      {tag.post_count} {tag.post_count === 1 ? "post" : "posts"}
                    </span>
                  </div>
                  {tag.description && (
                    <p className="text-xs text-dark-text-secondary mt-0.5 truncate">
                      {tag.description}
                    </p>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
