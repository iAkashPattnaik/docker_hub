"use client";

import { Check, X } from "lucide-react";
import { useApp } from "../lib/context";
import { getCategoryColor } from "../lib/data";
import { CodeBlock } from "./CodeBlock";
import { ParameterTable } from "./ParameterTable";

export function RightPanel() {
  const { activeInstruction, setActiveInstruction } = useApp();

  if (!activeInstruction) {
    return (
      <div className="w-96 flex flex-col items-center justify-center h-full bg-card p-8 text-center border-l border-border">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <span className="text-2xl" role="img" aria-label="pointer">
            👈
          </span>
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">
          Select a Command
        </h3>
        <p className="text-sm text-muted-foreground">
          Click any command in the left panel or keywords in the Dockerfile to
          explore its full reference.
        </p>
      </div>
    );
  }

  const catColor = getCategoryColor(activeInstruction.category);

  return (
    <div className="w-96 h-full flex flex-col border-l border-border bg-card overflow-hidden">
      <div className="flex-1 overflow-y-auto scrollbar-thin p-6">
        {/* Header */}
        <div className="mb-6 space-y-3">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-mono font-bold text-foreground">
              {activeInstruction.name}
            </h1>
            <span
              className={`px-2 py-0.5 rounded text-xs font-bold capitalize border ${catColor}`}
            >
              {activeInstruction.category}
            </span>
          </div>

          {activeInstruction.deprecated && (
            <div className="mt-2 text-sm font-medium text-destructive bg-destructive/10 border border-destructive/20 p-2 rounded-md">
              ⚠️ This instruction is deprecated.
            </div>
          )}
        </div>

        {/* Description */}
        <div className="prose prose-sm dark:prose-invert max-w-none mb-8 text-foreground/90">
          <p>{activeInstruction.description}</p>
        </div>

        {/* Syntax Blocks */}
        <div className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
            Syntax
          </h2>
          <div className="space-y-2">
            {activeInstruction.syntax.map((syn, idx) => (
              <CodeBlock key={idx} code={syn} />
            ))}
          </div>
        </div>

        {/* Parameters */}
        {activeInstruction.parameters &&
          activeInstruction.parameters.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                Parameters
              </h2>
              <ParameterTable parameters={activeInstruction.parameters} />
            </div>
          )}

        {/* Examples */}
        {activeInstruction.examples &&
          activeInstruction.examples.length > 0 && (
            <div className="mb-8">
              <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
                Examples
              </h2>
              <div className="space-y-6">
                {activeInstruction.examples.map((ex) => (
                  <div key={ex.id} className="space-y-2">
                    <h3 className="font-semibold text-foreground">
                      {ex.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {ex.description}
                    </p>
                    <CodeBlock code={ex.code} />
                  </div>
                ))}
              </div>
            </div>
          )}

        {/* Layer Info */}
        <div className="mb-8">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground mb-3">
            Layer Info
          </h2>
          <div className="flex flex-col gap-2 bg-muted/30 border border-border rounded-md p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Creates new layer?</span>
              {activeInstruction.layer.createsLayer ? (
                <span className="flex items-center gap-1 text-green-500 font-medium">
                  <Check className="w-4 h-4" /> Yes
                </span>
              ) : (
                <span className="flex items-center gap-1 text-destructive font-medium">
                  <X className="w-4 h-4" /> No
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Persists in final image?
              </span>
              {activeInstruction.layer.persistsInImage ? (
                <span className="flex items-center gap-1 text-green-500 font-medium">
                  <Check className="w-4 h-4" /> Yes
                </span>
              ) : (
                <span className="flex items-center gap-1 text-destructive font-medium">
                  <X className="w-4 h-4" /> No
                </span>
              )}
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Override at runtime?
              </span>
              {activeInstruction.layer.overridableAtRuntime ? (
                <span className="flex items-center gap-1 text-green-500 font-medium">
                  <Check className="w-4 h-4" />
                  Yes{" "}
                  <span className="font-mono text-xs opacity-70">
                    ({activeInstruction.layer.runtimeFlag})
                  </span>
                </span>
              ) : (
                <span className="flex items-center gap-1 text-destructive font-medium">
                  <X className="w-4 h-4" /> No
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Related Instructions */}
        {activeInstruction.relatedInstructions &&
          activeInstruction.relatedInstructions.length > 0 && (
            <div className="mb-8 border-t border-border pt-6">
              <h2 className="text-sm font-bold text-muted-foreground mb-3">
                Related Commands
              </h2>
              <div className="flex flex-wrap gap-2">
                {activeInstruction.relatedInstructions.map((rel) => (
                  <button
                    key={rel}
                    onClick={() => {
                      const event = new CustomEvent("set-instruction-by-name", {
                        detail: rel,
                      });
                      window.dispatchEvent(event);
                    }}
                    className="px-2.5 py-1 text-sm font-mono border border-border bg-card hover:bg-muted/50 rounded-md transition-colors"
                  >
                    {rel}
                  </button>
                ))}
              </div>
            </div>
          )}
      </div>
    </div>
  );
}
