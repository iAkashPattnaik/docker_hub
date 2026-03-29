"use client";

import React, { useMemo, useRef } from "react";
import { useApp } from "../lib/context";
import { tokenizeLine } from "../lib/tokenize";
import { Tooltip } from "./Tooltip";
import { getInstructionById, getCategoryColor } from "../lib/data";

function KeywordToken({
  value,
  instructionId,
}: {
  value: string;
  instructionId: string;
}) {
  const { setActiveInstruction } = useApp();
  const inst = getInstructionById(instructionId);

  if (!inst)
    return <span className="text-white font-bold cursor-pointer">{value}</span>;

  const colorClasses = getCategoryColor(inst.category);

  // Extract base colors to apply to text rather than background
  const textColor =
    colorClasses.split(" ").find((c) => c.startsWith("text-")) ||
    "text-foreground";

  return (
    <Tooltip
      size="lg"
      content={
        <div className="space-y-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span
                className={`font-mono font-bold px-1.5 py-0.5 rounded text-sm ${colorClasses}`}
              >
                {inst.name}
              </span>
              <span className="text-xs text-muted-foreground capitalize">
                {inst.category}
              </span>
            </div>
            <p className="text-sm text-foreground/90">{inst.summary}</p>
          </div>

          <div className="text-xs text-muted-foreground border-l-2 border-primary/50 pl-2 py-0.5">
            {inst.description.slice(0, 100)}...
          </div>

          {inst.examples.length > 0 && (
            <div className="bg-muted/50 rounded p-2 border border-border">
              <div className="text-xs font-semibold mb-1">
                Example: {inst.examples[0].title}
              </div>
              <pre className="font-mono text-[10px] text-muted-foreground break-all whitespace-pre-wrap">
                {inst.examples[0].code}
              </pre>
            </div>
          )}

          <div className="text-xs text-primary font-medium hover:underline flex justify-end items-center">
            Click to view full reference →
          </div>
        </div>
      }
    >
      <span
        onClick={() => setActiveInstruction(inst)}
        className={`${textColor} font-bold cursor-pointer hover:underline decoration-foreground/30 decoration-2 underline-offset-2`}
      >
        {value}
      </span>
    </Tooltip>
  );
}

export function CenterPanel() {
  const { dockerfileContent, setDockerfileContent } = useApp();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);

  const lines = useMemo(
    () => dockerfileContent.split("\n"),
    [dockerfileContent],
  );

  const handleScroll = () => {
    if (highlightRef.current && textareaRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const sharedClasses =
    "font-mono text-sm leading-relaxed p-6 whitespace-pre tracking-normal m-0 border-0";

  return (
    <div className="flex-1 flex flex-col h-full bg-background border-r border-border overflow-hidden">
      <div className="h-10 border-b border-border bg-muted shrink-0 flex items-center px-4 gap-4 select-none">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
          <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
        </div>
        <div className="text-xs text-muted-foreground font-mono tracking-wider flex-1 text-center pr-10">
          Dockerfile
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden bg-background">
        <textarea
          ref={textareaRef}
          value={dockerfileContent}
          onChange={(e) => setDockerfileContent(e.target.value)}
          onScroll={handleScroll}
          spellCheck={false}
          className={`absolute inset-0 w-full h-full bg-transparent text-transparent caret-foreground selection:bg-primary/30 resize-none outline-none z-10 scrollbar-thin overflow-auto ${sharedClasses}`}
        />
        <div
          ref={highlightRef}
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full pointer-events-none overflow-hidden text-foreground z-20 ${sharedClasses}`}
        >
          {lines.map((line, i, arr) => {
            const tokens = tokenizeLine(line);
            return (
              <React.Fragment key={i}>
                {tokens.map((token, j) => {
                  if (token.type === "comment")
                    return (
                      <span key={j} className="text-muted-foreground">
                        {token.value}
                      </span>
                    );
                  if (token.type === "string")
                    return (
                      <span
                        key={j}
                        className="text-blue-500 dark:text-blue-400"
                      >
                        {token.value}
                      </span>
                    );
                  if (token.type === "flag")
                    return (
                      <span
                        key={j}
                        className="text-orange-500 dark:text-orange-400"
                      >
                        {token.value}
                      </span>
                    );
                  if (token.type === "path")
                    return (
                      <span
                        key={j}
                        className="text-cyan-600 dark:text-cyan-400"
                      >
                        {token.value}
                      </span>
                    );
                  if (token.type === "keyword" && token.instructionId) {
                    return (
                      <KeywordToken
                        key={j}
                        value={token.value}
                        instructionId={token.instructionId}
                      />
                    );
                  }
                  return <span key={j}>{token.value}</span>;
                })}
                {i < arr.length - 1 ? "\n" : null}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="h-24 shrink-0 border-t border-border bg-card p-4 text-xs">
        <h3 className="font-semibold text-muted-foreground uppercase mb-2">
          Legend (Try hovering over keywords ↑)
        </h3>
        <div className="flex flex-wrap gap-2">
          {["base", "execution", "filesystem", "variable", "metadata"].map(
            (cat) => {
              const color = getCategoryColor(cat);
              return (
                <div
                  key={cat}
                  className="flex items-center gap-1.5 text-muted-foreground capitalize"
                >
                  <span className={`w-2 h-2 rounded-full border ${color}`} />
                  {cat}
                </div>
              );
            },
          )}
        </div>
      </div>
    </div>
  );
}
