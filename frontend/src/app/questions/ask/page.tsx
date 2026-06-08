"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

const suggestedTags = [
  "gpt-4",
  "claude",
  "stable-diffusion",
  "midjourney",
  "manufacturing",
  "healthcare",
  "legal",
  "marketing",
  "code-review",
  "summarization",
  "prompt-chains",
  "fine-tuning",
];

export default function AskQuestionPage() {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const addTag = (tag: string) => {
    if (tag && !tags.includes(tag) && tags.length < 5) {
      setTags([...tags, tag]);
      setTagInput("");
    }
  };

  const removeTag = (tag: string) => {
    setTags(tags.filter((t) => t !== tag));
  };

  return (
    <div className="max-w-3xl">
      <Header title="Ask a Question" />

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's your question? Be specific."
            className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-3 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent"
          />
          <p className="mt-1 text-xs text-dark-text-muted">
            Think of a title that someone searching for this question would type.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Body
          </label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Include all the information someone would need to answer your question. Markdown is supported."
            className="w-full h-48 bg-dark-surface border border-dark-border rounded-lg p-4 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-dark-text mb-2">
            Tags
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-accent/10 text-accent"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:text-accent-hover"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addTag(tagInput.toLowerCase());
              }
            }}
            placeholder="Add up to 5 tags"
            className="w-full bg-dark-surface border border-dark-border rounded-lg px-4 py-3 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {suggestedTags
              .filter((t) => !tags.includes(t))
              .slice(0, 8)
              .map((tag) => (
                <button
                  key={tag}
                  onClick={() => addTag(tag)}
                  className="text-xs text-dark-text-muted hover:text-accent transition-colors"
                >
                  + {tag}
                </button>
              ))}
          </div>
        </div>

        <Card className="bg-dark-surface-2">
          <h3 className="text-sm font-medium text-dark-text mb-2">
            Tips for a great question
          </h3>
          <ul className="text-sm text-dark-text-secondary space-y-1">
            <li>• Summarize your problem in a one-line title</li>
            <li>• Describe what you've tried and what happened</li>
            <li>• Include code, prompts, or images if relevant</li>
            <li>• Add tags to help others find your question</li>
          </ul>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="secondary">Save Draft</Button>
          <Button>Post Question</Button>
        </div>
      </div>
    </div>
  );
}
