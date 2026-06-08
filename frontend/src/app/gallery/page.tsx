"use client";

import { useState } from "react";
import { Header } from "@/components/layout/Header";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Tag } from "@/components/ui/Tag";

const mockImages = [
  {
    id: "1",
    url: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop",
    caption: "Product shot generated with Midjourney v6",
    prompt: "Professional product photography, studio lighting, white background",
    model: "Midjourney v6",
    author: "Marcus Rivera",
    style_tags: ["photorealistic", "studio"],
    created_at: "2026-06-05T09:20:00Z",
  },
  {
    id: "2",
    url: "https://images.unsplash.com/photo-1617791160505-6f00504e3519?w=400&h=300&fit=crop",
    caption: "Architectural visualization with SDXL",
    prompt: "Modern architecture, minimalist design, natural lighting, 8k",
    model: "Stable Diffusion XL",
    author: "Alex Park",
    style_tags: ["architecture", "minimalist"],
    created_at: "2026-06-04T14:10:00Z",
  },
  {
    id: "3",
    url: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop",
    caption: "Abstract art from text prompt",
    prompt: "Abstract fluid art, vibrant colors, metallic gold accents, high detail",
    model: "DALL-E 3",
    author: "Emily Zhang",
    style_tags: ["abstract", "colorful"],
    created_at: "2026-06-03T11:55:00Z",
  },
  {
    id: "4",
    url: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=400&h=300&fit=crop",
    caption: "AI concept visualization",
    prompt: "Futuristic AI interface, holographic display, cyberpunk aesthetic",
    model: "Midjourney v6",
    author: "Sarah Chen",
    style_tags: ["futuristic", "cyberpunk"],
    created_at: "2026-06-02T16:30:00Z",
  },
  {
    id: "5",
    url: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=300&fit=crop",
    caption: "Data visualization concept",
    prompt: "3D data visualization, floating charts, dark background, neon accents",
    model: "Stable Diffusion XL",
    author: "Mike Thompson",
    style_tags: ["data-viz", "3d"],
    created_at: "2026-06-01T10:15:00Z",
  },
  {
    id: "6",
    url: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&h=300&fit=crop",
    caption: "Cybersecurity concept art",
    prompt: "Digital security shield, binary code, dark atmosphere, glowing elements",
    model: "DALL-E 3",
    author: "Lisa Park",
    style_tags: ["cybersecurity", "concept"],
    created_at: "2026-05-31T08:45:00Z",
  },
];

export default function GalleryPage() {
  const [view, setView] = useState<"grid" | "compare">("grid");

  return (
    <div>
      <Header title="AI Gallery" />

      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => setView("grid")}
          className={`text-sm font-medium transition-colors ${
            view === "grid" ? "text-accent" : "text-dark-text-muted hover:text-dark-text"
          }`}
        >
          Grid View
        </button>
        <button
          onClick={() => setView("compare")}
          className={`text-sm font-medium transition-colors ${
            view === "compare" ? "text-accent" : "text-dark-text-muted hover:text-dark-text"
          }`}
        >
          Compare Mode
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mockImages.map((image) => (
          <Card key={image.id} hover className="overflow-hidden">
            <div className="aspect-[4/3] relative overflow-hidden rounded-lg mb-3">
              <img
                src={image.url}
                alt={image.caption}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2">
                <Badge variant="info">{image.model}</Badge>
              </div>
            </div>

            <p className="text-sm text-dark-text mb-2">{image.caption}</p>

            <div className="bg-dark-bg rounded-lg p-2 mb-3 font-mono text-xs text-dark-text-muted border border-dark-border">
              {image.prompt.length > 80
                ? image.prompt.slice(0, 80) + "..."
                : image.prompt}
            </div>

            <div className="flex items-center gap-2 flex-wrap mb-2">
              {image.style_tags.map((tag) => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>

            <div className="text-xs text-dark-text-muted">
              by {image.author}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
