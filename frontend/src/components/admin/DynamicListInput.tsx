"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Plus, X, GripVertical } from "lucide-react";

interface DynamicListInputProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  icon?: React.ReactNode;
}

export default function DynamicListInput({
  label,
  items,
  onChange,
  placeholder = "Nhập nội dung...",
  icon,
}: DynamicListInputProps) {
  const [inputValue, setInputValue] = useState("");

  const addItem = () => {
    const trimmed = inputValue.trim();
    if (trimmed && !items.includes(trimmed)) {
      onChange([...items, trimmed]);
      setInputValue("");
    }
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      addItem();
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
        {icon}
        {label}
        <span className="text-xs text-slate-500 font-normal">({items.length})</span>
      </label>

      {/* Existing items */}
      {items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-2 group rounded-lg bg-white/[0.03] border border-white/[0.06] px-3 py-2"
            >
              <GripVertical className="h-3.5 w-3.5 text-slate-600 shrink-0" />
              <span className="text-sm text-slate-300 flex-1">{item}</span>
              <button
                type="button"
                onClick={() => removeItem(i)}
                className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-md flex items-center justify-center hover:bg-red-500/20 text-red-400"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add new input */}
      <div className="flex gap-2">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="flex-1 bg-[oklch(0.18_0.02_280)] border-white/10 text-slate-200 placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={addItem}
          disabled={!inputValue.trim()}
          className="shrink-0 w-10 h-10 rounded-lg border border-white/10 bg-violet-500/15 text-violet-400 flex items-center justify-center hover:bg-violet-500/25 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
