"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VoteButton } from "@/components/ui/VoteButton";
import { Tag } from "@/components/ui/Tag";
import { formatRelativeTime } from "@/lib/utils";

const mockPrompts = [
  {
    id: "1",
    title: "Product Photography - Studio Lighting",
    description: "Generate professional product photos with studio-quality lighting for e-commerce.",
    prompt_text: "Professional product photography, studio lighting, white background, soft shadows, high detail, commercial quality, 8k resolution, photorealistic",
    model_name: "Midjourney",
    model_version: "v6",
    style_tags: ["photorealistic", "studio", "commercial"],
    upvotes: 89,
    downvotes: 4,
    fork_count: 23,
    author: "Marcus Rivera",
    created_at: "2026-06-05T09:20:00Z",
  },
  {
    id: "2",
    title: "Medical Report Structure",
    description: "Parse and structure complex medical reports into clear summaries.",
    prompt_text: "You are a medical document analyst. Parse the following medical report and extract:\n1. Patient demographics\n2. Diagnosis codes\n3. Key findings\n4. Recommendations\n5. Follow-up actions\n\nOutput as structured JSON.",
    model_name: "Claude",
    model_version: "3.5 Sonnet",
    style_tags: ["medical", "structured-output", "json"],
    upvotes: 67,
    downvotes: 2,
    fork_count: 15,
    author: "Dr. James Wilson",
    created_at: "2026-06-06T15:45:00Z",
  },
  {
    id: "3",
    title: "Code Review Assistant",
    description: "Get detailed code review feedback with security and performance analysis.",
    prompt_text: "Review the following code for:\n1. Security vulnerabilities\n2. Performance issues\n3. Code quality\n4. Best practices\n5. Potential bugs\n\nProvide specific line-by-line feedback with severity levels (critical/high/medium/low).",
    model_name: "GPT-4o",
    model_version: "2024-08-06",
    style_tags: ["code-review", "security", "performance"],
    upvotes: 124,
    downvotes: 7,
    fork_count: 45,
    author: "Alex Park",
    created_at: "2026-06-03T11:55:00Z",
  },
  {
    id: "4",
    title: "Marketing Copy Generator",
    description: "Generate persuasive marketing copy for different platforms and audiences.",
    prompt_text: "Generate marketing copy for [PRODUCT] targeting [AUDIENCE] on [PLATFORM].\n\nTone: [professional/casual/urgent/playful]\nLength: [short/medium/long]\nCTA: [specific call to action]\n\nInclude:\n- Hook headline\n- Key benefits (3-5)\n- Social proof element\n- Strong CTA",
    model_name: "GPT-4",
    model_version: "2024-06-01",
    style_tags: ["marketing", "copywriting", "persuasion"],
    upvotes: 78,
    downvotes: 5,
    fork_count: 31,
    author: "Emily Zhang",
    created_at: "2026-06-04T14:10:00Z",
  },
];

export default function PromptsPage() {
  const [filter, setFilter] = useState<"all" | "my-forks" | "trending">("all");

  return (
    <div>
      <Header title="Prompt Library" action={{ label: "Create Prompt", href: "/prompts/new" }} />

      <div className="flex items-center gap-4 mb-6">
        {(["all", "trending", "my-forks"] as const).map((option) => (
          <button
            key={option}
            onClick={() => setFilter(option)}
            className={`text-sm font-medium capitalize transition-colors ${
              filter === option
                ? "text-accent"
                : "text-dark-text-muted hover:text-dark-text"
            }`}
          >
            {option.replace("-", " ")}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {mockPrompts.map((prompt) => (
          <Card key={prompt.id} hover>
            <div className="flex gap-4">
              <VoteButton upvotes={prompt.upvotes} downvotes={prompt.downvotes} />

              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-2 mb-1">
                  <h3 className="text-base font-semibold text-dark-text hover:text-accent transition-colors cursor-pointer">
                    {prompt.title}
                  </h3>
                  <Badge variant="info">{prompt.model_name}</Badge>
                </div>

                <p className="text-sm text-dark-text-secondary mb-3">
                  {prompt.description}
                </p>

                <div className="bg-dark-bg rounded-lg p-3 mb-3 font-mono text-sm text-dark-text-secondary border border-dark-border">
                  {prompt.prompt_text.length > 200
                    ? prompt.prompt_text.slice(0, 200) + "..."
                    : prompt.prompt_text}
                </div>

                <div className="flex items-center gap-2 flex-wrap mb-3">
                  {prompt.style_tags.map((tag) => (
                    <Tag key={tag}>{tag}</Tag>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-xs text-dark-text-muted">
                  <span>{prompt.author}</span>
                  <span>{prompt.fork_count} forks</span>
                  <span>{formatRelativeTime(prompt.created_at)}</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
