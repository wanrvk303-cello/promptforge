"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { VoteButton } from "@/components/ui/VoteButton";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { formatRelativeTime } from "@/lib/utils";

const mockQuestion = {
  id: "1",
  title: "How to structure prompts for manufacturing quality control?",
  body: `I'm trying to use GPT-4 to analyze production line images for defects. The current approach I'm using gives inconsistent results - sometimes it identifies minor scratches, other times it misses obvious dents.

**My current prompt:**
\`\`\`
Analyze this image from a production line. Identify any defects or quality issues. Report your findings.
\`\`\`

**What I need:**
- Consistent defect classification
- Confidence scores for each finding
- Structured output format (JSON preferred)

Has anyone built effective prompt chains for this kind of industrial inspection task?`,
  author: "Sarah Chen",
  author_reputation: 2450,
  tags: ["manufacturing", "gpt-4", "quality-control"],
  upvotes: 42,
  downvotes: 3,
  view_count: 234,
  created_at: "2026-06-07T10:30:00Z",
};

const mockAnswers = [
  {
    id: "a1",
    body: `I've worked on similar problems in automotive manufacturing. The key is to break down the analysis into structured steps:

\`\`\`
Step 1: Identify the product type and surface area
Step 2: Scan for specific defect categories (scratches, dents, discoloration, misalignment)
Step 3: For each defect found, classify severity (minor/moderate/major)
Step 4: Provide bounding box coordinates
Step 5: Assign confidence score (0-100%)
\`\`\`

Then use JSON output mode to get structured data. This approach gave us 94% consistency across 10,000 images.`,
    author: "Mike Thompson",
    author_reputation: 5230,
    upvotes: 28,
    downvotes: 1,
    is_accepted: true,
    created_at: "2026-06-07T11:45:00Z",
  },
  {
    id: "a2",
    body: `Adding to Mike's answer - we found that including examples in the prompt dramatically improved consistency. Here's our template:

**System prompt:** You are a quality control expert specializing in [industry]. You MUST output JSON with the following schema...

**Few-shot examples:** Include 3-5 examples of different defect types with correct classifications.

**Temperature:** Set to 0.1 for maximum consistency.

This combination reduced our variance by 60%.`,
    author: "Lisa Park",
    author_reputation: 3180,
    upvotes: 15,
    downvotes: 0,
    is_accepted: false,
    created_at: "2026-06-07T14:20:00Z",
  },
];

export default function QuestionDetailPage() {
  const [newAnswer, setNewAnswer] = useState("");

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <div className="flex items-start gap-4">
          <VoteButton
            upvotes={mockQuestion.upvotes}
            downvotes={mockQuestion.downvotes}
          />

          <div className="flex-1">
            <div className="flex items-start gap-2 mb-2">
              <h1 className="text-xl font-bold text-dark-text">
                {mockQuestion.title}
              </h1>
              {mockQuestion.upvotes - mockQuestion.downvotes > 30 && (
                <Badge variant="accent">Popular</Badge>
              )}
            </div>

            <div className="flex items-center gap-3 text-xs text-dark-text-muted mb-4">
              <span>Asked {formatRelativeTime(mockQuestion.created_at)}</span>
              <span>{mockQuestion.view_count} views</span>
              <span>{mockQuestion.author} ({mockQuestion.author_reputation} rep)</span>
            </div>

            <div className="prose prose-invert max-w-none mb-4">
              <p className="text-dark-text-secondary whitespace-pre-wrap">
                {mockQuestion.body}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {mockQuestion.tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-dark-border pt-6 mb-8">
        <h2 className="text-lg font-semibold text-dark-text mb-4">
          {mockAnswers.length} Answers
        </h2>

        <div className="space-y-6">
          {mockAnswers.map((answer) => (
            <Card
              key={answer.id}
              className={answer.is_accepted ? "border-success/30 bg-success/5" : ""}
            >
              <div className="flex gap-4">
                <VoteButton upvotes={answer.upvotes} downvotes={answer.downvotes} />

                <div className="flex-1">
                  {answer.is_accepted && (
                    <div className="flex items-center gap-2 mb-3 text-success text-sm font-medium">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                          clipRule="evenodd"
                        />
                      </svg>
                      Accepted Answer
                    </div>
                  )}

                  <div className="text-dark-text-secondary whitespace-pre-wrap mb-4">
                    {answer.body}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-dark-text-muted">
                    <span>{answer.author} ({answer.author_reputation} rep)</span>
                    <span>{formatRelativeTime(answer.created_at)}</span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div className="border-t border-dark-border pt-6">
        <h2 className="text-lg font-semibold text-dark-text mb-4">
          Your Answer
        </h2>
        <textarea
          value={newAnswer}
          onChange={(e) => setNewAnswer(e.target.value)}
          placeholder="Write your answer here... Markdown is supported."
          className="w-full h-40 bg-dark-surface border border-dark-border rounded-lg p-4 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent resize-none"
        />
        <div className="flex justify-end mt-4">
          <Button>Post Answer</Button>
        </div>
      </div>
    </div>
  );
}
