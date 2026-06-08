"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { TagPicker } from "@/components/tags/TagPicker";
import insforge from "@/lib/insforge";
import type { Post, Tag, PostEdit } from "@/types";

export default function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [post, setPost] = useState<Post | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [editHistory, setEditHistory] = useState<PostEdit[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPost();
    fetchTags();
    fetchEditHistory();
  }, [id]);

  async function fetchPost() {
    try {
      const { data: postData } = await insforge
        .database.from("posts")
        .select("*")
        .eq("id", id)
        .single();

      if (postData) {
        setPost(postData);
        setTitle(postData.title);
        setBody(postData.body);

        const { data: tagsData } = await insforge
          .database.from("post_tags")
          .select("tags(name)")
          .eq("post_id", id);

        if (tagsData) {
          setTags(tagsData.map((t: any) => t.tags.name).filter(Boolean));
        }
      }
    } catch (err) {
      console.error("Failed to fetch post:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchTags() {
    const { data } = await insforge.database.from("tags").select("*").order("name");
    if (data) setAvailableTags(data);
  }

  async function fetchEditHistory() {
    const { data } = await insforge
      .database.from("post_edits")
      .select("*")
      .eq("post_id", id)
      .order("edited_at", { ascending: false });

    if (data) setEditHistory(data);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (title.length < 10) {
      setError("Title must be at least 10 characters");
      return;
    }
    if (body.length < 30) {
      setError("Body must be at least 30 characters");
      return;
    }

    setSaving(true);

    try {
      const { data: { user } } = await insforge.auth.getCurrentUser();
      if (!user) {
        router.push("/login");
        return;
      }

      if (post?.body !== body) {
        await insforge.database.from("post_edits").insert({
          post_id: id,
          editor_id: user.id,
          old_body: post?.body || "",
          new_body: body,
        });
      }

      const { error: updateError } = await insforge
        .database.from("posts")
        .update({ title, body, updated_at: new Date().toISOString() })
        .eq("id", id);

      if (updateError) throw updateError;

      await insforge.database.from("post_tags").delete().eq("post_id", id);

      const tagInserts = tags.map((tagName) => ({
        post_id: id,
        tag_id: availableTags.find((t) => t.name === tagName)?.id,
      })).filter((t) => t.tag_id);

      if (tagInserts.length > 0) {
        await insforge.database.from("post_tags").insert(tagInserts);
      }

      router.push(`/questions/${id}`);
    } catch (err) {
      setError("Failed to update post");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl">
        <div className="animate-pulse space-y-4">
          <div className="h-8 w-1/2 bg-dark-surface-2 rounded" />
          <div className="h-10 bg-dark-surface-2 rounded" />
          <div className="h-48 bg-dark-surface-2 rounded" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="max-w-3xl text-center py-12">
        <h2 className="text-xl font-semibold text-dark-text mb-2">Post not found</h2>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <Header title="Edit Post" />

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-3 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
            maxLength={200}
          />
          <p className="mt-1 text-xs text-dark-text-muted">
            {title.length}/200 characters
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Body
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full h-64 bg-dark-surface-2 border border-dark-border rounded-lg p-4 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors resize-none font-mono text-sm"
          />
          <p className="mt-1 text-xs text-dark-text-muted">
            {body.length}/50,000 characters. Markdown supported.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Tags
          </label>
          <TagPicker
            selectedTags={tags}
            onTagsChange={setTags}
            availableTags={availableTags}
            maxTags={5}
          />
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

      {editHistory.length > 0 && (
        <div className="mt-8 border-t border-dark-border pt-6">
          <h3 className="text-lg font-semibold text-dark-text mb-4">Edit History</h3>
          <div className="space-y-4">
            {editHistory.map((edit) => (
              <div key={edit.id} className="surface rounded-lg border border-dark-border p-4">
                <div className="flex items-center gap-2 text-xs text-dark-text-muted mb-2">
                  <span>Edited {new Date(edit.edited_at).toLocaleDateString()}</span>
                </div>
                <div className="text-sm">
                  <div className="text-dark-text-secondary line-through mb-1">
                    {edit.old_body.slice(0, 200)}{edit.old_body.length > 200 ? "..." : ""}
                  </div>
                  <div className="text-dark-text">
                    {edit.new_body.slice(0, 200)}{edit.new_body.length > 200 ? "..." : ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
