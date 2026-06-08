"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { PostList } from "@/components/posts/PostList";
import { ProfileSkeleton } from "@/components/ui/Skeleton";
import { formatRelativeTime } from "@/lib/utils";
import insforge from "@/lib/insforge";
import type { User, Post, UserBadge, Badge as BadgeType } from "@/types";

export default function UserProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [badges, setBadges] = useState<(UserBadge & { badge?: BadgeType })[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"posts" | "badges">("posts");

  useEffect(() => {
    fetchUserProfile();
  }, [username]);

  async function fetchUserProfile() {
    try {
      const { data: userData } = await insforge.database
        .from("profiles")
        .select("*")
        .eq("username", username)
        .single();

      if (userData) {
        setUser(userData);

        const { data: postsData } = await insforge.database
          .from("posts")
          .select("*")
          .eq("author_id", userData.id)
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (postsData) setPosts(postsData);

        const { data: badgesData } = await insforge.database
          .from("user_badges")
          .select("*, badges(*)")
          .eq("user_id", userData.id);

        if (badgesData) setBadges(badgesData);
      }
    } catch (err) {
      console.error("Failed to fetch user profile:", err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl">
        <ProfileSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-4xl text-center py-12">
        <h2 className="text-xl font-semibold text-dark-text mb-2">User not found</h2>
        <p className="text-dark-text-secondary">This user doesn&apos;t exist.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <div className="flex items-start gap-6">
          <Avatar
            src={user.avatar_url}
            fallback={user.display_name || user.username}
            size="xl"
          />

          <div className="flex-1">
            <h1 className="text-2xl font-bold text-dark-text">
              {user.display_name || user.username}
            </h1>
            <p className="text-dark-text-secondary">@{user.username}</p>

            {user.bio && (
              <p className="text-dark-text-secondary mt-2">{user.bio}</p>
            )}

            <div className="flex items-center gap-4 mt-4 text-sm text-dark-text-muted">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-accent">{user.reputation}</span>
                <span>reputation</span>
              </div>
              <div>
                {posts.length} {posts.length === 1 ? "post" : "posts"}
              </div>
              <div>
                Joined {formatRelativeTime(user.created_at)}
              </div>
            </div>

            {badges.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {badges.map((userBadge) => (
                  <Badge key={userBadge.badge_id} variant="accent">
                    {userBadge.badge?.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-dark-border">
        <button
          onClick={() => setActiveTab("posts")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "posts"
              ? "border-accent text-accent"
              : "border-transparent text-dark-text-muted hover:text-dark-text"
          }`}
        >
          Posts ({posts.length})
        </button>
        <button
          onClick={() => setActiveTab("badges")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 ${
            activeTab === "badges"
              ? "border-accent text-accent"
              : "border-transparent text-dark-text-muted hover:text-dark-text"
          }`}
        >
          Badges ({badges.length})
        </button>
      </div>

      {activeTab === "posts" && (
        <PostList posts={posts} />
      )}

      {activeTab === "badges" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {badges.length === 0 ? (
            <div className="col-span-2 text-center py-8">
              <p className="text-dark-text-secondary">No badges earned yet</p>
            </div>
          ) : (
            badges.map((userBadge) => (
              <Card key={userBadge.badge_id}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0016.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.023 6.023 0 01-2.77.853m0 0l.006.122m-.006-.122a6.016 6.016 0 01-2.775-.854m0 0a6.019 6.019 0 01-2.48-5.228" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-medium text-dark-text">{userBadge.badge?.name}</h3>
                    <p className="text-xs text-dark-text-secondary">{userBadge.badge?.description}</p>
                    <p className="text-xs text-dark-text-muted mt-1">
                      Earned {formatRelativeTime(userBadge.earned_at)}
                    </p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}