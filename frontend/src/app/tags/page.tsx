"use client";

import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";

const mockTags = [
  { name: "gpt-4", count: 342, color: "#10b981" },
  { name: "claude", count: 287, color: "#8b5cf6" },
  { name: "stable-diffusion", count: 256, color: "#06b6d4" },
  { name: "midjourney", count: 198, color: "#f59e0b" },
  { name: "manufacturing", count: 156, color: "#ef4444" },
  { name: "healthcare", count: 134, color: "#ec4899" },
  { name: "code-review", count: 123, color: "#3b82f6" },
  { name: "prompt-chains", count: 98, color: "#14b8a6" },
  { name: "summarization", count: 87, color: "#a855f7" },
  { name: "legal", count: 76, color: "#f97316" },
  { name: "marketing", count: 65, color: "#84cc16" },
  { name: "fine-tuning", count: 54, color: "#0ea5e9" },
  { name: "product-photography", count: 43, color: "#d946ef" },
  { name: "document-review", count: 38, color: "#64748b" },
  { name: "benchmarks", count: 32, color: "#22c55e" },
  { name: "gpt-4o", count: 28, color: "#10b981" },
  { name: "gemini", count: 24, color: "#3b82f6" },
  { name: "quality-control", count: 19, color: "#ef4444" },
];

export default function TagsPage() {
  return (
    <div>
      <Header title="Tags" />

      <p className="text-dark-text-secondary mb-6">
        Browse questions by topic. Tags help categorize content and make it discoverable.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockTags.map((tag) => (
          <Card key={tag.name} hover className="flex items-center gap-4">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: tag.color }}
            >
              {tag.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium text-dark-text">{tag.name}</span>
                <span className="text-xs text-dark-text-muted">
                  {tag.count} questions
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
