"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { PostCardSkeleton } from "@/components/ui/Skeleton";
import { formatRelativeTime } from "@/lib/utils";
import insforge from "@/lib/insforge";
import type { User } from "@/types";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"reputation" | "newest" | "name">("reputation");

  useEffect(() => {
    fetchUsers();
  }, [sortBy]);

  async function fetchUsers() {
    setLoading(true);
    try {
      let query = insforge.database
        .from("profiles")
        .select("*");

      if (sortBy === "reputation") {
        query = query.order("reputation", { ascending: false });
      } else if (sortBy === "newest") {
        query = query.order("created_at", { ascending: false });
      } else if (sortBy === "name") {
        query = query.order("username", { ascending: true });
      }

      const { data } = await query.limit(50);

      if (data) setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(search.toLowerCase()) ||
      (user.display_name && user.display_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      <Header title="Users" />

      <p className="text-dark-text-secondary mb-6">
        Browse the community members and their contributions.
      </p>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="flex-1 max-w-md bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
        />

        <div className="flex gap-2">
          {(["reputation", "newest", "name"] as const).map((option) => (
            <button
              key={option}
              onClick={() => setSortBy(option)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                sortBy === option
                  ? "bg-accent/10 text-accent"
                  : "text-dark-text-muted hover:text-dark-text hover:bg-dark-surface-2"
              }`}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-dark-surface-2 flex items-center justify-center">
            <svg className="w-8 h-8 text-dark-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-dark-text mb-1">No users found</h3>
          <p className="text-dark-text-secondary">
            {search ? "Try a different search term" : "No users have joined yet"}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredUsers.map((user) => (
            <Link key={user.id} href={`/users/${user.username}`}>
              <Card hover className="h-full">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={user.avatar_url}
                    fallback={user.display_name || user.username}
                    size="lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-dark-text truncate">
                      {user.display_name || user.username}
                    </h3>
                    <p className="text-xs text-dark-text-muted truncate">@{user.username}</p>
                    {user.bio && (
                      <p className="text-xs text-dark-text-secondary mt-1 line-clamp-2">
                        {user.bio}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-3 text-xs text-dark-text-muted">
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-accent">{user.reputation}</span>
                    <span>rep</span>
                  </div>
                  <span>Joined {formatRelativeTime(user.created_at)}</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
