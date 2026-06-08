"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TagPicker } from "@/components/tags/TagPicker";
import { ModelTagPicker } from "@/components/tags/ModelTagPicker";
import insforge from "@/lib/insforge";
import type { Tag, ModelTag, ContentType } from "@/types";

const contentTypeOptions: { value: ContentType; label: string; description: string }[] = [
  { value: "question", label: "Question", description: "Get help with a specific problem" },
  { value: "discussion", label: "Discussion", description: "Start a conversation about a topic" },
  { value: "tutorial", label: "Tutorial", description: "Share a step-by-step guide" },
  { value: "showcase", label: "Showcase", description: "Show off your work or results" },
];

export default function AskQuestionPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [contentType, setContentType] = useState<ContentType>("question");
  const [tags, setTags] = useState<string[]>([]);
  const [modelTags, setModelTags] = useState<string[]>([]);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [availableModels, setAvailableModels] = useState<ModelTag[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTags();
    fetchModels();
  }, []);

  async function fetchTags() {
    const { data } = await insforge.database.from("tags").select("*").order("name");
    if (data) setAvailableTags(data);
  }

  async function fetchModels() {
    const { data } = await insforge.database.from("model_tags").select("*").order("provider");
    if (data) setAvailableModels(data);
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
    if (tags.length === 0) {
      setError("At least one tag is required");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await insforge.auth.getCurrentUser();
      if (!user) {
        router.push("/login?callbackUrl=/questions/ask");
        return;
      }

      const { data: post, error: postError } = await insforge
        .database.from("posts")
        .insert({
          title,
          body,
          content_type: contentType,
          author_id: user.id,
          status: "published",
        })
        .select()
        .single();

      if (postError) throw postError;

      if (post) {
        const tagInserts = tags.map((tagName) => ({
          post_id: post.id,
          tag_id: availableTags.find((t) => t.name === tagName)?.id,
        })).filter((t) => t.tag_id);

        if (tagInserts.length > 0) {
          await insforge.database.from("post_tags").insert(tagInserts);
        }

        const modelInserts = modelTags.map((modelName) => ({
          post_id: post.id,
          model_tag_id: availableModels.find((m) => m.name === modelName)?.id,
        })).filter((m) => m.model_tag_id);

        if (modelInserts.length > 0) {
          await insforge.database.from("post_model_tags").insert(modelInserts);
        }

        router.push(`/questions/${post.id}`);
      }
    } catch (err) {
      setError("Failed to create post. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <Header title={`Create ${contentTypeOptions.find((c) => c.value === contentType)?.label || "Post"}`} />

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-dark-text mb-3">
            Post Type
          </label>
          <div className="grid grid-cols-2 gap-3">
            {contentTypeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setContentType(option.value)}
                className={`p-3 rounded-lg border text-left transition-colors ${
                  contentType === option.value
                    ? "border-accent bg-accent/10"
                    : "border-dark-border hover:border-dark-border-hover"
                }`}
              >
                <div className="font-medium text-sm text-dark-text">{option.label}</div>
                <div className="text-xs text-dark-text-secondary mt-0.5">{option.description}</div>
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-danger/10 text-danger text-sm">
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
              placeholder="What's your question? Be specific."
              className="w-full bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-3 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
              maxLength={200}
            />
            <p className="mt-1 text-xs text-dark-text-muted">
              {title.length}/200 characters
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <label className="text-sm font-medium text-dark-text">Body</label>
              <div className="flex gap-1 ml-auto">
                <button
                  type="button"
                  onClick={() => setIsPreview(false)}
                  className={`text-xs px-2 py-1 rounded ${!isPreview ? "bg-dark-surface-2 text-dark-text" : "text-dark-text-muted"}`}
                >
                  Write
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreview(true)}
                  className={`text-xs px-2 py-1 rounded ${isPreview ? "bg-dark-surface-2 text-dark-text" : "text-dark-text-muted"}`}
                >
                  Preview
                </button>
              </div>
            </div>
            {isPreview ? (
              <div className="w-full min-h-[200px] bg-dark-surface-2 border border-dark-border rounded-lg p-4 text-dark-text-secondary whitespace-pre-wrap">
                {body || "Nothing to preview"}
              </div>
            ) : (
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Include all the information someone would need to answer your question. Markdown is supported."
                className="w-full h-48 bg-dark-surface-2 border border-dark-border rounded-lg p-4 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors resize-none font-mono text-sm"
              />
            )}
            <p className="mt-1 text-xs text-dark-text-muted">
              {body.length}/50,000 characters. Markdown supported.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-text mb-2">
              Tags *
            </label>
            <TagPicker
              selectedTags={tags}
              onTagsChange={setTags}
              availableTags={availableTags}
              maxTags={5}
            />
            <p className="mt-1 text-xs text-dark-text-muted">
              Add up to 5 tags to describe your post
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-dark-text mb-2">
              Model Tags
            </label>
            <ModelTagPicker
              selectedModels={modelTags}
              onModelsChange={setModelTags}
              availableModels={availableModels}
            />
            <p className="mt-1 text-xs text-dark-text-muted">
              Optionally tag which AI models are relevant
            </p>
          </div>

          <Card className="bg-dark-surface-2">
            <h3 className="text-sm font-medium text-dark-text mb-2">
              Tips for a great post
            </h3>
            <ul className="text-sm text-dark-text-secondary space-y-1">
              <li>• Summarize your problem in a one-line title</li>
              <li>• Describe what you&apos;ve tried and what happened</li>
              <li>• Include code, prompts, or images if relevant</li>
              <li>• Add tags to help others find your post</li>
            </ul>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Publishing..." : "Publish Post"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
