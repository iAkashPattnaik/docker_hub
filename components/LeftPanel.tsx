"use client";

import { useMemo } from "react";
import { useApp } from "../lib/context";
import { categories, getCategoryColor, searchInstructions } from "../lib/data";
import { InstructionCard } from "./InstructionCard";

export function LeftPanel() {
  const { searchQuery, activeCategory, setActiveCategory } = useApp();

  // Search logic is handled by data lookup + category filter
  const filteredInstructions = useMemo(() => {
    let result = searchInstructions(searchQuery);
    if (activeCategory) {
      result = result.filter((i) => i.category === activeCategory);
    }
    return result;
  }, [searchQuery, activeCategory]);

  return (
    <div className="w-96 h-full flex flex-col border-r border-border bg-card overflow-hidden">
      <div className="p-4 border-b border-border shrink-0 space-y-3">
        <h2 className="font-semibold text-sm text-muted-foreground uppercase tracking-wider">
          Filter by Category
        </h2>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setActiveCategory(null)}
            className={`text-xs px-2 py-1 rounded-full border transition-colors ${
              activeCategory === null
                ? "bg-foreground text-background border-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80 border-transparent"
            }`}
          >
            All
          </button>
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const colorClasses = getCategoryColor(cat);
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(isActive ? null : cat)}
                className={`text-xs px-2 py-1 rounded-full border transition-all ${
                  isActive
                    ? colorClasses
                    : "bg-muted text-muted-foreground border-transparent hover:border-border"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {searchQuery && (
          <div className="text-xs text-muted-foreground pt-1">
            Showing results for{" "}
            <span className="text-foreground font-medium">"{searchQuery}"</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 scrollbar-thin">
        {filteredInstructions.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No instructions found matching your criteria.
          </div>
        ) : (
          <div className="space-y-4">
            {categories.map((cat) => {
              const catInsts = filteredInstructions.filter(
                (i) => i.category === cat,
              );
              if (catInsts.length === 0) return null;

              return (
                <div key={cat} className="space-y-2">
                  <h3 className="sticky top-0 bg-card/95 backdrop-blur z-10 py-1 text-sm font-bold capitalize text-primary border-b border-border">
                    {cat}
                  </h3>
                  <div className="space-y-1 mt-1">
                    {catInsts.map((inst) => (
                      <InstructionCard key={inst.id} instruction={inst} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
