import dataJson from "../DATA.json";

export interface Example {
  id: string;
  title: string;
  description: string;
  code: string;
}

export interface Parameter {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  allowedValues: string[] | null;
  description: string;
  buildkitOnly?: boolean;
}

export interface LayerInfo {
  createsLayer: boolean;
  persistsInImage: boolean;
  overridableAtRuntime: boolean;
  runtimeFlag: string | null;
}

export interface Instruction {
  id: string;
  name: string;
  summary: string;
  description: string;
  deprecated: boolean;
  mustBeFirst: boolean;
  syntax: string[];
  layer: LayerInfo;
  parameters: Parameter[];
  examples: Example[];
  relatedInstructions: string[];
  tags: string[];
  category: string;
}

export interface Data {
  meta: {
    version: string;
    lastUpdated: string;
    source: string;
    totalInstructions: number;
    description: string;
  };
  instructions: Instruction[];
}

export const data = dataJson as Data;
export const instructions = data.instructions;

export function getInstructionById(id: string): Instruction | undefined {
  return instructions.find((inst) => inst.id === id);
}

export function getInstructionsByCategory(cat: string): Instruction[] {
  return instructions.filter((inst) => inst.category === cat);
}

export function searchInstructions(query: string): Instruction[] {
  const q = query.toLowerCase().trim();
  if (!q) return instructions;

  return instructions.filter(
    (inst) =>
      inst.name.toLowerCase().includes(q) ||
      inst.summary.toLowerCase().includes(q) ||
      inst.tags.some((tag) => tag.toLowerCase().includes(q)),
  );
}

// Extract distinct categories
export const categories = Array.from(
  new Set(instructions.map((i) => i.category)),
);

export const categoryColors: Record<string, string> = {
  base: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  variable: "text-purple-400 bg-purple-400/10 border-purple-400/20",
  metadata: "text-gray-400 bg-gray-400/10 border-gray-400/20",
  execution: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  filesystem: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  configuration: "text-pink-400 bg-pink-400/10 border-pink-400/20",
  network: "text-cyan-400 bg-cyan-400/10 border-cyan-400/20",
  security: "text-red-400 bg-red-400/10 border-red-400/20",
};

export const getCategoryColor = (category: string) => {
  return (
    categoryColors[category] ||
    "text-gray-400 bg-gray-400/10 border-gray-400/20"
  );
};
