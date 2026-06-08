"use client";

import Link from "next/link";
import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VoteButton } from "@/components/ui/VoteButton";
import { Tag } from "@/components/ui/Tag";
import { formatRelativeTime } from "@/lib/utils";

const mockQuestions = [
  {
    id: "1",
    title: "How to structure prompts for manufacturing quality control?",
    body: "I'm trying to use GPT-4 to analyze production line images for defects. What prompt structure works best for consistent results?",
    author: "Sarah Chen",
    tags: ["manufacturing", "gpt-4", "quality-control"],
    upvotes: 42,
    downvotes: 3,
    answer_count: 8,
    view_count: 234,
    is_resolved: true,
    created_at: "2026-06-07T10:30:00Z",
  },
  {
    id: "2",
    title: "Best Claude prompts for medical report summarization?",
    body: "Looking for prompt templates that help Claude summarize complex medical reports while maintaining accuracy of critical values.",
    author: "Dr. James Wilson",
    tags: ["healthcare", "claude", "summarization"],
    upvotes: 38,
    downvotes: 1,
    answer_count: 12,
    view_count: 567,
    is_resolved: false,
    created_at: "2026-06-06T15:45:00Z",
  },
  {
    id: "3",
    title: "Stable Diffusion XL prompt formulas for product photography",
    body: "I've been experimenting with SDXL for product shots. Here are some winning formulas I've discovered...",
    author: "Marcus Rivera",
    tags: ["stable-diffusion", "product-photography", "prompts"],
    upvotes: 67,
    downvotes: 5,
    answer_count: 15,
    view_count: 892,
    is_resolved: true,
    created_at: "2026-06-05T09:20:00Z",
  },
  {
    id: "4",
    title: "Automating legal document review with LLMs - prompt chain approach",
    body: "Has anyone built effective prompt chains for reviewing contracts? I need to extract key clauses and flag potential issues.",
    author: "Emily Zhang",
    tags: ["legal", "prompt-chains", "document-review"],
    upvotes: 29,
    downvotes: 2,
    answer_count: 6,
    view_count: 341,
    is_resolved: false,
    created_at: "2026-06-04T14:10:00Z",
  },
  {
    id: "5",
    title: "Comparing GPT-4o vs Gemini for real-time code review",
    body: "Running benchmarks on both models for inline code suggestions. Early results show interesting differences in latency and accuracy.",
    author: "Alex Park",
    tags: ["gpt-4o", "gemini", "code-review", "benchmarks"],
    upvotes: 54,
    downvotes: 8,
    answer_count: 21,
    view_count: 1203,
    is_resolved: true,
    created_at: "2026-06-03T11:55:00Z",
  },
];

export default function HomePage() {
  const [sortBy, setSortBy] = useState<"newest" | "votes" | "unanswered">("newest");

  return (
    <div>
      <Header title="Questions" action={{ label: "Ask Question", href: "/questions/ask" }} />

      <div className="flex items-center gap-4 mb-6">
        {(["newest", "votes", "unanswered"] as const).map((option) => (
          <button
            key={option}
            onClick={() => setSortBy(option)}
            className={`text-sm font-medium capitalize transition-colors ${
              sortBy === option
                ? "text-accent"
                : "text-dark-text-muted hover:text-dark-text"
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {mockQuestions.map((q) => (
          <Card key={q.id} hover className="flex gap-4">
            <VoteButton upvotes={q.upvotes} downvotes={q.downvotes} />

            <div className="flex-1 min-w-0">
              <div className="flex items-start gap-2 mb-1">
                <Link
                  href={`/questions/${q.id}`}
                  className="text-base font-semibold text-dark-text hover:text-accent transition-colors line-clamp-2"
                >
                  {q.title}
                </Link>
                {q.is_resolved && (
                  <Badge variant="success" className="shrink-0">
                    Resolved
                  </Badge>
                )}
              </div>

              <p className="text-sm text-dark-text-secondary line-clamp-2 mb-3">
                {q.body}
              </p>

              <div className="flex items-center gap-2 flex-wrap">
                {q.tags.map((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                ))}
              </div>

              <div className="flex items-center gap-4 mt-3 text-xs text-dark-text-muted">
                <span>{q.author}</span>
                <span>{q.answer_count} answers</span>
                <span>{q.view_count} views</span>
                <span>{formatRelativeTime(q.created_at)}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
