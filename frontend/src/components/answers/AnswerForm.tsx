"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import insforge from "@/lib/insforge";

interface AnswerFormProps {
  postId: string;
  onAnswerSubmitted?: () => void;
}

export function AnswerForm({ postId, onAnswerSubmitted }: AnswerFormProps) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPreview, setIsPreview] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (body.length < 10) {
      setError("Answer must be at least 10 characters");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await insforge.auth.getCurrentUser();
      if (!user) {
        router.push(`/login?callbackUrl=/questions/${postId}`);
        return;
      }

      const { error: insertError } = await insforge.database
        .from("answers")
        .insert({
          post_id: postId,
          author_id: user.id,
          body,
        });

      if (insertError) throw insertError;

      await insforge.database
        .from("posts")
        .update({ answer_count: insforge.database.rpc ? undefined : undefined })
        .eq("id", postId);

      setBody("");
      onAnswerSubmitted?.();
      router.refresh();
    } catch (err) {
      setError("Failed to post answer. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-t border-dark-border pt-6">
      <h2 className="text-lg font-semibold text-dark-text mb-4">
        Your Answer
      </h2>

      {error && (
        <div className="mb-4 p-3 rounded-lg bg-danger/10 text-danger text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-2">
          <div className="flex gap-1">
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
          <div className="w-full min-h-[160px] bg-dark-surface-2 border border-dark-border rounded-lg p-4 text-dark-text-secondary whitespace-pre-wrap">
            {body || "Nothing to preview"}
          </div>
        ) : (
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your answer here... Markdown is supported."
            className="w-full h-40 bg-dark-surface-2 border border-dark-border rounded-lg p-4 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors resize-none font-mono text-sm"
          />
        )}

        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-dark-text-muted">
            {body.length}/50,000 characters
          </p>
          <Button type="submit" disabled={loading || body.length < 10}>
            {loading ? "Posting..." : "Post Answer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
