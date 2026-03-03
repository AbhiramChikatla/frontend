"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, X, SlidersHorizontal } from "lucide-react";

export interface FilterField {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "datetime-local";
  placeholder?: string;
  options?: { label: string; value: string }[];
  className?: string;
}

interface SearchFilterPanelProps {
  fields: FilterField[];
  values: Record<string, string>;
  onChange: (values: Record<string, string>) => void;
  onSearch: () => void;
  onClear: () => void;
}

export function SearchFilterPanel({
  fields,
  values,
  onChange,
  onSearch,
  onClear,
}: SearchFilterPanelProps) {
  const [expanded, setExpanded] = useState(true);

  const hasActiveFilters = Object.values(values).some((v) => v !== "");

  const handleChange = (key: string, value: string) => {
    onChange({ ...values, [key]: value });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      onSearch();
    }
  };

  const handleClear = () => {
    const cleared: Record<string, string> = {};
    fields.forEach((f) => (cleared[f.key] = ""));
    onChange(cleared);
    onClear();
  };

  return (
    <div className="rounded-lg border border-border bg-card">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-colors hover:bg-muted/30"
      >
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">Search & Filters</span>
          {hasActiveFilters && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-semibold text-primary-foreground">
              {Object.values(values).filter((v) => v !== "").length}
            </span>
          )}
        </div>
        <span className="text-xs text-muted-foreground">
          {expanded ? "Collapse" : "Expand"}
        </span>
      </button>

      {expanded && (
        <div className="border-t border-border px-4 pb-4 pt-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" onKeyDown={handleKeyDown}>
            {fields.map((field) => (
              <div key={field.key} className={`flex flex-col gap-1.5 ${field.className ?? ""}`}>
                <Label
                  htmlFor={`filter-${field.key}`}
                  className="text-xs font-medium text-muted-foreground"
                >
                  {field.label}
                </Label>
                {field.type === "select" ? (
                  <Select
                    value={values[field.key] || "ALL"}
                    onValueChange={(val) =>
                      handleChange(field.key, val === "ALL" ? "" : val)
                    }
                  >
                    <SelectTrigger
                      id={`filter-${field.key}`}
                      className="h-9 bg-background border-border text-sm"
                    >
                      <SelectValue placeholder={field.placeholder ?? "All"} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All</SelectItem>
                      {field.options?.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={`filter-${field.key}`}
                    type={field.type}
                    placeholder={field.placeholder}
                    value={values[field.key] ?? ""}
                    onChange={(e) => handleChange(field.key, e.target.value)}
                    className="h-9 bg-background border-border text-sm"
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2">
            <Button size="sm" onClick={onSearch} className="gap-1.5">
              <Search className="h-3.5 w-3.5" />
              Search
            </Button>
            {hasActiveFilters && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleClear}
                className="gap-1.5 border-border"
              >
                <X className="h-3.5 w-3.5" />
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
