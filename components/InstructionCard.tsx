"use client";

import { useApp } from "../lib/context";
import { Instruction, getCategoryColor } from "../lib/data";
import { Tooltip } from "./Tooltip";

interface InstructionCardProps {
  instruction: Instruction;
}

export function InstructionCard({ instruction }: InstructionCardProps) {
  const { activeInstruction, setActiveInstruction } = useApp();
  const isActive = activeInstruction?.id === instruction.id;
  const catColor = getCategoryColor(instruction.category);

  return (
    <Tooltip
      size="sm"
      content={
        <div className="space-y-1">
          <div className="font-bold">{instruction.name}</div>
          <p className="text-muted-foreground">{instruction.description}</p>
        </div>
      }
    >
      <div
        onClick={() => setActiveInstruction(instruction)}
        className={`w-full cursor-pointer rounded-md p-3 mb-2 border transition-all ${
          isActive
            ? "border-primary bg-primary/5 shadow-sm"
            : "border-transparent hover:border-border hover:bg-muted/50"
        }`}
      >
        <div className="flex items-center justify-between mb-1">
          <span
            className={`font-bold text-sm px-1.5 py-0.5 rounded border ${catColor}`}
          >
            {instruction.name}
          </span>
          {instruction.deprecated && (
            <span className="text-[10px] font-bold uppercase tracking-wider text-destructive border border-destructive/30 bg-destructive/10 px-1 rounded-sm">
              Deprecated
            </span>
          )}
        </div>
        <p
          className="text-xs text-muted-foreground truncate"
          title={instruction.summary}
        >
          {instruction.summary}
        </p>
      </div>
    </Tooltip>
  );
}
