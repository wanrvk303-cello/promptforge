"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import insforge from "@/lib/insforge";
import type { User } from "@/types";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchUser();
  }, []);

  async function fetchUser() {
    try {
      const { data: { user: authUser } } = await insforge.auth.getCurrentUser();
      if (!authUser) {
        router.push("/login?callbackUrl=/settings");
        return;
      }

      const { data: profileData } = await insforge.database
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .single();

      if (profileData) {
        setUser(profileData);
        setDisplayName(profileData.display_name || "");
        setBio(profileData.bio || "");
      }
    } catch (err) {
      console.error("Failed to fetch user:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) return;

    if (displayName.length < 1) {
      setError("Display name is required");
      return;
    }

    setSaving(true);

    try {
      const { error: updateError } = await insforge.database
        .from("profiles")
        .update({
          display_name: displayName,
          bio: bio || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setSuccess("Profile updated successfully");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to update profile");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/3 bg-dark-surface-2 rounded" />
          <div className="h-10 bg-dark-surface-2 rounded" />
          <div className="h-10 bg-dark-surface-2 rounded" />
          <div className="h-24 bg-dark-surface-2 rounded" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-2xl text-center py-12">
        <h2 className="text-xl font-semibold text-dark-text mb-2">Not authenticated</h2>
        <p className="text-dark-text-secondary">Please sign in to access settings.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Header title="Settings" />

      {success && (
        <div className="mb-4 p-3 rounded-lg bg-success/10 text-success text-sm">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar
            src={user.avatar_url}
            fallback={user.display_name || user.username}
            size="xl"
          />
          <div>
            <h3 className="font-medium text-dark-text">{user.username}</h3>
            <p className="text-sm text-dark-text-muted">{user.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Display Name
          </label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
            maxLength={50}
          />
          <p className="mt-1 text-xs text-dark-text-muted">
            {displayName.length}/50 characters
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Bio
          </label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself..."
            className="w-full h-24 bg-dark-surface-2 border border-dark-border rounded-lg p-4 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors resize-none"
            maxLength={500}
          />
          <p className="mt-1 text-xs text-dark-text-muted">
            {bio.length}/500 characters
          </p>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
