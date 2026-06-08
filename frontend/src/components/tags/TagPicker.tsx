"use client";

import { useState, useRef, useEffect } from "react";
import type { Tag } from "@/types";

interface TagPickerProps {
  selectedTags: string[];
  onTagsChange: (tags: string[]) => void;
  availableTags?: Tag[];
  maxTags?: number;
}

export function TagPicker({
  selectedTags,
  onTagsChange,
  availableTags = [],
  maxTags = 5,
}: TagPickerProps) {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredSuggestions = availableTags
    .filter(
      (tag) =>
        tag.name.includes(input.toLowerCase()) &&
        !selectedTags.includes(tag.name)
    )
    .slice(0, 8);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addTag = (tagName: string) => {
    const normalized = tagName.toLowerCase().trim();
    if (normalized && !selectedTags.includes(normalized) && selectedTags.length < maxTags) {
      onTagsChange([...selectedTags, normalized]);
      setInput("");
      setShowSuggestions(false);
    }
  };

  const removeTag = (tagName: string) => {
    onTagsChange(selectedTags.filter((t) => t !== tagName));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && input) {
      e.preventDefault();
      addTag(input);
    } else if (e.key === "Backspace" && !input && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex flex-wrap gap-2 mb-2">
        {selectedTags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-accent/10 text-accent"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="hover:text-accent-hover"
            >
              ×
            </button>
          </span>
        ))}
      </div>

      <input
        ref={inputRef}
        type="text"
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        onKeyDown={handleKeyDown}
        placeholder={selectedTags.length < maxTags ? `Add up to ${maxTags} tags` : "Max tags reached"}
        disabled={selectedTags.length >= maxTags}
        className="w-full bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors disabled:opacity-50"
      />

      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-dark-surface border border-dark-border rounded-lg shadow-lg max-h-48 overflow-auto">
          {filteredSuggestions.map((tag) => (
            <button
              key={tag.id}
              type="button"
              onClick={() => addTag(tag.name)}
              className="w-full px-4 py-2 text-left text-sm text-dark-text hover:bg-dark-surface-2 transition-colors flex items-center justify-between"
            >
              <span>{tag.name}</span>
              <span className="text-xs text-dark-text-muted">{tag.post_count} posts</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
