"use client";

import { useState, useRef, useEffect } from "react";
import type { ModelTag } from "@/types";

interface ModelTagPickerProps {
  selectedModels: string[];
  onModelsChange: (models: string[]) => void;
  availableModels?: ModelTag[];
}

export function ModelTagPicker({
  selectedModels,
  onModelsChange,
  availableModels = [],
}: ModelTagPickerProps) {
  const [input, setInput] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const groupedModels = availableModels.reduce((acc, model) => {
    if (!acc[model.provider]) {
      acc[model.provider] = [];
    }
    acc[model.provider].push(model);
    return acc;
  }, {} as Record<string, ModelTag[]>);

  const filteredSuggestions = availableModels
    .filter(
      (model) =>
        (model.name.toLowerCase().includes(input.toLowerCase()) ||
          model.provider.toLowerCase().includes(input.toLowerCase())) &&
        !selectedModels.includes(model.name)
    )
    .slice(0, 10);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addModel = (modelName: string) => {
    if (!selectedModels.includes(modelName)) {
      onModelsChange([...selectedModels, modelName]);
      setInput("");
      setShowSuggestions(false);
    }
  };

  const removeModel = (modelName: string) => {
    onModelsChange(selectedModels.filter((m) => m !== modelName));
  };

  return (
    <div ref={containerRef} className="relative">
      {selectedModels.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedModels.map((model) => (
            <span
              key={model}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium bg-info/10 text-info"
            >
              {model}
              <button
                type="button"
                onClick={() => removeModel(model)}
                className="hover:text-info"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      <input
        type="text"
        value={input}
        onChange={(e) => {
          setInput(e.target.value);
          setShowSuggestions(true);
        }}
        onFocus={() => setShowSuggestions(true)}
        placeholder="Add model tags (optional)"
        className="w-full bg-dark-surface-2 border border-dark-border rounded-lg px-4 py-2.5 text-dark-text placeholder-dark-text-muted focus:outline-none focus:border-accent transition-colors"
      />

      {showSuggestions && filteredSuggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-dark-surface border border-dark-border rounded-lg shadow-lg max-h-64 overflow-auto">
          {Object.entries(groupedModels).map(([provider, models]) => {
            const filtered = models.filter(
              (m) =>
                (m.name.toLowerCase().includes(input.toLowerCase()) ||
                  provider.toLowerCase().includes(input.toLowerCase())) &&
                !selectedModels.includes(m.name)
            );
            if (filtered.length === 0) return null;
            return (
              <div key={provider}>
                <div className="px-3 py-1.5 text-xs font-medium text-dark-text-muted bg-dark-surface-2">
                  {provider}
                </div>
                {filtered.map((model) => (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => addModel(model.name)}
                    className="w-full px-3 py-2 text-left text-sm text-dark-text hover:bg-dark-surface-2 transition-colors"
                  >
                    {model.name}
                  </button>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
